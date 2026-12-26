# KMP Online User Documentation (`user-docs`)

[简体中文](./README.md) | **English**

A standalone VitePress multilingual user help center decoupled from the frontend and backend code repositories, featuring:

- **1:1 Multilingual Mirroring**: Default `zh-CN` (`/`) and `en-US` (`/en-US/`); switching languages keeps you on the corresponding section.
- **Locale-Aware Screenshots**: Global `<LocaleImage src="module/image.png" alt="..." />` component loads `docs/public/screenshots/{locale}/...` based on the active locale, automatically falling back to `zh-CN` if missing.
- **Automated Playwright Screenshot Capture & Walkthroughs**: Connects to real local demo data, switches UI locales automatically, and captures crisp screenshots.

## Quick Start

```bash
cd user-docs
pnpm install
```

### 1. Start Local Docs Dev Server

```bash
pnpm run docs:dev
```

### 2. Capture Multilingual Screenshots from Local Environment

Copy the environment template and fill in local demo credentials (`.env` is gitignored; never commit real passwords):

```bash
cp .env.example .env
# Edit .env and set KMP_DOCS_PHONE and KMP_DOCS_PASSWORD
```

Make sure the local frontend (default `http://127.0.0.1:5555`) and backend services are running, then run:

```bash
pnpm run screenshots:capture
```

Filter by locale or scene as needed:

```bash
KMP_DOCS_LOCALES=zh-CN pnpm run screenshots:capture
KMP_DOCS_SCENES=login,attendance-daily pnpm run screenshots:capture
```

### 3. Verify Screenshots & Build Static Site

```bash
pnpm run verify
```

To deploy under a sub-path (e.g., `/help/`):

```bash
DOCS_BASE=/help/ pnpm run docs:build
```
