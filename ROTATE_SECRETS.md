ROTATE_SECRETS.md

Immediate rotation checklist for exposed credentials found in the project.

IMPORTANT: Do NOT run or share these secrets in the frontend after rotation. After rotating, update server-side secret store and redeploy.

1) Telegram (bot token exposed)
- Action summary:
  1. Sign into https://t.me/BotFather with the account that owns the bot.
  2. Use /revoke to revoke the old token or create a new bot to replace the token.
  3. Update the new token in your server-side secret store (do NOT put it in frontend files).
  4. Test by calling the server proxy endpoint POST /api/telegram/send with the server API key.
- Notes: If the token was exposed publicly, treat the bot as compromised. Regenerate token and consider creating a new bot and informing users if messages were tampered with.

2) Google (Maps, Drive, OAuth, Firebase)
- Google Maps API key:
  - Revoke or restrict the key in Google Cloud Console -> APIs & Services -> Credentials.
  - Restrict by HTTP referrers (website domain) and enable only required Maps APIs.
- Google Drive / OAuth client / Service account:
  - If using OAuth client secrets, rotate by creating a new OAuth client with correct redirect URIs.
  - For service accounts, create a new key and remove the old key.
  - Update server secrets store and update redirect URIs where applicable.
- Firebase API keys and config:
  - Firebase API key used in frontend is not always secret (it identifies the project), but if service account keys or admin SDK keys are exposed, revoke and generate new keys.
  - Review Firebase project settings, rotate service account keys, and add/enable security rules for Firestore and Storage (see FIRESTORE/ STORAGE rules below).

3) OpenAI / Gemini / AI provider keys
- If OpenAI or Google Generative API keys were exposed:
  - Revoke the keys in provider console.
  - Create a new key and store it server-side (secret manager) and update server proxy env.
  - After deployment, run a test request through the server /api/ai/generate endpoint.
- Note: Use provider quotas and billing alerts to detect abuse from prior exposure.

4) Payment provider (if any)
- If API keys or secret tokens for payment gateways were exposed:
  - Rotate the keys in the payment provider dashboard immediately.
  - Revoke old keys and create new restricted keys if supported.
  - Update server secret store and redeploy.

5) Email service (SMTP/API keys)
- Rotate credentials / API keys in the email provider dashboard.
- Update server secret store and redeploy server-side email sending logic.

6) General rotation steps (recommended order)
- Inventory: Gather a list of all affected credentials from the repo (search for VITE_, API_KEY, BOT_TOKEN, secret, key, password).
- Immediate rotation: For highly sensitive tokens (Telegram bot token, service-account JSON, provider secret keys) rotate now.
- Revoke old keys: Remove or disable the old credentials in provider consoles.
- Secure storage: Place new keys into a secrets manager (GitHub Actions Secrets, GCP Secret Manager, AWS Secrets Manager, or host env vars not tracked in git).
- Deploy: Update your server proxy environment variables and redeploy the server.
- Confirm: Run live tests with each provider via the server proxy. Monitor logs and provider dashboards for suspicious activity.
- Long-term: Add monitoring/alerts and tighten credential restrictions (IP, referrer, origin) where possible.

7) After rotation — git history cleanup
- After all credentials are rotated, run git history purge (git-filter-repo or BFG) to remove secrets from past commits.
- Coordinate with team: they must reclone the repo after a forced push of rewritten history.

8) Prevent recurrence
- Remove any credentials from frontend code; enforce .gitignore for local env files.
- Use server-side proxies for interactions that require secrets (Telegram, AI, Drive uploads).
- Add automated secret scan in CI (truffleHog, detect-secrets, GitHub secret scanning) to block commits with sensitive keywords.

