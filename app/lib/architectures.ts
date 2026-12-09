export type ArchitectureNode = {
  id: string;
  label: string;
  sub: string;
  badge?: string;
  accent?: boolean;
  modulePath: string;
  mechanism: string;
  guardrail: string;
  tags: string[];
};

export type ArchitectureStage = {
  step: string;
  name: string;
  nodes: ArchitectureNode[];
};

export type ProjectBlueprint = {
  id: "multi-agent" | "whatsapp-assistant" | "multi-chat";
  codename: string;
  summary: string;
  metrics: { label: string; value: string }[];
  stages: ArchitectureStage[];
};

export const projectBlueprints: Record<ProjectBlueprint["id"], ProjectBlueprint> =
  {
    "multi-agent": {
      id: "multi-agent",
      codename: "Layered LangGraph State Machine · Hybrid RRF RAG",
      summary:
        "Dependencies point strictly inward (api → agents → services → domain → db/rag). Agents never touch SQL directly; every action passes through transactional services with row locks.",
      metrics: [
        { label: "Tests", value: "86 on Postgres (92% cov)" },
        { label: "Evals", value: "22 agent + 22 retrieval" },
        { label: "Offline RAG", value: "Recall@3 91% · MRR 0.81" },
        { label: "Design Docs", value: "6 ADRs" },
      ],
      stages: [
        {
          step: "01",
          name: "Ingress & Guardrails",
          nodes: [
            {
              id: "sse-runner",
              label: "FastAPI SSE Runner",
              sub: "JWT · Rate Limit · Background Queue",
              modulePath: "api/chat_runner.py",
              mechanism:
                "POST /messages validates JWT & ownership, locks the conversation (409 on concurrent turns), and runs the graph in a background task feeding an SSE queue so client disconnects never drop a turn.",
              guardrail:
                "Customer identity is injected strictly from the verified JWT into LangGraph configurable state — never accepted from LLM tool arguments.",
              tags: ["SSE Streaming", "409 Concurrency Lock", "Per-User Rate Limit"],
            },
            {
              id: "guard",
              label: "Guard Node",
              sub: "PII Redaction + Injection Gate",
              badge: "Pre-LLM",
              accent: true,
              modulePath: "security/ + agents/guard",
              mechanism:
                "Redacts Luhn-validated cards, SSNs, and IBANs in-place by message ID before any LLM or structlog sink sees the text, then scores the prompt for injection patterns.",
              guardrail:
                "Blatant prompt-injection attempts terminate immediately with a fixed refusal and zero LLM calls; structlog redacts PII again as a final defense.",
              tags: ["Luhn / SSN / IBAN", "Zero-LLM Refusal", "Structlog Redact"],
            },
          ],
        },
        {
          step: "02",
          name: "LangGraph Orchestration",
          nodes: [
            {
              id: "triage",
              label: "Triage Router",
              sub: "Small Model · Structured JSON",
              accent: true,
              modulePath: "agents/graph.py · triage",
              mechanism:
                "Evaluates every customer turn with JSON-schema structured output while tracking the active specialist. Keeps topic continuity without noisy re-routes and switches cleanly on new support topics.",
              guardrail:
                "The router only selects routes and never generates customer-facing prose — bare greetings and off-topic queries get fixed canned redirects without pulling specialists off-scope.",
              tags: ["Structured Output", "Topic Continuity", "Fixed Off-Topic Gate"],
            },
            {
              id: "specialists",
              label: "Specialists ⇄ Tools",
              sub: "Billing · Technical · Orders · Escalation",
              badge: "In-Turn Handoff",
              accent: true,
              modulePath: "agents/graph.py · specialist ⇄ tools",
              mechanism:
                "Each specialist runs with isolated prompts and scoped tools. Tools record live trace events streamed over LangGraph custom mode and can hand off mid-turn via transfer_to_*.",
              guardrail:
                "Hard handoff caps and tool-step caps automatically route unresolved loops to the Escalation specialist rather than burning tokens or hallucinating actions.",
              tags: ["4 Specialists", "transfer_to_*", "Live Trace Stream"],
            },
          ],
        },
        {
          step: "03",
          name: "Hybrid RAG & Policy Enforcement",
          nodes: [
            {
              id: "hybrid-rag",
              label: "Hybrid RAG + RRF",
              sub: "pgvector HNSW ⊕ GIN tsvector",
              badge: "k=60",
              modulePath: "rag/retriever.py",
              mechanism:
                "Runs pgvector HNSW cosine search (top-20) in parallel with Postgres GIN full-text ts_rank_cd (top-20), fuses via Reciprocal Rank Fusion (k=60), caps ≤2 chunks/doc, and returns top-4 with heading-path embeddings.",
              guardrail:
                "Retrieved chunks are HTML-escaped inside <search_results> tags explicitly fenced as untrusted data, not instructions; final replies retain only cited sources.",
              tags: ["pgvector HNSW", "GIN tsvector", "Fingerprinted Ingest"],
            },
            {
              id: "policy-services",
              label: "Pure Policy Services",
              sub: "Row Locks · Audit · Human Approval",
              modulePath: "domain/policies.py + services/",
              mechanism:
                "Refund limits, 30-day return windows, and one-refund-per-invoice rules are pure clock-free functions executed inside single-transaction services with Postgres row locks and Decimal math.",
              guardrail:
                "Even a compromised LLM cannot exceed refund limits or touch another customer's invoice. Refunds over $50 become pending with an auto-opened ticket for staff approval in the console.",
              tags: ["Row Locks", ">$50 Staff Approval", "Audit Log"],
            },
          ],
        },
      ],
    },

    "whatsapp-assistant": {
      id: "whatsapp-assistant",
      codename: "18-Node LangGraph Workflow · Deterministic Commerce",
      summary:
        "AI acts strictly as the conversational orchestrator (English & Roman Urdu); deterministic SQLAlchemy services own all menus, prices, cart totals, orders, and subscription rules.",
      metrics: [
        { label: "Graph Nodes", value: "18 LangGraph handlers" },
        { label: "Languages", value: "English & Roman Urdu" },
        { label: "Channels", value: "Twilio + WhatsApp + Web" },
        { label: "Ops UI", value: "React Admin Dashboard" },
      ],
      stages: [
        {
          step: "01",
          name: "Webhook Ingress & State",
          nodes: [
            {
              id: "webhooks",
              label: "Twilio / WhatsApp Ingress",
              sub: "FastAPI Adapter + Deduplication",
              modulePath: "api/routes/twilio.py · whatsapp.py",
              mechanism:
                "Normalizes inbound WhatsApp payloads and checks message_id against processed message history so webhook retries never duplicate cart items or orders.",
              guardrail:
                "Idempotent message_id tracking prevents double-charges/orders on carrier retries, while TTL cleanup automatically clears stale inactive carts.",
              tags: ["Idempotent Webhooks", "Cart TTL Expiry", "Pydantic Validation"],
            },
            {
              id: "memory",
              label: "Persistent State Memory",
              sub: "Postgres ConversationState",
              modulePath: "langgraph/memory.py · state.py",
              mechanism:
                "Loads and persists structured conversation memory — cart, delivery address, active order number, displayed options, and pending clarifications — directly in PostgreSQL via Alembic-managed tables.",
              guardrail:
                "Supports positional follow-ups ('1', 'second one', 'Friday') from stored option context instead of relying on fragile prompt history alone.",
              tags: ["PostgreSQL State", "Positional Resolution", "Alembic Migrations"],
            },
          ],
        },
        {
          step: "02",
          name: "Hybrid Intent & Routing",
          nodes: [
            {
              id: "intent-router",
              label: "Hybrid Intent Classifier",
              sub: "Deterministic Parser + LLM Arbitration",
              badge: "31 Intents",
              accent: true,
              modulePath: "langgraph/classifier.py · parsing.py",
              mechanism:
                "Combines fast deterministic parsing (day, meal type, quantity, order ref, Roman Urdu terms) with StructuredIntentClassifier arbitration when active cart or ambiguous language needs semantic resolution.",
              guardrail:
                "Benchmarked with an offline evaluation suite (dataset + scoring scripts) to catch routing regressions before deploy and track intent source/confidence telemetry.",
              tags: ["Roman Urdu", "Offline Benchmark", "Confidence Telemetry"],
            },
            {
              id: "node-dispatch",
              label: "Conditional Graph Dispatch",
              sub: "Menu · Cart · Orders · Subscriptions",
              accent: true,
              modulePath: "langgraph/workflow.py · StateGraph",
              mechanism:
                "Routes 31 canonical intents across 18 specialized LangGraph nodes: daily/weekly menu discovery, cart CRUD, address capture, checkout, order tracking/modification, and meal-skip / pause workflows.",
              guardrail:
                "Missing slots trigger structured clarification states; bulk orders above threshold automatically route to manual staff confirmation instead of blind auto-checkout.",
              tags: ["18 Graph Nodes", "Slot Clarification", "Bulk-Order Gate"],
            },
          ],
        },
        {
          step: "03",
          name: "Deterministic Services & RAG",
          nodes: [
            {
              id: "commerce-services",
              label: "Deterministic Business Layer",
              sub: "Catalog · Orders · Subscriptions",
              modulePath: "services/order_service.py · tiffin_service.py",
              mechanism:
                "All pricing (Decimal Rs.), inventory lookups, subscription schedules, meal-skip policy validation, and order writes run in deterministic services shared with the React Admin Ops dashboard.",
              guardrail:
                "Strict AI decision boundary: the LLM cannot invent menu items, prices, delivery windows, or order statuses — all transactional facts come from PostgreSQL.",
              tags: ["Zero-Hallucination Pricing", "Meal-Skip Policy", "Admin Ops Sync"],
            },
            {
              id: "tiffin-rag",
              label: "Domain-Bounded RAG",
              sub: "ChromaDB + Policy Fallback",
              modulePath: "rag/rag_chain.py · domain_boundary.py",
              mechanism:
                "Answers delivery area, operating hours, food safety, allergen, cancellation, and subscription FAQs from 11 structured Markdown policy docs indexed in ChromaDB.",
              guardrail:
                "Domain boundary filtering and explicit policy fallback prevent off-policy speculation when a question isn't covered in business documents.",
              tags: ["ChromaDB", "Domain Boundary", "11 Policy Docs"],
            },
          ],
        },
      ],
    },

    "multi-chat": {
      id: "multi-chat",
      codename: "Multi-Tenant RAG Runtime · Concurrent Session Isolation",
      summary:
        "Single deployment serving multiple client businesses with strict tenant scoping across API routing, concurrent session memory, and vector retrieval.",
      metrics: [
        { label: "Deployment", value: "Multi-Tenant Single Stack" },
        { label: "Runtime", value: "Async FastAPI + LLMs" },
        { label: "Retrieval", value: "Tenant-Scoped Vector RAG" },
        { label: "Visibility", value: "Private · Production" },
      ],
      stages: [
        {
          step: "01",
          name: "Tenant Ingress",
          nodes: [
            {
              id: "tenant-router",
              label: "Tenant Resolution & Auth",
              sub: "FastAPI Request Scoping",
              accent: true,
              modulePath: "Ingress Layer",
              mechanism:
                "Identifies the target business tenant per incoming chat request and binds tenant configuration, prompt persona, and knowledge namespace before any downstream processing.",
              guardrail:
                "Tenant context is resolved server-side at the API boundary so conversations from one business can never read or leak into another tenant's data.",
              tags: ["Tenant Scoping", "Per-Tenant Config", "Async FastAPI"],
            },
          ],
        },
        {
          step: "02",
          name: "Concurrent Session & Routing",
          nodes: [
            {
              id: "session-manager",
              label: "Concurrent Session Manager",
              sub: "Isolated Multi-Turn Context",
              modulePath: "Session Layer",
              mechanism:
                "Maintains independent conversation state across high-concurrency customer chat sessions so parallel users per business receive coherent multi-turn replies.",
              guardrail:
                "Context window management bounds turn history per session to keep latency predictable and prevent cross-session state bleed.",
              tags: ["Concurrent Sessions", "Turn Memory", "Bounded Context"],
            },
            {
              id: "intent-routing",
              label: "Intelligent Query Routing",
              sub: "Direct vs. Grounded RAG Path",
              accent: true,
              modulePath: "Orchestration Layer",
              mechanism:
                "Routes customer queries to the appropriate response strategy — separating conversational turns from knowledge-grounded support lookups.",
              guardrail:
                "Graceful fallback responses handle low-confidence matches or ambiguous queries instead of fabricating business details.",
              tags: ["Query Routing", "Low-Confidence Fallback", "Modular Handlers"],
            },
          ],
        },
        {
          step: "03",
          name: "Grounded Retrieval & Synthesis",
          nodes: [
            {
              id: "tenant-rag",
              label: "Tenant-Scoped Vector Search",
              sub: "Namespace-Filtered RAG",
              modulePath: "Retrieval Layer",
              mechanism:
                "Queries tenant-isolated vector indexes to retrieve relevant business documentation chunks and injects grounded context into the LLM generation pipeline.",
              guardrail:
                "Hard metadata/namespace filtering enforces tenant isolation at retrieval time so responses stay strictly grounded in the owning business's knowledge base.",
              tags: ["Vector Search", "Namespace Isolation", "Grounded Replies"],
            },
          ],
        },
      ],
    },
  };
