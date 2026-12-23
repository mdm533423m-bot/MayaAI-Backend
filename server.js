
const express = require("express");
const OpenAI = require("openai");
const cors = require("cors");
const { rateLimit } = require("express-rate-limit");

const app = express();

app.use(cors());
app.use(express.json({ limit: "5mb" }));

app.use(rateLimit({
  windowMs: 60 * 1000,
  limit: 20
}));

const ai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

app.get("/", (req, res) => {
  res.send("MayaAI Backend is running!");
});

app.post("/chat", async (req, res) => {
  try {
    if (req.headers.authorization !==
        `Bearer ${process.env.APP_TOKEN}`) {
      return res.status(401).json({
        error: "Unauthorized"
      });
    }

    const message = req.body.message;

    if (!message || typeof message !== "string") {
      return res.status(400).json({
        error: "প্রশ্ন লিখে পাঠাও।"
      });
    }

    const response = await ai.responses.create({
      model: "gpt-6.3-astra",
      instructions:
        "তোমার নাম মায়া। তুমি একজন বন্ধুসুলভ ব্যক্তিগত AI Assistant। সবসময় সহজ ও সুন্দর বাংলায় উত্তর দেবে।",
      input: message
    });

    res.json({
      answer: response.output_text
    });

  } catch (error) {
    console.error("MayaAI error:", error.message);

    res.status(500).json({
      error: "দুঃখিত, মায়া এখন উত্তর দিতে পারছে না।"
    });
  }
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log("MayaAI server running on port " + PORT);
});
const express = require("express");
const cors = require("cors");
const rateLimit = require("express-rate-limit");
const OpenAI = require("openai");

const app = express();
app.use(cors());
app.use(express.json());

// Basic rate limit
app.use(
  rateLimit({
    windowMs: 60 * 1000,
    max: 30,
  })
);

// Optional APP_TOKEN check if set in Render
const APP_TOKEN = process.env.APP_TOKEN;
app.use((req, res, next) => {
  if (!APP_TOKEN) return next();
  if (req.path === "/") return next();
  const token = req.headers["x-app-token"] || req.headers.authorization?.replace("Bearer ", "");
  if (token !== APP_TOKEN) {
    return res.status(401).json({ error: "Unauthorized" });
  }
  next();
});

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

app.get("/", (req, res) => {
  res.json({ status: "ok", assistant: "MayaAI" });
});

app.post("/api/chat", async (req, res) => {
  try {
    const { message } = req.body || {};
    if (!message || typeof message !== "string") {
      return res.status(400).json({ error: "message is required" });
    }

    if (!process.env.OPENAI_API_KEY) {
      return res.status(500).json({ error: "OPENAI_API_KEY is missing" });
    }

    const response = await openai.responses.create({
      model: "gpt-4.1-mini",
      instructions:
        "তুমি MayaAI, একজন সহায়ক বাংলা AI অ্যাসিস্ট্যান্ট। সহজ, পরিষ্কার ও বাস্তবসম্মত উত্তর দাও।",
      input: message,
    });

    res.json({ reply: response.output_text });
  } catch (err) {
    console.error("Chat error:", err);
    res.status(500).json({ error: err.message || "AI request failed" });
  }
});

const port = process.env.PORT || 3000;
app.listen(port, "0.0.0.0", () => {
  console.log(`MayaAI backend running on port ${port}`);
});
