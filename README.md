# NextFlow 🌌

> Build Complex AI Workflows, Visually.
> **Made with love by devil ❤️**

NextFlow is a cutting-edge, visual node-based serverless execution engine. Built entirely on Next.js, it provides a stunning drag-and-drop React Flow canvas that allows developers and creatives to effortlessly combine LLM logic chains, dynamic media generation pipelines (Transloadit), and autonomous background tasks (Trigger.dev) into a single, cohesive workflow.

![NextFlow Hero](https://img.shields.io/badge/Next.js-14.2-black?style=for-the-badge&logo=next.js)
![Prisma](https://img.shields.io/badge/Prisma-ORM-1B222D?style=for-the-badge&logo=Prisma)
![Trigger.dev](https://img.shields.io/badge/Trigger.dev-v3-blue?style=for-the-badge)
![Clerk](https://img.shields.io/badge/Clerk-Auth-6C47FF?style=for-the-badge)

---

## ✨ Core Features

- **Unified Visual DAG Engine:** A reactive, glassmorphic drag-and-drop canvas built with `reactflow`. Connect inputs, outputs, image processing nodes, and LLM text processors dynamically.
- **Infinite Serverless Scaling:** Heavy computational nodes (like Video Rendering and Gemini LLM Inferences) are instantly offloaded to heavily distributed cloud infrastructure using **Trigger.dev v3**. 
- **Dynamic Media Endpoints:** Generate images, stream .mp4 videos directly into the canvas using HTML5 players, and download outputs straight to your local machine.
- **Persistent Result Tracking:** Every single node execution and workflow run is perfectly captured and permanently persisted to a **Neon Serverless PostgreSQL** database using Prisma ORM. Access your full generational history from the Right Sidebar Drawer.
- **Bulletproof Auth:** Fully restricted routing and identity management powered seamlessly by **Clerk**.

## 🛠️ Architecture Overview

The system operates on an event-driven Edge architecture:
1. **The Client (React Flow):** Users interact with the canvas to string together computational sequences (DAGs).
2. **The Coordinator (Next.js App Router):** On `Run All`, the frontend compiles the entire node graph into a strict JSON payload and dispatches it to the `/api/workflow` backend endpoint.
3. **The Engine (Trigger.dev):** The API securely triggers a remote, long-running background task that iteratively resolves each node based on the dependency tree. It streams progress events via WebSockets.
4. **The Database (Prisma + Neon):** Nodes update their specific row in the `NodeExecution` Postgres table upon success or failure, immediately syncing into the user's History panel.

## 🚀 Getting Started Locally

### Prerequisites
- Node.js (v18+)
- Local or Cloud Postgres Database (Neon recommended)
- API Keys for Clerk, Transloadit, Gemini, and Trigger.dev

### 1. Clone & Install
```bash
git clone https://github.com/lucifer4330k/Galaxy-ai-intern.git
cd Galaxy-ai-intern
npm install --legacy-peer-deps
```
*(Note: Since Vercel and Prisma have strict peer dependency checks, `--legacy-peer-deps` is required to gracefully resolve caching conflicts between the Neon Serverless driver and the Prisma Adapter).*

### 2. Environment Setup
Create a `.env` file in the root directory and inject your credentials:
```env
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_...
CLERK_SECRET_KEY=sk_test_...

DATABASE_URL='postgresql://...'

NEXT_PUBLIC_TRANSLOADIT_AUTH_KEY=...
TRANSLOADIT_SECRET_KEY=...

TRIGGER_SECRET_KEY=...
TRIGGER_API_URL=https://api.trigger.dev

GEMINI_API_KEY=...
```

### 3. Initialize Database
Create the necessary SQL tables to match the Prisma Schema:
```bash
npx prisma generate
npx prisma db push
```

### 4. Run the Dev Server
```bash
npm run dev
```
Open `http://localhost:3000` to interact with your local instance of NextFlow!

---

*This project was meticulously designed with advanced Dark Mode aesthetics, Glassmorphism techniques, and extreme scalable execution strategies in mind.*
