#!/usr/bin/env python3
"""논문 지도(data/paper-map.js)를 다시 계산하는 스크립트.

data/publications.js 의 논문 제목이 서로 얼마나 비슷한지 계산해, 비슷한 논문끼리 선으로 잇고
선으로 이어진 논문이 가까이 오도록 배치합니다.

사용법 (저장소 최상위 폴더에서):

    pip install numpy scikit-learn
    python tools/build_map.py

방법:
    1. 제목(한글 제목은 publications.js 의 map_text 영문 번역)을 TF-IDF 벡터로 바꿔 코사인 유사도를 구합니다.
    2. 모든 논문이 하나로 이어지도록 가장 비슷한 쌍을 잇고(최소 신장 트리),
       논문마다 가장 가까운 논문과, 유사도가 충분히 높은 쌍을 더 잇습니다.
    3. 연결망 위의 거리가 화면 위의 거리와 비슷해지도록 점을 놓고(스트레스 최소화),
       점이 겹치지 않게 조금씩 밀어냅니다.

논문을 추가·수정했다면 이 스크립트를 다시 실행하고 data/paper-map.js 를 함께 올리면 됩니다.
실행하지 않아도 사이트는 동작합니다(새 논문은 지도의 빈 자리에 연결선 없이 놓입니다).
--dry-run 을 붙이면 파일을 쓰지 않고 결과만 보여 주고, --explain 을 붙이면 논문별 연결을 보여 줍니다.
"""
from __future__ import annotations

import argparse
import datetime
import json
import re
import sys
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parent.parent
SOURCE = ROOT / "data" / "publications.js"
TARGET = ROOT / "data" / "paper-map.js"

FIELDS = "type|topic|year|authors|title|map_text|venue|details|doi|note"
SECOND = 0.12   # 두 번째로 가까운 논문은 유사도가 이 값 이상일 때만 잇습니다
STRONG = 0.18   # 유사도가 이 값 이상인 쌍은 모두 잇습니다
WIDTH, HEIGHT = 1000.0, 520.0    # 홈페이지(assets/main.js)의 지도 상자와 같은 크기
PAD_X, PAD_Y = 40.0, 36.0
MIN_GAP = 34.0                   # 점 사이 최소 간격
EVEN = 0.5                       # 0이면 계산된 배치 그대로, 1이면 가로·세로로 완전히 고르게

# 논문 제목에 흔해서 구분에 도움이 되지 않는 말 (영어 기본 불용어에 더해 제외)
EXTRA_STOP_WORDS = [
    "using", "based", "via", "approach", "study", "new", "evidence", "insights",
    "exploring", "leveraging", "investigating", "analyzing", "analysis",
]
SPELLING = {"analysing": "analyzing", "modelling": "modeling"}
KEEP_AS_IS = {"news", "series", "analysis", "access", "process", "crisis"}


def load_publications() -> list[dict]:
    """publications.js 는 JSON이 아니라 자바스크립트 파일이라, JSON 모양으로 바꿔서 읽습니다."""
    text = SOURCE.read_text(encoding="utf-8")
    start = text.index("window.PUBLICATIONS")
    body = text[text.index("[", start): text.rindex("]") + 1]
    try:
        import json5
        return json5.loads(body)
    except ImportError:
        body = re.sub(r"/\*[\s\S]*?\*/", "", body)                          # 주석 제거
        body = re.sub(r"([{,]\s*)(" + FIELDS + r")\s*:", r'\1"\2":', body)   # 항목 이름에 따옴표
        body = re.sub(r",(\s*[}\]])", r"\1", body)                           # 마지막 쉼표 제거
        return json.loads(body)


def map_key(title: str) -> str:
    """홈페이지(assets/main.js)와 같은 규칙으로 만든 논문 식별자: 소문자, 글자와 숫자만."""
    return re.sub(r"[\W_]+", "", title.lower())


def normalise(token: str) -> str:
    """같은 말의 다른 꼴을 가볍게 맞춥니다 (ratings → rating, predicting·prediction → predict)."""
    token = SPELLING.get(token, token)
    if token in KEEP_AS_IS:
        return token
    if len(token) > 4 and token.endswith("ies"):
        token = token[:-3] + "y"
    elif len(token) > 3 and token.endswith("s") and not token.endswith(("ss", "us", "is")):
        token = token[:-1]
    if len(token) > 6 and token.endswith(("ing", "ion")):
        token = token[:-3]
    elif len(token) > 5 and token.endswith("ed"):
        token = token[:-2]
    if len(token) > 3 and token[-1] == token[-2] and token[-1] not in "aeiouls":
        token = token[:-1]          # mapp(ing) → map
    return token


def tokenize(text: str) -> list[str]:
    return [normalise(t) for t in re.findall(r"[a-z0-9]+(?:\.[0-9]+)?", text.lower()) if len(t) > 1]


def similarity_tfidf(texts: list[str]) -> np.ndarray:
    from sklearn.feature_extraction.text import ENGLISH_STOP_WORDS, TfidfVectorizer

    stop = {normalise(w) for w in ENGLISH_STOP_WORDS} | {normalise(w) for w in EXTRA_STOP_WORDS}
    vectorizer = TfidfVectorizer(
        tokenizer=lambda s: [t for t in tokenize(s) if t not in stop],
        token_pattern=None,
        lowercase=False,
        sublinear_tf=True,
    )
    matrix = vectorizer.fit_transform(texts)  # 행마다 L2 정규화되어 있어 내적이 곧 코사인 유사도
    similarity = (matrix @ matrix.T).toarray()
    np.fill_diagonal(similarity, 0.0)
    return similarity


def choose_links(similarity: np.ndarray) -> list[tuple[int, int]]:
    """어떤 논문끼리 선으로 이을지 정합니다."""
    n = len(similarity)
    links: set[tuple[int, int]] = set()

    # 1) 최소 신장 트리(Prim): 가장 비슷한 쌍을 따라 모든 논문을 하나로 잇습니다
    joined = [0]
    best = similarity[0].copy()      # 이미 이어진 논문들과의 최대 유사도
    source = np.zeros(n, dtype=int)
    best[0] = -1.0
    for _ in range(n - 1):
        j = int(np.argmax(best))
        links.add(tuple(sorted((int(source[j]), j))))
        joined.append(j)
        closer = similarity[j] > best
        closer[joined] = False
        source[closer] = j
        best[closer] = similarity[j][closer]
        best[joined] = -1.0

    # 2) 논문마다 가장 가까운 논문, 그리고 충분히 비슷하면 두 번째로 가까운 논문
    for i in range(n):
        order = np.argsort(-similarity[i])[:2]
        if similarity[i, order[0]] > 0:
            links.add(tuple(sorted((i, int(order[0])))))
        if len(order) > 1 and similarity[i, order[1]] >= SECOND:
            links.add(tuple(sorted((i, int(order[1])))))

    # 3) 유사도가 높은 쌍은 모두
    for i in range(n):
        for j in range(i + 1, n):
            if similarity[i, j] >= STRONG:
                links.add((i, j))
    return sorted(links)


def graph_distances(similarity: np.ndarray, links: list[tuple[int, int]]) -> np.ndarray:
    """연결선을 따라 간 최단 거리. 비슷한 논문을 잇는 선일수록 짧습니다."""
    n = len(similarity)
    distance = np.full((n, n), np.inf)
    np.fill_diagonal(distance, 0.0)
    for i, j in links:
        distance[i, j] = distance[j, i] = 1.0 - 0.6 * similarity[i, j]
    for k in range(n):  # Floyd–Warshall
        distance = np.minimum(distance, distance[:, [k]] + distance[[k], :])
    return distance


def stress_layout(distance: np.ndarray, rounds: int = 600) -> np.ndarray:
    """연결망 거리와 화면 거리가 비슷해지도록 2차원에 놓습니다 (가까운 쌍을 더 중요하게)."""
    n = len(distance)
    centre = np.eye(n) - 1.0 / n
    values, vectors = np.linalg.eigh(-0.5 * centre @ (distance ** 2) @ centre)   # 고전적 MDS로 시작 위치
    xy = vectors[:, -2:] * np.sqrt(np.maximum(values[-2:], 1e-9))
    weight = np.zeros_like(distance)
    off = ~np.eye(n, dtype=bool)
    weight[off] = distance[off] ** -2
    laplacian = -weight
    np.fill_diagonal(laplacian, weight.sum(axis=1))
    inverse = np.linalg.pinv(laplacian)
    for _ in range(rounds):
        gap = np.linalg.norm(xy[:, None, :] - xy[None, :, :], axis=2)
        ratio = np.zeros_like(distance)
        ok = off & (gap > 1e-9)
        ratio[ok] = weight[ok] * distance[ok] / gap[ok]
        pull = -ratio
        np.fill_diagonal(pull, ratio.sum(axis=1))
        xy = inverse @ pull @ xy
    return xy


def fit_to_box(xy: np.ndarray) -> np.ndarray:
    """가장 길게 퍼진 방향을 가로로 돌리고, 지도 상자에 고르게 맞춘 뒤, 겹치는 점을 밀어냅니다."""
    xy = xy - xy.mean(axis=0)
    _, _, axes = np.linalg.svd(xy, full_matrices=False)
    for axis in axes:                       # 실행할 때마다 좌우·상하가 뒤집히지 않게 방향을 고정
        if axis[np.argmax(np.abs(axis))] < 0:
            axis *= -1
    xy = xy @ axes.T
    low, high = xy.min(axis=0), xy.max(axis=0)
    xy = (xy - low) / np.where(high - low > 0, high - low, 1.0)
    order = np.argsort(np.argsort(xy, axis=0), axis=0) / max(len(xy) - 1, 1)
    xy = (1 - EVEN) * xy + EVEN * order     # 한쪽에 몰리지 않도록 순서를 지키면서 고르게 폅니다
    xy = np.c_[PAD_X + xy[:, 0] * (WIDTH - 2 * PAD_X), PAD_Y + xy[:, 1] * (HEIGHT - 2 * PAD_Y)]
    n = len(xy)
    for _ in range(400):
        moved = False
        for a in range(n):
            for b in range(a + 1, n):
                step = xy[b] - xy[a]
                gap = float(np.hypot(*step))
                if gap < MIN_GAP:
                    unit = step / gap if gap > 1e-6 else np.array([1.0, 0.0])
                    xy[a] -= unit * (MIN_GAP - gap) / 2
                    xy[b] += unit * (MIN_GAP - gap) / 2
                    moved = True
        xy[:, 0] = xy[:, 0].clip(PAD_X / 2, WIDTH - PAD_X / 2)
        xy[:, 1] = xy[:, 1].clip(PAD_Y / 2, HEIGHT - PAD_Y / 2)
        if not moved:
            break
    return xy


def main() -> int:
    parser = argparse.ArgumentParser(description="논문 지도 좌표와 연결선을 다시 계산합니다.")
    parser.add_argument("--explain", action="store_true", help="논문별로 이어진 논문을 출력")
    parser.add_argument("--dry-run", action="store_true", help="파일을 쓰지 않고 결과만 확인")
    args = parser.parse_args()

    papers = load_publications()
    keys = [map_key(p["title"]) for p in papers]
    if len(set(keys)) != len(keys):
        print("제목이 같은 논문이 있습니다. 제목을 구분해 주세요.", file=sys.stderr)
        return 1
    missing = [p["title"] for p in papers if re.search(r"[가-힣]", p["title"]) and not p.get("map_text")]
    if missing:
        print("한글 제목 논문에는 map_text(영문 번역)가 필요합니다:\n  " + "\n  ".join(missing), file=sys.stderr)
        return 1

    similarity = similarity_tfidf([p.get("map_text") or p["title"] for p in papers])
    links = choose_links(similarity)
    xy = fit_to_box(stress_layout(graph_distances(similarity, links)))

    if args.explain:
        for i, p in enumerate(papers):
            print(f"\n[{p['topic']:7s}] {p['title'][:76]}")
            for a, b in links:
                if i in (a, b):
                    j = b if a == i else a
                    print(f"    {similarity[i][j]:.2f}  [{papers[j]['topic']:7s}] {papers[j]['title'][:66]}")

    across = sum(1 for a, b in links if papers[a]["topic"] != papers[b]["topic"])
    print(f"\n논문 {len(papers)}편, 연결선 {len(links)}개 (주제가 다른 논문끼리 {across}개)")
    if args.dry_run:
        print("--dry-run: 파일을 쓰지 않았습니다.")
        return 0

    data = {
        "method": "TF-IDF cosine similarity of the titles; each paper linked to its most similar papers; stress layout of the link network",
        "generated": datetime.date.today().isoformat(),
        "points": {keys[i]: [round(float(xy[i, 0]) / WIDTH, 4), round(float(xy[i, 1]) / HEIGHT, 4)] for i in range(len(papers))},
        "links": [[keys[a], keys[b], round(float(similarity[a, b]), 3)] for a, b in links],
    }
    lines = ["/* 논문 지도 좌표와 연결선. tools/build_map.py 가 만듭니다. 직접 고치지 않아도 됩니다. */", "window.PAPER_MAP = {"]
    lines.append(f'  "method": {json.dumps(data["method"])},')
    lines.append(f'  "generated": {json.dumps(data["generated"])},')
    lines.append('  "points": {')
    lines.append(",\n".join(f"    {json.dumps(k, ensure_ascii=False)}: {json.dumps(v)}" for k, v in data["points"].items()))
    lines.append("  },")
    lines.append('  "links": [')
    lines.append(",\n".join(f"    {json.dumps(link, ensure_ascii=False)}" for link in data["links"]))
    lines.append("  ]")
    lines.append("};")
    TARGET.write_text("\n".join(lines) + "\n", encoding="utf-8")
    print(f"저장: {TARGET.relative_to(ROOT)}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
