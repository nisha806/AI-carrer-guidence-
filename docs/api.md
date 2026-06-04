# API Documentation

## `POST /api/profile`

Use this endpoint to get career recommendations for a student based on skills, interests, education stage, and goals.

### Request Body

```json
{
  "profile": {
    "name": "Maya",
    "educationStage": "Undergraduate",
    "skills": ["programming", "communication", "data analysis"],
    "interests": ["technology", "education"],
    "goals": "Build a career in product development",
    "preferredIndustries": ["fintech", "edtech"],
    "learningStyle": "hands-on projects"
  }
}
```

### Response

```json
{
  "assistantMessage": "...recommended careers...",
  "sources": ["Software Engineering Path", "Data Science and Analytics"]
}
```

## `POST /api/chat`

Use this endpoint to ask the AI Mentor questions about careers, certifications, learning paths, or study advice.

### Request Body

```json
{
  "message": "Should I focus on web development or data science?"
}
```

### Response

```json
{
  "assistantMessage": "...mentor answer...",
  "sources": ["Career Assessment Framework"]
}
```

## `GET /api/health`

Returns a simple health check response indicating the backend is running.

### Response

```json
{
  "status": "ok",
  "message": "Career RAG server is running"
}
```
