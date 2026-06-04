# Architecture Overview

This Student Career Pathfinder application is built as a simple web app with a backend API and a frontend UI.

## Application Layers

- **Frontend**: `index.html`, `style.css`, `app.js`
  - Collects student profile inputs and chat messages
  - Sends requests to the backend endpoints
  - Displays career recommendations, resources, and AI mentor conversation

- **Backend**: `server.js`
  - Serves static frontend files
  - Provides API endpoints for profile analysis and chat
  - Uses a local knowledge base for retrieval-guided recommendations
  - Supports a fallback AI mentor when OpenAI credentials are not configured

- **Knowledge base**: `data/knowledge_base.json`
  - Contains career paths, certification suggestions, and learning resources
  - Used to ground responses and provide relevant career context

## Data Flow

1. The frontend sends student profile data to `POST /api/profile`.
2. The backend performs retrieval on the knowledge base.
3. If OpenAI credentials are available, it generates a recommendation with the OpenAI model.
4. If no credentials are available, it returns a local fallback response.
5. The frontend renders the answer and shown sources.

For chat:

1. The frontend sends a question to `POST /api/chat`.
2. The backend retrieves relevant knowledge snippets.
3. The backend responds with either an OpenAI-powered reply or a local fallback answer.

## Fallback Behavior

When `OPENAI_API_KEY` is missing, the backend still runs and returns helpful guidance based on local knowledge content. This ensures the AI Mentor remains responsive even without direct OpenAI access.
