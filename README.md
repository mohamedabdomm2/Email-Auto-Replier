<div align="center">

# 📬 Email Auto-Replier

**An AI assistant that answers a training center’s course emails, with guardrails.**

![Python](https://img.shields.io/badge/Python-3.11%2B-3776AB?logo=python&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-webhook-009688?logo=fastapi&logoColor=white)
![Pydantic AI](https://img.shields.io/badge/Pydantic_AI-structured_output-E92063?logo=pydantic&logoColor=white)
![Gemini](https://img.shields.io/badge/Google-Gemini-8E75B2?logo=googlegemini&logoColor=white)
![Apps Script](https://img.shields.io/badge/Google-Apps_Script-4285F4?logo=google&logoColor=white)

[How it works](#-how-it-works) • [Features](#-features) • [Quick start](#-quick-start) • [Connect Gmail](#-connect-gmail) • [Privacy](#-security-and-privacy)

</div>

---

A customer emails a question, Gemini writes a reply using only the course facts, the code checks it, and Gmail saves it as a draft.

## 🧭 How it works

```mermaid
flowchart LR
    C([👤 Customer]) -->|email| G[📥 Gmail]
    G --> S[⚙️ Apps Script]
    S -->|POST /email| T[☁️ Cloudflare Tunnel]
    T --> A[🚀 FastAPI app]
    A <-->|prompt and reply| L[✨ Gemini]
    A -.->|traces| F[📊 Langfuse]
    A -->|checked reply| S
    S -->|draft or send| G
```

<details>
<summary><b>See every request, step by step</b></summary>

```mermaid
sequenceDiagram
    autonumber
    participant G as Gmail
    participant S as Apps Script
    participant T as Tunnel
    participant A as FastAPI
    participant L as Gemini
    participant F as Langfuse

    S->>G: Search for new emails
    G-->>S: Newest message
    S->>T: POST /email + secret
    T->>A: Forward request
    A->>L: Rules, facts and email
    L-->>A: Structured reply
    A->>A: Validate numbers
    A-)F: Send trace
    A-->>T: 200 + JSON
    T-->>S: 200 + JSON
    S->>G: Save draft or send
```

</details>

## ✨ Features

| | Feature | What it does |
|---|---|---|
| 📚 | **Grounded answers** | Tells the model to use only [`facts.md`](facts.md) |
| 🧱 | **Structured output** | Every reply has `topic`, `text` and `needs_human` |
| 🔢 | **Number check** | Rejects numbers of 3+ digits that aren’t in the facts |
| 🔁 | **Retries and backup** | Retries temporary API errors; the last try uses a different model (`BACKUP_MODEL`, default `gemini-3.5-flash-lite`) |
| 🙋 | **Human handoff** | Falls back to a person when no reply can be produced |
| 🌍 | **Multilingual** | Replies in the customer’s language, such as Arabic or English |
| 🔐 | **Protected webhook** | Requires a shared secret of 24+ characters, checked at start-up |
| 📊 | **Tracing** | Shows prompts, tokens and timing in Langfuse |

## 🚀 Quick start

You need [uv](https://docs.astral.sh/uv/) and a [Gemini API key](https://aistudio.google.com/apikey).

```bash
git clone https://github.com/mohamedabdomm2/Email-Auto-Replier.git
cd Email-Auto-Replier
uv sync
cp .env.example .env      # then fill in your keys
uv run uvicorn main:app --reload
```

Open <http://127.0.0.1:8000/docs> and try `POST /email` with your `x-secret`:

```json
{
  "sender": "omar@example.com",
  "subject": "Python course",
  "body": "Hi, when does the next Python course start, and how much is it?"
}
```

| Setting | Needed for |
|---|---|
| `GOOGLE_API_KEY` | Calling Gemini |
| `MODEL` | Choosing the model |
| `BACKUP_MODEL` | Choosing the model for the last try (optional, default `gemini-3.5-flash-lite`) |
| `WEBHOOK_SECRET` | Protecting the webhook |
| `LANGFUSE_PUBLIC_KEY`, `LANGFUSE_SECRET_KEY`, `LANGFUSE_BASE_URL` | Tracing (optional) |

## 📧 Connect Gmail

> [!WARNING]
> Use a Gmail account made only for testing.

1. In a second terminal, run `cloudflared tunnel --url http://127.0.0.1:8000`.
2. In Gmail, create the label `auto-replier` (the same name as `LABEL` in `gmail.gs`) and a filter that adds it to mail sent to `yourname+courses@gmail.com`.
3. At <https://script.google.com>, create a project and paste in [`gmail.gs`](gmail.gs).
4. Under **Project Settings > Script Properties**, add `WEBHOOK_URL` (tunnel address + `/email`) and `WEBHOOK_SECRET`.
5. Send a test email from a different address, run `checkMail` and look in **Drafts**.
6. Run `startTrigger` to check every 5 minutes, and `stopTrigger` to stop.

`SEND = false` saves drafts only. With `SEND = true`, replies are sent unless `needs_human` is true or the reply is a refund: `topic == "refund"` always becomes a draft, because that decision is made in code, not by the model.

## 🧪 Learning steps

| Step | Topic | Command |
|---|---|---|
| 1 | Call Gemini | `uv run python main.py 1` |
| 2 | Model settings | `uv run python main.py 2` |
| 3 | Rules and facts | `uv run python main.py 3` |
| 4 | Validated output | `uv run python main.py 4` |
| 5 | Tracing | `uv run python main.py 5` |
| 6 | Webhook | `uv run uvicorn main:app --reload` |
| 7–8 | Gmail | `checkMail`, then `startTrigger` |

## 📁 Project structure

```text
├── main.py          # App: Gemini, validation, webhook
├── gmail.gs         # Gmail connection
├── facts.md         # The course facts
├── test_main.py     # Tests for the number check
├── .env.example     # Settings template
└── pyproject.toml   # Dependencies
```

## 🔒 Security and privacy

- Never commit `.env`.
- `WEBHOOK_SECRET` must be 24 characters or longer. The app refuses to start without it, and a missing secret never means "no password needed".
- Stop the tunnel when you finish, because anyone with the address can reach your app.
- Langfuse stores the text of emails and replies, so use made-up data.
- Check Google’s data terms for your Gemini plan before using real emails.
- The number check is not a full fact check, so review drafts before sending.