/**
 * CGPA Calculator Page Controller
 * Supports BOTH:
 *   Method A: Course-Based CGPA
 *   Method B: Semester-Based CGPA
 */
(function () {
  "use strict";

  const Engine = window.CalculatorEngine;
  const UI = window.UI;
  const DATA = window.GRADING_DATA;

  let activeMode = "course"; // "course" | "semester"
  let gradeInputMode = "letter"; // "letter" | "points"
  let currentPolicy = null;
  let nextRowId = 1;

  function makeCourseRow(data) {
    const id = nextRowId++;
    return {
      id: id,
      name: (data && data.name) || "",
      gradePoints: data && data.gradePoints !== undefined ? data.gradePoints : "",
      letter: (data && data.letter) || "",
      credits: data && data.credits !== undefined ? data.credits : "",
    };
  }

  function makeSemesterRow(data) {
    const id = nextRowId++;
    return {
      id: id,
      name: (data && data.name) || "",
      sgpa: data && data.sgpa !== undefined ? data.sgpa : "",
      credits: data && data.credits !== undefined ? data.credits : "",
    };
  }

  let courseRows = [
    makeCourseRow({ name: "Course 1" }),
    makeCourseRow({ name: "Course 2" }),
    makeCourseRow({ name: "Course 3" }),
    makeCourseRow({ name: "Course 4" }),
  ];

  let semesterRows = [
    makeSemesterRow({ name: "Semester 1" }),
    makeSemesterRow({ name: "Semester 2" }),
    makeSemesterRow({ name: "Semester 3" }),
  ];

  function init() {
    const countrySelect = document.getElementById("cgpa-country");
    const policySelect = document.getElementById("cgpa-policy");
    const policyBox = document.getElementById("cgpa-policy-box");
    const tabCourse = document.getElementById("tab-course");
    const tabSemester = document.getElementById("tab-semester");
    const panelCourse = document.getElementById("panel-course");
    const panelSemester = document.getElementById("panel-semester");
    const modeLetterBtn = document.getElementById("grade-mode-letter");
    const modePointsBtn = document.getElementById("grade-mode-points");
    const courseContainer = document.getElementById("course-rows-container");
    const semesterContainer = document.getElementById("semester-rows-container");
    const addCourseBtn = document.getElementById("add-course-btn");
    const addSemesterBtn = document.getElementById("add-semester-btn");
    const calcCourseBtn = document.getElementById("calc-course-btn");
    const calcSemesterBtn = document.getElementById("calc-semester-btn");
    const resetCourseBtn = document.getElementById("reset-course-btn");
    const resetSemesterBtn = document.getElementById("reset-semester-btn");
    const errorBox = document.getElementById("cgpa-error-box");
    const resultBody = document.getElementById("cgpa-result-body");
    const resultValue = document.getElementById("cgpa-result-value");
    const resultDenom = document.getElementById("cgpa-result-denom");
    const resultStanding = document.getElementById("cgpa-result-standing");
    const breakdownWrap = document.getElementById("cgpa-breakdown-wrap");
    const breakdownTable = document.getElementById("cgpa-breakdown-table");

    if (!countrySelect || !policySelect || !Engine || !UI || !DATA) return;

    function clearError() {
      errorBox.hidden = true;
      errorBox.textContent = "";
    }

    function showError(msg) {
      errorBox.hidden = false;
      errorBox.textContent = msg;
    }

    function resetResultDisplay() {
      resultValue.textContent = "—";
      resultDenom.textContent = currentPolicy ? "/ " + currentPolicy.maxScale.toFixed(2) : "";
      resultStanding.textContent = "";
      resultBody.innerHTML =
        '<div class="result-empty">Enter your ' +
        (activeMode === "course" ? "course grades and credit hours" : "semester GPAs and credit hours") +
        ", then click <strong>Calculate CGPA</strong> to see your exact credit-weighted result and breakdown.</div>";
      breakdownWrap.hidden = true;
    }

    function updatePolicyBox(policy) {
      currentPolicy = policy;
      if (!policy) return;

      const gradesPreview = policy.grades
        .slice(0, 8)
        .map(function (g) {
          return g.letter + ": " + g.points.toFixed(2);
        })
        .join(" · ");

      policyBox.innerHTML =
        '<div class="policy-box-row">' +
        UI.renderStatusBadge(policy.status, policy.statusLabel) +
        '<span class="badge badge-neutral">Scale: 0.00–' + policy.maxScale.toFixed(2) + "</span>" +
        '<span class="badge badge-neutral">' + UI.escapeHtml(policy.gradingType) + "</span>" +
        "</div>" +
        "<p>" + UI.escapeHtml(policy.sourceNote) + "</p>" +
        '<span class="policy-source"><strong>Repeat-course note:</strong> ' + UI.escapeHtml(policy.repeatPolicy) + "</span>" +
        '<span class="policy-source"><strong>Scale preview:</strong> ' + UI.escapeHtml(gradesPreview) + (policy.grades.length > 8 ? " …" : "") + "</span>";

      resultDenom.textContent = "/ " + policy.maxScale.toFixed(2);
      renderCourseRows();
      clearError();
      resetResultDisplay();
    }

    function buildGradeSelectOptions(selectedPoints, selectedLetter) {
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

    function renderCourseRows() {
      const maxS = currentPolicy ? currentPolicy.maxScale : 4;
      courseContainer.innerHTML = courseRows
        .map(function (row, idx) {
          const gradeField =
            gradeInputMode === "letter"
              ? '<select class="form-control js-course-grade-select" data-id="' + row.id + '" aria-label="Grade for row ' + (idx + 1) + '">' +
                buildGradeSelectOptions(row.gradePoints, row.letter) +
                "</select>"
              : '<input type="number" step="0.01" min="0" max="' + maxS + '" class="form-control tabular js-course-gp-input" data-id="' + row.id + '" value="' + UI.escapeHtml(row.gradePoints) + '" placeholder="0.00 – ' + maxS.toFixed(2) + '" aria-label="Grade point for row ' + (idx + 1) + '">';

          return (
            '<div class="entry-row course-cols" data-row-id="' + row.id + '">' +
            '<div class="col-span-name">' +
            '<span class="mobile-row-label">Course Name (Optional)</span>' +
            '<input type="text" class="form-control js-course-name" data-id="' + row.id + '" value="' + UI.escapeHtml(row.name) + '" placeholder="Course ' + (idx + 1) + '" aria-label="Course name row ' + (idx + 1) + '">' +
            "</div>" +
            "<div>" +
            '<span class="mobile-row-label">' + (gradeInputMode === "letter" ? "Grade" : "Grade Point") + "</span>" +
            gradeField +
            "</div>" +
            "<div>" +
            '<span class="mobile-row-label">Credits</span>' +
            '<input type="number" step="0.5" min="0.1" class="form-control tabular js-course-credits" data-id="' + row.id + '" value="' + UI.escapeHtml(row.credits) + '" placeholder="e.g. 3" aria-label="Credit hours for row ' + (idx + 1) + '">' +
            "</div>" +
            '<div class="col-remove">' +
            '<button type="button" class="btn btn-danger-ghost js-remove-course" data-id="' + row.id + '" aria-label="Remove course row ' + (idx + 1) + '" title="Remove course">&times;</button>' +
            "</div>" +
            "</div>"
          );
        })
        .join("");

      bindCourseEvents();
    }

    function bindCourseEvents() {
      courseContainer.querySelectorAll(".js-course-name").forEach(function (el) {
        el.addEventListener("input", function () {
          const r = courseRows.find(function (x) { return x.id === Number(el.dataset.id); });
          if (r) r.name = el.value;
        });
      });
      courseContainer.querySelectorAll(".js-course-credits").forEach(function (el) {
        el.addEventListener("input", function () {
          const r = courseRows.find(function (x) { return x.id === Number(el.dataset.id); });
          if (r) r.credits = el.value;
        });
      });
      courseContainer.querySelectorAll(".js-course-grade-select").forEach(function (el) {
        el.addEventListener("change", function () {
          const r = courseRows.find(function (x) { return x.id === Number(el.dataset.id); });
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
      courseContainer.querySelectorAll(".js-course-gp-input").forEach(function (el) {
        el.addEventListener("input", function () {
          const r = courseRows.find(function (x) { return x.id === Number(el.dataset.id); });
          if (r) {
            r.gradePoints = el.value;
            r.letter = "";
          }
        });
      });
      courseContainer.querySelectorAll(".js-remove-course").forEach(function (btn) {
        btn.addEventListener("click", function () {
          if (courseRows.length <= 1) {
            courseRows[0] = makeCourseRow({ name: "Course 1" });
          } else {
            courseRows = courseRows.filter(function (x) { return x.id !== Number(btn.dataset.id); });
          }
          renderCourseRows();
        });
      });
    }

    function renderSemesterRows() {
      const maxS = currentPolicy ? currentPolicy.maxScale : 4;
      semesterContainer.innerHTML = semesterRows
        .map(function (row, idx) {
          return (
            '<div class="entry-row semester-cols" data-row-id="' + row.id + '">' +
            '<div class="col-span-name">' +
            '<span class="mobile-row-label">Semester Name</span>' +
            '<input type="text" class="form-control js-sem-name" data-id="' + row.id + '" value="' + UI.escapeHtml(row.name) + '" placeholder="Semester ' + (idx + 1) + '" aria-label="Semester name row ' + (idx + 1) + '">' +
            "</div>" +
            "<div>" +
            '<span class="mobile-row-label">Semester GPA (SGPA)</span>' +
            '<input type="number" step="0.01" min="0" max="' + maxS + '" class="form-control tabular js-sem-sgpa" data-id="' + row.id + '" value="' + UI.escapeHtml(row.sgpa) + '" placeholder="0.00 – ' + maxS.toFixed(2) + '" aria-label="SGPA for row ' + (idx + 1) + '">' +
            "</div>" +
            "<div>" +
            '<span class="mobile-row-label">Credit Hours</span>' +
            '<input type="number" step="0.5" min="0.1" class="form-control tabular js-sem-credits" data-id="' + row.id + '" value="' + UI.escapeHtml(row.credits) + '" placeholder="e.g. 15" aria-label="Credit hours for semester row ' + (idx + 1) + '">' +
            "</div>" +
            '<div class="col-remove">' +
            '<button type="button" class="btn btn-danger-ghost js-remove-sem" data-id="' + row.id + '" aria-label="Remove semester row ' + (idx + 1) + '" title="Remove semester">&times;</button>' +
            "</div>" +
            "</div>"
          );
        })
        .join("");

      bindSemesterEvents();
    }

    function bindSemesterEvents() {
      semesterContainer.querySelectorAll(".js-sem-name").forEach(function (el) {
        el.addEventListener("input", function () {
          const r = semesterRows.find(function (x) { return x.id === Number(el.dataset.id); });
          if (r) r.name = el.value;
        });
      });
      semesterContainer.querySelectorAll(".js-sem-sgpa").forEach(function (el) {
        el.addEventListener("input", function () {
          const r = semesterRows.find(function (x) { return x.id === Number(el.dataset.id); });
          if (r) r.sgpa = el.value;
        });
      });
      semesterContainer.querySelectorAll(".js-sem-credits").forEach(function (el) {
        el.addEventListener("input", function () {
          const r = semesterRows.find(function (x) { return x.id === Number(el.dataset.id); });
          if (r) r.credits = el.value;
        });
      });
      semesterContainer.querySelectorAll(".js-remove-sem").forEach(function (btn) {
        btn.addEventListener("click", function () {
          if (semesterRows.length <= 1) {
            semesterRows[0] = makeSemesterRow({ name: "Semester 1" });
          } else {
            semesterRows = semesterRows.filter(function (x) { return x.id !== Number(btn.dataset.id); });
          }
          renderSemesterRows();
        });
      });
    }

    function displayResult(res, methodLabel) {
      resultValue.textContent = res.gpa.toFixed(2);
      resultDenom.textContent = "/ " + res.maxScale.toFixed(2);
      const standing = Engine.getStandingLabel(res.gpa, currentPolicy.id);
      resultStanding.textContent = standing ? "Standing: " + standing : "";

      resultBody.innerHTML =
        '<div class="result-stats">' +
        '<div class="stat-tile"><div class="stat-label">Total Credits</div><div class="stat-value">' + res.totalCredits + "</div></div>" +
        '<div class="stat-tile"><div class="stat-label">Quality Points</div><div class="stat-value">' + res.totalQualityPoints + "</div></div>" +
        "</div>" +
        '<ul class="result-meta-list">' +
        "<li><span>Method</span><strong>" + UI.escapeHtml(methodLabel) + "</strong></li>" +
        "<li><span>Exact (4 dec.)</span><strong class='tabular'>" + res.gpaExact.toFixed(4) + "</strong></li>" +
        "<li><span>Grading Scale</span><strong>" + UI.escapeHtml(currentPolicy.shortName) + "</strong></li>" +
        "<li><span>Entries Counted</span><strong>" + (res.courseCount || res.semesterCount) + "</strong></li>" +
        "</ul>" +
        '<div class="formula-box">CGPA = ' + res.totalQualityPoints + " / " + res.totalCredits + " = " + res.gpa.toFixed(2) + "</div>" +
        '<div class="result-actions">' +
        '<button type="button" class="btn btn-secondary btn-sm btn-block" onclick="window.print()">Print Summary</button>' +
        '<a class="btn btn-ghost btn-sm btn-block" href="/cgpa-to-percentage/?policy=' + encodeURIComponent(currentPolicy.id) + "&cgpa=" + encodeURIComponent(res.gpa.toFixed(2)) + '">Convert to %</a>' +
        "</div>";

      // Build Breakdown Table
      if (activeMode === "course") {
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
      } else {
        breakdownTable.innerHTML =
          "<thead><tr><th>Semester</th><th class='text-right'>SGPA</th><th class='text-right'>Credits</th><th class='text-right'>Weighted Pts</th></tr></thead>" +
          "<tbody>" +
          res.breakdown
            .map(function (b) {
              return (
                "<tr><td>" + UI.escapeHtml(b.name) + "</td>" +
                '<td class="text-right tabular">' + b.sgpa.toFixed(2) + "</td>" +
                '<td class="text-right tabular">' + b.credits + "</td>" +
                '<td class="text-right tabular">' + b.qualityPoints.toFixed(2) + "</td></tr>"
              );
            })
            .join("") +
          "</tbody>" +
          '<tfoot><tr><td colspan="2">Total</td><td class="text-right tabular">' + res.totalCredits + '</td><td class="text-right tabular">' + res.totalQualityPoints.toFixed(2) + "</td></tr></tfoot>";
      }
      breakdownWrap.hidden = false;
    }

    function switchMode(mode) {
      activeMode = mode;
      const isCourse = mode === "course";
      tabCourse.setAttribute("aria-selected", String(isCourse));
      tabSemester.setAttribute("aria-selected", String(!isCourse));
      panelCourse.hidden = !isCourse;
      panelSemester.hidden = isCourse;
      clearError();
      resetResultDisplay();
    }

    tabCourse.addEventListener("click", function () { switchMode("course"); });
    tabSemester.addEventListener("click", function () { switchMode("semester"); });

    modeLetterBtn.addEventListener("click", function () {
      gradeInputMode = "letter";
      modeLetterBtn.classList.add("active");
      modePointsBtn.classList.remove("active");
      renderCourseRows();
    });

    modePointsBtn.addEventListener("click", function () {
      gradeInputMode = "points";
      modePointsBtn.classList.add("active");
      modeLetterBtn.classList.remove("active");
      renderCourseRows();
    });

    addCourseBtn.addEventListener("click", function () {
      courseRows.push(makeCourseRow({ name: "Course " + (courseRows.length + 1) }));
      renderCourseRows();
    });

    addSemesterBtn.addEventListener("click", function () {
      semesterRows.push(makeSemesterRow({ name: "Semester " + (semesterRows.length + 1) }));
      renderSemesterRows();
    });

    calcCourseBtn.addEventListener("click", function () {
      clearError();
      const res = Engine.calculateWeightedCourses(courseRows, {
        maxScale: currentPolicy.maxScale,
        minScale: currentPolicy.minScale,
      });
      if (!res.ok) {
        showError(res.error);
        resetResultDisplay();
        return;
      }
      displayResult(res, "Course-Based Weighted CGPA");
    });

    calcSemesterBtn.addEventListener("click", function () {
      clearError();
      const res = Engine.calculateWeightedSemesters(semesterRows, {
        maxScale: currentPolicy.maxScale,
        minScale: currentPolicy.minScale,
      });
      if (!res.ok) {
        showError(res.error);
        resetResultDisplay();
        return;
      }
      displayResult(res, "Semester-Based Weighted CGPA");
    });

    resetCourseBtn.addEventListener("click", function () {
      courseRows = [
        makeCourseRow({ name: "Course 1" }),
        makeCourseRow({ name: "Course 2" }),
        makeCourseRow({ name: "Course 3" }),
        makeCourseRow({ name: "Course 4" }),
      ];
      clearError();
      renderCourseRows();
      resetResultDisplay();
    });

    resetSemesterBtn.addEventListener("click", function () {
      semesterRows = [
        makeSemesterRow({ name: "Semester 1" }),
        makeSemesterRow({ name: "Semester 2" }),
        makeSemesterRow({ name: "Semester 3" }),
      ];
      clearError();
      renderSemesterRows();
      resetResultDisplay();
    });

    UI.populateCountryAndPolicySelects(countrySelect, policySelect, updatePolicyBox);
    renderSemesterRows();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
