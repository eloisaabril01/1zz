const express = require("express");
const multer = require("multer");
const fetch = require("node-fetch");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;
const ANTHROPIC_API_KEY = process.env.ANTHROPIC_API_KEY;

// Multer: store in memory
const storage = multer.memoryStorage();
const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith("image/")) cb(null, true);
    else cb(new Error("Only image files allowed"));
  },
});

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

// ── OCR via Claude Vision ─────────────────────────────────────
app.post("/api/extract-text", upload.single("image"), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: "No image uploaded" });

    const base64 = req.file.buffer.toString("base64");
    const mediaType = req.file.mimetype; // e.g. image/jpeg

    const claudeRes = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": ANTHROPIC_API_KEY,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: "claude-haiku-4-5-20251001",
        max_tokens: 1024,
        messages: [
          {
            role: "user",
            content: [
              {
                type: "image",
                source: { type: "base64", media_type: mediaType, data: base64 },
              },
              {
                type: "text",
                text: `This is a chat/WhatsApp/Instagram screenshot. 
Extract ONLY the most recent message(s) sent TO the user (i.e. the last incoming message they received).
Return just the message text, no labels, no timestamps, no sender names.
If there are multiple recent incoming messages, include all of them in order.
Preserve emojis and any Hindi/Hinglish text exactly as written.
Output only the raw message text, nothing else.`,
              },
            ],
          },
        ],
      }),
    });

    if (!claudeRes.ok) {
      const err = await claudeRes.text();
      throw new Error(`Claude API ${claudeRes.status}: ${err}`);
    }

    const data = await claudeRes.json();
    const text = data.content?.[0]?.text?.trim() || "";
    res.json({ text });
  } catch (err) {
    console.error("Vision OCR error:", err);
    res.status(500).json({ error: "Image extraction failed: " + err.message });
  }
});

// ── Rizz generation endpoint ──────────────────────────────────
app.post("/api/generate-rizz", async (req, res) => {
  const { message, vibe, language } = req.body;

  if (!message) return res.status(400).json({ error: "Message is required" });

  const langLabel =
    language === "hinglish"
      ? "Hinglish (mix of Hindi and English)"
      : language === "hindi"
      ? "Hindi"
      : "English";

  const vibeMap = {
    funny: "funny and humorous",
    flirty: "flirty and charming",
    confident: "bold and confident",
    romantic: "sweet and romantic",
    savage: "savage and witty",
  };

  const vibeDesc = vibeMap[vibe] || "charming";

  const prompt = `You are a rizz expert. Someone received this message: "${message}"

Generate a ${vibeDesc} reply in ${langLabel}. 

Rules:
- Make it natural and smooth
- Keep it short (1-3 sentences max)
- Match the vibe perfectly
- If Hinglish, naturally mix Hindi words with English
- Do NOT add any explanation, just give the reply directly
- Make it genuinely witty/charming/funny based on the vibe

Reply:`;

  try {
    const apiRes = await fetch(
      "https://magicloops.dev/api/loop/e58a5f74-12e2-47a3-af9f-895b37d5f528/run",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: prompt }),
      }
    );

    if (!apiRes.ok) {
      const errText = await apiRes.text();
      throw new Error(`MagicLoop API error ${apiRes.status}: ${errText}`);
    }

    const data = await apiRes.json();
    // API returns { reply: "..." }
    const reply = data.reply || data.message || data.response || JSON.stringify(data);
    res.json({ reply });
  } catch (err) {
    console.error("MagicLoop error:", err);
    res.status(500).json({ error: "Failed to generate rizz: " + err.message });
  }
});

// ── Serve frontend ────────────────────────────────────────────
app.get("*", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

app.listen(PORT, () => {
  console.log(`🔥 Rizz Generator running on port ${PORT}`);
});
