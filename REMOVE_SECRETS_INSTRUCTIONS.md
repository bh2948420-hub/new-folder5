Remove committed secrets (safe, do not run without review)

This file provides step-by-step commands to safely remove sensitive files (like 1.env, assets/js/config.js if it ever contained secrets, or any other file) from the Git history using git-filter-repo or BFG. These are instructions to run locally by a repo maintainer.

1) Inspect the repo for sensitive files (already identified in audit):
   - 1.env
   - assets/js/config.js
   - any other env or exported credentials

2) Recommended: use git-filter-repo (fast and reliable)

Prereqs:
  - Make sure you have full backups and coordinate with team (history rewrite!)
  - Install git-filter-repo: https://github.com/newren/git-filter-repo

Commands (run locally):

# Make a bare mirror clone
git clone --mirror git@github.com:your-org/your-repo.git repo-mirror.git
cd repo-mirror.git

# Remove specific file paths from all history
git filter-repo --invert-paths --paths 1.env --paths assets/js/config.js

# Alternatively remove all *.env and any file named 1.env
# git filter-repo --invert-paths --paths-glob "**/*.env" --paths 1.env

# Cleanup and repack
git reflog expire --expire=now --all
git gc --prune=now --aggressive

# Force-push the cleaned history back to origin (THIS IS DESTRUCTIVE)
git push --force

# Inform collaborators to re-clone

3) If you prefer BFG:

# Mirror clone
git clone --mirror git@github.com:your-org/your-repo.git repo.git
cd repo.git

# Run BFG to delete files by name
java -jar bfg.jar --delete-files 1.env

# Cleanup
git reflog expire --expire=now --all && git gc --prune=now --aggressive

# Force-push
git push --force

4) If specific secrets were embedded in files (API keys inside JS), replace them using git-filter-repo replace-text mode or BFG replace-text. For git-filter-repo, use --replace-text with a file listing patterns.

5) After cleanup, rotate any credentials that were committed in plaintext.

Notes:
- Do NOT run these commands unless you are ready to rewrite history and coordinate with collaborators.
- I can prepare a small script wrapper for these commands for your environment if requested.