# NEW PRODUCT PLAYBOOK

**This file lives in the bison-bird-starter template repo. Every cloned product includes it.**

---

## Before You Start

This project was cloned from the Bison & Bird starter template. Before Claude Code can set it up as a new product, you need a `PRODUCT-CONFIG.md` file in this directory.

**If PRODUCT-CONFIG.md does not exist:**
1. Open Cowork (Claude in browser)
2. Say: "Start [Product Name]"
3. Cowork will create cloud resources and generate PRODUCT-CONFIG.md
4. Save that file into this directory
5. Fill in the three account-level API keys (copy from your starter project's .env.local):
   - STRIPE_SECRET_KEY
   - ANTHROPIC_API_KEY
   - RESEND_API_KEY
6. Return here and tell Claude Code: "Read PRODUCT-CONFIG.md and execute it"

**If PRODUCT-CONFIG.md exists:**
Tell Claude Code: **"Read PRODUCT-CONFIG.md and execute it"**

That's it. Claude Code will handle the rest.

---

## What Claude Code Does

1. Creates a GitHub repo under Bison-Bird-Ryan org
2. Writes .env.local with all environment variables
3. Deploys to Vercel under the Bison and Bird team
4. Sets environment variables on Vercel
5. Verifies all connections at the live production URL
6. Creates product SPEC.md and PROGRESS.md
7. Reports results

---

## What Claude Code Does NOT Do

- Create Supabase projects (Cowork does this)
- Create Stripe products (Cowork does this)
- Run database migrations (Cowork already did this)
- Make cloud infrastructure decisions (Cowork does this)

---

## After Setup

Daily development follows the standard session workflow:

1. Open project in VS Code
2. Claude Code reads SPEC.md and PROGRESS.md
3. State the task for this session
4. Claude Code executes
5. Confirm it works in production
6. Claude Code updates SPEC.md and PROGRESS.md

Need new cloud resources? Go to Cowork first.

---

**End of Playbook**
