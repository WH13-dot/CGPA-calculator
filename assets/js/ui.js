/**
 * GradeLedger — Shared UI Shell
 * Renders consistent header, mobile nav, footer, floating WhatsApp & Email buttons,
 * and initializes accessible FAQ accordions.
 */
(function (global) {
  "use strict";

  const CFG = global.SITE_CONFIG;
  const DATA = global.GRADING_DATA;

  const LOGO_SVG =
    '<svg class="brand-mark" viewBox="0 0 32 32" fill="none" aria-hidden="true">' +
    '<rect width="32" height="32" rx="6" fill="#112A46"/>' +
    '<path d="M7 10.5L16 6.5L25 10.5L16 14.5L7 10.5Z" stroke="#FFFFFF" stroke-width="1.8" stroke-linejoin="round"/>' +
    '<path d="M10.5 13V19.2C10.5 20.6 12.96 22.2 16 22.2C19.04 22.2 21.5 20.6 21.5 19.2V13" stroke="#5EEAD4" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>' +
    '<path d="M25 10.5V18.5" stroke="#FFFFFF" stroke-width="1.8" stroke-linecap="round"/>' +
    "</svg>";

  const WHATSAPP_SVG =
    '<svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">' +
    '<path d="M20.52 3.48A11.86 11.86 0 0 0 12.06 0C5.46 0 .09 5.37.09 11.97c0 2.11.55 4.17 1.6 5.98L0 24l6.21-1.63a11.94 11.94 0 0 0 5.85 1.5h.01c6.6 0 11.97-5.37 11.97-11.97 0-3.2-1.25-6.2-3.52-8.42ZM12.07 21.85h-.01a9.9 9.9 0 0 1-5.04-1.38l-.36-.22-3.69.97.98-3.6-.23-.37a9.89 9.89 0 0 1-1.52-5.28c0-5.46 4.44-9.9 9.9-9.9 2.64 0 5.13 1.03 7 2.9a9.83 9.83 0 0 1 2.9 7c0 5.46-4.44 9.88-9.93 9.88Zm5.43-7.4c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48 0 1.46 1.07 2.88 1.22 3.08.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.69.63.71.22 1.36.19 1.87.12.57-.09 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.41-.07-.13-.27-.2-.57-.35Z"/>' +
    "</svg>";

  const EMAIL_SVG =
    '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    '<rect x="2" y="4" width="20" height="16" rx="2"/>' +
    '<path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>' +
    "</svg>";

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function renderHeader() {
    const slot = document.getElementById("site-header-slot");
    if (!slot) return;
    const activeId = document.body.getAttribute("data-nav") || "";

    const navLinks = CFG.nav
      .map(function (item) {
        const cls = item.id === activeId ? "nav-link active" : "nav-link";
        const aria = item.id === activeId ? ' aria-current="page"' : "";
        return '<a href="' + item.href + '" class="' + cls + '"' + aria + ">" + escapeHtml(item.label) + "</a>";
      })
      .join("");

    const mobileLinks = CFG.nav
      .map(function (item) {
        const cls = item.id === activeId ? "active" : "";
        const aria = item.id === activeId ? ' aria-current="page"' : "";
        return '<a href="' + item.href + '" class="' + cls + '"' + aria + ">" + escapeHtml(item.label) + "</a>";
      })
      .join("");

    slot.innerHTML =
      '<a href="#main-content" class="skip-link">Skip to main content</a>' +
      '<header class="site-header" role="banner">' +
      '<div class="container header-inner">' +
      '<a href="/" class="brand" aria-label="' + escapeHtml(CFG.name) + ' Home">' +
      LOGO_SVG +
      '<span class="brand-text"><span>' + escapeHtml(CFG.name) + '</span><span class="brand-sub">' + escapeHtml(CFG.tagline) + "</span></span>" +
      "</a>" +
      '<nav class="nav-desktop" aria-label="Primary navigation">' +
      navLinks +
      "</nav>" +
      '<button type="button" class="mobile-menu-toggle" id="mobile-menu-btn" aria-expanded="false" aria-controls="mobile-nav-panel" aria-label="Toggle navigation menu">' +
      '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">' +
      '<line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/>' +
      "</svg>" +
      "</button>" +
      "</div>" +
      "</header>" +
      '<nav class="nav-mobile" id="mobile-nav-panel" aria-label="Mobile navigation">' +
      mobileLinks +
      "</nav>";

    const btn = document.getElementById("mobile-menu-btn");
    const panel = document.getElementById("mobile-nav-panel");
    if (btn && panel) {
      btn.addEventListener("click", function () {
        const isOpen = panel.classList.toggle("open");
        btn.setAttribute("aria-expanded", String(isOpen));
      });
      document.addEventListener("keydown", function (e) {
        if (e.key === "Escape" && panel.classList.contains("open")) {
          panel.classList.remove("open");
          btn.setAttribute("aria-expanded", "false");
          btn.focus();
        }
      });
    }
  }

  function renderFooter() {
    const slot = document.getElementById("site-footer-slot");
    if (!slot) return;

    const guideItems = CFG.footerGuides
      .map(function (g) {
        return '<li><a href="' + g.href + '">' + escapeHtml(g.label) + "</a></li>";
      })
      .join("");

    const infoItems = CFG.footerInfo
      .map(function (i) {
        return '<li><a href="' + i.href + '">' + escapeHtml(i.label) + "</a></li>";
      })
      .join("");

    const countryItems = DATA
      ? DATA.COUNTRIES.filter(function (c) { return c.id !== "other"; })
          .map(function (c) {
            const label =
              c.id === "united-states"
                ? "USA"
                : c.id === "united-kingdom"
                ? "UK"
                : c.id === "united-arab-emirates"
                ? "UAE"
                : c.name;
            return '<li><a href="' + c.slug + '">' + escapeHtml(label) + "</a></li>";
          })
          .join("")
      : "";

    slot.innerHTML =
      '<footer class="site-footer" role="contentinfo">' +
      '<div class="container">' +
      '<div class="footer-grid">' +
      '<div>' +
      '<a href="/" class="footer-brand">' +
      LOGO_SVG +
      "<span>" + escapeHtml(CFG.name) + "</span>" +
      "</a>" +
      '<p class="footer-desc">Transparent academic GPA, CGPA, and percentage calculators built for students across international grading systems.</p>' +
      '<div class="footer-contact-links">' +
      '<a href="' + CFG.contact.whatsappUrl + '" target="_blank" rel="noopener noreferrer">WhatsApp: ' + escapeHtml(CFG.contact.whatsappIntl) + "</a>" +
      '<a href="' + CFG.contact.emailUrl + '">' + escapeHtml(CFG.contact.email) + "</a>" +
      "</div>" +
      "</div>" +
      '<div class="footer-col"><h4>Calculators</h4><ul class="footer-links">' +
      '<li><a href="/cgpa-calculator/">CGPA Calculator</a></li>' +
      '<li><a href="/gpa-calculator/">GPA Calculator</a></li>' +
      '<li><a href="/cgpa-to-percentage/">CGPA to Percentage</a></li>' +
      '<li><a href="/percentage-to-cgpa/">Percentage to CGPA</a></li>' +
      '<li><a href="/countries/">All Grading Systems</a></li>' +
      "</ul></div>" +
      '<div class="footer-col"><h4>Academic Guides</h4><ul class="footer-links">' +
      guideItems +
      "</ul></div>" +
      '<div class="footer-col"><h4>Countries</h4><ul class="footer-countries-2col">' +
      countryItems +
      "</ul></div>" +
      '<div class="footer-col"><h4>Information</h4><ul class="footer-links">' +
      infoItems +
      "</ul></div>" +
      "</div>" +
      '<div class="footer-bottom">' +
      "<span>&copy; " + CFG.year + " " + escapeHtml(CFG.name) + ". All rights reserved.</span>" +
      "<span>Independent educational tool. Not affiliated with or endorsed by any university.</span>" +
      "</div>" +
      "</div>" +
      "</footer>";
  }

  function renderFloatingContacts() {
    if (document.getElementById("floating-contacts")) return;
    const wrap = document.createElement("div");
    wrap.id = "floating-contacts";
    wrap.className = "floating-contacts";
    wrap.setAttribute("aria-label", "Direct contact options");

    wrap.innerHTML =
      '<a href="' +
      CFG.contact.emailUrl +
      '" class="float-btn float-btn-email" aria-label="Email support at ' +
      escapeHtml(CFG.contact.email) +
      '">' +
      '<span class="float-btn-tooltip">Email Us</span>' +
      EMAIL_SVG +
      "</a>" +
      '<a href="' +
      CFG.contact.whatsappUrl +
      '" class="float-btn float-btn-whatsapp" target="_blank" rel="noopener noreferrer" aria-label="Chat on WhatsApp at ' +
      escapeHtml(CFG.contact.whatsappIntl) +
      '">' +
      '<span class="float-btn-tooltip">WhatsApp Us</span>' +
      WHATSAPP_SVG +
      "</a>";

    document.body.appendChild(wrap);
  }

  function initFaqAccordions() {
    const triggers = document.querySelectorAll(".faq-trigger");
    triggers.forEach(function (trigger) {
      trigger.addEventListener("click", function () {
        const expanded = trigger.getAttribute("aria-expanded") === "true";
        const panelId = trigger.getAttribute("aria-controls");
        const panel = panelId ? document.getElementById(panelId) : null;
        trigger.setAttribute("aria-expanded", String(!expanded));
        if (panel) {
          panel.hidden = expanded;
        }
      });
    });
  }

  function renderStatusBadge(status, label) {
    if (status === "official") {
      return '<span class="badge badge-official">' + escapeHtml(label || "Official Policy") + "</span>";
    }
    if (status === "estimated") {
      return '<span class="badge badge-estimated">' + escapeHtml(label || "Estimated") + "</span>";
    }
    if (status === "none") {
      return '<span class="badge badge-neutral">' + escapeHtml(label || "Unavailable") + "</span>";
    }
    return '<span class="badge badge-info">' + escapeHtml(label || "Reference") + "</span>";
  }

  function getQueryParam(key) {
    try {
      const params = new URLSearchParams(window.location.search);
      return params.get(key);
    } catch (e) {
      return null;
    }
  }

  function populateCountryAndPolicySelects(countrySelect, policySelect, onChange) {
    if (!countrySelect || !policySelect || !DATA) return;

    countrySelect.innerHTML = DATA.COUNTRIES.map(function (c) {
      return '<option value="' + escapeHtml(c.id) + '">' + escapeHtml(c.name) + "</option>";
    }).join("");

    function fillPolicies(countryId, preferredPolicyId) {
      const list = DATA.getPoliciesByCountry(countryId);
      policySelect.innerHTML = list
        .map(function (p) {
          return '<option value="' + escapeHtml(p.id) + '">' + escapeHtml(p.name) + "</option>";
        })
        .join("");

      const exists = list.some(function (p) { return p.id === preferredPolicyId; });
      if (exists) {
        policySelect.value = preferredPolicyId;
      } else if (list.length > 0) {
        policySelect.value = list[0].id;
      }
    }

    const qPolicy = getQueryParam("policy");
    const qCountry = getQueryParam("country");

    let initialCountry = "pakistan";
    let initialPolicy = "pk-hec-4";

    if (qPolicy && DATA.getPolicyById(qPolicy)) {
      initialPolicy = qPolicy;
      initialCountry = DATA.getPolicyById(qPolicy).countryId;
    } else if (qCountry && DATA.getCountryById(qCountry)) {
      initialCountry = qCountry;
      initialPolicy = DATA.getCountryById(qCountry).defaultPolicyId;
    }

    countrySelect.value = initialCountry;
    fillPolicies(initialCountry, initialPolicy);

    countrySelect.addEventListener("change", function () {
      const country = DATA.getCountryById(countrySelect.value);
      fillPolicies(countrySelect.value, country ? country.defaultPolicyId : null);
      if (typeof onChange === "function") {
        onChange(DATA.getPolicyById(policySelect.value), country);
      }
    });

    policySelect.addEventListener("change", function () {
      const country = DATA.getCountryById(countrySelect.value);
      if (typeof onChange === "function") {
        onChange(DATA.getPolicyById(policySelect.value), country);
      }
    });

    if (typeof onChange === "function") {
      onChange(DATA.getPolicyById(policySelect.value), DATA.getCountryById(countrySelect.value));
    }
  }

  function init() {
    renderHeader();
    renderFooter();
    renderFloatingContacts();
    initFaqAccordions();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }

  global.UI = {
    escapeHtml: escapeHtml,
    renderStatusBadge: renderStatusBadge,
    populateCountryAndPolicySelects: populateCountryAndPolicySelects,
    getQueryParam: getQueryParam,
  };
})(window);
