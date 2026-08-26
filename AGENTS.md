# Project Context & Agent Rules: Resume Website (Alireza Abedi)

This file provides architectural context, project structure, tech stack guidelines, and development workflows for AI agents working in this repository.

---

## 1. Project Overview

- **Repository**: Personal Interactive & Printable Bilingual Resume Website.
- **Owner**: Alireza Abedi (Frontend Team Lead & Full-Stack Developer).
- **Target URL**: `https://alireza-abedi.ir/`
- **Hosting / Deployment**: Dockerized Nginx (`Dockerfile`), static asset serving with Content Negotiation (`Accept: text/markdown`).
- **Key Features**:
  - Dual-language support: English (`ltr`, `lang="en"`) & Persian (`rtl`, `lang="fa"`).
  - Theme switching: Dark mode (default) & Light mode with localStorage persistence.
  - Interactive animations: Intersection Observer-based scroll reveals, staggered child transitions, and reduced motion accessibility.
  - Printable / PDF-ready resume styling via dedicated print styles and print trigger.
  - Rich SEO & Structured Data: Microdata / JSON-LD schema (`Person` & `ProfilePage`), OpenGraph, Twitter Cards, `sitemap.xml`, and `robots.txt`.
  - **Agent Readiness & Accept-Markdown Compliance**:
    - Machine-readable instructions at `/llms.txt` and `/llms-full.txt`.
    - HTTP content negotiation serving Markdown on `Accept: text/markdown` with `Vary: Accept, Accept-Encoding`.
    - Agent-friendly 404 responses with markdown recovery pathways.
    - Verified Trust Anchor pages (`/about`, `/contact`, `/privacy`) with both HTML and Markdown variants.

---

## 2. Directory & File Structure

```text
.
├── AGENTS.md                   # Agent instructions, architecture guide & conventions (this file)
├── Dockerfile                  # Lightweight Nginx Alpine container (builds from public/ and docker/)
├── docker-compose.yml          # Local development container configuration
├── docker/
│   └── nginx.conf              # Nginx server configuration with content negotiation & agent 404s
└── public/                     # Static web & content root
    ├── index.html              # Main bilingual HTML structure with schema markup and semantic sections
    ├── robots.txt              # Search engine crawler instructions and sitemap link
    ├── sitemap.xml             # XML sitemap for SEO indexing
    ├── about/
    │   ├── about.html          # Trust anchor: About Alireza Abedi (HTML)
    │   └── about.md            # Trust anchor: About Alireza Abedi (Markdown)
    ├── contact/
    │   ├── contact.html        # Trust anchor: Contact Channels (HTML)
    │   └── contact.md          # Trust anchor: Contact Channels (Markdown)
    ├── privacy/
    │   ├── privacy.html        # Trust anchor: Privacy Policy (HTML)
    │   └── privacy.md          # Trust anchor: Privacy Policy (Markdown)
    ├── docs/
    │   ├── llms.txt            # Machine-readable overview & when-to-use guidelines
    │   ├── llms-full.txt       # Exhaustive machine-readable resume context
    │   └── resume.md           # Markdown version of the resume served on Accept: text/markdown
    ├── errors/
    │   ├── 404.html            # Agent & human-friendly 404 recovery page
    │   └── 404.md              # Markdown 404 recovery page for agents
    └── assets/
        ├── css/
        │   └── styles.css      # CSS design tokens, typography, and media styles
        ├── js/
        │   └── script.js       # Client-side interactive scripts
        └── images/
            ├── avatar.png      # Profile photo
            └── og-image.png    # OpenGraph social banner (1200x630)
```

---

## 3. Technology Stack & Design System

1. **HTML5**: Semantic tags (`<header>`, `<main>`, `<aside>`, `<section>`, `<article>`), schema.org JSON-LD, multi-lingual block containers (`.lang-en`, `.lang-fa`).
2. **Vanilla JavaScript (ES6+)**:
   - Zero framework dependencies.
   - `localStorage` keys: `'preferred-lang'` (`'fa'` | `'en'`) and `'preferred-theme'` (`'dark'` | `'light'`).
   - `IntersectionObserver` with `prefers-reduced-motion` compliance.
3. **Vanilla CSS**:
   - CSS custom variables for theming (dark & light modes).
   - Modern typography via Google Fonts (`Inter`, `Vazirmatn`, `Fraunces`, `JetBrains Mono`).
   - Responsive design with CSS Grid and Flexbox.
   - Dedicated print media queries (`@media print`) ensuring clean resume layout on paper/PDF export.
4. **Nginx Containerization**:
   - `Dockerfile` and `docker/nginx.conf` supporting clean URLs, gzip, `Accept: text/markdown` negotiation, `Vary: Accept, Accept-Encoding`, asset routing, and agent-friendly 404s.

---

## 4. Development & Maintenance Guidelines

When modifying this repository, adhere to the following rules:

### Content & Bilingual Integrity
- **Synchronized Changes**: Any change made to the English resume section (`.lang-en`) MUST be reflected symmetrically in the Persian resume section (`.lang-fa`), and vice-versa.
- **Synchronize Markdown Endpoints**: Any updates to experience, projects, skills, or contact info in `index.html` MUST be kept in sync across `docs/resume.md`, `docs/llms.txt`, `docs/llms-full.txt`, and trust anchor files (`about/*`, `contact/*`, `privacy/*`).
- **RTL & LTR Handling**: Always verify bidirectional compatibility. Never hardcode absolute directional offsets without checking RTL layout rules (`dir="rtl"` vs `dir="ltr"`).
- **SEO & Schema**: When updating career experience, personal info, education, or URLs, keep `index.html` metadata, JSON-LD Schema (`<script type="application/ld+json">`), `sitemap.xml`, and `robots.txt` in sync.

### Styling & CSS Rules
- **No External CSS Frameworks**: Maintain Pure Vanilla CSS. Do not inject Tailwind or bootstrap classes unless explicitly instructed.
- **CSS Variables**: Use the established theme tokens (`--bg`, `--fg`, `--accent`, `--muted`, `--border`, etc.) defined in `public/assets/css/styles.css`.
- **Print Optimization**: Always ensure changes look crisp and correctly formatted when printing (`window.print()`). Avoid backgrounds or fixed control buttons in print mode.

### JavaScript & Performance
- **Zero Dependencies**: Keep the bundle purely native JavaScript.
- **Smooth Interaction**: Ensure any dynamically added elements integrate cleanly with `applyAnimationClasses()` and `initScrollAnimations()` in [public/assets/js/script.js](file:///home/alirezaabd/Main/Projects/Resume/public/assets/js/script.js).
