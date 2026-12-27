# Muhammed's email auto-replier (ready to code)

One small app. A customer's email comes in, Gemini writes the reply, our code checks it, and Gmail saves it as a draft.

    Gmail  ->  our app (main.py)  ->  Gemini
      ^              |        \
      |              |         ->  Langfuse (what happened inside)
      +--- reply ----+

This is the version you complete during the session. Look for the `STEP` headings: each one says what to write. If you miss a step, copy it from the finished version, under the same heading.

| File | What it is |
|---|---|
| `main.py` | The app: steps 1 to 6 |
| `gmail.gs` | The Gmail side: steps 7 and 8 |
| `facts.md` | The only facts the app may use |
| `.env.example` | The settings. Copy it to `.env`. |

## Before the session

1. Install [uv](https://docs.astral.sh/uv/), then run `uv sync` in this folder.
2. Copy `.env.example` to `.env` and fill in `GOOGLE_API_KEY` (create one at https://aistudio.google.com/apikey).
3. For step 5, create a free project at https://cloud.langfuse.com and add its keys to `.env`.
4. For step 7, create a Gmail account just for testing. Don't use your own mailbox.

## The steps

| Step | What we add | Try it |
|---|---|---|
| 1 | Call Gemini | `uv run python main.py 1` |
| 2 | Change the settings: our own picker, then Gemini | `uv run python main.py 2` |
| 3 | Control the input: rules and facts | `uv run python main.py 3` |
| 4 | Control the output: Pydantic AI | `uv run python main.py 4` |
| 5 | See the traces: Langfuse | `uv run python main.py 5` |
| 6 | Our webhook: FastAPI | `uv run uvicorn main:app --reload`, then http://127.0.0.1:8000/docs |
| 7 | Connect Gmail | Run `checkMail` in Apps Script |
| 8 | Send the reply | Run `startTrigger` in Apps Script |

## Connecting Gmail (steps 7 and 8)

1. Put any long random text in `.env` as `WEBHOOK_SECRET`, and start the app with uvicorn.
2. Apps Script runs on Google's servers, so the app needs a public address. In a second terminal, run
   `cloudflared tunnel --url http://127.0.0.1:8000` and copy the https address it prints.
   The address changes every time, and anyone who has it can reach your app, so stop the tunnel after the session.
3. In the test mailbox, create the label `auto-reply` and a filter: emails sent to `yourname+courses@gmail.com` get that label.
4. Open https://script.google.com with the test account, create a project and paste `gmail.gs` into it.
5. In Project Settings > Script Properties, add `WEBHOOK_URL` (the public address + `/email`) and `WEBHOOK_SECRET`.
6. Send an email to `yourname+courses@gmail.com` from a **different** address. The script never answers its own account.
7. Run `checkMail`, allow access, and look in Drafts.

`SEND` starts as `false`, so the app only saves drafts. Change it to `true` when you trust the replies.
Even then, emails that need a person stay drafts. Run `stopTrigger` when you are done.

Each thread is answered once. To test the same thread again, remove its `auto-replied` label.

## Good to know

- New Gemini models ignore `temperature`, `top_p` and `top_k`, and later ones will refuse them
  (https://ai.google.dev/gemini-api/docs/whats-new-gemini-3.6). Step 2 shows these three on our own small list.
- To keep the text of emails out of Langfuse, use `Agent.instrument_all(InstrumentationSettings(include_content=False))`,
  imported from `pydantic_ai.models.instrumented`.
- The free Gemini tier has limits, and Google may use what you send on it. Use made-up emails only.
- Langfuse stores the full text of every email and reply, so ask the same question about real customer data.
