# GradeLedger — International CGPA & GPA Calculator Platform

A fast, zero-dependency, production-ready static multi-page academic calculator platform built with semantic HTML5, custom CSS3 design system, and modular client-side JavaScript.

## Included Tools
- **CGPA Calculator** (`/cgpa-calculator/`) — Course-based and semester-based weighted CGPA
- **GPA Calculator** (`/gpa-calculator/`) — Single-term credit-weighted GPA
- **CGPA to Percentage** (`/cgpa-to-percentage/`) — Policy-specific formulas (VTU/AICTE, Mumbai Univ. General & Engineering, UGC × 9.5 reference, linear estimates, and unavailable flags for relative grading)
- **Percentage to CGPA** (`/percentage-to-cgpa/`) — Verified grade-band lookups and official inverse formulas

## Supported Countries (10 + General Custom Scales)
Pakistan, India, United States, United Kingdom, Canada, Bangladesh, Australia, United Arab Emirates, Saudi Arabia, Malaysia, plus General 4.00 / 5.00 / 10.00 reference scales.

## Centralized Configuration
Edit `assets/js/config.js` to update:
- Website name & tagline
- Production domain URL (also replace `https://gradeledger.example` in `sitemap.xml`, `robots.txt`, and HTML `<link rel="canonical">` tags before going live)
- WhatsApp number (`+923152961966`) and default pre-filled message
- Support email (`waqashabibpeshawari@gmail.com`)
- Navigation links

## Adding a New Country or University Policy
Edit `assets/js/grading-data.js`:
1. Add the country to `COUNTRIES` (if new) and create a folder under `/countries/<slug>/index.html` with `data-country-id="<id>"`.
2. Add the verified university object to `POLICIES` with `status`, `sourceNote`, `repeatPolicy`, `grades`, `cgpaToPct`, and `pctToCgpa`.
3. Every calculator dropdown and country table updates automatically.

## Running Locally & Running Automated Tests
Serve the folder over HTTP (required for root-relative `/assets/...` paths):
- **Node (if installed):** `npx serve .`
- **Python (if installed):** `python -m http.server 8080`
- **VS Code:** Install "Live Server" and click "Go Live"
- **Automated Unit Tests:** Open `http://localhost:8080/tests/test-engine.html`

## Deploying to Production
Because the project is a pure static site with zero build step and zero server requirements:
- **Cloudflare Pages / Netlify / Vercel:** Connect the repository (or drag-and-drop the `gradeledger` folder). Build command: *(none)*. Output directory: `/`.
- **GitHub Pages:** Push to `main` and enable Pages on root `/`.
- **cPanel / Shared Hosting:** Upload the folder contents directly into `public_html/`.
