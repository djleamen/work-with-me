# Work With Me - AI-Powered Collaborative Drawing App

An intelligent, interactive drawing web application that combines creative freedom with AI assistance. Perfect for artists, students working on homework, visualizing math equations, and anyone who wants an AI companion while drawing.

You draw or write on a canvas, and a vision-capable OpenAI model sees a snapshot of it on every turn. It answers in the chat panel and can write or draw on the same canvas, for example writing the answer next to `5 + √25 =`, or sketching what you asked for. If you pause while drawing, it may check in on its own, but only when it has something useful to say.

![Work With Me solving an integral with AI assistance](docs/math.png)

![A hand-drawn sun, with an ocean added by the AI](docs/draw.png)

![The AI showing integration as the area under a curve](docs/visualize.png)

## Features

- Pen, eraser, fill, line and circle tools, with brush size and colour
- Undo, clear and save as image
- Chat with an AI that reads the canvas, solves maths you have written, and explains its working
- The AI can add text, lines, paths, circles and rectangles to the canvas; you can turn its drawing off
- Automatic check-ins when you pause while drawing

## How it fits together

```
src/                  Static web app (vanilla JS, no build step)
  index.html          Page and toolbar
  app.js              Canvas, tools, chat, and the turn logic
  ws-client.js        WebSocket client for the server below
  ai-service.js       Direct-to-OpenAI fallback used when the server is not running
server/
  server.js           Express + ws server; streams each assistant turn from OpenAI
  test-client.js      Manual WebSocket smoke test
```

The page serves itself with `python3 -m http.server` on port 8000. When the WebSocket server on `ws://localhost:3001` is reachable, each turn goes through it, and the OpenAI key stays on the server. If the server is not running, the page asks for an OpenAI key and calls OpenAI from the browser. That key is stored in the browser's `localStorage`. Skip the key prompt to use demo mode, which gives canned replies and a local canvas analysis without calling OpenAI.

Each turn sends the message, a few canvas facts and a PNG snapshot. The model replies with one JSON object, `{"reply": "...", "commands": [...]}`, and the server streams the reply and each command to the page as soon as it has been parsed. The WebSocket messages are:

| Client → server | Server → client |
|---|---|
| `assist` `{ turnId, content, context, canvasImage }` | `assist_reply`, `assist_command` (one per command), `assist_done`, `assist_error` |
| `ping` | `pong` |

## Getting started

Prerequisites: Node.js 20 or newer, Python 3, and an OpenAI API key for a vision-capable model.

```bash
cp .env.example .env        # then set OPENAI_API_KEY
cd server && npm install && cd ..
./start.sh                  # web app on :8000, WebSocket server on :3001
```

Open http://localhost:8000. To run the two parts separately, use `./start-web.sh` and `./start-server.sh`.

### Configuration (`.env`)

| Variable | Default | Purpose |
|---|---|---|
| `OPENAI_API_KEY` | — | Required for AI features. Without it the server starts, and AI turns return an error |
| `OPENAI_VISION_MODEL` | `gpt-5.5` | Must accept image input |
| `OPENAI_REASONING_EFFORT` | `low` | GPT-5 / o-series only: `none`, `low`, `medium`, `high` |
| `PORT` | `3001` | WebSocket/HTTP port. The page connects to 3001, so change `src/ws-client.js` too |
| `ALLOWED_ORIGINS` | — | Extra comma-separated origins allowed to connect. `localhost` and `127.0.0.1` are always allowed |

The server also exposes `GET /health` and `GET /stats`.

## Development

```bash
npm install
npm run lint
node server/test-client.js   # with the server running
```

There are no automated tests yet. See `.github/copilot-instructions.md` for code conventions and the manual test checklist.
