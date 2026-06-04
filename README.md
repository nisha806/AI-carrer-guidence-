# Student Career Pathfinder

Student Career Pathfinder is an AI-driven career guidance platform built with a web frontend and a Node.js backend. It analyzes student profiles to recommend career paths, certifications, and learning resources, and includes an AI Mentor chat experience.

## Features

- Career recommendations based on student skills and interests
- Certification and learning resource suggestions
- AI Mentor chatbot for questions and career doubt clarification
- Local retrieval of career knowledge snippets via a lightweight RAG-style backend
- Fallback mentor behavior when OpenAI API credentials are not configured

## Project Structure

- `index.html` — main application UI
- `style.css` — frontend styling
- `app.js` — frontend request handling and rendering
- `server.js` — backend API and retrieval logic
- `data/knowledge_base.json` — career guidance knowledge base
- `README.md` — project overview and setup instructions
- `docs/` — extended documentation for architecture, API, and deployment
- `.gitignore` — ignored files and folders for Git

## Requirements

- Node.js 18 or newer
- npm
- Optional: `OPENAI_API_KEY` for full OpenAI-powered responses

## Setup

1. Open PowerShell and navigate to the app folder:

```powershell
cd C:\Users\Rose\lpg-rag-app\public
```

2. Install dependencies:

```powershell
npm install
```

3. Create a `.env` file if you want to enable OpenAI:

```powershell
@"
OPENAI_API_KEY=your_openai_api_key_here
"@ > .env
```

## Run the App

Start the backend server:

```powershell
npm start
```

Open your browser to:

```
http://localhost:3000
```

## API Endpoints

- `POST /api/profile` — submit student profile data to get career recommendations
- `POST /api/chat` — ask the AI Mentor a question
- `GET /api/health` — health check endpoint

For full API details, see `docs/api.md`.

## Local Fallback Mode

If `OPENAI_API_KEY` is missing, the backend still responds using local knowledge. This keeps the AI Mentor functional even without OpenAI access.

## Documentation

- `docs/architecture.md` — architecture and data flow
- `docs/api.md` — API request/response details
- `docs/deployment.md` — GitHub push and deployment instructions

## GitHub Upload

This environment does not provide `git`, so the repository push must be run locally. Use these commands:

```powershell
cd C:\Users\Rose\lpg-rag-app\public
git init
git add .
git commit -m "Initial commit: Student Career Pathfinder"
git branch -M main
git remote add origin https://github.com/nisha806/AI-carrer-guidence-.git
git push -u origin main
```

If authentication prompts fail, use a Personal Access Token:

```powershell
git remote set-url origin https://<USERNAME>:<PERSONAL_ACCESS_TOKEN>@github.com/nisha806/AI-carrer-guidence-.git
git push -u origin main
```

## Notes

- `.gitignore` already excludes `node_modules`, `.env`, and editor files.
- If you want, I can also add a GitHub workflow for CI or a GitHub Pages deployment guide.
