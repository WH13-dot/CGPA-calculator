/**
 * Dynamic verified grading table renderer for Country pages.
 * Pulls directly from GRADING_DATA so tables stay 100% synced with calculators.
 */
(function () {
  "use strict";

  function init() {
    const slot = document.getElementById("country-policies-slot");
    const countryId = document.body.getAttribute("data-country-id");
    if (!slot || !countryId || !window.GRADING_DATA || !window.UI) return;

    const policies = window.GRADING_DATA.getPoliciesByCountry(countryId);
    const UI = window.UI;

    if (!policies.length) {
      slot.innerHTML = "<div class='alert alert-info'>Verified policies for this country are being reviewed.</div>";
      return;
    }

    slot.innerHTML = policies
      .map(function (p) {
        const hasBands = p.grades.some(function (g) { return typeof g.minPct === "number"; });
        const rowsHtml = p.grades
          .map(function (g) {
            const pctCell = hasBands
              ? "<td class='tabular'>" + (typeof g.minPct === "number" ? g.minPct + "% – " + Math.round(g.maxPct) + "%" : "Relative / Varies") + "</td>"
              : "<td>Relative / Course Syllabus</td>";
            return (
              "<tr>" +
              "<td><strong>" + UI.escapeHtml(g.letter) + "</strong></td>" +
              pctCell +
              '<td class="text-right tabular">' + g.points.toFixed(2) + "</td>" +
              "<td>" + UI.escapeHtml(g.label || "—") + "</td>" +
              "</tr>"
            );
          })
          .join("");

        return (
          '<article class="breakdown-wrap" style="margin-bottom:24px;">' +
          '<div class="breakdown-head">' +
          "<div>" +
          '<h2 style="font-size:1.12rem;margin:0 0 6px;">' + UI.escapeHtml(p.name) + "</h2>" +
          '<div style="display:flex;flex-wrap:wrap;gap:6px;">' +
          UI.renderStatusBadge(p.status, p.statusLabel) +
          '<span class="badge badge-neutral">Scale: 0.00–' + p.maxScale.toFixed(2) + "</span>" +
          UI.renderStatusBadge(p.cgpaToPct.status, "CGPA→%: " + p.cgpaToPct.statusLabel) +
          "</div>" +
          "</div>" +
          '<div style="display:flex;flex-wrap:wrap;gap:6px;">' +
          '<a class="btn btn-primary btn-sm" href="/cgpa-calculator/?policy=' + encodeURIComponent(p.id) + '">CGPA Calculator</a>' +
          '<a class="btn btn-secondary btn-sm" href="/gpa-calculator/?policy=' + encodeURIComponent(p.id) + '">GPA Calculator</a>' +
          '<a class="btn btn-ghost btn-sm" href="/cgpa-to-percentage/?policy=' + encodeURIComponent(p.id) + '">CGPA→%</a>' +
          '<a class="btn btn-ghost btn-sm" href="/percentage-to-cgpa/?policy=' + encodeURIComponent(p.id) + '">%→CGPA</a>' +
          "</div>" +
          "</div>" +
          '<div style="padding:14px 18px;border-bottom:1px solid #DFE4EC;font-size:0.86rem;color:#434C5C;">' +
          "<p style='margin:0 0 6px;'>" + UI.escapeHtml(p.sourceNote) + "</p>" +
          "<p style='margin:0 0 6px;'><strong>CGPA to Percentage Method:</strong> <code>" + UI.escapeHtml(p.cgpaToPct.formulaText) + "</code> — " + UI.escapeHtml(p.cgpaToPct.note) + "</p>" +
          "<p style='margin:0;'><strong>Repeat-Course Rule:</strong> " + UI.escapeHtml(p.repeatPolicy) + "</p>" +
          "</div>" +
          '<div class="table-scroll">' +
          '<table class="data-table">' +
          "<thead><tr><th>Letter / Grade</th><th>Percentage Range</th><th class='text-right'>Grade Point</th><th>Description</th></tr></thead>" +
          "<tbody>" + rowsHtml + "</tbody>" +
          "</table>" +
          "</div>" +
          "</article>"
        );
      })
      .join("");
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
