# Project Context & Agent Rules: Resume Website (Alireza Abedi)

This file provides architectural context, project structure, tech stack guidelines, and development workflows for AI agents working in this repository.

---

## 1. Project Overview

- **Repository**: Personal Interactive & Printable Bilingual Resume Website.
- **Owner**: Alireza Abedi (Frontend Team Lead & Full-Stack Developer).
- **Target URL**: `https://alireza-abedi.ir/`
- **Hosting / Deployment**: Dockerized Nginx (`Dockerfile`), static asset serving.
- **Key Features**:
  - Dual-language support: English (`ltr`, `lang="en"`) & Persian (`rtl`, `lang="fa"`).
  - Theme switching: Dark mode (default) & Light mode with localStorage persistence.
  - Interactive animations: Intersection Observer-based scroll reveals, staggered child transitions, and reduced motion accessibility.
  - Printable / PDF-ready resume styling via dedicated print styles and print trigger.
  - Rich SEO & Structured Data: Microdata / JSON-LD schema (`Person`), OpenGraph, Twitter Cards, `sitemap.xml`, and `robots.txt`.

---

## 2. Directory & File Structure

```text
.
├── AGENTS.md          # Agent instructions, architecture guide & conventions (this file)
├── Dockerfile         # Lightweight Nginx Alpine container serving static files on port 80
├── avatar.png         # Profile / avatar photo (high priority preloaded asset)
├── index.html         # Main bilingual HTML structure with schema markup and semantic sections
├── robots.txt         # Search engine crawler instructions and sitemap link
├── script.js          # Client-side logic for language switching, theme toggle, and scroll animations
├── sitemap.xml        # XML sitemap for SEO indexing
└── styles.css         # Custom Vanilla CSS design system, typography, animations, responsive & print media queries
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
4. **Containerization**:
   - `Dockerfile` using `nginx:alpine` copying static files directly to `/usr/share/nginx/html/`.

---

## 4. Development & Maintenance Guidelines

When modifying this repository, adhere to the following rules:

### Content & Bilingual Integrity
- **Synchronized Changes**: Any change made to the English resume section (`.lang-en`) MUST be reflected symmetrically in the Persian resume section (`.lang-fa`), and vice-versa.
- **RTL & LTR Handling**: Always verify bidirectional compatibility. Never hardcode absolute directional offsets without checking RTL layout rules (`dir="rtl"` vs `dir="ltr"`).
- **SEO & Schema**: When updating career experience, personal info, education, or URLs, keep `index.html` metadata, JSON-LD Schema (`<script type="application/ld+json">`), `sitemap.xml`, and `robots.txt` in sync.

### Styling & CSS Rules
- **No External CSS Frameworks**: Maintain Pure Vanilla CSS. Do not inject Tailwind or bootstrap classes unless explicitly instructed.
- **CSS Variables**: Use the established theme tokens (`--bg`, `--fg`, `--accent`, `--muted`, `--border`, etc.) defined in `styles.css`.
- **Print Optimization**: Always ensure changes look crisp and correctly formatted when printing (`window.print()`). Avoid backgrounds or fixed control buttons in print mode.

### JavaScript & Performance
- **Zero Dependencies**: Keep the bundle purely native JavaScript.
- **Smooth Interaction**: Ensure any dynamically added elements integrate cleanly with `applyAnimationClasses()` and `initScrollAnimations()` in [script.js](file:///home/alirezaabd/Main/Projects/Resume/script.js).
