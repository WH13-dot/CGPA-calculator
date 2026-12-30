/**
 * ScholarScale — Shared Site Chrome, Navigation, Accordion, Country Explorer & Floating Contacts
 */
(function (global) {
  "use strict";

  var SVG_LOGO =
    '<svg class="brand-mark" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 36 36" fill="none" aria-hidden="true">' +
    '<rect width="36" height="36" rx="6" fill="#122B46"/>' +
    '<path d="M9 11h18M18 11v15M12 26h12" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round"/>' +
    '<path d="M10.5 11L7.5 18.5a3.2 3.2 0 0 0 6 0L10.5 11Z" fill="#0F6A5B" stroke="#FFFFFF" stroke-width="1.4" stroke-linejoin="round"/>' +
    '<path d="M25.5 11l-3 7.5a3.2 3.2 0 0 0 6 0l-3-7.5Z" fill="#0F6A5B" stroke="#FFFFFF" stroke-width="1.4" stroke-linejoin="round"/>' +
    "</svg>";

  var SVG_MENU =
    '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>';

  var SVG_CLOSE =
    '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>';

  var SVG_WHATSAPP =
    '<svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">' +
    '<path d="M20.52 3.48A11.86 11.86 0 0 0 12.06 0C5.47 0 .11 5.36.11 11.95c0 2.11.55 4.16 1.6 5.97L0 24l6.24-1.64a11.92 11.92 0 0 0 5.82 1.49h.01c6.59 0 11.95-5.36 11.95-11.95 0-3.19-1.24-6.19-3.5-8.42zM12.07 21.8h-.01a9.86 9.86 0 0 1-5.03-1.38l-.36-.21-3.7.97.99-3.61-.24-.37a9.84 9.84 0 0 1-1.51-5.25c0-5.44 4.42-9.86 9.86-9.86 2.63 0 5.11 1.03 6.97 2.89a9.8 9.8 0 0 1 2.89 6.98c0 5.43-4.43 9.84-9.86 9.84zm5.41-7.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.64.07-.3-.15-1.25-.46-2.38-1.47-.88-.79-1.48-1.76-1.65-2.05-.17-.3-.02-.46.13-.6.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.61-.92-2.21-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.22 3.08c.15.2 2.1 3.21 5.09 4.5.71.31 1.27.49 1.7.63.71.23 1.36.2 1.87.12.57-.09 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.41-.07-.12-.27-.2-.57-.35z"/>' +
    "</svg>";

  var SVG_EMAIL =
    '<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    '<rect x="2" y="4" width="20" height="16" rx="2"/>' +
    '<path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>' +
    "</svg>";

  function normalizePath(p) {
    if (!p) return "/";
    var s = p.replace(/index\.html$/, "");
    if (!s.endsWith("/")) s += "/";
    return s;
  }

  function escapeHtml(str) {
    return String(str === null || str === undefined ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function badgeClass(status) {
    if (status === "official") return "badge badge-official";
    if (status === "estimated") return "badge badge-estimated";
    if (status === "unavailable") return "badge badge-unavailable";
    return "badge badge-neutral";
  }

  function statusText(status) {
    if (status === "official") return "Official Policy";
    if (status === "estimated") return "Estimated";
    if (status === "unavailable") return "Not Published";
    return "Reference";
  }

  function renderHeader() {
    var host = document.getElementById("site-header");
    if (!host || !global.SITE_CONFIG) return;

    var current = normalizePath(global.location.pathname);
    var cfg = global.SITE_CONFIG;

    var navLinks = cfg.nav
      .map(function (item) {
        var isCurrent =
          item.href === "/"
            ? current === "/"
            : current === item.href || current.indexOf(item.href) === 0;
        return (
          '<a href="' +
          item.href +
          '"' +
          (isCurrent ? ' aria-current="page"' : "") +
          ">" +
          escapeHtml(item.label) +
          "</a>"
        );
      })
      .join("");

    host.className = "site-header";
    host.innerHTML =
      '<div class="container header-inner">' +
      '<a class="brand" href="/" aria-label="' + escapeHtml(cfg.name) + ' Home">' +
      SVG_LOGO +
      '<span class="brand-text">' +
      '<span class="brand-name">' + escapeHtml(cfg.name) + "</span>" +
      '<span class="brand-sub">Academic Tools</span>' +
      "</span>" +
      "</a>" +
      '<nav class="desktop-nav" aria-label="Main navigation">' +
      navLinks +
      "</nav>" +
      '<button type="button" class="nav-toggle" id="nav-toggle" aria-expanded="false" aria-controls="mobile-nav" aria-label="Open menu">' +
      SVG_MENU +
      "</button>" +
      "</div>";

    var mobileDrawer = document.createElement("div");
    mobileDrawer.id = "mobile-nav";
    mobileDrawer.className = "mobile-nav";
    mobileDrawer.setAttribute("aria-hidden", "true");
    mobileDrawer.innerHTML =
      '<nav class="mobile-nav-panel" aria-label="Mobile navigation">' +
      navLinks +
      "</nav>";
    host.parentNode.insertBefore(mobileDrawer, host.nextSibling);

    var toggle = document.getElementById("nav-toggle");
    function setOpen(open) {
      mobileDrawer.classList.toggle("is-open", open);
      mobileDrawer.setAttribute("aria-hidden", open ? "false" : "true");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
      toggle.innerHTML = open ? SVG_CLOSE : SVG_MENU;
    }

    toggle.addEventListener("click", function () {
      var expanded = toggle.getAttribute("aria-expanded") === "true";
      setOpen(!expanded);
    });

    mobileDrawer.addEventListener("click", function (e) {
      if (e.target === mobileDrawer) setOpen(false);
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && mobileDrawer.classList.contains("is-open")) {
        setOpen(false);
        toggle.focus();
      }
    });
  }

  function renderFooter() {
    var host = document.getElementById("site-footer");
    if (!host || !global.SITE_CONFIG) return;
    var cfg = global.SITE_CONFIG;

    host.className = "site-footer";
    host.innerHTML =
      '<div class="container">' +
      '<div class="footer-grid">' +
      '<div class="footer-brand">' +
      '<a class="brand" href="/" aria-label="' + escapeHtml(cfg.name) + ' Home">' +
      SVG_LOGO +
      '<span class="brand-text">' +
      '<span class="brand-name">' + escapeHtml(cfg.name) + "</span>" +
      '<span class="brand-sub">Academic Tools</span>' +
      "</span>" +
      "</a>" +
      "<p>" + escapeHtml(cfg.description) + "</p>" +
      "</div>" +
      '<div class="footer-col"><h3>Calculators</h3><ul>' +
      '<li><a href="/cgpa-calculator/">CGPA Calculator</a></li>' +
      '<li><a href="/gpa-calculator/">GPA Calculator</a></li>' +
      '<li><a href="/cgpa-to-percentage/">CGPA to Percentage</a></li>' +
      '<li><a href="/percentage-to-cgpa/">Percentage to CGPA</a></li>' +
      "</ul></div>" +
      '<div class="footer-col"><h3>Countries</h3><ul>' +
      '<li><a href="/countries/pakistan/">Pakistan</a></li>' +
      '<li><a href="/countries/india/">India</a></li>' +
      '<li><a href="/countries/united-states/">United States</a></li>' +
      '<li><a href="/countries/united-kingdom/">United Kingdom</a></li>' +
      '<li><a href="/countries/canada/">Canada</a></li>' +
      '<li><a href="/countries/">All 10 Countries →</a></li>' +
      "</ul></div>" +
      '<div class="footer-col"><h3>Guides</h3><ul>' +
      '<li><a href="/guides/what-is-cgpa/">What is CGPA?</a></li>' +
      '<li><a href="/guides/what-is-gpa/">What is GPA?</a></li>' +
      '<li><a href="/guides/what-are-credit-hours/">What Are Credit Hours?</a></li>' +
      '<li><a href="/guides/difference-between-gpa-and-cgpa/">GPA vs CGPA</a></li>' +
      '<li><a href="/guides/">All Guides →</a></li>' +
      "</ul></div>" +
      '<div class="footer-col"><h3>Platform</h3><ul>' +
      '<li><a href="/about/">About Us</a></li>' +
      '<li><a href="/contact/">Contact Us</a></li>' +
      '<li><a href="/privacy-policy/">Privacy Policy</a></li>' +
      '<li><a href="/terms/">Terms &amp; Conditions</a></li>' +
      '<li><a href="/disclaimer/">Disclaimer</a></li>' +
      "</ul></div>" +
      "</div>" +
      '<div class="footer-bottom">' +
      "<div>&copy; " + cfg.year + " " + escapeHtml(cfg.name) + ". All calculations run locally in your browser. Not officially affiliated with any university.</div>" +
      '<div class="footer-legal">' +
      '<a href="' + cfg.contact.emailUrl + '">' + escapeHtml(cfg.contact.email) + "</a>" +
      '<a href="' + cfg.contact.whatsappUrl + '" target="_blank" rel="noopener noreferrer">WhatsApp: ' + escapeHtml(cfg.contact.whatsappDisplay) + "</a>" +
      "</div>" +
      "</div>" +
      "</div>";
  }

  function renderFloatingContacts() {
    if (!global.SITE_CONFIG) return;
    if (document.getElementById("floating-contacts")) return;
    var cfg = global.SITE_CONFIG;

    var wrap = document.createElement("div");
    wrap.id = "floating-contacts";
    wrap.className = "floating-contacts";
    wrap.setAttribute("aria-label", "Quick contact");
    wrap.innerHTML =
      '<a class="fab-link fab-email" href="' + cfg.contact.emailUrl + '" aria-label="Email ' + escapeHtml(cfg.contact.email) + '">' +
      SVG_EMAIL +
      '<span class="fab-tooltip">Email Us</span>' +
      "</a>" +
      '<a class="fab-link fab-whatsapp" href="' + cfg.contact.whatsappUrl + '" target="_blank" rel="noopener noreferrer" aria-label="Chat on WhatsApp at ' + escapeHtml(cfg.contact.whatsappDisplay) + '">' +
      SVG_WHATSAPP +
      '<span class="fab-tooltip">WhatsApp Help</span>' +
      "</a>";

    document.body.appendChild(wrap);
  }

  function initAccordions() {
    var triggers = document.querySelectorAll(".faq-trigger");
    triggers.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var expanded = btn.getAttribute("aria-expanded") === "true";
        var panelId = btn.getAttribute("aria-controls");
        var panel = document.getElementById(panelId);
        if (!panel) return;
        btn.setAttribute("aria-expanded", expanded ? "false" : "true");
        panel.hidden = expanded;
      });
    });
  }

  /**
   * Homepage interactive country & university grading-system selector
   */
  function initCountryExplorer() {
    var root = document.getElementById("country-explorer");
    if (!root || !global.GRADING_DATA) return;

    var countries = global.GRADING_DATA.COUNTRIES.filter(function (c) {
      return c.id !== "general";
    });

    var pillsWrap = root.querySelector("#explorer-pills");
    var countrySelect = root.querySelector("#explorer-country-select");
    var policySelect = root.querySelector("#explorer-policy-select");
    var countryTitle = root.querySelector("#explorer-country-title");
    var countrySummary = root.querySelector("#explorer-country-summary");
    var countryLink = root.querySelector("#explorer-country-link");
    var policyBox = root.querySelector("#explorer-policy-summary");

    var activeCountryId = "pakistan";

    if (pillsWrap) {
      pillsWrap.innerHTML = countries
        .map(function (c) {
          return (
            '<button type="button" class="country-pill" data-country="' +
            c.id +
            '"><span class="cc">' +
            escapeHtml(c.code) +
            "</span>" +
            escapeHtml(c.shortName) +
            "</button>"
          );
        })
        .join("");
    }

    if (countrySelect) {
      countrySelect.innerHTML = countries
        .map(function (c) {
          return '<option value="' + c.id + '">' + escapeHtml(c.name) + "</option>";
        })
        .join("");
    }

    function renderPolicyDetails(policy) {
      if (!policyBox || !policy) return;
      var q = "?country=" + encodeURIComponent(policy.countryId) + "&policy=" + encodeURIComponent(policy.id);
      var pctStatus = policy.cgpaToPct ? policy.cgpaToPct.status : "unavailable";
      var revStatus = policy.pctToCgpa ? policy.pctToCgpa.status : "unavailable";

      policyBox.innerHTML =
        '<div class="policy-summary-grid">' +
        '<div><div class="policy-kv-label">Scale</div><div class="policy-kv-val tabular">' + escapeHtml(policy.scaleLabel) + "</div></div>" +
        '<div><div class="policy-kv-label">Grading Type</div><div class="policy-kv-val">' + escapeHtml(policy.gradingType) + "</div></div>" +
        '<div><div class="policy-kv-label">CGPA → % Policy</div><div class="policy-kv-val"><span class="' + badgeClass(pctStatus) + '">' + escapeHtml(statusText(pctStatus)) + "</span></div></div>" +
        '<div><div class="policy-kv-label">% → CGPA Policy</div><div class="policy-kv-val"><span class="' + badgeClass(revStatus) + '">' + escapeHtml(statusText(revStatus)) + "</span></div></div>" +
        "</div>" +
        '<p style="font-size:0.87rem;margin-bottom:0.5rem;"><strong>Conversion Note:</strong> ' + escapeHtml(policy.cgpaToPct ? policy.cgpaToPct.formulaLabel : "Not available") + " — " + escapeHtml(policy.sourceNote) + "</p>" +
        '<div class="policy-actions">' +
        '<a class="btn btn-primary btn-sm" href="/cgpa-calculator/' + q + '">CGPA Calculator</a>' +
        '<a class="btn btn-outline btn-sm" href="/gpa-calculator/' + q + '">GPA Calculator</a>' +
        '<a class="btn btn-outline btn-sm" href="/cgpa-to-percentage/' + q + '">CGPA to %</a>' +
        '<a class="btn btn-outline btn-sm" href="/percentage-to-cgpa/' + q + '">% to CGPA</a>' +
        "</div>";
    }

    function selectCountry(countryId) {
      activeCountryId = countryId;
      var c = global.GRADING_DATA.getCountryById(countryId);
      if (!c) return;

      if (pillsWrap) {
        pillsWrap.querySelectorAll(".country-pill").forEach(function (btn) {
          btn.classList.toggle("is-active", btn.getAttribute("data-country") === countryId);
          btn.setAttribute("aria-pressed", btn.getAttribute("data-country") === countryId ? "true" : "false");
        });
      }
      if (countrySelect && countrySelect.value !== countryId) {
        countrySelect.value = countryId;
      }
      if (countryTitle) countryTitle.textContent = c.name + " Grading Systems";
      if (countrySummary) countrySummary.textContent = c.summary;
      if (countryLink && c.slug) {
        countryLink.href = "/countries/" + c.slug + "/";
        countryLink.textContent = "View full " + c.shortName + " guide →";
      }

      var policies = global.GRADING_DATA.getPoliciesByCountry(countryId);
      if (policySelect) {
        policySelect.innerHTML = policies
          .map(function (p) {
            return '<option value="' + p.id + '">' + escapeHtml(p.name) + "</option>";
          })
          .join("");
      }
      if (policies.length > 0) {
        renderPolicyDetails(policies[0]);
      }
    }

    if (pillsWrap) {
      pillsWrap.addEventListener("click", function (e) {
        var btn = e.target.closest(".country-pill");
        if (!btn) return;
        selectCountry(btn.getAttribute("data-country"));
      });
    }

    if (countrySelect) {
      countrySelect.addEventListener("change", function () {
        selectCountry(countrySelect.value);
      });
    }

    if (policySelect) {
      policySelect.addEventListener("change", function () {
        var policy = global.GRADING_DATA.getPolicyById(policySelect.value);
        renderPolicyDetails(policy);
      });
    }

    selectCountry(activeCountryId);
  }

  /**
   * Automatically populate grading tables on individual country pages
   */
  function initCountryPageTables() {
    var container = document.getElementById("country-policies-mount");
    if (!container || !global.GRADING_DATA) return;
    var countryId = container.getAttribute("data-country-id");
    var policies = global.GRADING_DATA.getPoliciesByCountry(countryId);

    container.innerHTML = policies
      .map(function (p) {
        var q = "?country=" + encodeURIComponent(p.countryId) + "&policy=" + encodeURIComponent(p.id);
        var rowsHtml = p.grades
          .map(function (g) {
            var pctText = "—";
            if (typeof g.minPct === "number" && g.openTop) {
              pctText = g.minPct + "% – 100%";
            } else if (typeof g.minPct === "number" && typeof g.maxPct === "number") {
              pctText = g.minPct + "% – " + g.maxPct + "%";
            } else if (typeof g.minPct === "number" && typeof g.maxPctExclusive === "number") {
              pctText = g.minPct + "% – <" + g.maxPctExclusive + "%";
            }
            return (
              "<tr>" +
              "<td><strong>" + escapeHtml(g.letter) + "</strong></td>" +
              '<td class="num">' + Number(g.points).toFixed(p.scale === 7 ? 0 : 2) + "</td>" +
              '<td class="num">' + escapeHtml(pctText) + "</td>" +
              "<td>" + escapeHtml(g.label || "") + "</td>" +
              "</tr>"
            );
          })
          .join("");

        return (
          '<article class="calc-panel" style="margin-bottom:1.25rem;">' +
          '<div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:flex-start;gap:0.6rem;margin-bottom:0.6rem;">' +
          '<h2 style="font-size:1.3rem;margin:0;">' + escapeHtml(p.name) + "</h2>" +
          '<span class="' + badgeClass(p.status) + '">' + escapeHtml(p.statusLabel) + "</span>" +
          "</div>" +
          '<p style="font-size:0.9rem;">' + escapeHtml(p.sourceNote) + "</p>" +
          '<div class="policy-summary-grid" style="margin:0.85rem 0;">' +
          '<div><div class="policy-kv-label">Max Scale</div><div class="policy-kv-val tabular">' + escapeHtml(p.scaleLabel) + "</div></div>" +
          '<div><div class="policy-kv-label">CGPA → %</div><div class="policy-kv-val">' + escapeHtml(p.cgpaToPct ? p.cgpaToPct.formulaLabel : "Not available") + "</div></div>" +
          '<div><div class="policy-kv-label">% → CGPA</div><div class="policy-kv-val">' + escapeHtml(p.pctToCgpa ? p.pctToCgpa.formulaLabel : "Not available") + "</div></div>" +
          "</div>" +
          '<div class="table-scroll"><table class="data-table"><thead><tr><th>Grade</th><th class="num">Grade Point</th><th class="num">Percentage Band</th><th>Description</th></tr></thead><tbody>' +
          rowsHtml +
          "</tbody></table></div>" +
          '<p style="font-size:0.82rem;color:#5d6b7a;margin-top:0.75rem;"><strong>Repeat / Fail Policy Note:</strong> ' + escapeHtml(p.repeatPolicy) + "</p>" +
          '<div class="policy-actions">' +
          '<a class="btn btn-primary btn-sm" href="/cgpa-calculator/' + q + '">Use in CGPA Calculator</a>' +
          '<a class="btn btn-outline btn-sm" href="/gpa-calculator/' + q + '">Use in GPA Calculator</a>' +
          '<a class="btn btn-outline btn-sm" href="/cgpa-to-percentage/' + q + '">CGPA to %</a>' +
          '<a class="btn btn-outline btn-sm" href="/percentage-to-cgpa/' + q + '">% to CGPA</a>' +
          "</div>" +
          "</article>"
        );
      })
      .join("");
  }

  global.ScholarUI = {
    escapeHtml: escapeHtml,
    badgeClass: badgeClass,
    statusText: statusText
  };

  document.addEventListener("DOMContentLoaded", function () {
    renderHeader();
    renderFooter();
    renderFloatingContacts();
    initAccordions();
    initCountryExplorer();
    initCountryPageTables();
  });
})(window);
