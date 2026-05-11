import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { GoogleGenerativeAI } from "@google/generative-ai";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

/* ✅ 1. Initialize Gemini (TOP of file) */
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

/* ✅ 2. Your API route */
app.post("/review", async (req, res) => {
  try {
    const { resume } = req.body;

    if (!resume) {
      return res.status(400).json({ error: "Resume is required" });
    }

    const model = genAI.getGenerativeModel({
      model: "gemini-pro",
    });

    const result = await model.generateContent({
      contents: [
        {
          role: "user",
          parts: [
            {
              text: `You are a resume reviewer. Analyze this:\n${resume}`,
            },
          ],
        },
      ],
    });

    const response = result.response;
    const text = response.text();

    res.json({ result: text });

  } catch (err) {
    console.log("🔥 ERROR:", err);
    res.status(500).json({ error: err.message });
  }
});

/* ✅ 3. Start server */
app.listen(5000, () => {
  console.log("Server running on port 5000");
});