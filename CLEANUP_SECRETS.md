Removing committed secrets from history — recommended steps

IMPORTANT: Do NOT rewrite shared history without coordinating with your team. These steps permanently rewrite git history.

1) Add a .gitignore (already added) to stop committing env/secret files in the future.

2) If you want to remove sensitive files (e.g., 1.env) from the repository history, follow one of these approaches locally (choose one):

A) Using BFG Repo Cleaner (simpler):
   - Install BFG: https://rtyley.github.io/bfg-repo-cleaner/
   - Make a fresh clone (mirror):
       git clone --mirror <repo-url> repo.git
       cd repo.git
   - Run BFG to remove files by name:
       java -jar bfg.jar --delete-files 1.env
   - Or to replace passwords/keys matching a pattern:
       java -jar bfg.jar --replace-text passwords.txt
   - Cleanup and push:
       git reflog expire --expire=now --all && git gc --prune=now --aggressive
       git push --force

B) Using git filter-repo (recommended for complex cases):
   - Install git-filter-repo (https://github.com/newren/git-filter-repo)
   - Make a fresh clone:
       git clone --mirror <repo-url> repo.git
       cd repo.git
   - Remove path(s):
       git filter-repo --invert-paths --paths 1.env
   - Or remove blob matches or rewrite commits as needed.
   - Push back:
       git push --force

3) Rotate any credentials that were exposed in plaintext immediately (Gemini/OpenAI keys, Telegram bot token, Google keys, payment credentials). Treat them as compromised even if you remove them from the repo.

4) After history rewrite, inform collaborators to reclone the repository (do NOT pull) because history has been rewritten.

5) Use a secret manager for deployment (e.g., GitHub Secrets, GitLab CI variables, AWS Secrets Manager, Azure Key Vault, GCP Secret Manager). Never commit secrets.

If you want, I can:
- Prepare the exact list of files and patterns to remove from history.
- Generate the BFG or git-filter-repo commands tailored to your repo.
- Create a PR (if repo is hosted and you authorize) containing the non-secret changes and .gitignore.

Tell me which of the above you'd like next.