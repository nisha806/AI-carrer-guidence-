import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import cors from 'cors';
import dotenv from 'dotenv';
import fs from 'fs/promises';
import { ChatOpenAI, OpenAIEmbeddings } from '@langchain/openai';
import { Document, HumanMessage, SystemMessage } from 'langchain';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const publicPath = path.join(__dirname, '.');
const kbPath = path.join(__dirname, 'data', 'knowledge_base.json');

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static(publicPath));

const OPENAI_API_KEY = process.env.OPENAI_API_KEY;
const MODEL_NAME = process.env.OPENAI_MODEL || 'gpt-3.5-turbo';
const HAS_OPENAI_KEY = Boolean(OPENAI_API_KEY);

if (!OPENAI_API_KEY) {
  console.warn('OPENAI_API_KEY is not set. The application will not be able to call the OpenAI API.');
}

const chatModel = new ChatOpenAI({
  apiKey: OPENAI_API_KEY,
  modelName: MODEL_NAME,
  temperature: 0.2,
});

const embeddings = new OpenAIEmbeddings({
  apiKey: OPENAI_API_KEY,
});

let documentVectors = [];
let documents = [];

function cosineSimilarity(a, b) {
  const dot = a.reduce((sum, value, index) => sum + value * b[index], 0);
  const normA = Math.sqrt(a.reduce((sum, value) => sum + value * value, 0));
  const normB = Math.sqrt(b.reduce((sum, value) => sum + value * value, 0));
  return dot / (normA * normB + 1e-12);
}

async function loadKnowledgeBase() {
  let raw = await fs.readFile(kbPath, 'utf8');
  raw = raw.replace(/^\uFEFF/, '');
  const items = JSON.parse(raw);
  documents = items.map(item => new Document({
    pageContent: item.content,
    metadata: {
      title: item.title,
      category: item.category,
      source: item.source || item.title,
    },
  }));

  const vectors = await embeddings.embedDocuments(documents.map(doc => doc.pageContent));
  documentVectors = documents.map((doc, index) => ({
    doc,
    vector: vectors[index],
  }));
  console.log(`Loaded ${documents.length} knowledge documents for RAG.`);
}

function getProfileQuery(profile) {
  const interests = Array.isArray(profile.interests) ? profile.interests.join(', ') : profile.interests || '';
  const skills = Array.isArray(profile.skills) ? profile.skills.join(', ') : profile.skills || '';
  const goals = profile.goals || '';
  const stage = profile.educationStage || '';
  return `${profile.name || 'Student'} ${stage} ${skills} ${interests} ${goals}`.trim();
}

async function retrieveContext(query, k = 4) {
  if (!documentVectors || documentVectors.length === 0) return [];
  const queryVector = await embeddings.embedQuery(query);
  return documentVectors
    .map(item => ({
      doc: item.doc,
      score: cosineSimilarity(queryVector, item.vector),
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, k)
    .map(item => item.doc);
}

function buildCareerSystemMessage() {
  return new SystemMessage(
    `You are CareerCascade, an expert student career path recommender. Use the relevant knowledge base snippets to suggest career directions, certifications, learning resources, and next steps. When answering, include:
- top 3 career paths
- strengths and skills alignment
- certifications or credentials
- learning resources and tools
- a practical action plan
Return the answer in plain text with helpful bullet points and cite sources by title when possible.`
  );
}

function buildChatSystemMessage() {
  return new SystemMessage(
    `You are MentorBot, a friendly AI career chatbot focused on helping students explore jobs, certifications, resources, and study plans. Use retrieval context from the knowledge base to ground your answers and mention sources when available.`
  );
}

function formatDocuments(docs) {
  if (!docs || docs.length === 0) return 'No relevant knowledge snippets were found.';
  return docs
    .map((doc, index) => `Source ${index + 1}: ${doc.metadata.title}\n${doc.pageContent}`)
    .join('\n\n---\n\n');
}

// Simple local fallback responder when OpenAI API key is not available.
function summarizeText(text, maxLen = 180) {
  if (!text) return '';
  return text.length > maxLen ? text.slice(0, maxLen).trim() + '…' : text;
}

function generateFallbackProfileRecommendation(profile, docs) {
  // Rank docs by simple skill overlap
  const skills = (profile.skills || []).map(s => s.toLowerCase());
  const scored = docs.map(doc => {
    const content = (doc.pageContent || '').toLowerCase();
    const score = skills.reduce((acc, sk) => acc + (content.includes(sk) ? 1 : 0), 0);
    return { doc, score };
  }).sort((a, b) => b.score - a.score);

  const top = scored.slice(0, 4).map(s => s.doc);

  let resp = `Fallback AI Mentor — Career Recommendations for ${profile.name || 'Student'}:\n\n`;
  resp += 'Top career paths:\n';
  top.slice(0, 3).forEach((d, i) => {
    resp += `${i + 1}. ${d.metadata.title} — ${summarizeText(d.pageContent, 220)}\n`;
  });

  resp += '\nSkills alignment:\n';
  skills.forEach(skill => {
    const matches = top.filter(d => d.pageContent.toLowerCase().includes(skill));
    resp += `- ${skill}: ${matches.length > 0 ? `Relevant to ${matches.map(m => m.metadata.title).join(', ')}` : 'No direct matches found in top resources'}\n`;
  });

  resp += '\nSuggested certifications & resources:\n';
  top.forEach(d => {
    resp += `- ${d.metadata.title}: ${summarizeText(d.pageContent, 140)} (see source: ${d.metadata.title})\n`;
  });

  resp += '\nPractical next steps:\n- Build a small project related to a top path\n- Take an introductory certification or course mentioned above\n- Create a portfolio or case-study to demonstrate skills\n';
  return resp;
}

function generateFallbackChatResponse(message, docs) {
  const top = (docs || []).slice(0, 4);
  let resp = `Fallback AI Mentor — answer grounded in local career knowledge:\n\n`;
  resp += `Question: ${message}\n\n`;
  resp += 'Relevant resources:\n';
  top.forEach((d, i) => {
    resp += `${i + 1}. ${d.metadata.title} — ${summarizeText(d.pageContent, 220)}\n`;
  });
  resp += '\nQuick advice:\n- Clarify your interests and pick one area to explore with small hands-on projects.\n- Seek beginner-friendly certifications (search the recommended resources above).\n- Find a mentor or join a community for feedback.\n';
  return resp;
}

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Career RAG server is running' });
});

app.post('/api/profile', async (req, res) => {
  try {
    const profile = req.body.profile;
    if (!profile || !profile.skills || !profile.interests) {
      return res.status(400).json({ error: 'Missing profile, skills, or interests' });
    }
    const profileQuery = getProfileQuery(profile);
    const contextDocs = await retrieveContext(profileQuery);

    if (!HAS_OPENAI_KEY) {
      const fallback = generateFallbackProfileRecommendation(profile, contextDocs);
      return res.json({ assistantMessage: fallback, sources: contextDocs.map(doc => doc.metadata.title) });
    }

    const contextText = formatDocuments(contextDocs);

    const userPrompt = `Student profile:\nName: ${profile.name || 'Student'}\nEducation stage: ${profile.educationStage || 'Unknown'}\nSkills: ${Array.isArray(profile.skills) ? profile.skills.join(', ') : profile.skills}\nInterests: ${Array.isArray(profile.interests) ? profile.interests.join(', ') : profile.interests}\nCareer goals: ${profile.goals || 'Not specified'}\nPreferred industries: ${Array.isArray(profile.preferredIndustries) ? profile.preferredIndustries.join(', ') : profile.preferredIndustries || 'Not specified'}\nLearning style: ${profile.learningStyle || 'Flexible'}\n\nUse the context below to make personalized career recommendations:\n${contextText}`;

    const response = await chatModel.call([
      buildCareerSystemMessage(),
      new HumanMessage(userPrompt),
    ]);

    res.json({ assistantMessage: response.text, sources: contextDocs.map(doc => doc.metadata.title) });
  } catch (error) {
    console.error('Profile route error', error);
    res.status(500).json({ error: 'Failed to generate career recommendations' });
  }
});

app.post('/api/chat', async (req, res) => {
  try {
    const { message } = req.body;
    if (!message) return res.status(400).json({ error: 'Missing message' });
    const contextDocs = await retrieveContext(message);

    if (!HAS_OPENAI_KEY) {
      const fallback = generateFallbackChatResponse(message, contextDocs);
      return res.json({ assistantMessage: fallback, sources: contextDocs.map(doc => doc.metadata.title) });
    }

    const contextText = formatDocuments(contextDocs);

    const userPrompt = `Conversation:\n${message}\n\nUse the relevant career guidance context below:\n${contextText}`;

    const response = await chatModel.call([
      buildChatSystemMessage(),
      new HumanMessage(userPrompt),
    ]);

    res.json({ assistantMessage: response.text, sources: contextDocs.map(doc => doc.metadata.title) });
  } catch (error) {
    console.error('Chat route error', error);
    res.status(500).json({ error: 'Failed to generate chat response' });
  }
});

const port = process.env.PORT || 3000;
async function startServer() {
  if (HAS_OPENAI_KEY) {
    await loadKnowledgeBase();
  } else {
    console.warn('OPENAI_API_KEY is not configured. The server will still run, but RAG endpoints require a valid key.');
  }
  app.listen(port, () => {
    console.log(`Career RAG server listening on http://localhost:${port}`);
  });
}

startServer().catch(error => {
  console.error('Initialization error', error);
});
