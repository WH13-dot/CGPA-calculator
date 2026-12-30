/**
 * GPA Calculator Page Controller (Semester / Single-Term Course-Based)
 */
(function () {
  "use strict";

  const Engine = window.CalculatorEngine;
  const UI = window.UI;
  const DATA = window.GRADING_DATA;

  let gradeInputMode = "letter";
  let currentPolicy = null;
  let nextRowId = 1;

  function makeRow(data) {
    return {
      id: nextRowId++,
      name: (data && data.name) || "",
      gradePoints: data && data.gradePoints !== undefined ? data.gradePoints : "",
      letter: (data && data.letter) || "",
      credits: data && data.credits !== undefined ? data.credits : "",
    };
  }

  let rows = [
    makeRow({ name: "Course 1" }),
    makeRow({ name: "Course 2" }),
    makeRow({ name: "Course 3" }),
    makeRow({ name: "Course 4" }),
  ];

  function init() {
    const countrySelect = document.getElementById("gpa-country");
    const policySelect = document.getElementById("gpa-policy");
    const policyBox = document.getElementById("gpa-policy-box");
    const modeLetterBtn = document.getElementById("gpa-mode-letter");
    const modePointsBtn = document.getElementById("gpa-mode-points");
    const container = document.getElementById("gpa-rows-container");
    const addBtn = document.getElementById("gpa-add-btn");
    const calcBtn = document.getElementById("gpa-calc-btn");
    const resetBtn = document.getElementById("gpa-reset-btn");
    const errorBox = document.getElementById("gpa-error-box");
    const resultValue = document.getElementById("gpa-result-value");
    const resultDenom = document.getElementById("gpa-result-denom");
    const resultStanding = document.getElementById("gpa-result-standing");
    const resultBody = document.getElementById("gpa-result-body");
    const breakdownWrap = document.getElementById("gpa-breakdown-wrap");
    const breakdownTable = document.getElementById("gpa-breakdown-table");

    if (!countrySelect || !policySelect || !Engine || !UI || !DATA) return;

    function clearError() {
      errorBox.hidden = true;
      errorBox.textContent = "";
    }

    function showError(msg) {
      errorBox.hidden = false;
      errorBox.textContent = msg;
    }

    function resetResult() {
      resultValue.textContent = "—";
      resultDenom.textContent = currentPolicy ? "/ " + currentPolicy.maxScale.toFixed(2) : "";
      resultStanding.textContent = "";
      resultBody.innerHTML =
        '<div class="result-empty">Add your semester courses, choose grades (or enter grade points directly), enter credit hours, and click <strong>Calculate GPA</strong>.</div>';
      breakdownWrap.hidden = true;
    }

    function buildGradeOptions(selectedPoints, selectedLetter) {
      let opts = '<option value="">Select grade</option>';
      if (!currentPolicy) return opts;
      currentPolicy.grades.forEach(function (g) {
        const val = g.letter + "|" + g.points;
        const isSel =
          selectedLetter && selectedLetter === g.letter
            ? true
            : !selectedLetter && selectedPoints !== "" && Number(selectedPoints) === g.points;
        opts +=
          '<option value="' +
          UI.escapeHtml(val) +
          '"' +
          (isSel ? " selected" : "") +
          ">" +
          UI.escapeHtml(g.letter + " (" + g.points.toFixed(2) + ")") +
          "</option>";
      });
      return opts;
    }

    function renderRows() {
      const maxS = currentPolicy ? currentPolicy.maxScale : 4;
      container.innerHTML = rows
        .map(function (row, idx) {
          const gradeField =
            gradeInputMode === "letter"
              ? '<select class="form-control js-gpa-grade-select" data-id="' + row.id + '" aria-label="Grade for course ' + (idx + 1) + '">' +
                buildGradeOptions(row.gradePoints, row.letter) +
                "</select>"
              : '<input type="number" step="0.01" min="0" max="' + maxS + '" class="form-control tabular js-gpa-gp-input" data-id="' + row.id + '" value="' + UI.escapeHtml(row.gradePoints) + '" placeholder="0.00 – ' + maxS.toFixed(2) + '" aria-label="Grade point for course ' + (idx + 1) + '">';

          return (
            '<div class="entry-row course-cols" data-row-id="' + row.id + '">' +
            '<div class="col-span-name">' +
            '<span class="mobile-row-label">Course Name (Optional)</span>' +
            '<input type="text" class="form-control js-gpa-name" data-id="' + row.id + '" value="' + UI.escapeHtml(row.name) + '" placeholder="Course ' + (idx + 1) + '" aria-label="Course name row ' + (idx + 1) + '">' +
            "</div>" +
            "<div>" +
            '<span class="mobile-row-label">' + (gradeInputMode === "letter" ? "Grade" : "Grade Point") + "</span>" +
            gradeField +
            "</div>" +
            "<div>" +
            '<span class="mobile-row-label">Credits</span>' +
            '<input type="number" step="0.5" min="0.1" class="form-control tabular js-gpa-credits" data-id="' + row.id + '" value="' + UI.escapeHtml(row.credits) + '" placeholder="e.g. 3" aria-label="Credit hours for course ' + (idx + 1) + '">' +
            "</div>" +
            '<div class="col-remove">' +
            '<button type="button" class="btn btn-danger-ghost js-gpa-remove" data-id="' + row.id + '" aria-label="Remove course ' + (idx + 1) + '" title="Remove course">&times;</button>' +
            "</div>" +
            "</div>"
          );
        })
        .join("");

      container.querySelectorAll(".js-gpa-name").forEach(function (el) {
        el.addEventListener("input", function () {
          const r = rows.find(function (x) { return x.id === Number(el.dataset.id); });
          if (r) r.name = el.value;
        });
      });
      container.querySelectorAll(".js-gpa-credits").forEach(function (el) {
        el.addEventListener("input", function () {
          const r = rows.find(function (x) { return x.id === Number(el.dataset.id); });
          if (r) r.credits = el.value;
        });
      });
      container.querySelectorAll(".js-gpa-grade-select").forEach(function (el) {
        el.addEventListener("change", function () {
          const r = rows.find(function (x) { return x.id === Number(el.dataset.id); });
          if (!r) return;
          if (!el.value) {
            r.letter = "";
            r.gradePoints = "";
          } else {
            const parts = el.value.split("|");
            r.letter = parts[0];
            r.gradePoints = parts[1];
          }
        });
      });
      container.querySelectorAll(".js-gpa-gp-input").forEach(function (el) {
        el.addEventListener("input", function () {
          const r = rows.find(function (x) { return x.id === Number(el.dataset.id); });
          if (r) {
            r.gradePoints = el.value;
            r.letter = "";
          }
        });
      });
      container.querySelectorAll(".js-gpa-remove").forEach(function (btn) {
        btn.addEventListener("click", function () {
          if (rows.length <= 1) {
            rows[0] = makeRow({ name: "Course 1" });
          } else {
            rows = rows.filter(function (x) { return x.id !== Number(btn.dataset.id); });
          }
          renderRows();
        });
      });
    }

    function updatePolicy(policy) {
      currentPolicy = policy;
      if (!policy) return;
      policyBox.innerHTML =
        '<div class="policy-box-row">' +
        UI.renderStatusBadge(policy.status, policy.statusLabel) +
        '<span class="badge badge-neutral">Scale: 0.00–' + policy.maxScale.toFixed(2) + "</span>" +
        "</div>" +
        "<p>" + UI.escapeHtml(policy.sourceNote) + "</p>";
      renderRows();
      clearError();
      resetResult();
    }

    modeLetterBtn.addEventListener("click", function () {
      gradeInputMode = "letter";
      modeLetterBtn.classList.add("active");
      modePointsBtn.classList.remove("active");
      renderRows();
    });

    modePointsBtn.addEventListener("click", function () {
      gradeInputMode = "points";
      modePointsBtn.classList.add("active");
      modeLetterBtn.classList.remove("active");
      renderRows();
    });

    addBtn.addEventListener("click", function () {
      rows.push(makeRow({ name: "Course " + (rows.length + 1) }));
      renderRows();
    });

    resetBtn.addEventListener("click", function () {
      rows = [
        makeRow({ name: "Course 1" }),
        makeRow({ name: "Course 2" }),
        makeRow({ name: "Course 3" }),
        makeRow({ name: "Course 4" }),
      ];
      clearError();
      renderRows();
      resetResult();
    });

    calcBtn.addEventListener("click", function () {
      clearError();
      const res = Engine.calculateWeightedCourses(rows, {
        maxScale: currentPolicy.maxScale,
        minScale: currentPolicy.minScale,
      });
      if (!res.ok) {
        showError(res.error);
        resetResult();
        return;
      }

      resultValue.textContent = res.gpa.toFixed(2);
      resultDenom.textContent = "/ " + res.maxScale.toFixed(2);
      const standing = Engine.getStandingLabel(res.gpa, currentPolicy.id);
      resultStanding.textContent = standing ? "Standing: " + standing : "";

      resultBody.innerHTML =
        '<div class="result-stats">' +
        '<div class="stat-tile"><div class="stat-label">Total Credits</div><div class="stat-value">' + res.totalCredits + "</div></div>" +
        '<div class="stat-tile"><div class="stat-label">Weighted Points</div><div class="stat-value">' + res.totalQualityPoints + "</div></div>" +
        "</div>" +
        '<ul class="result-meta-list">' +
        "<li><span>Grading Scale</span><strong>" + UI.escapeHtml(currentPolicy.shortName) + "</strong></li>" +
        "<li><span>Exact (4 dec.)</span><strong class='tabular'>" + res.gpaExact.toFixed(4) + "</strong></li>" +
        "<li><span>Courses Counted</span><strong>" + res.courseCount + "</strong></li>" +
        "</ul>" +
        '<div class="formula-box">GPA = ' + res.totalQualityPoints + " / " + res.totalCredits + " = " + res.gpa.toFixed(2) + "</div>" +
        '<div class="result-actions">' +
        '<button type="button" class="btn btn-secondary btn-sm btn-block" onclick="window.print()">Print Summary</button>' +
        "</div>";

      breakdownTable.innerHTML =
        "<thead><tr><th>Course</th><th>Grade</th><th class='text-right'>Grade Pt</th><th class='text-right'>Credits</th><th class='text-right'>Weighted Pts</th></tr></thead>" +
        "<tbody>" +
        res.breakdown
          .map(function (b) {
            return (
              "<tr><td>" + UI.escapeHtml(b.name) + "</td>" +
              "<td>" + UI.escapeHtml(b.letter) + "</td>" +
              '<td class="text-right tabular">' + b.gradePoints.toFixed(2) + "</td>" +
              '<td class="text-right tabular">' + b.credits + "</td>" +
              '<td class="text-right tabular">' + b.qualityPoints.toFixed(2) + "</td></tr>"
            );
          })
          .join("") +
        "</tbody>" +
        '<tfoot><tr><td colspan="3">Total</td><td class="text-right tabular">' + res.totalCredits + '</td><td class="text-right tabular">' + res.totalQualityPoints.toFixed(2) + "</td></tr></tfoot>";
      breakdownWrap.hidden = false;
    });

    UI.populateCountryAndPolicySelects(countrySelect, policySelect, updatePolicy);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
