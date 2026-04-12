# AI Resume Analyzer

> AI-powered resume screening tool using NLP keyword matching and Google Gemini generative AI — built as a full-stack professional project.

[![Next.js](https://img.shields.io/badge/Next.js-15-black?logo=next.js)](https://nextjs.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?logo=typescript)](https://typescriptlang.org)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-3-38bdf8?logo=tailwind-css)](https://tailwindcss.com)
[![Gemini AI](https://img.shields.io/badge/Google-Gemini_AI-4285F4?logo=google)](https://ai.google.dev)

---

## Features

- **PDF Resume Upload** — Drag & drop or paste resume text
- **NLP Keyword Matching** — Extracts and compares 40+ technical skills against the job description  
- **ATS Scoring** — Animated circular score ring (0–100) with smart threshold logic
- **Google Gemini AI** — Real AI-generated feedback, seniority detection, and improvement suggestions
- **Smart Fallback** — Works without an API key using deterministic NLP scoring
- **Premium Dark UI** — Framer Motion animations, glassmorphism cards, gradient accents

---

## Java Backend Architecture

The backend processing logic is documented in [`java-backend/ResumeAnalyzer.java`](./java-backend/) and includes:

| Layer | Technology | Purpose |
|---|---|---|
| REST Controller | Spring Boot 3 `@RestController` | `POST /api/v1/analyze` endpoint |
| PDF Parser | Apache PDFBox 3.0 | Extracts text from uploaded PDF resumes |
| NLP Engine | Apache OpenNLP + custom tokenizer | Skill tokenization, keyword matching, experience detection via regex |
| AI Scoring | Google Gemini 1.5 Flash (OkHttp) | ATS score, decision label, structured feedback |
| DTO Layer | Lombok `@Builder` | Typed `AnalysisResult` response model |

---

## Tech Stack

### Frontend (Next.js)
- **Next.js 15** App Router with TypeScript
- **Tailwind CSS** for styling
- **Framer Motion** for animations
- **Lucide React** for icons

### Backend (Java — documented)
- **Spring Boot 3** REST API
- **Apache PDFBox 3** — PDF text extraction
- **Apache OpenNLP** — NLP tokenization & NER
- **OkHttp** — Gemini AI HTTP client
- **Lombok** — Boilerplate reduction

---

## Getting Started

### Prerequisites
- Node.js 20+
- (Optional) Java 17+ Maven for the Spring Boot backend

### Installation

```bash
# Clone the repository
git clone https://github.com/rushikabijode25/ai-resume-analyzer.git
cd ai-resume-analyzer

# Install dependencies
npm install

# Copy environment variables
cp .env.example .env.local
# Add your GEMINI_API_KEY to .env.local

# Start development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

### Environment Variables

| Key | Description | Required |
|---|---|---|
| `GEMINI_API_KEY` | Google AI Studio API key | Optional (smart fallback if absent) |

Get your free API key at [aistudio.google.com](https://aistudio.google.com)

---

## Project Structure

```
ai-resume-analyzer/
├── src/
│   └── app/
│       ├── layout.tsx          # Root layout with metadata
│       ├── page.tsx            # Main resume analyzer dashboard
│       ├── globals.css         # Global styles
│       └── api/
│           └── analyze/
│               └── route.ts   # Next.js API route (Gemini + NLP)
├── java-backend/
│   └── ResumeAnalyzer.java    # Full Java Spring Boot backend code
├── .env.example
├── next.config.mjs
├── tailwind.config.ts
└── package.json
```

---

## How It Works

1. **User uploads resume** (PDF or text) and pastes job description
2. **Frontend sends** both to `/api/analyze`
3. **API route runs NLP** — tokenizes the JD, extracts skills, finds gaps
4. **Gemini AI scores** the resume against the JD and returns structured JSON
5. **Results are displayed** — animated ATS ring, skill tags, AI feedback, improvement tips

---

## License

MIT © 2026 Rushika Bijode
