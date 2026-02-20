# monitor-mcp

LinkedIn/XING/arXiv topic monitor with WhatsApp notifications. Searches configurable topics via Brave Search API and arXiv, deduplicates results, and sends new findings via WhatsApp at fixed times (07:00, 13:00, 17:30 Europe/Berlin).

## Features
- Brave Search API for web results (LinkedIn, XING, general web)
- arXiv paper monitoring (AI, RAG, Legal AI topics)
- URL-based deduplication — only new results are reported
- Monthly Brave API usage tracking (shown in each notification)
- Fixed-time scheduling in Europe/Berlin timezone
- WhatsApp delivery via [openclaw](https://github.com/klapom/secretary)

## Topics monitored
- **AI Player** — Anthropic, Claude, OpenAI, ChatGPT, Google Gemini/DeepMind
- **KI Automatisierung** — AI Agents, RAG, Agentic RAG, Enterprise RAG
- **NewLaw** — Harvey AI, DLA Piper, Legal AI, Legal Tech
- **OMNINET** — OMNITRACKER, OMNINET

## Configuration
Copy `.env.example` to `.env`:
- `BRAVE_API_KEY` — [Brave Search API](https://api.search.brave.com/) key
- `GATEWAY_TOKEN` — openclaw gateway token
- `WHATSAPP_TO` — recipient number without `+` (e.g. `491234567890`)
- `STATE_FILE` — path to deduplication state file

## Running
```bash
npm install && npm run build

# Run once (for testing)
node --env-file=.env dist/index.js --once

# Run as daemon (auto-schedules 07:00 / 13:00 / 17:30)
nohup node --env-file=.env dist/index.js >> ~/.monitor-mcp/monitor.log 2>&1 &
```

## Auto-start on boot (crontab)
```
@reboot cd /path/to/monitor-mcp && nohup node --env-file=.env dist/index.js >> ~/.monitor-mcp/monitor.log 2>&1 &
```
