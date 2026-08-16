DocuMind — Keys, How to obtain them, and Deploy instructions

1) OpenAI (ChatGPT API)
   - Sign up at https://platform.openai.com/
   - Create an API key under your account -> View API keys
   - Store it in the server .env as OPENAI_API_KEY
   - Usage: server will call OpenAI via /api/ai/generate. Do not put keys client-side.

2) Telegram Bot
   - Talk to @BotFather on Telegram, use /newbot, follow steps.
   - BotFather returns the bot token (format: 123456:ABC-DEF...) — store in TELEGRAM_BOT_TOKEN
   - To get a chatId for testing, message your bot and check updates via https://api.telegram.org/bot<token>/getUpdates or use getMe /webhook

3) Paymob (Egyptian payments provider)
   - Sign up at Paymob merchant portal, obtain API key and merchant ID.
   - Provide PAYMOB_API_KEY in .env and optionally PAYMOB_AUTH_URL for direct auth tests.

4) Google OAuth / Google Cloud
   - Create project at https://console.cloud.google.com/
   - Enable OAuth consent screen and create OAuth credentials (OAuth 2.0 Client IDs)
   - Set Authorized redirect URI to https://<your-domain>/oauth-callback.html or http://localhost:5500/oauth-callback.html for local testing
   - Put GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET in .env

5) PostgreSQL
   - For production use managed DB (Heroku Postgres, Railway, Supabase, DigitalOcean)
   - Local testing: install PostgreSQL and create a DB, set PG_CONNECTION=postgresql://user:pass@localhost:5432/dbname

6) SMTP (for test emails)
   - Use providers: Mailgun, SendGrid, Gmail SMTP (less recommended), or a transactional provider
   - Set SMTP_URL or SMTP_HOST/SMTP_PORT/SMTP_USER/SMTP_PASS in .env
   - For Gmail with 2FA you need an App Password or use an external provider

7) Deploying server (free/cheap options)
   - Railway: push repo, add env vars in project settings, add Postgres plugin
   - Render: create Web Service, set build/start commands, connect database
   - Vercel: Serverless functions (may need adaptation); prefer Railway/Render for full Express app.

8) How to get a free domain & enable HTTPS
   - Use Netlify or Vercel (free TLS) for static frontend and use Railway/Render for backend; or use a single host like Render with full stack and a free SSL cert.
   - You can use Cloudflare + a free subdomain, or Freenom for free domain names (.tk/.ml etc).

Security Notes:
 - Never store real API keys in the frontend or commit them to git.
 - Use server-side proxy / rate-limiting for AI to avoid abuse.
 - Rotate keys if leaked and keep audit logs.

