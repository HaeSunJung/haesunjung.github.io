/*
  논문 목록 (최신순)
  ------------------------------------------------------------------
  논문을 추가하려면 아래 블록 하나를 복사해 목록 맨 위에 붙여 넣고 내용을 고치면 됩니다.
  번호(J27, C9 등)와 연도 버튼, 주제별 개수, 소개 카드의 숫자는 자동으로 바뀝니다.

    type     "journal" (학술지) 또는 "conference" (학술대회)
    topic    "crypto" (Crypto & finance), "esg" (ESG), "society" (AI & society)
    year     목록에서 묶이는 연도
    authors  저자 표기. "Jung, H. S."는 자동으로 굵게 표시됩니다.
    title    논문 제목
    venue    학술지 또는 학술대회 이름
    details  권(호), 페이지 또는 논문 번호 (없으면 "")
    doi      DOI (없으면 ""). 있으면 오른쪽에 DOI 버튼이 생깁니다.
    note     색인·JCR 정보 (없으면 ""). 여기에 Q1~Q4, "Top 5%"가 들어 있으면 오른쪽 등급 배지로도 표시됩니다.
    map_text (선택) 한글 제목 논문의 영문 번역. 논문 지도의 위치 계산에만 쓰이고 화면에는 나오지 않습니다.

  논문을 추가한 뒤 논문 지도까지 갱신하려면 tools/build_map.py 를 실행합니다 (README 참고).
  실행하지 않아도 사이트는 동작하며, 새 논문은 지도의 빈 자리에 연결선 없이 놓입니다.
*/
window.PUBLICATIONS = [
  /* ---------- 2026 ---------- */
  {
    type: "journal", topic: "crypto", year: 2026,
    authors: "Jung, H. S., & Lee, H.",
    title: "Discourse frames and their temporal associations with media attention under technological uncertainty: evidence from bitcoin–quantum discourse",
    venue: "Humanities and Social Sciences Communications",
    details: "",
    doi: "10.1057/s41599-026-09741-0",
    note: ""
  },  
  {
    type: "journal", topic: "esg", year: 2026,
    authors: "Lee, H., & Jung, H. S.",
    title: "Mapping Research at the Intersection of ESG and CSR: A Systematic Bibliometric Review and Thematic Synthesis",
    venue: "Journal of Sustainability",
    details: "2(2)",
    doi: "10.55845/yzgqd363",
    note: ""
  },
  {
    type: "journal", topic: "crypto", year: 2026,
    authors: "Jung, H. S., Che, S., & Lee, H.",
    title: "An Empirical Multi-Platform Analysis of Web 3.0 Discourse Using Comparative Topic Modeling and UTAUT2 Mapping",
    venue: "KSII Transactions on Internet and Information Systems",
    details: "20(10)",
    doi: "10.3837/tiis.2026.10.019",
    note: ""
  },
  {
    type: "conference", topic: "crypto", year: 2026,
    authors: "Chang, H.†, Han, M.†, Lee, H.*, & Jung, H. S.*",
    title: "비트코인 거래전략에서 조건부 진입 적용에 따른 성과 변화 분석",
    map_text: "Analysis of performance changes from applying conditional entry in Bitcoin trading strategies",
    venue: "2026 KSII Fall Conference",
    details: "",
    doi: "",
    note: ""
  },  
  {
    type: "journal", topic: "crypto", year: 2026,
    authors: "Jung, H. S., & Lee, H.",
    title: "Tokenized Gold and Market Closures: Evidence on Information Transmission Across Trading Infrastructures",
    venue: "SAGE Open",
    details: "16(4)",
    doi: "10.1177/21582440261504102",
    note: ""
  },
  {
    type: "journal", topic: "society", year: 2026,
    authors: "Jung, H. S., & Lee, H.",
    title: "The Governance-Experience Gap in Generative AI: A Cross-Level Analysis of Regulatory Frameworks and Interactional Frictions",
    venue: "International Journal of Human–Computer Interaction",
    details: "Advance online publication, 1–19",
    doi: "10.1080/10447318.2026.2719118",
    note: ""
  },
  {
    type: "journal", topic: "crypto", year: 2026,
    authors: "Jung, H. S., & Lee, H.",
    title: "Evaluating Software Quality in Cryptocurrency Wallet Applications: A User-Centered Approach Using ISO/IEC 25010:2011 Quality Model",
    venue: "Systems",
    details: "14(9), 1078",
    doi: "10.3390/systems14091078",
    note: ""
  },
  {
    type: "journal", topic: "society", year: 2026,
    authors: "Lee, H., Jung, H. S., & Park, K. C.",
    title: "Analysing Korean children's speech data for early childhood educational services: age-specific insights from text and audio analysis",
    venue: "Royal Society Open Science",
    details: "13(8), 252306",
    doi: "10.1098/rsos.252306",
    note: ""
  },
  {
    type: "journal", topic: "esg", year: 2026,
    authors: "Jung, H. S., Che, S., & Lee, H.",
    title: "LLM-Assisted and Rule-Based Assessment of ESG Disclosure Quality and Its Association with External ESG Ratings: Exploratory Evidence from S&P 500 Energy Firms",
    venue: "Sustainability",
    details: "18(13), 6882",
    doi: "10.3390/su18136882",
    note: ""
  },
  {
    type: "journal", topic: "society", year: 2026,
    authors: "Che, S., Zhu, M., Zhang, S., Jung, H. S., Lee, H., Wang, Z., & Miller, L.",
    title: "Simulating the people's voice: Leveraging algorithmic fidelity to assess ChatGPT's performance in modeling public opinion on Chinese government policies",
    venue: "Information Processing & Management",
    details: "63(3), 104567",
    doi: "10.1016/j.ipm.2025.104567",
    note: "SCIE, JCR 2024 IF=6.9, Q1 (Top 5%) in Computer Science, Information Systems"
  },
  {
    type: "journal", topic: "crypto", year: 2026,
    authors: "Jung, H. S., & Lee, H.",
    title: "Explainable zero-shot trading using multi-agent LLM architecture: A backtested approach for Bitcoin price",
    venue: "Information Processing & Management",
    details: "63(2), 104466",
    doi: "10.1016/j.ipm.2025.104466",
    note: "SCIE, JCR 2024 IF=6.9, Q1 (Top 5%) in Computer Science, Information Systems"
  },

  /* ---------- 2025 ---------- */
  {
    type: "journal", topic: "crypto", year: 2025,
    authors: "Jung, H. S., & Lee, H.",
    title: "Bitcoin Research in Business and Economics: A Bibliometric and Topic Modeling Review",
    venue: "FinTech",
    details: "4(4), 68",
    doi: "10.3390/fintech4040068",
    note: ""
  },
  {
    type: "journal", topic: "society", year: 2025,
    authors: "Jung, H. S., Lee, H., & Park, K. C.",
    title: "Latent Profiles and Regression-Based Analysis of Socio-Emotional Development: Evidence from Longitudinal Data and Interpretable Machine Learning",
    venue: "Journal of Korea Multimedia Society",
    details: "28(9), 1339–1357",
    doi: "10.9717/kmms.2025.28.9.1339",
    note: ""
  },
  {
    type: "journal", topic: "society", year: 2025,
    authors: "Jung, H. S., Lee, H., & Park, K. C.",
    title: "Analysis of UX Elements in Educational Applications for Young Children and Implementation of ISO/IEC 25010 Framework",
    venue: "SAGE Open",
    details: "15(3)",
    doi: "10.1177/21582440251377385",
    note: "SSCI, JCR 2024 IF=2.0, Q1 in Social Sciences, Interdisciplinary"
  },
  {
    type: "journal", topic: "crypto", year: 2025,
    authors: "Jung, H. S., Lee, H., & Kim, J. H.",
    title: "Detecting Bitcoin Sentiment: Leveraging Language Model Applications in Sentiment Analysis for Bitcoin Price Prediction",
    venue: "Neural Processing Letters",
    details: "57(5), 77",
    doi: "10.1007/s11063-025-11787-1",
    note: "SCIE, JCR 2024 IF=2.8, Q3 in Computer Science, Artificial Intelligence"
  },
  {
    type: "conference", topic: "society", year: 2025,
    authors: "Jung, H. S., Lee, H., & Park, K. C.",
    title: "유아 사회정서 발달 지원을 위한 한국어 유해 언어 데이터셋 구축 및 자동 필터링 프레임워크 제안",
    map_text: "Building a Korean harmful language dataset and an automatic filtering framework to support young children's socio-emotional development",
    venue: "2025 Korea DataScience Spring Conference",
    details: "",
    doi: "",
    note: ""
  },
  {
    type: "conference", topic: "society", year: 2025,
    authors: "Lee, H., Jung, H. S., & Park, K. C.",
    title: "인공지능 기반 유아 교육 서비스에서의 학습 패턴과 사회정서적 상호작용 분석",
    map_text: "Analysis of learning patterns and socio-emotional interactions in AI-based early childhood education services",
    venue: "2025 KSII Spring Conference",
    details: "",
    doi: "",
    note: ""
  },
  {
    type: "conference", topic: "crypto", year: 2025,
    authors: "Jung, H. S., & Lee, H.",
    title: "비트코인 및 ESG 코인(친환경코인) 가격 동조화 분석",
    map_text: "Analysis of price co-movement between Bitcoin and ESG coins (eco-friendly coins)",
    venue: "2025 KSII Spring Conference",
    details: "",
    doi: "",
    note: ""
  },
  {
    type: "journal", topic: "esg", year: 2025,
    authors: "Lee, H., Kim, J. H., & Jung, H. S.",
    title: "ESG-KIBERT: A new paradigm in ESG evaluation using NLP and industry-specific customization",
    venue: "Decision Support Systems",
    details: "193, 114440",
    doi: "10.1016/j.dss.2025.114440",
    note: "SCIE, JCR 2023 IF=6.7, Q1 (Top 8%) in Operations Research & Management Science"
  },
  {
    type: "journal", topic: "esg", year: 2025,
    authors: "Lee, H., Kim, J. H., & Jung, H. S.",
    title: "From corporate earnings calls to social impact: Exploring ESG signals in S&P 500 ESG index companies through transformer-based models",
    venue: "Journal of Cleaner Production",
    details: "501, 145320",
    doi: "10.1016/j.jclepro.2025.145320",
    note: "SCIE, JCR 2023 IF=9.8, Q1 (Top 6%) in Engineering, Environmental"
  },
  {
    type: "journal", topic: "society", year: 2025,
    authors: "Jung, H. S., Kim, J. H., & Lee, H.",
    title: "Refining the Prediction of User Satisfaction on Chat-based AI Applications with Unsupervised Filtering of Rating-Text Inconsistencies",
    venue: "Royal Society Open Science",
    details: "12(2), 241687",
    doi: "10.1098/rsos.241687",
    note: "SCIE, JCR 2023 IF=2.9, Q1 in Multidisciplinary Sciences"
  },

  /* ---------- 2024 ---------- */
  {
    type: "journal", topic: "crypto", year: 2024,
    authors: "Jung, H. S., Kim, J. H., & Lee, H.",
    title: "Decoding Bitcoin: Leveraging macro and micro factors in time series analysis for price prediction",
    venue: "PeerJ Computer Science",
    details: "10, e2314",
    doi: "10.7717/peerj-cs.2314",
    note: "SCIE, JCR 2023 IF=3.5, Q2 in Computer Science, Artificial Intelligence"
  },
  {
    type: "journal", topic: "society", year: 2024,
    authors: "Jung, H. S., Lee, H., Woo, Y. S., Baek, S. Y., & Kim, J. H.",
    title: "Expansive Data, Extensive Model: Investigating discussion topics around LLM through Unsupervised Machine Learning in Academic Papers and News",
    venue: "PLoS ONE",
    details: "19(5), e0304680",
    doi: "10.1371/journal.pone.0304680",
    note: "SCIE, JCR 2022 IF=3.7, Q2 in Multidisciplinary Sciences"
  },
  {
    type: "journal", topic: "esg", year: 2024,
    authors: "Lee, H., Kim, J. H., & Jung, H. S.",
    title: "Deep-Learning-Based Stock Market Prediction Incorporating ESG Sentiment and Technical Indicators",
    venue: "Scientific Reports",
    details: "14(1), 10262",
    doi: "10.1038/s41598-024-61106-2",
    note: "SCIE, JCR 2022 IF=4.6, Q2 in Multidisciplinary Sciences"
  },
  {
    type: "journal", topic: "esg", year: 2024,
    authors: "Lee, H., Jung, H. S., Park, H., & Kim, J. H.",
    title: "CORRECT? CORECT!: Classification of ESG Ratings with Earnings Call Transcript",
    venue: "KSII Transactions on Internet and Information Systems",
    details: "18(4), 1090–1100",
    doi: "10.3837/tiis.2024.04.015",
    note: "SCIE, JCR 2022 IF=1.5 in Computer Science, Information Systems"
  },
  {
    type: "journal", topic: "esg", year: 2024,
    authors: "Lee, H., Lee, S. H., Park, H., Kim, J. H., & Jung, H. S.",
    title: "ESG2PreEM: Automated ESG Grade Assessment Framework Using Pre-Trained Ensemble Models",
    venue: "Heliyon",
    details: "10(4), e26404",
    doi: "10.1016/j.heliyon.2024.e26404",
    note: "SCIE, JCR 2022 IF=4.0, Q2 in Multidisciplinary Sciences"
  },

  /* ---------- 2023 ---------- */
  {
    type: "journal", topic: "crypto", year: 2023,
    authors: "Jung, H. S., Lee, H., & Kim, J. H.",
    title: "Unveiling Cryptocurrency Conversations: Insights from Data Mining and Unsupervised Learning across Multiple Platforms",
    venue: "IEEE Access",
    details: "11, 130573–130583",
    doi: "10.1109/ACCESS.2023.3334617",
    note: "SCIE, JCR 2022 IF=3.9, Q2 in Computer Science, Information Systems"
  },
  {
    type: "journal", topic: "society", year: 2023,
    authors: "Lee, H., Jung, H. S., Lee, S. H., & Kim, J. H.",
    title: "Robust Sentiment Classification of Metaverse Services Using a Pre-trained Language Model with Soft Voting",
    venue: "KSII Transactions on Internet and Information Systems",
    details: "17(9), 2334–2347",
    doi: "10.3837/tiis.2023.09.002",
    note: "SCIE, JCR 2022 IF=1.5 in Computer Science, Information Systems"
  },
  {
    type: "conference", topic: "crypto", year: 2023,
    authors: "Jung, H. S., Lee, H., & Kim, J. H.",
    title: "LSTM-based Prediction of Bitcoin Prices Using Technical Indicators, Sentiment Analysis, and Google Trends",
    venue: "The 18th Asia Pacific International Conference on Information Science and Technology (APIC-IST 2023)",
    details: "",
    doi: "",
    note: ""
  },
  {
    type: "conference", topic: "esg", year: 2023,
    authors: "Lee, H., Jung, H. S., Park, H., & Kim, J. H.",
    title: "Revolutionizing ESG Evaluation: A Study on the Potential of Earnings Call Transcript Data",
    venue: "The 18th Asia Pacific International Conference on Information Science and Technology (APIC-IST 2023)",
    details: "",
    doi: "",
    note: ""
  },
  {
    type: "journal", topic: "society", year: 2023,
    authors: "Sun, S., Kim, J. H., Jung, H. S., Kim, M., Zhao, X., & Kamphuis, P.",
    title: "Exploring Hype in Metaverse: Topic Modeling Analysis of Korean Twitter User Data",
    venue: "Systems",
    details: "11(3), 164",
    doi: "10.3390/systems11030164",
    note: "SSCI, JCR 2021 IF=2.895, Q2 in Social Sciences, Interdisciplinary"
  },
  {
    type: "journal", topic: "crypto", year: 2023,
    authors: "Jung, H. S., Lee, S. H., Lee, H., & Kim, J. H.",
    title: "Predicting Bitcoin Trends Through Machine Learning Using Sentiment Analysis with Technical Indicators",
    venue: "Computer Systems Science and Engineering",
    details: "46(2), 2231–2246",
    doi: "10.32604/csse.2023.034466",
    note: "SCIE, JCR 2021 IF=4.397, Q1 in Computer Science, Hardware & Architecture"
  },
  {
    type: "conference", topic: "esg", year: 2023,
    authors: "Lee, H., Jung, H. S., Lee, S. H., & Kim, J. H.",
    title: "Improvement and Discussion on ESG Evaluation Criteria through Automated Text Analysis Techniques",
    venue: "2023 KSII Spring Conference",
    details: "",
    doi: "",
    note: ""
  },

  /* ---------- 2022 ---------- */
  {
    type: "journal", topic: "society", year: 2022,
    authors: "Nan, D., Kim, Y., Huang, J., Jung, H. S., & Kim, J. H.",
    title: "Factors affecting intention of consumers in using face recognition payment in offline markets: An acceptance model for future payment service",
    venue: "Frontiers in Psychology",
    details: "13, 830152",
    doi: "10.3389/fpsyg.2022.830152",
    note: "SSCI, JCR 2021 IF=4.232, Q1 in Psychology, Multidisciplinary"
  },
  {
    type: "conference", topic: "society", year: 2022,
    authors: "Kim, J. H., Jung, H. S., Park, M. H., Lee, S. H., Lee, H., Kim, Y., & Nan, D.",
    title: "Exploring Cultural Differences of Public Perception of Artificial Intelligence via Big Data Approach",
    venue: "International Conference on Human-Computer Interaction",
    details: "427–432",
    doi: "10.1007/978-3-031-06417-3_57",
    note: ""
  }
];
