# 🔥 RizzGPT — AI Rizz Generator

Get smooth AI-generated replies to any chat message. Supports English, Hindi, and Hinglish. Upload screenshots or type manually.

## Features

- 📸 **Screenshot upload** with auto text extraction (Tesseract OCR)
- 🌐 **Language selector** — English / Hinglish / Hindi
- 🎭 **5 vibes** — Flirty, Funny, Confident, Romantic, Savage
- ⚡ **MagicLoop AI** powered replies
- 📋 One-tap copy
- 🔥 Rizz meter score

## Tech Stack

- **Backend**: Node.js + Express
- **OCR**: Tesseract.js (free, runs on-server)
- **AI**: MagicLoop API
- **Frontend**: Vanilla HTML/CSS/JS (no framework)

## Deploy to Render

1. **Push to GitHub**:
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git remote add origin YOUR_GITHUB_REPO_URL
   git push -u origin main
   ```

2. **Create Render Web Service**:
   - Go to [render.com](https://render.com) → New → Web Service
   - Connect your GitHub repo
   - Render auto-detects `render.yaml`
   - Build Command: `npm install`
   - Start Command: `npm start`
   - Under **Environment Variables**, add:
     - `ANTHROPIC_API_KEY` = your key from [console.anthropic.com](https://console.anthropic.com)
   - Click **Deploy**

3. **Done!** Your app will be live at `https://rizz-generator.onrender.com`

## Local Development

```bash
npm install
npm start
# Open http://localhost:3000
```

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| POST | `/api/extract-text` | OCR image → text (multipart/form-data, field: `image`) |
| POST | `/api/generate-rizz` | Generate reply (JSON: `message`, `vibe`, `language`) |
