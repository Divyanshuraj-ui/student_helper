import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenerativeAI } from '@google/generative-ai';

dotenv.config();
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const app = express();
const port = process.env.PORT || 3000;
const geminiKey = process.env.GEMINI_API_KEY;

let genAI = null;
if (!geminiKey) {
  console.warn('WARNING: GEMINI_API_KEY is not set. API routes will fail until the key is configured.');
} else {
  genAI = new GoogleGenerativeAI(geminiKey);
}

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

const createChatResponse = async (prompt) => {
  if (!genAI) {
    throw new Error('Gemini API key is missing. Set GEMINI_API_KEY in .env.');
  }
  const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
  const result = await model.generateContent(prompt);
  const response = await result.response;
  return response.text();
};

const parseAssistantJson = (text) => {
  try {
    return JSON.parse(text);
  } catch (error) {
    const trimmed = text.trim();
    if (trimmed.startsWith('```')) {
      const stripped = trimmed.replace(/^```json\n?|```$/g, '').trim();
      return JSON.parse(stripped);
    }
    throw error;
  }
};

app.post('/api/explain', async (req, res) => {
  const { topic } = req.body;
  if (!topic) return res.status(400).json({ error: 'Topic is required' });
  try {
    const prompt = `Produce a JSON object with keys simpleExplanation, diagram, examples, and quizQuestions for the student topic: ${topic}. Keep the explanation simple, add a short ASCII-style diagram, provide 3 examples, and give 3 quiz questions.`;
    const raw = await createChatResponse(prompt);
    const data = parseAssistantJson(raw);
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: error.message || 'Failed to generate explanation' });
  }
});

app.post('/api/plan', async (req, res) => {
  const { subjects, examDate, freeHours } = req.body;
  if (!subjects || !examDate || !freeHours) return res.status(400).json({ error: 'subjects, examDate, and freeHours are required' });
  try {
    const prompt = `Create a study plan JSON with keys dailyTimetable, revisionSchedule, and weakTopicPriority using the subjects ${subjects.join(', ')}, exam date ${examDate}, and ${freeHours} free hours per day. Keep it practical and student-friendly.`;
    const raw = await createChatResponse(prompt);
    const data = parseAssistantJson(raw);
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: error.message || 'Failed to generate study plan' });
  }
});

app.post('/api/assignment', async (req, res) => {
  const { question } = req.body;
  if (!question) return res.status(400).json({ error: 'Question is required' });
  try {
    const prompt = `Given the assignment question: ${question}, return JSON with summary, structure, references, and plagiarismSafeSuggestions. Keep the output student-friendly and actionable.`;
    const raw = await createChatResponse(prompt);
    const data = parseAssistantJson(raw);
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: error.message || 'Failed to generate assignment help' });
  }
});

app.post('/api/stress', async (req, res) => {
  const { mood } = req.body;
  if (!mood) return res.status(400).json({ error: 'Mood is required' });
  try {
    const prompt = `The student feels ${mood}. Return JSON with breathingExercise, studyBreak, and motivationalTip. Keep it short and calming.`;
    const raw = await createChatResponse(prompt);
    const data = parseAssistantJson(raw);
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: error.message || 'Failed to generate stress advice' });
  }
});

app.post('/api/career', async (req, res) => {
  const { goal } = req.body;
  if (!goal) return res.status(400).json({ error: 'Goal is required' });
  try {
    const prompt = `For the career goal: ${goal}, return JSON with role, skills, freeCourses, projectIdeas, and internshipRoadmap. Keep it practical and oriented for a student building a roadmap.`;
    const raw = await createChatResponse(prompt);
    const data = parseAssistantJson(raw);
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: error.message || 'Failed to generate career roadmap' });
  }
});

app.listen(port, () => {
  console.log(`Server listening at http://localhost:${port}`);
});
