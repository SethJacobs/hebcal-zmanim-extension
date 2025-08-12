# GitHub Pages (Privacy Policy)

This folder is ready to be placed in your repo at `docs/` to publish a Privacy Policy via GitHub Pages.

## Steps

1. Copy the `docs/` folder into the root of your repository.
2. Commit and push:
   ```bash
   git add docs
   git commit -m "Add GitHub Pages privacy policy (docs/)"
   git push
   ```
3. Enable GitHub Pages (main branch, `/docs`):
   - **UI:** Settings → Pages → Source: *Deploy from a branch* → Branch: `main` → Folder: `/docs` → **Save**.
   - **CLI (alternative):**
     ```bash
     printf '{"source":{"branch":"main","path":"/docs"}}' | gh api --method PUT repos/:owner/:repo/pages --input -
     ```
4. Your site will be available at:
   - `https://<your-username>.github.io/<repo-name>/` (serving `docs/index.html`).

Feel free to edit `docs/index.html` (HTML) or `docs/privacy-policy.md`.
