/**
 * Homepage Country & Grading System Explorer
 */
(function () {
  "use strict";

  function init() {
    const countrySelect = document.getElementById("home-country-select");
    const policySelect = document.getElementById("home-policy-select");
    const preview = document.getElementById("home-policy-preview");
    const openCountryBtn = document.getElementById("home-open-country-btn");

    if (!countrySelect || !policySelect || !window.UI || !window.GRADING_DATA) return;

    function updatePreview(policy, country) {
      if (!preview || !policy || !country) return;
      const pctStatus = policy.cgpaToPct ? policy.cgpaToPct.status : "none";
      const pctLabel = policy.cgpaToPct ? policy.cgpaToPct.statusLabel : "Unavailable";

      preview.innerHTML =
        '<div class="policy-preview-head">' +
        "<strong>" + window.UI.escapeHtml(policy.name) + "</strong>" +
        '<div style="display:flex;gap:6px;flex-wrap:wrap;">' +
        window.UI.renderStatusBadge(policy.status, policy.statusLabel) +
        window.UI.renderStatusBadge(pctStatus, "CGPA→%: " + pctLabel) +
        "</div>" +
        "</div>" +
        "<p style='margin:0 0 4px;font-size:0.84rem;color:#434C5C;'>Scale: <strong>0.00–" +
        policy.maxScale.toFixed(2) +
        "</strong> &middot; Type: <strong>" +
        window.UI.escapeHtml(policy.gradingType) +
        "</strong></p>" +
        "<p style='margin:0;font-size:0.82rem;color:#647082;'>" +
        window.UI.escapeHtml(policy.sourceNote) +
        "</p>" +
        '<div class="policy-preview-actions">' +
        '<a class="btn btn-primary btn-sm" href="/cgpa-calculator/?policy=' + encodeURIComponent(policy.id) + '">Open CGPA Calculator</a>' +
        '<a class="btn btn-secondary btn-sm" href="/gpa-calculator/?policy=' + encodeURIComponent(policy.id) + '">Open GPA Calculator</a>' +
        '<a class="btn btn-ghost btn-sm" href="/cgpa-to-percentage/?policy=' + encodeURIComponent(policy.id) + '">CGPA to %</a>' +
        '<a class="btn btn-ghost btn-sm" href="/percentage-to-cgpa/?policy=' + encodeURIComponent(policy.id) + '">% to CGPA</a>' +
        "</div>";

      if (openCountryBtn) {
        openCountryBtn.href = country.slug;
        openCountryBtn.textContent =
          country.id === "other" ? "All Grading Systems" : country.name + " Guide";
      }
    }

    window.UI.populateCountryAndPolicySelects(countrySelect, policySelect, updatePreview);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
