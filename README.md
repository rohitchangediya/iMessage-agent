# iMessage AI Bot (Spectrum + OpenRouter)

A minimal example of building an AI assistant over **iMessage** using [Spectrum](https://photon.codes/docs/spectrum-ts) (Photon’s messaging SDK) and [OpenRouter](https://openrouter.ai/) for the LLM.

This repo is meant as **learning material**: it shows how messaging infrastructure and AI logic fit together without a separate web server.

## How it works

```
You (iMessage)  →  Photon / Spectrum  →  src/index.ts  →  OpenRouter  →  reply back via iMessage
```

![Terminal demo: iMessage in, OpenRouter reply, iMessage out](./assets/how-it-works.gif)

| File | Role |
|---|---|
| `src/index.ts` | Listens for inbound iMessage text, keeps per-user chat history, sends replies |
| `src/ai.ts` | Calls OpenRouter’s chat completions API |

Spectrum handles iMessage transport (receive/send). Your code only decides what to do with each message.

## Prerequisites

- **Node.js 20+** (uses `--env-file` for `.env` loading)
- A [Photon](https://app.photon.codes) project with **iMessage** enabled
- An [OpenRouter](https://openrouter.ai/keys) API key

## Setup

1. Clone the repo and install dependencies:

   ```sh
   npm install
   ```

2. Copy the example env file and fill in your credentials:

   ```sh
   cp .env.example .env
   ```

   | Variable | Where to get it |
   |---|---|
   | `PROJECT_ID` | [Photon dashboard](https://app.photon.codes) → Project → Settings |
   | `PROJECT_SECRET` | Same as above |
   | `OPENROUTER_API_KEY` | [openrouter.ai/keys](https://openrouter.ai/keys) |
   | `OPENROUTER_MODEL` | Optional — defaults to `openai/gpt-4o-mini`. See [models](https://openrouter.ai/models). |

3. On the Photon dashboard, note the **iMessage number** your project uses. Text that number from your phone to talk to the bot.

## Run

```sh
# Production-style
npm run start

# Dev with auto-reload on file changes
npm run dev
```

You should see `Listening for iMessage…` in the terminal. Send a text message to your Photon iMessage line and watch the logs.

## Project structure

```
src/
  index.ts   # Spectrum app + message loop
  ai.ts      # OpenRouter API client
.env.example # Template for secrets (never commit .env)
```

## Things to try (learning exercises)

- Change the system prompt in `src/ai.ts`
- Swap models via `OPENROUTER_MODEL` (e.g. `anthropic/claude-sonnet-4`, `google/gemini-2.5-flash`)
- Add `message.react()` or `space.responding()` for richer iMessage UX (see [Spectrum docs](https://photon.codes/docs/spectrum-ts))
- Persist chat history to a file or database instead of in-memory `Map`
- Add the [terminal provider](https://photon.codes/docs/spectrum-ts) for local testing without iMessage

## Troubleshooting

| Symptom | Likely cause |
|---|---|
| `projectId and projectSecret` error | `.env` missing or not loaded — use `npm run start` (loads `.env` automatically) |
| App starts but no logs when texting | Texting the wrong number, or iMessage not enabled on your Photon project |
| OpenRouter errors | Invalid API key or model name |
| `Connection dropped` on reactions/typing | Photon iMessage gRPC hiccup — this example uses plain `space.send()` for reliability |

## Security notes (before you publish)

- **Never commit `.env`** — it is gitignored; keep it that way
- Rotate keys if they were ever exposed
- OpenRouter keys can be scoped and rate-limited in their dashboard

## License

MIT — see [LICENSE](./LICENSE).

## Links

- [Spectrum TypeScript docs](https://photon.codes/docs/spectrum-ts)
- [Photon dashboard](https://app.photon.codes)
- [OpenRouter docs](https://openrouter.ai/docs)
