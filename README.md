# Aradhya Developers Website Backend

This repository contains a static website for Aradhya Developers and a Node.js backend to power:

- a contact form at `/api/contact`
- an AI chatbot at `/api/chat`
- a health check endpoint at `/health`

## Running locally

1. Copy `.env.example` to `.env`.
2. Fill in `OPENAI_API_KEY` or `HF_API_KEY` to enable the chatbot.
3. Install dependencies:

   ```bash
   npm install
   ```

4. Start the server:

   ```bash
   npm start
   ```

5. Open the site in a browser at `http://localhost:3000`.

## Deploying to Vercel

This project is ready for deployment on Vercel with the static frontend in `public/` and serverless API routes in `api/`.

1. Push the repository to GitHub.
2. Create a new Vercel project and connect it to the repository.
3. Configure environment variables on Vercel:
   - `OPENAI_API_KEY` or `HF_API_KEY`
   - `AI_PROVIDER` (`openai` or `huggingface`)
   - optional `OPENAI_MODEL`
4. Deploy.

Vercel will serve the website from `public/`, and the chatbot/contact endpoints from `/api/chat` and `/api/contact`.

## Environment variables

- `PORT` - optional server port (default `3000`)
- `AI_PROVIDER` - `openai` or `huggingface`
- `OPENAI_API_KEY` - OpenAI API key for chat replies
- `OPENAI_MODEL` - optional OpenAI model name (default `gpt-4o-mini`)
- `HF_API_KEY` - Hugging Face API key for chat replies

## Notes

- Contact messages are saved to `data/contacts.jsonl`.
- Static files are served from `public/`.
- The backend intentionally ignores dotfiles so `.env` is not served publicly.
