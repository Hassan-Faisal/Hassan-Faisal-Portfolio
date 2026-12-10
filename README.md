# Hassan Faisal — AI Engineer Portfolio

**Live site:** [hassanfaisal.com](https://www.hassanfaisal.com)

Personal engineering portfolio built with **Next.js 16 (App Router)**, **React 19**, **TypeScript**, and **Tailwind CSS**. Designed to show real AI systems architecture instead of generic demos — featuring an interactive **System Architecture Inspector** backed by production repos and ADRs, plus **Talk to Hassan**, a guardrailed, streaming **Gemini 2.5 Flash** portfolio assistant with inline meeting scheduling.

---

## What's Worth Looking At

| Area | Implementation |
|---|---|
| **Talk to Hassan (`/api/chat`)** | Server-Sent Events (SSE) streaming assistant powered by **Gemini 2.5 Flash** (`gemini-2.5-flash`) grounded in a structured portfolio & repository knowledge base (`app/lib/chatbot-kb.ts`) with clickable section citations. |
| **Guardrails & Reliability** | Pre-LLM prompt-injection screening, per-IP sliding-window rate limiting (`20 req / 10 min` with `429` + `Retry-After`), 500-char input cap, 8-turn history window, and automatic grounded fallback when `GEMINI_API_KEY` is unset. |
| **Intent-Aware Meet Scheduler** | Detects appointment, pricing, project, and hiring intents (plus a post-stream safety net) to attach an inline **Schedule a 30-Min Talk** card with topic pre-selection, Google Calendar invite generation, pre-filled WhatsApp, and Email options. |
| **Interactive Architecture Inspector** | Click-to-inspect layered execution blueprints (`app/components/ProjectArchitecture.tsx`, `app/lib/architectures.ts`) detailing real module paths, retrieval/orchestration mechanics, and safety/failure boundaries for each featured system. |
| **SSR-Safe Dual Theme** | Light/dark theme switcher with an inline pre-paint script (`app/layout.tsx`) and CSS-driven icon toggles (`ThemeToggle.tsx`) — zero flash and full SSR rendering for crawlers. |
| **Generated SEO & Social Cards** | App Router generated `/opengraph-image` (`1200×630`), `/twitter-image`, `/icon`, `/robots.txt`, `/sitemap.xml`, canonical metadata, and `Person` JSON-LD structured data. |

---

## Assistant & Request Architecture

```mermaid
flowchart LR
  subgraph Client[Browser · React 19]
    UI[Portfolio Sections +<br/>Architecture Inspector]
    Chat[Talk to Hassan Drawer<br/>SSE Reader + Meet Card]
  end

  subgraph Next[Next.js 16 App Router]
    Pages[Static Prerendered Routes<br/>/ · /opengraph-image · /sitemap.xml]
    API[/api/chat Route Handler<br/>Rate Limit · Guardrails · Intent]
    KB[Grounded Knowledge Base<br/>Lexical Retriever + Citations]
  end

  subgraph AI[Google Gemini API]
    Gemini[gemini-2.5-flash<br/>streamGenerateContent SSE]
  end

  UI --> Pages
  Chat -- POST /api/chat --> API
  API --> KB
  API -- Fenced &lt;knowledge_context&gt; --> Gemini
  Gemini -- SSE deltas --> API
  API -- meta + deltas + schedule action --> Chat
```

---

## Tech Stack

- **Framework:** Next.js 16.2 (App Router, Turbopack), React 19, TypeScript 5
- **Styling & Icons:** Tailwind CSS 3, Space Grotesk / Inter / JetBrains Mono (`next/font/google`), `lucide-react`, `react-icons`
- **AI & Streaming:** Gemini REST API (`gemini-2.5-flash`, native `fetch` SSE streaming — zero heavy SDK overhead)
- **Deployment:** Vercel (automatic production deploys from `main`)

---

## Project Layout

```text
app/
├── api/
│   └── chat/route.ts                # Streaming Gemini SSE endpoint, rate limiter, guardrails
├── components/
│   ├── AwardCard.tsx                # Comeback Pakistan Best Product & 2nd Place highlight
│   ├── ContactSection.tsx           # Contact channels & footer
│   ├── PortfolioChatbot.tsx         # "Talk to Hassan" drawer, Markdown renderer, Meet scheduler
│   ├── ProjectArchitecture.tsx      # Interactive click-to-inspect system architecture blueprints
│   ├── Reveal.tsx                   # Viewport reveal animations (reduced-motion aware)
│   ├── SiteNav.tsx                  # Responsive sticky header + section scroll spy
│   ├── ThemeProvider.tsx            # SSR-safe theme context
│   └── ThemeToggle.tsx              # Light/dark toggle
├── lib/
│   ├── architectures.ts             # Structured architecture blueprints for featured projects
│   ├── chatbot-kb.ts                # Grounded KB chunks, retriever, intent & injection guards
│   └── profile.ts                   # Single source of truth for bio, projects, papers, timeline
├── globals.css
├── icon.tsx                         # Dynamic 32×32 favicon
├── layout.tsx                       # Fonts, canonical/OG metadata, JSON-LD, theme init script
├── not-found.tsx                    # Custom dark/light 404 page
├── opengraph-image.tsx              # Dynamic 1200×630 Open Graph card
├── page.tsx                         # Main portfolio page
├── robots.ts                        # /robots.txt generator
├── sitemap.ts                       # /sitemap.xml generator
└── twitter-image.tsx                # Twitter summary_large_image re-export
public/
└── Hassan-Faisal-Resume.pdf         # Downloadable PDF resume
```

---

## Run Locally

```bash
git clone https://github.com/Hassan-Faisal/Hassan-Faisal-Portfolio.git
cd Hassan-Faisal-Portfolio
npm install
```

Create `.env.local` (optional — the assistant falls back gracefully to grounded local retrieval if omitted):

```bash
cp .env.example .env.local
# Add your Gemini API key from https://aistudio.google.com/apikey
```

```env
GEMINI_API_KEY=your_google_ai_studio_key
GEMINI_MODEL=gemini-2.5-flash
```

Start the dev server or production build:

```bash
npm run dev       # http://localhost:3000
npm run build     # Type-check & static/dynamic build verification
npm start         # Run production build locally
```

---

## Deployment (Vercel)

1. Push to `main` (connected to Vercel for automatic builds).
2. Add **`GEMINI_API_KEY`** under **Project Settings → Environment Variables** in Vercel (keep `.env.example` empty and never commit `.env.local`).
3. Redeploy if the variable was added after the initial build.

---

## Contact

- **Website:** [hassanfaisal.com](https://www.hassanfaisal.com)
- **Email:** [hassan@hassanfaisal.com](mailto:hassan@hassanfaisal.com)
- **LinkedIn:** [linkedin.com/in/hassan-faisal](https://www.linkedin.com/in/hassan-faisal)
- **GitHub:** [github.com/Hassan-Faisal](https://github.com/Hassan-Faisal)
- **Google Scholar:** [Scholar Profile](https://scholar.google.com/citations?user=VGsS-DwAAAAJ&hl=en) · **ORCID:** [0009-0006-1434-894X](https://orcid.org/0009-0006-1434-894X)
