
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
