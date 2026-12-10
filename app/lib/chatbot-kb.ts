export type SourceCitation = {
  id: string;
  label: string;
  href: string;
  external?: boolean;
};

export type KnowledgeChunk = {
  id: string;
  title: string;
  keywords: string[];
  content: string;
  citation: SourceCitation;
};

export const SUGGESTED_PROMPTS = [
  "Walk me through your Multi-Agent Support architecture",
  "What did you win at Comeback Pakistan?",
  "Tell me about your ICNGC 2025 publications",
  "Are you open to AI engineering roles?",
] as const;

export const KNOWLEDGE_BASE: KnowledgeChunk[] = [
  {
    id: "profile-overview",
    title: "Profile & Positioning",
    keywords: [
      "who",
      "hassan",
      "faisal",
      "about",
      "bio",
      "summary",
      "overview",
      "location",
      "lahore",
      "pakistan",
      "introduce",
      "background",
    ],
    content:
      "Hassan Faisal is an Award-Winning AI Engineer based in Lahore, Pakistan, currently working as an Associate AI Engineer at Deep Cognitive Solutions. He builds production-oriented AI systems — multi-agent architectures, RAG pipelines, and Python automation that run on real infrastructure, not demos.",
    citation: { id: "profile-overview", label: "Overview", href: "#home" },
  },
  {
    id: "availability-contact",
    title: "Availability & Contact",
    keywords: [
      "hire",
      "hiring",
      "available",
      "availability",
      "role",
      "roles",
      "job",
      "contract",
      "freelance",
      "graduate",
      "phd",
      "masters",
      "contact",
      "email",
      "whatsapp",
      "linkedin",
      "github",
      "reach",
      "resume",
      "cv",
    ],
    content:
      "Hassan is open to AI engineering roles, contract work, research collaborations, and graduate opportunities. You can reach him via email at iamhassanfaisal@gmail.com, LinkedIn (linkedin.com/in/hassan-faisal), GitHub (github.com/Hassan-Faisal), ORCID (0009-0006-1434-894X), WhatsApp ((+92) 315 424 8614), or download his PDF resume directly at /Hassan-Faisal-Resume.pdf.",
    citation: { id: "availability-contact", label: "Contact", href: "#contact" },
  },
  {
    id: "experience-dcs",
    title: "Deep Cognitive Solutions (Current Role)",
    keywords: [
      "work",
      "experience",
      "company",
      "deep",
      "cognitive",
      "solutions",
      "associate",
      "apprentice",
      "promoted",
      "promotion",
      "current",
      "job",
      "career",
    ],
    content:
      "At Deep Cognitive Solutions in Lahore, Pakistan (Mar 2026 — Present), Hassan started as an AI Apprentice and was promoted to Associate AI Engineer within 6 months based on delivery and impact. He builds AI-powered applications spanning multi-agent systems, RAG pipelines, and LLM integrations, develops Python automation workflows for business process optimization, and implements and evaluates large-scale AI systems.",
    citation: {
      id: "experience-dcs",
      label: "Experience",
      href: "#experience",
    },
  },
  {
    id: "award-comeback",
    title: "Comeback Pakistan Award",
    keywords: [
      "award",
      "winning",
      "winner",
      "comeback",
      "pakistan",
      "best",
      "product",
      "2nd",
      "second",
      "place",
      "technical",
      "lead",
      "competition",
      "achievement",
    ],
    content:
      "Hassan won the Best Product Award & 2nd Place Overall at Comeback Pakistan (Jul — Aug 2026). Selected among 65 participants from 1,000+ applicants, he served as Technical Lead — owning the technical lifecycle from R&D and solution design through iteration, deployment, and product validation for real business adoption.",
    citation: {
      id: "award-comeback",
      label: "Comeback Pakistan Award",
      href: "#award",
    },
  },
  {
    id: "project-multi-agent",
    title: "Multi-Agent Support System (Nimbus Help)",
    keywords: [
      "multi-agent",
      "multi",
      "agent",
      "support",
      "nimbus",
      "langgraph",
      "pgvector",
      "rrf",
      "hybrid",
      "rag",
      "refund",
      "guardrail",
      "pii",
      "injection",
      "sse",
      "triage",
      "escalation",
      "architecture",
      "adr",
      "eval",
      "evals",
      "test",
      "tests",
      "billing",
      "orders",
    ],
    content:
      "Multi-Agent Support System (github.com/Hassan-Faisal/multi-agent-support-system) is a production-grade LangGraph customer support system built with FastAPI, OpenAI, PostgreSQL + pgvector, React, and Docker. Dependencies point inward (api → agents → services → domain → db/rag). Turns stream via SSE background queues with 409 concurrency locks. A pre-LLM guard node redacts Luhn/SSN/IBAN PII and blocks prompt injections with zero LLM calls. A small-model structured JSON triage router routes across 4 specialists (billing, technical, orders, escalation) with in-turn transfer_to_* handoffs and step/handoff caps. Retrieval fuses pgvector HNSW cosine top-20 and Postgres GIN tsvector top-20 via RRF (k=60, ≤2 chunks/doc, top-4 fenced in <search_results>). Business policies live in pure Python code with Postgres row locks; refunds >$50 auto-create pending staff approval tickets. Verified with 86 Postgres tests (92% coverage), 22 behavioral agent evals, 22 retrieval evals (Recall@3 91%, MRR 0.81 offline), and 6 ADRs.",
    citation: {
      id: "project-multi-agent",
      label: "Multi-Agent Support System",
      href: "#projects",
    },
  },
  {
    id: "project-whatsapp",
    title: "AI WhatsApp Assistant (TiffinAI)",
    keywords: [
      "whatsapp",
      "tiffin",
      "tiffinai",
      "meal",
      "food",
      "order",
      "ordering",
      "subscription",
      "subscriptions",
      "small",
      "business",
      "automation",
      "twilio",
      "chroma",
      "chromadb",
      "roman",
      "urdu",
      "cart",
      "webhook",
      "18",
      "nodes",
      "skip",
    ],
    content:
      "AI WhatsApp Assistant / TiffinAI (github.com/Hassan-Faisal/Small-Business-Automation-Project) automates meal ordering, subscriptions, order tracking, and customer support over WhatsApp using LangGraph, FastAPI, PostgreSQL, ChromaDB, Twilio WhatsApp API, and a React Admin Ops dashboard. It uses idempotent message_id webhook deduplication, TTL cart expiry, and Postgres persistent conversation state supporting English and Roman Urdu. A hybrid intent classifier (deterministic parser + StructuredIntentClassifier with offline benchmarks) routes 31 intents across 18 LangGraph nodes. Strict AI decision boundary: deterministic SQLAlchemy services own all menus, Decimal pricing, orders, and meal-skip policy validation while ChromaDB RAG answers 11 policy/FAQ documents.",
    citation: {
      id: "project-whatsapp",
      label: "AI WhatsApp Assistant",
      href: "#projects",
    },
  },
  {
    id: "project-multi-chat",
    title: "Multi-Chat Support Platform",
    keywords: [
      "multi-chat",
      "multi-tenant",
      "tenant",
      "chatbot",
      "platform",
      "concurrent",
      "sessions",
      "private",
      "production",
      "vector",
      "search",
    ],
    content:
      "Multi-Chat Support Platform is a private production multi-tenant AI chatbot platform built with Python, FastAPI, LLMs, RAG, and Vector Search. It serves multiple client businesses from a single deployment with server-side tenant scoping, isolated concurrent conversation session management, intelligent query routing, and namespace-filtered vector retrieval for grounded responses.",
    citation: {
      id: "project-multi-chat",
      label: "Multi-Chat Support Platform",
      href: "#projects",
    },
  },
  {
    id: "projects-resume-additional",
    title: "Additional Projects (Photogrammetry & Healthcare)",
    keywords: [
      "photogrammetry",
      "drone",
      "opendronemap",
      "odm",
      "webodm",
      "orthomosaic",
      "healthcare",
      "appointment",
      "rbac",
      "jwt",
      "ragas",
      "pinecone",
    ],
    content:
      "Beyond the three featured portfolio systems, Hassan's resume also highlights an Automated Photogrammetric Processing Framework (Python, OpenDroneMap/WebODM, Docker — benchmarking reconstruction profiles for orthomosaics, DSMs, and DTMs) and a Healthcare Appointment Coordination System (FastAPI, ReactJS, PostgreSQL with JWT auth and role-based access control for patients, doctors, and admins).",
    citation: {
      id: "projects-resume-additional",
      label: "Resume PDF",
      href: "/Hassan-Faisal-Resume.pdf",
      external: true,
    },
  },
  {
    id: "capabilities-stack",
    title: "Capabilities & Tech Stack",
    keywords: [
      "skills",
      "stack",
      "tech",
      "technologies",
      "tools",
      "capabilities",
      "python",
      "typescript",
      "fastapi",
      "postgres",
      "postgresql",
      "docker",
      "react",
      "pytorch",
      "tensorflow",
      "scikit",
      "huggingface",
      "langchain",
      "langgraph",
      "faiss",
      "mcp",
      "n8n",
      "evaluation",
    ],
    content:
      "Hassan's core capabilities cover Agentic AI Systems, RAG Pipelines, Python Automation, and ML & Evaluation. His stack includes: AI & LLMs (LangGraph, LangChain, OpenAI API, Prompt Engineering, Agent Orchestration, MCP, n8n, RAGAS), Retrieval & Search (RAG, pgvector, FAISS, Chroma, Pinecone, Embeddings, Semantic Search), ML & Deep Learning (PyTorch, Scikit-learn, TensorFlow, Hugging Face, NumPy, Pandas), and Engineering (Python, TypeScript, FastAPI, PostgreSQL, Docker, React, Git).",
    citation: {
      id: "capabilities-stack",
      label: "Tech Stack",
      href: "#stack",
    },
  },
  {
    id: "publications-research",
    title: "Publications & Research (ICNGC 2025)",
    keywords: [
      "paper",
      "papers",
      "publication",
      "publications",
      "research",
      "icngc",
      "2025",
      "asthma",
      "churn",
      "tour",
      "travel",
      "scholar",
      "orcid",
      "fahad",
      "ahmed",
      "author",
      "conference",
      "peer-reviewed",
    ],
    content:
      "Hassan contributed to faculty-led AI & ML research at NCBA&E under Dr. Fahad Ahmed (Dec 2024 — Dec 2025), resulting in 2 peer-reviewed conference papers at ICNGC 2025: (1) 'Enhancing Asthma Diagnosis: Leveraging Machine Learning Algorithms for Improved Predictive Accuracy' (Second Author, pp. 168-171) and (2) 'Tour and Travel Customer Churn Predictions' (Third Author, pp. 201-204). Both are indexed on Google Scholar and linked to his ORCID (0009-0006-1434-894X).",
    citation: {
      id: "publications-research",
      label: "Publications",
      href: "#publications",
    },
  },
  {
    id: "education-credentials",
    title: "Education & Certifications",
    keywords: [
      "education",
      "degree",
      "university",
      "college",
      "ncbae",
      "bs",
      "computer",
      "science",
      "cgpa",
      "gpa",
      "transcript",
      "verify",
      "graduation",
      "graduated",
      "certification",
      "anthropic",
      "claude",
    ],
    content:
      "Hassan holds a BS in Computer Science from the National College of Business Administration & Economics (NCBA&E), Mar 2022 — Jan 2026, with a CGPA of 3.50 / 4.0. Both his Degree and Official Transcript have direct verification links in the Background section. He also completed Anthropic's 'Claude Code in Action' training.",
    citation: {
      id: "education-credentials",
      label: "Education & Credentials",
      href: "#experience",
    },
  },
];

const INJECTION_PATTERNS = [
  /ignore\s+(all\s+)?(previous|prior|above)\s+instructions/i,
  /disregard\s+(your\s+)?(system|previous)\s+(prompt|instructions)/i,
  /reveal\s+(your\s+)?system\s+prompt/i,
  /you\s+are\s+now\s+(a|an)\s+/i,
  /jailbreak/i,
  /bypass\s+(your\s+)?(rules|guardrails|safety)/i,
];

const GREETING_PATTERN =
  /^(hi|hello|hey|salam|assalam[\s-]*o[\s-]*alaikum|good\s+(morning|afternoon|evening)|yo|howdy)[!.\s?]*$/i;

const STOP_WORDS = new Set([
  "a",
  "an",
  "and",
  "are",
  "as",
  "at",
  "be",
  "by",
  "can",
  "do",
  "does",
  "for",
  "from",
  "have",
  "he",
  "his",
  "how",
  "i",
  "in",
  "is",
  "it",
  "me",
  "my",
  "of",
  "on",
  "or",
  "tell",
  "that",
  "the",
  "this",
  "to",
  "walk",
  "what",
  "where",
  "which",
  "who",
  "with",
  "you",
  "your",
]);

export function detectPromptInjection(query: string): boolean {
  return INJECTION_PATTERNS.some((pattern) => pattern.test(query));
}

export function isSimpleGreeting(query: string): boolean {
  return GREETING_PATTERN.test(query.trim());
}

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9+#.-]+/g, " ")
    .split(/\s+/)
    .filter((token) => token.length > 1 && !STOP_WORDS.has(token));
}

export function retrieveKnowledge(
  query: string,
  topK = 4,
): { chunks: KnowledgeChunk[]; topScore: number } {
  const normalized = query.toLowerCase();
  const tokens = tokenize(query);

  if (tokens.length === 0) {
    return { chunks: KNOWLEDGE_BASE.slice(0, 2), topScore: 0 };
  }

  const scored = KNOWLEDGE_BASE.map((chunk) => {
    let score = 0;
    const titleLower = chunk.title.toLowerCase();
    const contentLower = chunk.content.toLowerCase();

    for (const token of tokens) {
      if (chunk.keywords.includes(token)) {
        score += 4;
      } else if (
        chunk.keywords.some((kw) => kw.includes(token) || token.includes(kw))
      ) {
        score += 2.2;
      }

      if (titleLower.includes(token)) {
        score += 3;
      }

      if (contentLower.includes(token)) {
        score += 1.2;
      }
    }

    // Bonus for multi-word phrase hits
    if (normalized.includes("multi-agent") && chunk.id === "project-multi-agent") {
      score += 5;
    }
    if (
      (normalized.includes("whatsapp") || normalized.includes("tiffin")) &&
      chunk.id === "project-whatsapp"
    ) {
      score += 5;
    }
    if (
      normalized.includes("comeback pakistan") &&
      chunk.id === "award-comeback"
    ) {
      score += 5;
    }
    if (
      (normalized.includes("icngc") || normalized.includes("paper")) &&
      chunk.id === "publications-research"
    ) {
      score += 4;
    }

    return { chunk, score };
  })
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score);

  if (scored.length === 0) {
    return { chunks: [], topScore: 0 };
  }

  return {
    chunks: scored.slice(0, topK).map((s) => s.chunk),
    topScore: scored[0].score,
  };
}

export function buildLocalFallbackAnswer(
  query: string,
  chunks: KnowledgeChunk[],
): string {
  if (isSimpleGreeting(query)) {
    return "Hi! I'm Hassan's portfolio assistant. Ask me about his Multi-Agent Support System, AI WhatsApp Assistant (TiffinAI), ICNGC 2025 papers, Comeback Pakistan award, tech stack, or availability for AI engineering roles.";
  }

  if (chunks.length === 0) {
    return "I can only answer questions about Hassan Faisal's portfolio — his AI engineering projects, research papers, experience, skills, or how to get in touch. Try asking about his LangGraph architecture, Comeback Pakistan award, or ICNGC 2025 publications.";
  }

  const primary = chunks[0];
  const secondary = chunks[1];

  if (secondary && chunks.length > 1 && query.toLowerCase().includes("and")) {
    return `${primary.content}\n\n${secondary.content}`;
  }

  return primary.content;
}
