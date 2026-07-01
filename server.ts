import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Initialize Gemini client on server with correct user-agent header
  let ai: GoogleGenAI | null = null;
  if (process.env.GEMINI_API_KEY) {
    ai = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }

  // API endpoints FIRST
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", time: new Date().toISOString() });
  });

  // AI-Powered Task Suggestions
  app.post("/api/ai/suggest", async (req, res) => {
    const { title, description } = req.body;
    if (!process.env.GEMINI_API_KEY || !ai) {
      return res.status(400).json({ 
        error: "Gemini API key is not configured. Please add GEMINI_API_KEY to your secrets in Settings." 
      });
    }
    try {
      const prompt = `Given the task title "${title}" and description "${description || 'None'}", generate a list of 3 to 5 action-oriented, precise subtasks to help complete it.
Format your response strictly as a JSON array of strings. Do not include markdown formatting, backticks, or 'json' headers. 
Example Output: ["Gather requirements", "Write design doc", "Review with team"]`;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
      });

      const text = response.text || "[]";
      const cleaned = text.replace(/```json/g, "").replace(/```/g, "").trim();
      const subtasks = JSON.parse(cleaned);
      res.json({ subtasks });
    } catch (err: any) {
      console.error("AI suggest error:", err);
      res.status(500).json({ error: err.message || "Failed to generate subtask suggestions" });
    }
  });

  // Natural Language Task Creation
  app.post("/api/ai/nlp-task", async (req, res) => {
    const { text } = req.body;
    if (!process.env.GEMINI_API_KEY || !ai) {
      return res.status(400).json({ 
        error: "Gemini API key is not configured. Please add GEMINI_API_KEY to your secrets in Settings." 
      });
    }
    try {
      const prompt = `Parse the following natural language task description into a structured JSON task object.
Task text: "${text}"

The JSON must contain the following keys:
- title: string (e.g., "Meet Prakash")
- description: string (further context or empty string if none)
- priority: one of "low", "medium", "high"
- category: string (e.g., "Work", "Personal", "Health", "Finance" - default is "Personal")
- tags: array of strings (e.g., ["meeting", "study"])
- dueDate: ISO 8601 date-time string (e.g., "2026-07-02T18:00:00Z"). Assume today's date is 2026-07-01. If "tomorrow" is mentioned, it is 2026-07-02. If no time is specified, default to 18:00:00 local time on the target day.

Format your output strictly as a raw JSON object, without backticks, markdown styling, or additional text.`;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
      });

      const resText = response.text || "{}";
      const cleaned = resText.replace(/```json/g, "").replace(/```/g, "").trim();
      const taskData = JSON.parse(cleaned);
      res.json({ taskData });
    } catch (err: any) {
      console.error("AI NLP parse error:", err);
      res.status(500).json({ error: err.message || "Failed to parse natural language task" });
    }
  });

  // Smart Priorities & Reordering
  app.post("/api/ai/prioritize", async (req, res) => {
    const { tasks } = req.body;
    if (!process.env.GEMINI_API_KEY || !ai) {
      return res.status(400).json({ 
        error: "Gemini API key is not configured. Please add GEMINI_API_KEY to your secrets in Settings." 
      });
    }
    try {
      const prompt = `Review this list of user tasks and recommend the optimal priority levels.
Tasks: ${JSON.stringify(tasks.map((t: any) => ({ id: t.id, title: t.title, currentPriority: t.priority, category: t.category, dueDate: t.dueDate, status: t.status })))}

Return a JSON array of objects with the exact key signatures:
- id: string (matching the task's id)
- suggestedPriority: "low" | "medium" | "high"
- reason: string (brief, friendly, human-centric explanation of why)

Format your output strictly as a raw JSON array, without backticks, markdown styling, or additional text.`;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
      });

      const resText = response.text || "[]";
      const cleaned = resText.replace(/```json/g, "").replace(/```/g, "").trim();
      const analysis = JSON.parse(cleaned);
      res.json({ analysis });
    } catch (err: any) {
      console.error("AI prioritization error:", err);
      res.status(500).json({ error: err.message || "Failed to prioritize tasks" });
    }
  });

  // Productivity Analytics & Insights
  app.post("/api/ai/insights", async (req, res) => {
    const { stats } = req.body;
    if (!process.env.GEMINI_API_KEY || !ai) {
      return res.status(400).json({ 
        error: "Gemini API key is not configured. Please add GEMINI_API_KEY to your secrets in Settings." 
      });
    }
    try {
      const prompt = `Generate 3 personalized, highly motivational, and actionable productivity tips based on these dashboard stats:
- Total Tasks Created: ${stats.total}
- Completed Tasks: ${stats.completed}
- Pending/Active Tasks: ${stats.pending}
- Overdue Tasks: ${stats.overdue}
- High Priority Pending: ${stats.highPriorityPending}
- Overall Task Completion Rate: ${stats.completionRate}%

Format your response strictly as a JSON array of strings (exactly 3 items). Do not include markdown formatting, backticks, or list numbers.`;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
      });

      const resText = response.text || "[]";
      const cleaned = resText.replace(/```json/g, "").replace(/```/g, "").trim();
      const insights = JSON.parse(cleaned);
      res.json({ insights });
    } catch (err: any) {
      console.error("AI insights error:", err);
      res.status(500).json({ error: err.message || "Failed to generate productivity insights" });
    }
  });

  // Vite middleware setup for full-stack React routing
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running at http://localhost:${PORT}`);
  });
}

startServer();
