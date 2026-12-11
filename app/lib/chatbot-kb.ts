import { profile } from "./profile";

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
  "Who is Hassan and what does he build?",
  "Schedule a quick meet with Hassan",
  "Walk me through your Multi-Agent Support architecture",
  "What did you win at Comeback Pakistan?",
] as const;

export const KNOWLEDGE_BASE: KnowledgeChunk[] = [
  {
    id: "profile-overview",
    title: "Who Hassan Is & Engineering Philosophy",
    keywords: [
      "who",
      "hassan",
      "faisal",
      "about",
      "yourself",
      "bio",
      "summary",
      "overview",
      "location",
      "lahore",
      "pakistan",
      "introduce",
      "background",
      "mindset",
      "philosophy",
      "why",
      "standout",
      "strength",
      "strengths",
      "what",
      "do",
      "build",
    ],
    content:
      "Hassan Faisal is an Award-Winning AI Engineer based in Lahore, Pakistan, currently serving as an Associate AI Engineer at Deep Cognitive Solutions. He is known for building AI systems that hold up in production — combining LangGraph multi-agent orchestration, hybrid RAG pipelines, deterministic business guardrails, and measurable evaluation suites rather than fragile prompt demos. Promoted from AI Apprentice within 6 months, winner of Best Product & 2nd Place Overall at Comeback Pakistan (selected among 65 of 1,000+ applicants as Technical Lead), and co-author of 2 peer-reviewed ICNGC 2025 ML conference papers.",
    citation: { id: "profile-overview", label: "Overview", href: "#home" },
  },
  {
    id: "collaboration-hiring",
    title: "Working With Hassan, Hiring & Consulting",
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
      "project",
      "projects",
      "client",
      "business",
      "startup",
      "team",
      "collaborate",
      "collaboration",
      "graduate",
      "phd",
      "masters",
      "help",
      "build",
      "service",
      "services",
      "consult",
      "consulting",
      "resume",
      "cv",
    ],
    content:
      `Hassan is open to full-time AI engineering roles, freelance/contract AI builds, research collaborations, and graduate opportunities. Teams and founders work with him to architect multi-agent customer support or internal assistants, production RAG pipelines with citations and evaluation, WhatsApp/business workflow automation, and ML modeling/evaluation systems. You can book a quick talk directly here, email ${profile.email}, message him on WhatsApp (${profile.phone}), connect on LinkedIn (linkedin.com/in/hassan-faisal), or grab his PDF resume at /Hassan-Faisal-Resume.pdf.`,
    citation: { id: "collaboration-hiring", label: "Contact", href: "#contact" },
  },
  {
    id: "schedule-meeting",
    title: "Scheduling a Talk or Meeting",
    keywords: [
      "schedule",
      "meeting",
      "meet",
      "appointment",
      "book",
      "call",
      "talk",
      "chat",
      "calendar",
      "slot",
      "interview",
      "connect",
      "contact",
      "email",
      "whatsapp",
      "linkedin",
      "reach",
    ],
    content:
      `You can schedule a talk or meeting with Hassan directly using the interactive booking card in this chat — pick a topic, preferred date and time, and either create a Google Calendar invite directly to ${profile.email} or confirm instantly over WhatsApp (${profile.phone}). Hassan is based in Lahore, Pakistan (PKT / UTC+5) and is flexible for international time zones.`,
    citation: { id: "schedule-meeting", label: "Contact", href: "#contact" },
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
      "Multi-Agent Support System (live interactive demo at https://multi-agent-support-system.vercel.app with 1-click demo accounts; code at github.com/Hassan-Faisal/multi-agent-support-system) is a production-grade LangGraph customer support system built with FastAPI, Gemini/OpenAI, PostgreSQL + pgvector, React, and Docker. Dependencies point inward (api → agents → services → domain → db/rag). Turns stream via SSE background queues with 409 concurrency locks. A pre-LLM guard node redacts Luhn/SSN/IBAN PII and blocks prompt injections with zero LLM calls. A small-model structured JSON triage router routes across 4 specialists (billing, technical, orders, escalation) with in-turn transfer_to_* handoffs and step/handoff caps. Retrieval fuses pgvector HNSW cosine top-20 and Postgres GIN tsvector top-20 via RRF (k=60, ≤2 chunks/doc, top-4 fenced in <search_results>). Business policies live in pure Python code with Postgres row locks; refunds >$50 auto-create pending staff approval tickets. Verified with 86 Postgres tests (92% coverage), 22 behavioral agent evals, 22 retrieval evals (Recall@3 91%, MRR 0.81 offline), and 6 ADRs.",
    citation: {
      id: "project-multi-agent",
      label: "Live Demo · Multi-Agent",
      href: "https://multi-agent-support-system.vercel.app",
      external: true,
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

const SCHEDULE_PATTERNS = [
  /\b(appointment|calendly|cal\.com|calendar\s+invite|meeting\s+slot|time\s+slot)\b/i,
  /\b(fix|book|schedule|set\s*up|arrange|plan)\s+(a|an|me\s+a|our|some)?\s*(quick\s+)?(meet|meeting|call|talk|chat|appointment|session|interview|demo|intro)\b/i,
  /\b(can\s+we|let'?s|want\s+to|would\s+like\s+to|i'?d\s+like\s+to)\s+(meet|talk|speak|call|hop\s+on\s+a\s+call|jump\s+on\s+a\s+call|schedule)\b/i,
  /\b(meet|talk|speak)\s+with\s+hassan\b/i,
  /\bschedule\s+with\s+hassan\b/i,
];

const COMMERCIAL_INTENT_PATTERNS = [
  /\b(charge|charges|rate|rates|pricing|price|cost|costs|fee|fees|quote|budget|estimate|hourly|retainer|how\s+much)\b/i,
  /\b(hire|hiring|freelance|contract|contractor|consult|consulting|work\s+with\s+him|work\s+together|collaborate|collaboration|opportunity|opportunities|open\s+to\s+roles|available\s+for)\b/i,
  /\b(build|develop|create|need)\s+(a|an|me|us|our)?\s*(project|app|chatbot|agent|rag|ai|system|bot|website|mvp)\b/i,
];

const HIRING_ROLE_PATTERN = /\b(hire|hiring|full[- ]?time|role|roles|job|position|interview|recruiter)\b/i;
const RESEARCH_TOPIC_PATTERN = /\b(research|paper|co-?author|phd|masters|graduate|academic|collaborat)\b/i;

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

export function detectScheduleIntent(query: string): boolean {
  return SCHEDULE_PATTERNS.some((pattern) => pattern.test(query));
}

export function detectCommercialOrHiringIntent(query: string): boolean {
  return COMMERCIAL_INTENT_PATTERNS.some((pattern) => pattern.test(query));
}

export function inferMeetingTopic(query: string): string {
  if (RESEARCH_TOPIC_PATTERN.test(query)) return "Research Collaboration";
  if (HIRING_ROLE_PATTERN.test(query)) return "AI Engineering Role";
  if (/\b(charge|price|pricing|rate|cost|quote|budget|freelance|contract|project|build|client)\b/i.test(query)) {
    return "Project / Freelance";
  }
  return "Quick Intro Call";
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
    return { chunks: KNOWLEDGE_BASE.slice(0, 2), topScore: 1 };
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

    if (
      (normalized.includes("who is hassan") ||
        normalized.includes("about yourself") ||
        normalized.includes("who are you") ||
        normalized.includes("what do you do")) &&
      chunk.id === "profile-overview"
    ) {
      score += 6;
    }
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
  wantsSchedule = false,
): string {
  if (wantsSchedule) {
    return `I'd love to help you set up a quick talk with Hassan! Pick a topic, date, and time in the booking card below — you can send a Google Calendar invite straight to ${profile.email} or confirm instantly on WhatsApp.`;
  }

  if (isSimpleGreeting(query)) {
    return "Hey! I'm Hassan's AI assistant. I can tell you who Hassan is, walk you through his multi-agent and RAG architectures, share his research and Comeback Pakistan award, or help you schedule a quick talk with him. What brings you here today?";
  }

  if (chunks.length === 0) {
    return "I'm Hassan Faisal's portfolio assistant — I represent Hassan here to talk about who he is, the AI systems he builds (multi-agent workflows, RAG pipelines, automation), his ICNGC 2025 research, or to help you book a call with him. Want to explore his work or schedule a quick meet?";
  }

  const primary = chunks[0];
  const secondary = chunks[1];

  if (secondary && chunks.length > 1 && query.toLowerCase().includes("and")) {
    return `${primary.content}\n\n${secondary.content}`;
  }

  return primary.content;
}
