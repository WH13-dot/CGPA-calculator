/**
 * Percentage to CGPA Calculator Controller
 */
(function () {
  "use strict";

  const Engine = window.CalculatorEngine;
  const UI = window.UI;
  const DATA = window.GRADING_DATA;

  let currentPolicy = null;

  function init() {
    const countrySelect = document.getElementById("p2c-country");
    const policySelect = document.getElementById("p2c-policy");
    const pctInput = document.getElementById("p2c-input");
    const policyBox = document.getElementById("p2c-policy-box");
    const calcBtn = document.getElementById("p2c-calc-btn");
    const resetBtn = document.getElementById("p2c-reset-btn");
    const errorBox = document.getElementById("p2c-error-box");
    const resultValue = document.getElementById("p2c-result-value");
    const resultDenom = document.getElementById("p2c-result-denom");
    const resultStanding = document.getElementById("p2c-result-standing");
    const resultBody = document.getElementById("p2c-result-body");
    const refTableWrap = document.getElementById("p2c-table-wrap");
    const refTable = document.getElementById("p2c-ref-table");

    if (!countrySelect || !policySelect || !Engine || !UI || !DATA) return;

    function clearError() {
      errorBox.hidden = true;
      errorBox.className = "alert alert-error";
      errorBox.textContent = "";
    }

    function showError(msg, isInfo) {
      errorBox.hidden = false;
      errorBox.className = isInfo ? "alert alert-warn" : "alert alert-error";
      errorBox.textContent = msg;
    }

    function resetResult() {
      resultValue.textContent = "—";
      resultDenom.textContent = currentPolicy ? "/ " + currentPolicy.maxScale.toFixed(2) : "";
      resultStanding.textContent = "";
      resultBody.innerHTML =
        '<div class="result-empty">Select your country and grading policy, enter your percentage (0–100), and click <strong>Convert to CGPA</strong>.</div>';
    }

    function renderReferenceTable(policy) {
      const hasBands = policy.grades.some(function (g) {
        return typeof g.minPct === "number" && typeof g.maxPct === "number";
      });
      if (!hasBands) {
        refTableWrap.hidden = true;
        return;
      }
      refTable.innerHTML =
        "<thead><tr><th>Percentage Range</th><th>Letter / Grade</th><th class='text-right'>Grade Point</th><th>Description</th></tr></thead>" +
        "<tbody>" +
        policy.grades
          .filter(function (g) { return typeof g.minPct === "number"; })
          .map(function (g) {
            return (
              "<tr><td class='tabular'>" + g.minPct + "% – " + Math.round(g.maxPct) + "%</td>" +
              "<td><strong>" + UI.escapeHtml(g.letter) + "</strong></td>" +
              '<td class="text-right tabular">' + g.points.toFixed(2) + "</td>" +
              "<td>" + UI.escapeHtml(g.label || "—") + "</td></tr>"
            );
          })
          .join("") +
        "</tbody>";
      refTableWrap.hidden = false;
    }

    function updatePolicy(policy) {
      currentPolicy = policy;
      if (!policy) return;
      const rule = policy.pctToCgpa;

      policyBox.innerHTML =
        '<div class="policy-box-row">' +
        UI.renderStatusBadge(rule.status, rule.statusLabel) +
        '<span class="badge badge-neutral">Max Scale: ' + policy.maxScale.toFixed(2) + "</span>" +
        "</div>" +
        "<p><strong>Method:</strong> " + UI.escapeHtml(rule.formulaText) + "</p>" +
        '<span class="policy-source">' + UI.escapeHtml(rule.note) + "</span>";

      renderReferenceTable(policy);
      clearError();
      resetResult();

      if (rule.mode === "unavailable") {
        showError(rule.note, true);
      }
    }

    calcBtn.addEventListener("click", function () {
      clearError();
      const res = Engine.convertPercentageToCgpa(pctInput.value, currentPolicy);
      if (!res.ok) {
        showError(res.error, Boolean(res.unavailable));
        resetResult();
        return;
      }

      resultValue.textContent = res.cgpa.toFixed(2);
      resultDenom.textContent = "/ " + res.maxScale.toFixed(2);

      const standing =
        currentPolicy.id === "uk-honours-pct"
          ? Engine.getStandingLabel(res.percentage, "uk-honours-pct")
          : currentPolicy.id === "sa-ksu-5"
          ? Engine.getStandingLabel(res.cgpa, "sa-ksu-5")
          : res.matchedGrade
          ? res.matchedGrade.letter + " — " + (res.matchedGrade.label || "")
          : res.statusLabel;

      resultStanding.textContent = standing;

      const gradeRow = res.matchedGrade
        ? "<li><span>Matched Grade</span><strong>" + UI.escapeHtml(res.matchedGrade.letter) + "</strong></li>"
        : "";

      resultBody.innerHTML =
        '<div style="margin-bottom:12px;">' + UI.renderStatusBadge(res.status, res.statusLabel) + "</div>" +
        '<ul class="result-meta-list">' +
        "<li><span>Entered %</span><strong class='tabular'>" + res.percentage.toFixed(2) + "%</strong></li>" +
        "<li><span>Calculated " + UI.escapeHtml(res.scaleUnit) + "</span><strong class='tabular'>" + res.cgpa.toFixed(2) + " / " + res.maxScale.toFixed(2) + "</strong></li>" +
        gradeRow +
        "<li><span>Grading System</span><strong>" + UI.escapeHtml(currentPolicy.shortName) + "</strong></li>" +
        "</ul>" +
        '<div class="formula-box">' + UI.escapeHtml(res.formulaApplied) + "</div>" +
        '<p style="margin-top:10px;font-size:0.79rem;color:#647082;">' + UI.escapeHtml(res.note) + "</p>" +
        '<div class="result-actions">' +
        '<button type="button" class="btn btn-secondary btn-sm btn-block" onclick="window.print()">Print Result</button>' +
        "</div>";
    });

    resetBtn.addEventListener("click", function () {
      pctInput.value = "";
      clearError();
      resetResult();
    });

    UI.populateCountryAndPolicySelects(countrySelect, policySelect, updatePolicy);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
