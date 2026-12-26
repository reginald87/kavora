export type JournalArticleCard = {
  badge: string;
  badgeVariant: "primary" | "subtle";
  title: string;
  meta: string;
  summary: string;
  views: string;
  href: string;
};

export type JournalSpecialIssueCard = {
  badge: string;
  badgeVariant: "accent" | "primary";
  title: string;
  meta: string;
  cta: string;
  href: string;
};

export type JournalHomeContent = {
  description: string;
  coverTitle: string;
  coverVolume: string;
  coverDate: string;
  citeScore: string;
  impactFactor: string;
  firstDecision: string;
  acceptanceRate: string;
  featuredSubtitle: string;
  articleSlides: JournalArticleCard[][];
  specialIssueSlides: JournalSpecialIssueCard[][];
  aimsScope: string;
  indexedIn: string;
  peerReview: string;
  editorInChief: string;
  editorAffiliation: string;
  deputyEditors: string[];
  boardMembers: number;
  contactSubtitle: string;
  managingEditor: string;
  directSubmission: string;
  guideForAuthorsHref?: string;
  featuredArticleMatch?: string;
};

export const JOURNAL_HOME_CONTENT: Record<string, JournalHomeContent> = {
  jerdl: {
    description:
      "Publishing empirical studies in adaptive learning analytics, curriculum innovation, AI-assisted pedagogy, and equitable digital classrooms.",
    coverTitle: "Educational Research & Digital Learning",
    coverVolume: "Vol. 12 · No. 12",
    coverDate: "Dec 2026",
    citeScore: "7.8",
    impactFactor: "4.6",
    firstDecision: "23 days",
    acceptanceRate: "21%",
    featuredSubtitle: "Peer-reviewed pedagogy and learning technology studies from Volume 11, Issue 12.",
    articleSlides: [
      [
        {
          badge: "Original Research",
          badgeVariant: "primary",
          title: "Adaptive Scaffolding in LLM-Assisted STEM Problem Solving",
          meta: "A. Boateng, L. Sorensen, M. Chen · Dec 18, 2026",
          summary: "Randomized classroom trial across 1,180 undergraduates measuring conceptual transfer when hints replace direct solutions.",
          views: "5,420 views",
          href: "/search",
        },
        {
          badge: "Longitudinal Study",
          badgeVariant: "primary",
          title: "Offline-First Mobile Micro-Learning in Rural Secondary Schools",
          meta: "K. Mensah, P. Adeyemi · Dec 12, 2026",
          summary: "Three-year evaluation showing 28% gains in numeracy retention in low-bandwidth communities.",
          views: "4,190 views",
          href: "/search",
        },
        {
          badge: "Systematic Review",
          badgeVariant: "subtle",
          title: "Multimodal Learning Analytics for Early Dropout Prediction",
          meta: "H. Takahashi, R. Rossi · Dec 04, 2026",
          summary: "Meta-analysis of 44 LMS engagement studies examining privacy-preserving early intervention dashboards.",
          views: "3,810 views",
          href: "/search",
        },
      ],
      [
        {
          badge: "Case Study",
          badgeVariant: "primary",
          title: "Virtual Reality Wet-Lab Simulations for Undergraduate Chemistry",
          meta: "E. Vance, D. Patel · Nov 26, 2026",
          summary: "Pre-lab VR rehearsal reduces titration errors by 37% and increases procedural confidence.",
          views: "2,940 views",
          href: "/search",
        },
        {
          badge: "Policy & Assessment",
          badgeVariant: "subtle",
          title: "Authentic Oral & Portfolio Assessment in the Era of Generative AI",
          meta: "N. Benali, S. Lindholm · Nov 19, 2026",
          summary: "Cross-institutional rubric validation across 18 European universities redesigning capstone evaluation.",
          views: "6,120 views",
          href: "/search",
        },
        {
          badge: "Accessibility",
          badgeVariant: "primary",
          title: "Universal Design for Learning in Screen-Reader Mathematics Platforms",
          meta: "F. Alverez, L. Moreau · Nov 11, 2026",
          summary: "Tactile and audio-MathML navigation patterns improve symbolic algebra comprehension for visually impaired learners.",
          views: "3,290 views",
          href: "/search",
        },
      ],
    ],
    specialIssueSlides: [
      [
        {
          badge: "Open for Submissions · Deadline Mar 30, 2027",
          badgeVariant: "accent",
          title: "Equitable AI Tutoring Systems in K-12 & Higher Education",
          meta: "Guest Editors: Prof. A. Boateng (Accra) & Dr. L. Sorensen (Copenhagen)",
          cta: "Submit to Special Issue",
          href: "/for-authors",
        },
        {
          badge: "Open for Submissions · Deadline May 20, 2027",
          badgeVariant: "accent",
          title: "Teacher Professional Development for Digital Pedagogy",
          meta: "Guest Editors: Dr. K. Mensah (London) & Prof. H. Takahashi (Tokyo)",
          cta: "Submit to Special Issue",
          href: "/for-authors",
        },
      ],
      [
        {
          badge: "Published Collection · Vol. 11, Supp. 2",
          badgeVariant: "primary",
          title: "Open Educational Resources & Micro-Credentialing",
          meta: "12 empirical studies on competency-based digital badges in continuing education.",
          cta: "Browse Collection",
          href: "/search",
        },
        {
          badge: "Published Collection · Vol. 11, Supp. 1",
          badgeVariant: "primary",
          title: "Game-Based Learning & Collaborative Simulation Environments",
          meta: "10 papers evaluating epistemic games in secondary science classrooms.",
          cta: "Browse Collection",
          href: "/search",
        },
      ],
    ],
    aimsScope:
      "publishes rigorous empirical research, randomized classroom trials, and systematic reviews on instructional design, learning analytics, digital equity, and educational technology.",
    indexedIn: "ERIC, DOAJ, Scopus, Web of Science (SSCI), Crossref",
    peerReview: "Double-blind peer review, IRB/ethics statement required, COPE Core Practices",
    editorInChief: "Prof. Ama Boateng, PhD",
    editorAffiliation: "Institute of Education & Digital Pedagogy, University of London",
    deputyEditors: [
      "Dr. L. K. Sorensen, PhD (Learning Analytics)",
      "Prof. H. Takahashi, PhD (STEM Digital Curricula)",
    ],
    boardMembers: 35,
    contactSubtitle: "Direct enquiries for manuscript status, special issue proposals, and classroom ethics review.",
    managingEditor: "Dr. Claire Beaumont, PhD",
    directSubmission: "Ready to submit your educational research paper?",
    featuredArticleMatch: "adaptive scaffolding",
  },
  kjmr: {
    description:
      "Kavora's flagship cross-disciplinary venue uniting empirical science, engineering, public health, and policy synthesis to solve complex global challenges.",
    coverTitle: "Journal of Multidisciplinary Research",
    coverVolume: "Vol. 15 · No. 12",
    coverDate: "Dec 2026",
    citeScore: "9.4",
    impactFactor: "6.1",
    firstDecision: "20 days",
    acceptanceRate: "17%",
    featuredSubtitle: "Cross-domain breakthroughs and integrative syntheses from Volume 15, Issue 12.",
    articleSlides: [
      [
        {
          badge: "Interdisciplinary",
          badgeVariant: "primary",
          title: "Urban Heat-Health Nexus: Coupling Microclimate Sensors with Hospital Admissions",
          meta: "M. Okafor, E. Vance, H. Lindholm · Dec 19, 2026",
          summary: "City-wide IoT temperature grids paired with emergency triage records identify high-risk neighborhoods 48 hours ahead.",
          views: "6,840 views",
          href: "/search",
        },
        {
          badge: "Policy & Data",
          badgeVariant: "primary",
          title: "Reproducibility Audits Across Open Scientific Repositories (2020–2026)",
          meta: "S. Venkataraman, K. Takahashi · Dec 13, 2026",
          summary: "Empirical evaluation of 2,400 computational workflows reveals containerization doubles independent verification rates.",
          views: "5,190 views",
          href: "/search",
        },
        {
          badge: "Synthesis Review",
          badgeVariant: "subtle",
          title: "Circular Bioeconomy Pathways for Municipal Wastewater Nutrient Recovery",
          meta: "Y. Watanabe, P. Mendoza · Dec 06, 2026",
          summary: "Techno-economic and life-cycle assessment of struvite crystallization coupled with regional fertilizer supply chains.",
          views: "4,310 views",
          href: "/search",
        },
      ],
      [
        {
          badge: "Original Research",
          badgeVariant: "primary",
          title: "Behavioral Nudges and Grid-Flexible EV Charging Adoption",
          meta: "L. Moreau, R. Chen · Nov 28, 2026",
          summary: "Field experiment across 14,000 households demonstrates dynamic tariff framing shifts peak demand by 31%.",
          views: "3,640 views",
          href: "/search",
        },
        {
          badge: "Methods",
          badgeVariant: "subtle",
          title: "Cross-Scale Causal Discovery in Socio-Ecological Systems",
          meta: "F. Becker, N. Benali · Nov 20, 2026",
          summary: "Graph-based causal inference framework linking satellite land-use metrics with household survey panels.",
          views: "2,890 views",
          href: "/search",
        },
        {
          badge: "Global Health",
          badgeVariant: "primary",
          title: "One-Health Surveillance of Antimicrobial Resistance in Peri-Urban Watersheds",
          meta: "D. Patel, A. Boateng · Nov 14, 2026",
          summary: "Integrating metagenomic wastewater sequencing with veterinary prescribing audits across three continents.",
          views: "4,970 views",
          href: "/search",
        },
      ],
    ],
    specialIssueSlides: [
      [
        {
          badge: "Open for Submissions · Deadline Apr 15, 2027",
          badgeVariant: "accent",
          title: "AI-Driven Scientific Discovery & Open Reproducibility",
          meta: "Guest Editors: Prof. M. Okafor (ETH Zurich) & Prof. K. Takahashi (Tokyo)",
          cta: "Submit to Special Issue",
          href: "/for-authors",
        },
        {
          badge: "Open for Submissions · Deadline Jun 30, 2027",
          badgeVariant: "accent",
          title: "Climate-Resilient Cities: Infrastructure, Health & Governance",
          meta: "Guest Editors: Prof. H. Lindholm (Stockholm) & Dr. S. Venkataraman (London)",
          cta: "Submit to Special Issue",
          href: "/for-authors",
        },
      ],
      [
        {
          badge: "Published Collection · Vol. 15, Supp. 2",
          badgeVariant: "primary",
          title: "Convergence Science for Sustainable Supply Chains",
          meta: "14 interdisciplinary articles bridging industrial ecology and operational economics.",
          cta: "Browse Collection",
          href: "/search",
        },
        {
          badge: "Published Collection · Vol. 15, Supp. 1",
          badgeVariant: "primary",
          title: "Citizen Science & Participatory Environmental Monitoring",
          meta: "11 peer-reviewed evaluations of community-led biodiversity and air-quality networks.",
          cta: "Browse Collection",
          href: "/search",
        },
      ],
    ],
    aimsScope:
      "welcomes high-rigor original research and synthesis reviews that bridge two or more scientific, technological, or social-policy disciplines.",
    indexedIn: "Scopus, Web of Science (SCIE/SSCI), DOAJ, PubMed Central, Crossref",
    peerReview: "Cross-panel double-blind peer review, FAIR data/code archiving, COPE compliant",
    editorInChief: "Prof. Kenji Takahashi, DSc",
    editorAffiliation: "Institute for Complex Systems & Policy, University of Tokyo",
    deputyEditors: [
      "Prof. E. Vance, MD, PhD (Health & Life Sciences)",
      "Prof. M. Okafor, PhD (Computation & Sustainability)",
    ],
    boardMembers: 48,
    contactSubtitle: "Direct enquiries for manuscript status, cross-disciplinary scope checks, and special issue proposals.",
    managingEditor: "Dr. Lukas Weber, PhD",
    directSubmission: "Ready to submit your multidisciplinary study?",
    guideForAuthorsHref: "/kjmr/about",
  },
  jnpts: {
    description:
      "Advancing phytochemical isolation, ethnopharmacological validation, preclinical toxicology, and regulatory safety assessment of natural therapeutics.",
    coverTitle: "Natural Product, Therapeutics & Safety",
    coverVolume: "Vol. 13 · No. 6",
    coverDate: "Dec 2026",
    citeScore: "7.4",
    impactFactor: "4.4",
    firstDecision: "22 days",
    acceptanceRate: "23%",
    featuredSubtitle: "Peer-reviewed natural products, pharmacology, and toxicology research from Volume 13, Issue 6.",
    articleSlides: [
      [
        {
          badge: "Phytochemistry",
          badgeVariant: "primary",
          title: "Bioassay-Guided Isolation of Anti-Inflammatory Terpenoids from Tropical Bark",
          meta: "P. Venkataraman, K. Mensah · Dec 16, 2026",
          summary: "LC-HRMS and 2D-NMR elucidation identifies three selective COX-2/NF-κB modulators with low hepatic cytotoxicity.",
          views: "4,120 views",
          href: "/search",
        },
        {
          badge: "Toxicology",
          badgeVariant: "primary",
          title: "Sub-Chronic Hepatotoxicity & CYP450 Herb-Drug Interaction Profiling",
          meta: "H. Takahashi, D. Patel · Dec 10, 2026",
          summary: "OECD-407 compliant 28-day safety evaluation of standardized polyphenol extracts in primary human hepatocyte spheroids.",
          views: "3,580 views",
          href: "/search",
        },
        {
          badge: "Therapeutics",
          badgeVariant: "subtle",
          title: "Nano-Encapsulated Curcuminoids for Targeted Colonic Mucosa Delivery",
          meta: "L. Moreau, R. Chen · Dec 02, 2026",
          summary: "pH-responsive chitosan nanoparticles achieve 6.2-fold higher mucosal bioavailability in preclinical colitis models.",
          views: "4,890 views",
          href: "/search",
        },
      ],
      [
        {
          badge: "Marine Natural Products",
          badgeVariant: "primary",
          title: "Alkaloid Derivatives from Deep-Sea Sponges Against Multidrug-Resistant MRSA",
          meta: "Y. Watanabe, F. Alverez · Nov 25, 2026",
          summary: "MIC and time-kill kinetics confirm membrane-disruptive bactericidal activity without hemolytic toxicity.",
          views: "2,970 views",
          href: "/search",
        },
        {
          badge: "Safety & Quality",
          badgeVariant: "subtle",
          title: "DNA Barcoding & Heavy-Metal Screening of Commercial Botanical Supplements",
          meta: "A. Boateng, E. Vance · Nov 18, 2026",
          summary: "ICP-MS and ITS2 metabarcoding audit across 140 retail formulations highlights quality-control benchmarks.",
          views: "5,110 views",
          href: "/search",
        },
        {
          badge: "Pharmacokinetics",
          badgeVariant: "primary",
          title: "Microbial Biotransformation of Flavonoid Glycosides in Human Gut Consortia",
          meta: "S. Venkataraman, P. Mendoza · Nov 09, 2026",
          summary: "Anaerobic bioreactor profiling maps inter-individual aglycone metabolite conversion rates.",
          views: "2,640 views",
          href: "/search",
        },
      ],
    ],
    specialIssueSlides: [
      [
        {
          badge: "Open for Submissions · Deadline Apr 12, 2027",
          badgeVariant: "accent",
          title: "Standardization & Regulatory Safety of Ethnopharmacological Formulations",
          meta: "Guest Editors: Dr. P. Venkataraman (Cambridge) & Prof. A. Boateng (London)",
          cta: "Submit to Special Issue",
          href: "/for-authors",
        },
        {
          badge: "Open for Submissions · Deadline Jun 10, 2027",
          badgeVariant: "accent",
          title: "Natural Product Scaffolds in Antimicrobial Resistance",
          meta: "Guest Editors: Prof. Y. Watanabe (Kyoto) & Dr. K. Mensah (Basel)",
          cta: "Submit to Special Issue",
          href: "/for-authors",
        },
      ],
      [
        {
          badge: "Published Collection · Vol. 13, Supp. 2",
          badgeVariant: "primary",
          title: "Organ-on-Chip Models for Botanical Toxicology",
          meta: "11 open-access studies validating microfluidic liver-kidney co-cultures.",
          cta: "Browse Collection",
          href: "/search",
        },
        {
          badge: "Published Collection · Vol. 13, Supp. 1",
          badgeVariant: "primary",
          title: "Phytochemicals in Neurodegenerative Disease Models",
          meta: "9 peer-reviewed papers on blood-brain barrier permeability and oxidative stress.",
          cta: "Browse Collection",
          href: "/search",
        },
      ],
    ],
    aimsScope:
      "publishes original research and critical reviews on bioactive natural compounds, medicinal chemistry, preclinical pharmacology, herb-drug interactions, and regulatory toxicology.",
    indexedIn: "PubMed Central, CAS, Scopus, DOAJ, Web of Science",
    peerReview: "Double-blind peer review, ConPhyMP & ARRIVE guidelines, COPE compliant",
    editorInChief: "Dr. Priya Venkataraman, PhD",
    editorAffiliation: "Centre for Natural Product Therapeutics, Cambridge",
    deputyEditors: [
      "Prof. H. Takahashi, PhD (Toxicology & Safety)",
      "Dr. K. Mensah, PhD (Phytochemistry & NMR)",
    ],
    boardMembers: 34,
    contactSubtitle: "Direct enquiries for manuscript status, botanical voucher verification, and special issue proposals.",
    managingEditor: "Dr. Hannah Patel, PhD",
    directSubmission: "Ready to submit your therapeutics & safety paper?",
    guideForAuthorsHref: "/jnpts/about",
  },
  jcsai: {
    description:
      "Publishing verifiable foundation models, high-performance scientific computing, formal neuro-symbolic reasoning, and trustworthy AI systems.",
    coverTitle: "Computational Science, AI & Innovation",
    coverVolume: "Vol. 10 · No. 12",
    coverDate: "Dec 2026",
    citeScore: "9.6",
    impactFactor: "5.9",
    firstDecision: "21 days",
    acceptanceRate: "16%",
    featuredSubtitle: "Peer-reviewed AI architectures, formal verification, and scientific computing from Volume 10, Issue 12.",
    articleSlides: [
      [
        {
          badge: "Original Research",
          badgeVariant: "primary",
          title: "Neuro-Symbolic Theorem Proving for Automated Scientific Hypothesis Verification",
          meta: "M. Okafor, Y. Sato, E. Rossi · Dec 19, 2026",
          summary: "Combining Lean 4 formal proof assistants with sparse retrieval reduces mathematical hallucination by 84%.",
          views: "7,420 views",
          href: "/search",
        },
        {
          badge: "Systems & HPC",
          badgeVariant: "primary",
          title: "Zero-Overhead Tensor Parallelism for Trillion-Parameter Scientific Surrogates",
          meta: "K. Takahashi, A. Novak · Dec 13, 2026",
          summary: "Asynchronous communication-overlapping kernels achieve 92% scaling efficiency across 8,192 GPUs.",
          views: "5,310 views",
          href: "/search",
        },
        {
          badge: "Benchmark",
          badgeVariant: "subtle",
          title: "LabBench-2026: Evaluating Autonomous Robotic Synthesis & Closed-Loop Agents",
          meta: "C. Zhang, F. Becker · Dec 05, 2026",
          summary: "Standardized safety and yield suite across 120 wet-lab automation workflows.",
          views: "4,680 views",
          href: "/search",
        },
      ],
      [
        {
          badge: "Privacy & Security",
          badgeVariant: "primary",
          title: "Federated Differential Privacy for Multi-Hospital Diagnostic Models",
          meta: "S. De Vries, D. Patel · Nov 28, 2026",
          summary: "Tighter Renyi-DP accounting preserves AUROC within 0.4% of centralized training without raw data sharing.",
          views: "3,890 views",
          href: "/search",
        },
        {
          badge: "Algorithms",
          badgeVariant: "subtle",
          title: "Equivariant Graph Diffusion for De Novo Catalyst Structure Generation",
          meta: "L. Petrov, Y. Watanabe · Nov 21, 2026",
          summary: "SE(3)-equivariant score matching generates DFT-stable bimetallic surfaces 12x faster than genetic search.",
          views: "4,410 views",
          href: "/search",
        },
        {
          badge: "Innovation",
          badgeVariant: "primary",
          title: "Sub-Milliwatt Edge Neuromorphic Inference for Autonomous Aerial Inspection",
          meta: "T. Nguyen, M. Haddad · Nov 12, 2026",
          summary: "Event-camera spiking neural networks detect structural micro-fractures at 240 FPS on 40 mW power budgets.",
          views: "3,270 views",
          href: "/search",
        },
      ],
    ],
    specialIssueSlides: [
      [
        {
          badge: "Open for Submissions · Deadline Apr 20, 2027",
          badgeVariant: "accent",
          title: "Verifiable Scientific Reasoning & Foundation Models in Lab Automation",
          meta: "Guest Editors: Prof. M. Okafor (ETH Zurich) & Dr. Y. Sato (Tokyo)",
          cta: "Submit to Special Issue",
          href: "/for-authors",
        },
        {
          badge: "Open for Submissions · Deadline Jun 15, 2027",
          badgeVariant: "accent",
          title: "Green AI: Energy-Optimal Training & Hardware-Aware Compression",
          meta: "Guest Editors: Prof. A. Novak (Prague) & Dr. C. Zhang (Zurich)",
          cta: "Submit to Special Issue",
          href: "/for-authors",
        },
      ],
      [
        {
          badge: "Published Collection · Vol. 10, Supp. 2",
          badgeVariant: "primary",
          title: "Physics-Informed Neural Operators in Fluid & Climate Modeling",
          meta: "15 open-access articles benchmarking operator learning on PDEs.",
          cta: "Browse Collection",
          href: "/search",
        },
        {
          badge: "Published Collection · Vol. 10, Supp. 1",
          badgeVariant: "primary",
          title: "Mechanistic Interpretability of Scientific Foundation Models",
          meta: "11 papers probing sparse autoencoders and circuit attribution.",
          cta: "Browse Collection",
          href: "/search",
        },
      ],
    ],
    aimsScope:
      "publishes foundational algorithms, scalable systems, machine learning theory, and applied AI innovations with mandatory artifact and code reproducibility.",
    indexedIn: "DBLP, DOAJ, Scopus, Web of Science (SCIE), Crossref",
    peerReview: "Double-blind peer review, mandatory GitHub/Zenodo artifact badge, COPE compliant",
    editorInChief: "Prof. Marcus Okafor, PhD",
    editorAffiliation: "Department of Computer Science, ETH Zurich",
    deputyEditors: [
      "Dr. Y. Sato, PhD (Neuro-Symbolic & Formal AI)",
      "Prof. A. Novak, PhD (High-Performance Computing)",
    ],
    boardMembers: 40,
    contactSubtitle: "Direct enquiries for manuscript status, artifact evaluation, and special issue proposals.",
    managingEditor: "Dr. Tariq Al-Mansoor, PhD",
    directSubmission: "Ready to submit your computational & AI paper?",
    guideForAuthorsHref: "/jcsai/about",
  },
  jebls: {
    description:
      "Publishing translational biomedicine, spatial transcriptomics, regenerative cell therapies, and molecular mechanisms of human health and disease.",
    coverTitle: "Emerging Biomedical & Life Sciences",
    coverVolume: "Vol. 18 · No. 12",
    coverDate: "Dec 2026",
    citeScore: "9.2",
    impactFactor: "6.4",
    firstDecision: "24 days",
    acceptanceRate: "18%",
    featuredSubtitle:
      "Peer-reviewed biomedical breakthroughs and life-science studies from Volume 18, Issue 12.",
    articleSlides: [
      [
        {
          badge: "Original Research",
          badgeVariant: "primary",
          title: "Spatial Transcriptomics of Fibrotic Niches in Early Pulmonary Disease",
          meta: "S. Venkataraman, L. K. Sorensen, M. Al-Mansoor · Dec 19, 2026",
          summary:
            "Single-cell spatial mapping across 14 clinical cohorts uncovers profibrotic macrophage signaling trajectories.",
          views: "5,820 views",
          href: "/article/cmy087kp20007u8gg41adw3v4",
        },
        {
          badge: "Cell Therapy",
          badgeVariant: "primary",
          title: "Base-Edited Allogeneic CAR-T Persistence in Solid Tumor Microenvironments",
          meta: "R. Chen, A. Lindqvist, E. Vance · Dec 14, 2026",
          summary:
            "Multiplexed adenine base editing prevents exhaustion and sustains tumor regression in humanized xenografts.",
          views: "6,490 views",
          href: "/search",
        },
        {
          badge: "Systematic Review",
          badgeVariant: "subtle",
          title: "Circulating Tumor DNA Kinetics in Neoadjuvant Precision Oncology",
          meta: "L. Moreau, F. Alverez · Dec 08, 2026",
          summary:
            "Meta-analysis of 32 liquid-biopsy trials demonstrating early minimal residual disease stratification.",
          views: "4,110 views",
          href: "/search",
        },
      ],
      [
        {
          badge: "Organoids",
          badgeVariant: "primary",
          title: "Vascularized iPSC Kidney Organoids Model Diabetic Podocyte Injury",
          meta: "D. Patel, H. Takahashi · Dec 01, 2026",
          summary:
            "Microfluidic perfusion induces glomerular basement membrane maturation for SGLT2 drug screening.",
          views: "3,540 views",
          href: "/search",
        },
        {
          badge: "Microbiome",
          badgeVariant: "subtle",
          title: "Bacteriophage Consortia Restore Mucosal Barrier Integrity Post-Antibiotics",
          meta: "N. Benali, K. Mensah · Nov 23, 2026",
          summary:
            "Targeted lytic phage cocktails selectively suppress pathobiont blooms while preserving commensal butyrate producers.",
          views: "4,890 views",
          href: "/search",
        },
        {
          badge: "Epigenetics",
          badgeVariant: "primary",
          title: "3D Chromatin Looping Dynamics During Cardiac Lineage Reprogramming",
          meta: "P. Mendoza, C. Lindqvist · Nov 15, 2026",
          summary:
            "Hi-C and ATAC-seq time-series reveal enhancer-promoter rewiring within 48 hours of transcription factor induction.",
          views: "3,190 views",
          href: "/search",
        },
      ],
    ],
    specialIssueSlides: [
      [
        {
          badge: "Open for Submissions · Deadline Mar 30, 2027",
          badgeVariant: "accent",
          title: "Spatial Multi-Omics & Precision Biomarker Discovery",
          meta: "Guest Editors: Prof. E. Vance (Boston) & Dr. S. Venkataraman (London)",
          cta: "Submit to Special Issue",
          href: "/jebls/for-authors",
        },
        {
          badge: "Open for Submissions · Deadline May 15, 2027",
          badgeVariant: "accent",
          title: "Next-Generation Gene Editing & Regenerative Cell Therapies",
          meta: "Guest Editors: Dr. R. Chen (Zurich) & Prof. L. K. Sorensen (Copenhagen)",
          cta: "Submit to Special Issue",
          href: "/jebls/for-authors",
        },
      ],
      [
        {
          badge: "Published Collection · Vol. 18, Supp. 2",
          badgeVariant: "primary",
          title: "Human Organoid Models in Infectious Disease",
          meta: "14 peer-reviewed studies examining host-pathogen interactions in 3D tissue models.",
          cta: "Browse Collection",
          href: "/search",
        },
        {
          badge: "Published Collection · Vol. 18, Supp. 1",
          badgeVariant: "primary",
          title: "Precision Cardiology & Biomarker-Guided Trials",
          meta: "12 studies integrating liquid biopsy, imaging, and clinical decision models.",
          cta: "Browse Collection",
          href: "/search",
        },
      ],
    ],
    aimsScope:
      "publishes translational and mechanistic studies across spatial omics, molecular diagnostics, regenerative medicine, immunotherapy, infectious disease, and precision oncology.",
    indexedIn: "PubMed Central, Scopus, Web of Science (SCIE), Embase, Crossref",
    peerReview:
      "Double-blind peer review, ARRIVE & CONSORT guidelines where applicable, COPE-compliant editorial ethics",
    editorInChief: "Prof. Elena Vance, MD, PhD",
    editorAffiliation: "Department of Translational Medicine, Harvard Medical School",
    deputyEditors: [
      "Dr. S. Venkataraman, PhD (Spatial Multi-Omics)",
      "Prof. R. Chen, MD, PhD (Cellular & Gene Therapy)",
    ],
    boardMembers: 42,
    contactSubtitle:
      "Direct enquiries for manuscript status, special issue proposals, and biomedical ethics review.",
    managingEditor: "Dr. Tariq Al-Mansoor, PhD",
    directSubmission: "Ready to submit your biomedical or life-science paper?",
    guideForAuthorsHref: "/jebls/for-authors",
    featuredArticleMatch: "spatial transcriptomics",
  },
  jbmes: {
    description:
      "Advancing empirical scholarship in strategic management, venture ecosystems, organizational resilience, and sustainable corporate governance.",
    coverTitle: "Business & Management",
    coverVolume: "Vol. 9 · No. 4",
    coverDate: "Dec 2026",
    citeScore: "6.4",
    impactFactor: "3.8",
    firstDecision: "27 days",
    acceptanceRate: "21%",
    featuredSubtitle:
      "Empirical management, entrepreneurship, and governance studies from Volume 9, Issue 4.",
    articleSlides: [
      [
        {
          badge: "Venture Strategy",
          badgeVariant: "primary",
          title: "AI-Native Venture Scaling and Capital Efficiency in Emerging Markets",
          meta: "R. Mensah, L. Lindholm, A. Kapoor · Dec 17, 2026",
          summary:
            "Longitudinal panel of 640 Series A startups reveals 2.3x revenue-per-employee gains with modular automation.",
          views: "4,820 views",
          href: "/search",
        },
        {
          badge: "Supply Chains",
          badgeVariant: "primary",
          title: "Scope 3 Carbon Disclosure Mandates and Supplier Decarbonization",
          meta: "M. Weber, S. Tan · Dec 11, 2026",
          summary:
            "Quasi-experimental evidence from European manufacturing procurement contracts across 18 countries.",
          views: "3,640 views",
          href: "/search",
        },
        {
          badge: "Organizational Behavior",
          badgeVariant: "subtle",
          title: "Hybrid Autonomy, Psychological Safety, and R&D Patent Output",
          meta: "C. Alvarez, J. Kwon · Dec 04, 2026",
          summary:
            "Two-year natural experiment across 42 engineering divisions links structured asynchronous rituals to 19% higher citation impact.",
          views: "3,190 views",
          href: "/search",
        },
      ],
      [
        {
          badge: "Corporate Governance",
          badgeVariant: "primary",
          title: "Board Cybersecurity Expertise and Post-Breach Valuation Recovery",
          meta: "H. Al-Sayed, D. Brooks · Nov 24, 2026",
          summary:
            "Firms with dedicated technical audit committees recover abnormal equity losses 44% faster.",
          views: "2,780 views",
          href: "/search",
        },
        {
          badge: "Entrepreneurship",
          badgeVariant: "subtle",
          title: "University Spinouts and Sovereign Deep-Tech Co-Investment Funds",
          meta: "E. Lindqvist, P. Osei · Nov 15, 2026",
          summary:
            "Comparing IP licensing models across Nordic and Commonwealth research universities.",
          views: "2,540 views",
          href: "/search",
        },
        {
          badge: "FinTech & SMEs",
          badgeVariant: "primary",
          title: "Open-Banking Cashflow Underwriting for Women-Led Micro-Enterprises",
          meta: "N. Adeyemi, T. Rossi · Nov 07, 2026",
          summary:
            "Alternative credit scoring expands working-capital access by 31% without elevating default rates.",
          views: "2,910 views",
          href: "/search",
        },
      ],
    ],
    specialIssueSlides: [
      [
        {
          badge: "Open for Submissions · Deadline May 15, 2027",
          badgeVariant: "accent",
          title: "Circular Economy Business Models & Industrial Symbiosis",
          meta: "Guest Editors: Prof. M. Weber (St. Gallen) & Dr. R. Mensah (Accra)",
          cta: "Submit to Special Issue",
          href: "/jbmes/for-authors",
        },
        {
          badge: "Open for Submissions · Deadline Jul 10, 2027",
          badgeVariant: "accent",
          title: "Human-AI Collaboration in Strategic Decision-Making",
          meta: "Guest Editors: Prof. C. Alvarez (INSEAD) & Dr. J. Kwon (Seoul)",
          cta: "Submit to Special Issue",
          href: "/jbmes/for-authors",
        },
      ],
      [
        {
          badge: "Published Collection · Vol. 9, Supp. 2",
          badgeVariant: "primary",
          title: "Resilient Global Value Chains in Geopolitical Transition",
          meta: "12 empirical studies on nearshoring, dual-sourcing, and supplier finance.",
          cta: "Browse Collection",
          href: "/search",
        },
        {
          badge: "Published Collection · Vol. 9, Supp. 1",
          badgeVariant: "primary",
          title: "Inclusive Entrepreneurship & Micro-Venture Ecosystems",
          meta: "10 papers examining digital platforms and rural founder networks.",
          cta: "Browse Collection",
          href: "/search",
        },
      ],
    ],
    aimsScope:
      "publishes rigorous quantitative, qualitative, and mixed-methods research across strategic management, entrepreneurship, corporate governance, operations, and sustainable business innovation.",
    indexedIn: "Scopus, Web of Science (ESCI), DOAJ, RePEc, Crossref",
    peerReview:
      "Double-blind peer review, replication data policy, COPE-compliant editorial ethics",
    editorInChief: "Prof. Richard Mensah, PhD",
    editorAffiliation: "London Business School, United Kingdom",
    deputyEditors: [
      "Prof. M. Weber, PhD (Supply Chain & ESG)",
      "Dr. C. Alvarez, PhD (Entrepreneurship & Strategy)",
    ],
    boardMembers: 32,
    contactSubtitle:
      "Direct enquiries for manuscript status, replication packages, and special issue proposals.",
    managingEditor: "Dr. Hannah Lindholm, PhD",
    directSubmission: "Ready to submit your business & management paper?",
    guideForAuthorsHref: "/jbmes/for-authors",
    featuredArticleMatch: "ai-native venture scaling",
  },
  kjsshd: {
    description:
      "Interdisciplinary scholarship on global development, public policy, digital humanities, urban sociology, and cultural heritage.",
    coverTitle: "Social Sciences, Humanities & Development",
    coverVolume: "Vol. 11 · No. 4",
    coverDate: "Dec 2026",
    citeScore: "5.8",
    impactFactor: "3.4",
    firstDecision: "29 days",
    acceptanceRate: "23%",
    featuredSubtitle:
      "Peer-reviewed social policy, humanities, and development studies from Volume 11, Issue 4.",
    articleSlides: [
      [
        {
          badge: "Urban Policy",
          badgeVariant: "primary",
          title: "Climate-Resilient Informal Settlement Upgrading in Coastal Megacities",
          meta: "A. Diallo, M. Santos, K. Lim · Dec 16, 2026",
          summary:
            "Comparative ethnography across Lagos, Manila, and Recife demonstrates how community land trusts cut flood displacement by 52%.",
          views: "4,110 views",
          href: "/search",
        },
        {
          badge: "Digital Humanities",
          badgeVariant: "primary",
          title: "Archival NLP for Endangered West African Manuscript Collections",
          meta: "F. Traore, H. Bamidele · Dec 09, 2026",
          summary:
            "Multispectral digitization and low-resource OCR index 18,000 Ajami folios with community-governed access protocols.",
          views: "3,480 views",
          href: "/search",
        },
        {
          badge: "Development Economics",
          badgeVariant: "subtle",
          title: "Mobile Cash Transfers and Secondary School Retention for Adolescent Girls",
          meta: "P. Rao, L. Mwangi · Dec 02, 2026",
          summary:
            "Five-year randomized evaluation across 140 rural districts shows sustained 14-percentage-point graduation gains.",
          views: "3,920 views",
          href: "/search",
        },
      ],
      [
        {
          badge: "Public Governance",
          badgeVariant: "primary",
          title: "Participatory Municipal Budgeting and Civic Trust in Post-Industrial Towns",
          meta: "E. Kowalski, B. Moreau · Nov 23, 2026",
          summary:
            "Deliberative citizens' assemblies increase local infrastructure satisfaction scores by 28%.",
          views: "2,640 views",
          href: "/search",
        },
        {
          badge: "Cultural Heritage",
          badgeVariant: "subtle",
          title: "Indigenous Knowledge Sovereignty in Climate Adaptation Planning",
          meta: "T. Whiu, S. Morales · Nov 14, 2026",
          summary:
            "Co-governance frameworks across Aotearoa and Andean watersheds bridge customary law and statutory policy.",
          views: "3,050 views",
          href: "/search",
        },
        {
          badge: "Sociology",
          badgeVariant: "primary",
          title: "Algorithmic Gig Work, Social Protection, and Collective Bargaining",
          meta: "J. Rossi, C. Mensah · Nov 06, 2026",
          summary:
            "Cross-national survey of 4,200 platform couriers examines portable benefits and algorithmic transparency.",
          views: "2,890 views",
          href: "/search",
        },
      ],
    ],
    specialIssueSlides: [
      [
        {
          badge: "Open for Submissions · Deadline May 25, 2027",
          badgeVariant: "accent",
          title: "Just Energy Transitions in the Global South: Social & Labor Equity",
          meta: "Guest Editors: Prof. A. Diallo (Dakar) & Dr. P. Rao (New Delhi)",
          cta: "Submit to Special Issue",
          href: "/kjsshd/for-authors",
        },
        {
          badge: "Open for Submissions · Deadline Jul 20, 2027",
          badgeVariant: "accent",
          title: "Digital Public Infrastructure & Democratic Accountability",
          meta: "Guest Editors: Prof. E. Kowalski (Warsaw) & Dr. F. Traore (Bamako)",
          cta: "Submit to Special Issue",
          href: "/kjsshd/for-authors",
        },
      ],
      [
        {
          badge: "Published Collection · Vol. 11, Supp. 2",
          badgeVariant: "primary",
          title: "Migration, Remittances, and Urban Care Economies",
          meta: "14 open-access articles examining transnational household resilience.",
          cta: "Browse Collection",
          href: "/search",
        },
        {
          badge: "Published Collection · Vol. 11, Supp. 1",
          badgeVariant: "primary",
          title: "Decolonizing Heritage Archives & Community Museums",
          meta: "10 papers on restitution, digital repatriation, and oral history.",
          cta: "Browse Collection",
          href: "/search",
        },
      ],
    ],
    aimsScope:
      "publishes theoretical and empirical work across sociology, development studies, public policy, anthropology, history, and digital humanities.",
    indexedIn: "Scopus, Web of Science (SSCI), DOAJ, IBSS, Crossref",
    peerReview:
      "Double-blind peer review, ethical fieldwork & IRB compliance, COPE member",
    editorInChief: "Prof. Aminata Diallo, PhD",
    editorAffiliation: "London School of Economics, United Kingdom",
    deputyEditors: [
      "Prof. P. Rao, PhD (Development Economics)",
      "Dr. F. Traore, PhD (Digital Humanities & Archives)",
    ],
    boardMembers: 36,
    contactSubtitle:
      "Direct enquiries for manuscript status, ethics clearance, and special issue proposals.",
    managingEditor: "Dr. Beatriz Moreau, PhD",
    directSubmission: "Ready to submit your social sciences & development paper?",
    guideForAuthorsHref: "/kjsshd/for-authors",
    featuredArticleMatch: "climate-resilient informal settlement",
  },
  apes: {
    description:
      "Publishing high-resolution climate dynamics, atmospheric physics, hydrological modeling, geophysics, and environmental remediation chemistry.",
    coverTitle: "Physical & Environmental Sciences",
    coverVolume: "Vol. 15 · No. 6",
    coverDate: "Dec 2026",
    citeScore: "8.1",
    impactFactor: "4.7",
    firstDecision: "24 days",
    acceptanceRate: "19%",
    featuredSubtitle:
      "Peer-reviewed earth, atmospheric, and physical science studies from Volume 15, Issue 6.",
    articleSlides: [
      [
        {
          badge: "Cryosphere Physics",
          badgeVariant: "primary",
          title: "Sub-Kilometer Basal Melt Parameterization for West Antarctic Ice Shelves",
          meta: "S. Lindberg, K. Sato, R. Nair · Dec 18, 2026",
          summary:
            "Coupled ocean-plume eddy resolving simulations reduce sea-level projection uncertainty by 26% through 2100.",
          views: "5,190 views",
          href: "/search",
        },
        {
          badge: "Environmental Chemistry",
          badgeVariant: "primary",
          title: "Photocatalytic Mineralization of Legacy PFAS in Municipal Groundwater",
          meta: "M. Alvarez, T. Becker · Dec 10, 2026",
          summary:
            "Bismuth-doped titanate membranes achieve 99.2% defluorination under solar UV irradiation in continuous flow.",
          views: "4,470 views",
          href: "/search",
        },
        {
          badge: "Atmospheric Physics",
          badgeVariant: "subtle",
          title: "Aerosol-Cloud Microphysics in Monsoon Convection Over South Asia",
          meta: "D. Chakraborty, H. Jansen · Dec 03, 2026",
          summary:
            "Lidar-radar aircraft campaigns quantify black-carbon invigoration of extreme rainfall events.",
          views: "3,840 views",
          href: "/search",
        },
      ],
      [
        {
          badge: "Hydrology",
          badgeVariant: "primary",
          title: "GRACE-FO Gravimetry Reveals Aquifer Depletion Recovery Under Managed Recharge",
          meta: "L. Morales, P. Novak · Nov 25, 2026",
          summary:
            "Ten-year satellite mass-balance time series tracks 4.1 km³ groundwater stabilization in semi-arid basins.",
          views: "3,120 views",
          href: "/search",
        },
        {
          badge: "Geophysics",
          badgeVariant: "subtle",
          title: "Distributed Acoustic Sensing for Urban Seismic Microzonation",
          meta: "G. Conti, Y. Watanabe · Nov 16, 2026",
          summary:
            "Dark-fiber telecom arrays map shallow shear-wave velocity at 5-meter spatial resolution.",
          views: "2,980 views",
          href: "/search",
        },
        {
          badge: "Oceanography",
          badgeVariant: "primary",
          title: "Deep-Ocean Alkalinity Enhancement: Carbonate Chemistry & Plume Dispersion",
          meta: "C. Vance, M. Haddad · Nov 08, 2026",
          summary:
            "Mesocosm and coastal tracer experiments constrain CO₂ drawdown efficiency and benthic pH thresholds.",
          views: "3,410 views",
          href: "/search",
        },
      ],
    ],
    specialIssueSlides: [
      [
        {
          badge: "Open for Submissions · Deadline Apr 30, 2027",
          badgeVariant: "accent",
          title: "Extreme Compound Weather Events & Sub-Seasonal Attribution",
          meta: "Guest Editors: Prof. S. Lindberg (Stockholm) & Dr. D. Chakraborty (Pune)",
          cta: "Submit to Special Issue",
          href: "/apes/for-authors",
        },
        {
          badge: "Open for Submissions · Deadline Jun 25, 2027",
          badgeVariant: "accent",
          title: "Next-Generation Carbon Capture & Geological Storage Verification",
          meta: "Guest Editors: Prof. M. Alvarez (Madrid) & Dr. G. Conti (Bologna)",
          cta: "Submit to Special Issue",
          href: "/apes/for-authors",
        },
      ],
      [
        {
          badge: "Published Collection · Vol. 15, Supp. 2",
          badgeVariant: "primary",
          title: "Alpine Permafrost Thaw & Slope Hazard Monitoring",
          meta: "13 open-access articles combining InSAR and borehole thermometry.",
          cta: "Browse Collection",
          href: "/search",
        },
        {
          badge: "Published Collection · Vol. 15, Supp. 1",
          badgeVariant: "primary",
          title: "Microplastics Transport in Estuarine & Coastal Sediments",
          meta: "11 papers quantifying polymer flux and benthic bioaccumulation.",
          cta: "Browse Collection",
          href: "/search",
        },
      ],
    ],
    aimsScope:
      "publishes foundational and applied research in atmospheric physics, climate modeling, geophysics, hydrology, oceanography, and environmental remediation chemistry.",
    indexedIn: "Scopus, Web of Science (SCIE), GEOBASE, DOAJ, Crossref",
    peerReview:
      "FAIR geospatial & model code archiving, data availability statement required, COPE compliant",
    editorInChief: "Prof. Sven Lindberg, PhD",
    editorAffiliation: "Stockholm University, Sweden",
    deputyEditors: [
      "Prof. M. Alvarez, PhD (Environmental Chemistry)",
      "Dr. K. Sato, PhD (Climate & Cryosphere Modeling)",
    ],
    boardMembers: 38,
    contactSubtitle:
      "Direct enquiries for manuscript status, dataset archiving, and special issue proposals.",
    managingEditor: "Dr. Lukas Jansen, PhD",
    directSubmission: "Ready to submit your physical & environmental paper?",
    guideForAuthorsHref: "/apes/for-authors",
    featuredArticleMatch: "sub-kilometer basal melt",
  },
  aafsri: {
    description:
      "Advancing climate-smart agronomy, precision agriculture, resilient food supply chains, soil microbiome science, and rural bioeconomy policy.",
    coverTitle: "Agri-Food Systems & Rural Innovation",
    coverVolume: "Vol. 8 · No. 4",
    coverDate: "Dec 2026",
    citeScore: "7.1",
    impactFactor: "4.2",
    firstDecision: "26 days",
    acceptanceRate: "22%",
    featuredSubtitle:
      "Peer-reviewed agronomy, food systems, and rural innovation research from Volume 8, Issue 4.",
    articleSlides: [
      [
        {
          badge: "Precision Agronomy",
          badgeVariant: "primary",
          title: "Hyperspectral Drone Imaging for Early Nitrogen Stress Detection in Maize",
          meta: "K. Osei, M. Van Der Berg, R. Silva · Dec 15, 2026",
          summary:
            "Variable-rate side-dressing guided by UAV reflectance reduces synthetic fertilizer runoff by 34% without yield loss.",
          views: "4,390 views",
          href: "/search",
        },
        {
          badge: "Post-Harvest Tech",
          badgeVariant: "primary",
          title: "Solar-Powered Phase-Change Cold Storage for Smallholder Horticulture",
          meta: "N. Kamau, A. Patel · Dec 08, 2026",
          summary:
            "Off-grid cooperative hubs in Rift Valley cut post-harvest tomato spoilage from 38% to 7%.",
          views: "3,760 views",
          href: "/search",
        },
        {
          badge: "Soil Microbiome",
          badgeVariant: "subtle",
          title: "Biochar-Inoculated Legume Intercropping Restores Degraded Sahelian Soils",
          meta: "I. Diop, L. Moreau · Dec 01, 2026",
          summary:
            "Four-season field trials show 29% higher soil organic carbon and improved millet drought tolerance.",
          views: "3,290 views",
          href: "/search",
        },
      ],
      [
        {
          badge: "Rural Bioeconomy",
          badgeVariant: "primary",
          title: "Valorizing Cassava Peel Waste into Biodegradable Mulch Films",
          meta: "O. Adeola, S. Kim · Nov 22, 2026",
          summary:
            "Starch-lignin composite films degrade completely within 90 days while suppressing weeds by 82%.",
          views: "2,850 views",
          href: "/search",
        },
        {
          badge: "Food Security",
          badgeVariant: "subtle",
          title: "Digital Extension Advisories and Climate-Resilient Seed Adoption",
          meta: "P. Subramanian, E. Banda · Nov 13, 2026",
          summary:
            "Localized voice-message weather alerts raise drought-tolerant sorghum adoption by 24%.",
          views: "2,610 views",
          href: "/search",
        },
        {
          badge: "Water Systems",
          badgeVariant: "primary",
          title: "Solar Drip Irrigation Cooperatives and Groundwater Governance",
          meta: "R. Fernandez, T. Nguyen · Nov 04, 2026",
          summary:
            "Smart flow-metering tariffs prevent rebound extraction in community-managed irrigation districts.",
          views: "2,940 views",
          href: "/search",
        },
      ],
    ],
    specialIssueSlides: [
      [
        {
          badge: "Open for Submissions · Deadline May 10, 2027",
          badgeVariant: "accent",
          title: "Regenerative Agroforestry & Carbon Credit Integrity for Smallholders",
          meta: "Guest Editors: Prof. K. Osei (Kumasi) & Dr. N. Kamau (Nairobi)",
          cta: "Submit to Special Issue",
          href: "/aafsri/for-authors",
        },
        {
          badge: "Open for Submissions · Deadline Jul 05, 2027",
          badgeVariant: "accent",
          title: "Zero-Loss Cold Chains & Rural Bio-Circular Economies",
          meta: "Guest Editors: Prof. M. Van Der Berg (Wageningen) & Dr. A. Patel (Anand)",
          cta: "Submit to Special Issue",
          href: "/aafsri/for-authors",
        },
      ],
      [
        {
          badge: "Published Collection · Vol. 8, Supp. 2",
          badgeVariant: "primary",
          title: "Drone & Satellite Phenotyping for Climate-Resilient Cereals",
          meta: "12 open-access papers on high-throughput field phenotyping.",
          cta: "Browse Collection",
          href: "/search",
        },
        {
          badge: "Published Collection · Vol. 8, Supp. 1",
          badgeVariant: "primary",
          title: "Youth Agri-Preneurship & Digital Rural Cooperatives",
          meta: "9 studies on mobile marketplaces and cooperative credit models.",
          cta: "Browse Collection",
          href: "/search",
        },
      ],
    ],
    aimsScope:
      "publishes interdisciplinary research spanning agronomy, food systems engineering, soil health, agricultural economics, and rural technology adoption.",
    indexedIn: "Scopus, CAB Abstracts, AGRIS, DOAJ, Crossref",
    peerReview:
      "Double-blind peer review, open field-trial data, COPE compliant",
    editorInChief: "Prof. Kwame Osei, PhD",
    editorAffiliation: "Wageningen University & Research, Netherlands",
    deputyEditors: [
      "Dr. N. Kamau, PhD (Post-Harvest & Cold Chains)",
      "Prof. M. Van Der Berg, PhD (Precision Agronomy)",
    ],
    boardMembers: 30,
    contactSubtitle:
      "Direct enquiries for manuscript status, field-trial data, and special issue proposals.",
    managingEditor: "Dr. Isaac Diop, PhD",
    directSubmission: "Ready to submit your agri-food & rural innovation paper?",
    guideForAuthorsHref: "/aafsri/for-authors",
    featuredArticleMatch: "hyperspectral drone imaging",
  },
};
