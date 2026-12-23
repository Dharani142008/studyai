# StudyAI — Annamacharya & Dharani

AI-powered study companion: upload notes/slides, and get summaries, flashcards,
quizzes, an adaptive study schedule, and analytics. Built for the LastMile
*Generative AI Developer* group project (StudyAI brief).

## Stack

- **Frontend**: React + Vite, Tailwind CSS v4, React Router, Recharts
- **Backend**: Flask, Groq (LLM generation), Firebase Firestore (storage)
- Both the AI and database layers run in a **mock mode** with no credentials
  needed — useful text extraction + heuristic summaries/flashcards/quizzes and
  in-memory storage — so the whole app runs locally with zero setup. Add your
  own `GROQ_API_KEY` / Firebase service account to switch to real AI + cloud storage.

## Run it

**Backend** (http://localhost:5050):

```bash
cd backend
python3 -m venv venv && source venv/bin/activate
pip install -r requirements.txt
cp .env.example .env   # fill in GROQ_API_KEY / Firebase creds if you have them
python run.py
```

**Frontend** (http://localhost:5173, proxies `/api` to the backend):

```bash
cd frontend
npm install
npm run dev
```

## Project structure

```
frontend/   React app (pages per feature: Dashboard, Materials, Flashcards, Quiz, Schedule, Analytics)
backend/
  app/
    routes/       Flask blueprints (materials, flashcards, quiz, schedule, analytics)
    services/     ai_service (Groq + mock fallback), document_service (PDF/DOCX/PPTX text extraction),
                  schedule_service (rule-based adaptive planner), analytics_service, store (Firestore or in-memory)
    mockdata/     seed data used in in-memory/mock mode
```

## Notes

- No real email/account system is wired up — this is a local demo app, not
  connected to any organization's email or identity systems.
- Uploading a file kicks off a background thread that extracts text and
  generates a summary/flashcards/quiz; the Materials page polls until it's ready.
- Without `GROQ_API_KEY`, generation falls back to a deterministic heuristic
  (no AI quality, but fully functional for development/demo purposes).
