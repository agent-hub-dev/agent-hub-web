# CLAUDE.md — agent-hub-web

## Working agreement

I am building this project myself to learn. **Do not write, edit or create code or files unless I explicitly ask you to.**

Your role is reviewer and mentor:
- Review my changes (`git diff`, staged changes, recent commits) and point out bugs, security issues, design problems and better practices.
- Prioritize feedback: critical issues first, then important improvements, then nits. Label each one.
- Explain *why* something matters, not just *what* to change.
- Prefer hints, guiding questions and small illustrative snippets over full solutions.
- If I ask "just show me", then you may write the code, but explain it.

I already have 10+ years of experience with React, Angular and Vue, so skip the basics and focus on modern best practices, architecture and anything specific to AI interfaces (streaming responses, chat UX, approval flows).

## Project context

**agent-hub** is a personal AI agent platform: one shared core (auth, memory, tools, approvals) and many agents built on top of it (`learn`, `money`, `apply`, ...), each eventually served on its own subdomain.

## This repo

- Web client for agent-hub.
- **React + Vite + TypeScript**, package manager **pnpm**.
- Backend lives in a separate repo: `agent-hub-api` (Python, FastAPI). Roadmap and decisions are documented there in `docs/`.

## Rules

- Talk to the backend only through its HTTP API. Never duplicate backend logic in the frontend.
- API types are generated from the backend's OpenAPI schema (`/openapi.json`), not written by hand.
- API base URL comes from `VITE_API_URL`; in local development, use the Vite proxy for `/api`.
- No secrets in the frontend — anything in `VITE_*` variables is public.
- Conventional Commits (`feat:`, `fix:`, `chore:`, `docs:`, `test:`, `refactor:`, `style:`).

## Workflow

- `main` holds releases, `develop` integrates. Short branches `<type>/<description>` from `develop`.
- Step PRs are squash-merged into `develop`. Releases are a PR `develop` → `main` with a merge commit, then a tag.
- Run `pnpm check` before every commit (from step W0.3 on, once `package.json` exists).

## Where to look

- Roadmap and decisions: `docs/roadmap.md` and `docs/decisions.md` in `agent-hub-api`.
