/**
 * CGPA to Percentage Calculator Controller
 */
(function () {
  "use strict";

  const Engine = window.CalculatorEngine;
  const UI = window.UI;
  const DATA = window.GRADING_DATA;

  let currentPolicy = null;

  function init() {
    const countrySelect = document.getElementById("c2p-country");
    const policySelect = document.getElementById("c2p-policy");
    const cgpaInput = document.getElementById("c2p-input");
    const maxScaleInput = document.getElementById("c2p-max-scale");
    const maxScaleGroup = document.getElementById("c2p-max-scale-group");
    const policyBox = document.getElementById("c2p-policy-box");
    const calcBtn = document.getElementById("c2p-calc-btn");
    const resetBtn = document.getElementById("c2p-reset-btn");
    const errorBox = document.getElementById("c2p-error-box");
    const resultValue = document.getElementById("c2p-result-value");
    const resultDenom = document.getElementById("c2p-result-denom");
    const resultStanding = document.getElementById("c2p-result-standing");
    const resultBody = document.getElementById("c2p-result-body");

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
      resultDenom.textContent = "%";
      resultStanding.textContent = "";
      resultBody.innerHTML =
        '<div class="result-empty">Select your country and university policy, enter your CGPA, and click <strong>Convert to Percentage</strong>.</div>';
    }

    function updatePolicy(policy) {
      currentPolicy = policy;
      if (!policy) return;
      const rule = policy.cgpaToPct;

      maxScaleInput.value = policy.maxScale.toFixed(2);
      maxScaleGroup.hidden = rule.mode !== "linear";
      cgpaInput.max = String(policy.maxScale);
      cgpaInput.placeholder = "0.00 – " + policy.maxScale.toFixed(2);

      policyBox.innerHTML =
        '<div class="policy-box-row">' +
        UI.renderStatusBadge(rule.status, rule.statusLabel) +
        '<span class="badge badge-neutral">Scale: 0.00–' + policy.maxScale.toFixed(2) + "</span>" +
        "</div>" +
        "<p><strong>Method:</strong> " + UI.escapeHtml(rule.formulaText) + "</p>" +
        '<span class="policy-source">' + UI.escapeHtml(rule.note) + "</span>";

      clearError();
      resetResult();

      if (rule.mode === "unavailable") {
        showError(rule.note, true);
      }
    }

    calcBtn.addEventListener("click", function () {
      clearError();
      const customScale =
        currentPolicy.cgpaToPct.mode === "linear"
          ? Engine.parseStrictNumber(maxScaleInput.value)
          : currentPolicy.maxScale;

      if (currentPolicy.cgpaToPct.mode === "linear" && (!customScale || customScale <= 0)) {
        showError("Maximum CGPA scale must be a positive number.", false);
        resetResult();
        return;
      }

      const res = Engine.convertCgpaToPercentage(cgpaInput.value, currentPolicy, customScale);
      if (!res.ok) {
        showError(res.error, Boolean(res.unavailable));
        resetResult();
        return;
      }

      resultValue.textContent = res.percentage.toFixed(2);
      resultDenom.textContent = "%";
      resultStanding.textContent = res.statusLabel;

      const extraMU =
        currentPolicy.id === "in-mu-general-10"
          ? "<li><span>Rounded Up (Integer)</span><strong>" + res.percentageCeil + "%</strong></li>"
          : "";

      resultBody.innerHTML =
        '<div style="margin-bottom:12px;">' + UI.renderStatusBadge(res.status, res.statusLabel) + "</div>" +
        '<ul class="result-meta-list">' +
        "<li><span>Entered CGPA</span><strong class='tabular'>" + res.cgpa.toFixed(2) + "</strong></li>" +
        "<li><span>Maximum Scale</span><strong class='tabular'>" + res.maxScale.toFixed(2) + "</strong></li>" +
        "<li><span>Converted %</span><strong class='tabular'>" + res.percentage.toFixed(2) + "%</strong></li>" +
        extraMU +
        "<li><span>Policy</span><strong>" + UI.escapeHtml(currentPolicy.shortName) + "</strong></li>" +
        "</ul>" +
        '<div class="formula-box">' + UI.escapeHtml(res.formulaApplied) + " = " + res.percentage.toFixed(2) + "%</div>" +
        '<p style="margin-top:10px;font-size:0.79rem;color:#647082;">' + UI.escapeHtml(res.note) + "</p>" +
        '<div class="result-actions">' +
        '<button type="button" class="btn btn-secondary btn-sm btn-block" onclick="window.print()">Print Result</button>' +
        "</div>";
    });

    resetBtn.addEventListener("click", function () {
      cgpaInput.value = "";
      if (currentPolicy) maxScaleInput.value = currentPolicy.maxScale.toFixed(2);
      clearError();
      resetResult();
    });

    UI.populateCountryAndPolicySelects(countrySelect, policySelect, updatePolicy);

    const qCgpa = UI.getQueryParam("cgpa");
    if (qCgpa && Engine.parseStrictNumber(qCgpa) !== null) {
      cgpaInput.value = qCgpa;
      if (currentPolicy && currentPolicy.cgpaToPct.mode !== "unavailable") {
        calcBtn.click();
      }
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
