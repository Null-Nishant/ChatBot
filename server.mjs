import express from "express";
import { GoogleGenAI } from "@google/genai";
import { fileURLToPath } from "node:url";

const apiKey = process.env.GEMINI_API_KEY;

if (!apiKey) {
  throw new Error("Add GEMINI_API_KEY to your .env file.");
}

const ai = new GoogleGenAI({ apiKey });
const app = express();
const port = 3000;

const publicFolder = fileURLToPath(new URL("./public/", import.meta.url));

app.use(express.json({ limit: "16kb" }));
app.use(express.static(publicFolder));

app.post("/api/chat", async (req, res) => {
  const message = req.body?.message;

  if (typeof message !== "string" || !message.trim()) {
    return res.status(400).json({ error: "Please type a message." });
  }

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3.8-flash",
      contents: message.trim(),
      config: {
        systemInstruction:
          "You are a friendly tutor. Reply in simple Hinglish.",
      },
    });

    const reply = response.text?.trim();

    if (!reply) {
      return res.status(502).json({ error: "Gemini returned an empty reply." });
    }

    return res.json({ reply });
  } catch (error) {
    console.error("Gemini request failed:", error.status ?? error.name);
    return res.status(502).json({
      error: "Gemini request failed. Check the VS Code terminal.",
    });
  }
});

app.listen(port, "127.0.0.1", () => {
  console.log(`Chatbot running at http://127.0.0.1:${port}`);
});
