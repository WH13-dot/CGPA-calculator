# ScholarScale — International CGPA & GPA Calculator Platform

A fast, zero-dependency, production-ready static multi-page academic calculator website built with semantic HTML5, a custom editorial CSS design system, and modular client-side JavaScript.

## Included Tools
- **CGPA Calculator** (`/cgpa-calculator/`) — Course-based (with exclude checkbox for replaced/non-credit courses) and semester-based credit-weighted CGPA.
- **GPA Calculator** (`/gpa-calculator/`) — Single-semester credit-weighted GPA using letter grades or decimal grade points.
- **CGPA to Percentage** (`/cgpa-to-percentage/`) — Policy-specific conversions (VTU, University of Mumbai 7.25 & 7.1 circulars, CBSE Class 10 × 9.5), clearly marked proportional estimates, and explicit unavailable notices for relative grading (e.g., NUST, FAST-NUCES).
- **Percentage to CGPA** (`/percentage-to-cgpa/`) — Verified grade-band table lookups (HEC Pakistan, Bangladesh UGC, Saudi KSU 5.00 with F=1.00, UM vs. UiTM, UofT vs. McGill, Australia 7-point, UAEU, UK Honours reference) and official inverse formulas.

## Supported Countries (10 + General Reference)
Pakistan, India, United States, United Kingdom, Canada, Bangladesh, Australia, United Arab Emirates, Saudi Arabia, Malaysia, plus General 4.00 / 5.00 / 10.00 linear reference scales.

## Centralized Configuration
Edit `assets/js/config.js` to update:
- Website name & tagline
- Production domain URL (also replace `https://scholarscale.example` in `sitemap.xml`, `robots.txt`, and HTML `<link rel="canonical">` tags before going live)
- WhatsApp number (`+923152961966`) and pre-filled message
- Support email (`waqashabibpeshawari@gmail.com`)
- Navigation links

## Adding a New Country or University Policy
Edit `assets/js/grading-data.js`:
1. Add the country to `COUNTRIES` (if new) and create `/countries/<slug>/index.html` with `<div id="country-policies-mount" data-country-id="<id>"></div>`.
2. Add the verified university object to `POLICIES` with `status`, `sourceNote`, `repeatPolicy`, `grades`, `cgpaToPct`, and `pctToCgpa`.
3. Every calculator dropdown, homepage explorer, and country table updates automatically.

## Running Locally & Running Automated Tests
Serve the folder over HTTP (required for root-relative `/assets/...` paths):
- **PowerShell (built-in on Windows):** Run `serve.ps1` in this folder or serve with any static server.
- **Python:** `python -m http.server 8080`
- **Node:** `npx serve .`
- **VS Code:** Install "Live Server" and click "Go Live"
- **Automated Unit Tests:** Open `/tests/test-engine.html` in your browser (28 assertions including the required `28.4 / 8 = 3.55` test).

## Deploying to Production
Because ScholarScale is a pure static site with zero build step and zero backend requirements:
- **Cloudflare Pages / Netlify / Vercel:** Connect your repo or upload the `scholarscale` folder. Build command: *(none)*. Output directory: `/`.
- **GitHub Pages:** Push to `main` and enable Pages from root `/`.
- **cPanel / Shared Hosting:** Upload the folder contents directly into `public_html/`.
