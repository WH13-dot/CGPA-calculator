/**
 * ScholarScale — Interactive Controllers for All Four Calculators
 * Connects UI strictly to ScholarCalcEngine & GRADING_DATA.
 */
(function (global) {
  "use strict";

  var engine = global.ScholarCalcEngine;
  var data = global.GRADING_DATA;
  var esc = function (s) {
    return global.ScholarUI ? global.ScholarUI.escapeHtml(s) : String(s);
  };

  function getQueryParam(name) {
    var params = new URLSearchParams(global.location.search);
    return params.get(name);
  }

  function populateCountryAndPolicy(countrySel, policySel, onPolicyChange) {
    var countries = data.COUNTRIES;
    countrySel.innerHTML = countries
      .map(function (c) {
        return '<option value="' + c.id + '">' + esc(c.name) + "</option>";
      })
      .join("");

    var qCountry = getQueryParam("country");
    var qPolicy = getQueryParam("policy");
    var defaultCountry = qCountry && data.getCountryById(qCountry) ? qCountry : "general";
    countrySel.value = defaultCountry;

    function fillPolicies(selectedPolicyId) {
      var list = data.getPoliciesByCountry(countrySel.value);
      policySel.innerHTML = list
        .map(function (p) {
          return '<option value="' + p.id + '">' + esc(p.name) + "</option>";
        })
        .join("");

      if (
        selectedPolicyId &&
        list.some(function (p) {
          return p.id === selectedPolicyId;
        })
      ) {
        policySel.value = selectedPolicyId;
      } else if (list.length > 0) {
        policySel.value = list[0].id;
      }
      onPolicyChange(data.getPolicyById(policySel.value));
    }

    countrySel.addEventListener("change", function () {
      fillPolicies(null);
    });
    policySel.addEventListener("change", function () {
      onPolicyChange(data.getPolicyById(policySel.value));
    });

    fillPolicies(qPolicy);
  }

  function renderPolicyNotice(el, policy, mode) {
    if (!el || !policy) return;
    var badgeCls = "badge-official";
    var noticeCls = "notice-info";
    var tag = policy.statusLabel || "Verified";

    if (mode === "cgpa-to-pct") {
      if (!policy.cgpaToPct || !policy.cgpaToPct.supported) {
        badgeCls = "badge-unavailable";
        noticeCls = "notice-error";
        tag = "Official Conversion Unavailable";
      } else if (policy.cgpaToPct.status === "estimated") {
        badgeCls = "badge-estimated";
        noticeCls = "notice-amber";
        tag = "Estimated Formula";
      } else {
        badgeCls = "badge-official";
        noticeCls = "notice-official";
        tag = "Official Policy Formula";
      }
      el.className = "notice " + noticeCls;
      el.innerHTML =
        '<div style="display:flex;flex-wrap:wrap;align-items:center;gap:0.45rem;margin-bottom:0.25rem;">' +
        '<span class="badge ' + badgeCls + '">' + esc(tag) + "</span>" +
        '<strong>' + esc(policy.cgpaToPct ? policy.cgpaToPct.formulaLabel : "") + "</strong>" +
        "</div>" +
        "<div>" + esc(policy.cgpaToPct ? policy.cgpaToPct.method : "") + "</div>";
      return;
    }

    if (mode === "pct-to-cgpa") {
      if (!policy.pctToCgpa || !policy.pctToCgpa.supported) {
        badgeCls = "badge-unavailable";
        noticeCls = "notice-error";
        tag = "Official Table Unavailable";
      } else if (policy.pctToCgpa.status === "estimated") {
        badgeCls = "badge-estimated";
        noticeCls = "notice-amber";
        tag = "Estimated / Reference";
      } else {
        badgeCls = "badge-official";
        noticeCls = "notice-official";
        tag = "Official Policy Table";
      }
      el.className = "notice " + noticeCls;
      el.innerHTML =
        '<div style="display:flex;flex-wrap:wrap;align-items:center;gap:0.45rem;margin-bottom:0.25rem;">' +
        '<span class="badge ' + badgeCls + '">' + esc(tag) + "</span>" +
        '<strong>' + esc(policy.pctToCgpa ? policy.pctToCgpa.formulaLabel : "") + "</strong>" +
        "</div>" +
        "<div>" + esc(policy.pctToCgpa ? policy.pctToCgpa.method : "") + "</div>";
      return;
    }

    // Course / Semester GPA or CGPA notice
    noticeCls = policy.status === "estimated" ? "notice-amber" : "notice-official";
    badgeCls = policy.status === "estimated" ? "badge-estimated" : "badge-official";
    el.className = "notice " + noticeCls;
    el.innerHTML =
      '<div style="display:flex;flex-wrap:wrap;align-items:center;gap:0.45rem;margin-bottom:0.2rem;">' +
      '<span class="badge ' + badgeCls + '">' + esc(tag) + "</span>" +
      '<strong>Scale: 0.00 – ' + policy.scale.toFixed(2) + " (" + esc(policy.gradingType) + ")</strong>" +
      "</div>" +
      "<div>" + esc(policy.sourceNote) + "</div>" +
      '<div style="margin-top:0.3rem;font-size:0.8rem;opacity:0.9;"><strong>Repeat / Fail Note:</strong> ' + esc(policy.repeatPolicy) + "</div>";
  }

  function showError(errEl, msg) {
    if (!errEl) return;
    if (!msg) {
      errEl.hidden = true;
      errEl.textContent = "";
      return;
    }
    errEl.hidden = false;
    errEl.className = "notice notice-error";
    errEl.textContent = msg;
  }

  var TRASH_ICON =
    '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    '<polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>';

  /**
   * Shared Course Rows Controller (used by both GPA Calculator and CGPA Course Mode)
   */
  function initCourseBasedCalculator(config) {
    var rowsContainer = config.rowsContainer;
    var addBtn = config.addBtn;
    var calcBtn = config.calcBtn;
    var resetBtn = config.resetBtn;
    var errorEl = config.errorEl;
    var resultEl = config.resultEl;
    var breakdownWrap = config.breakdownWrap;
    var gradeModeRadios = config.gradeModeRadios;
    var getPolicy = config.getPolicy;
    var metricLabel = config.metricLabel; // "GPA" or "CGPA"

    var inputMode = "letter"; // "letter" | "points"
    var rowCounter = 0;

    function buildGradeOptions(policy, selectedVal) {
      var opts = '<option value="">Select grade</option>';
      policy.grades.forEach(function (g) {
        var val = String(g.points);
        var label = g.letter + " (" + Number(g.points).toFixed(policy.scale === 7 ? 0 : 2) + ")";
        var sel = selectedVal === val ? " selected" : "";
        opts += '<option value="' + val + '" data-letter="' + esc(g.letter) + '"' + sel + ">" + esc(label) + "</option>";
      });
      return opts;
    }

    function createCourseRow(initial) {
      rowCounter++;
      var policy = getPolicy();
      var init = initial || {};
      var row = document.createElement("div");
      row.className = "course-row";
      row.setAttribute("data-row-id", String(rowCounter));

      var gradeControlHtml =
        inputMode === "letter"
          ? '<select class="field-control js-grade-input" aria-label="Course grade">' +
            buildGradeOptions(policy, init.gradePoint || "") +
            "</select>"
          : '<input type="number" class="field-control tabular js-grade-input" step="0.01" min="0" max="' +
            policy.scale +
            '" placeholder="e.g. 3.7" value="' +
            esc(init.gradePoint || "") +
            '" aria-label="Grade point">';

      row.innerHTML =
        '<div class="col-name">' +
        '<span class="row-mobile-label">Course Name (optional)</span>' +
        '<input type="text" class="field-control js-name-input" placeholder="e.g. Course ' +
        rowCounter +
        '" value="' +
        esc(init.name || "") +
        '" aria-label="Course name">' +
        "</div>" +
        '<div class="col-grade">' +
        '<span class="row-mobile-label">' + (inputMode === "letter" ? "Letter Grade" : "Grade Point") + "</span>" +
        gradeControlHtml +
        "</div>" +
        '<div class="col-credits">' +
        '<span class="row-mobile-label">Credit Hours</span>' +
        '<input type="number" class="field-control tabular js-credits-input" step="0.5" min="0" placeholder="e.g. 3" value="' +
        esc(init.credits || "") +
        '" aria-label="Credit hours">' +
        "</div>" +
        '<div class="col-action">' +
        '<button type="button" class="row-remove-btn js-remove-row" title="Remove course" aria-label="Remove course">' +
        TRASH_ICON +
        "</button>" +
        "</div>";

      if (config.allowExclude) {
        var nameCol = row.querySelector(".col-name");
        var excl = document.createElement("label");
        excl.className = "row-exclude-label";
        excl.style.marginTop = "0.25rem";
        excl.innerHTML =
          '<input type="checkbox" class="js-exclude-input"' + (init.excluded ? " checked" : "") + "> Exclude (e.g., replaced repeat / non-credit)";
        nameCol.appendChild(excl);
      }

      row.querySelector(".js-remove-row").addEventListener("click", function () {
        if (rowsContainer.querySelectorAll(".course-row").length <= 1) {
          row.querySelector(".js-name-input").value = "";
          row.querySelector(".js-grade-input").value = "";
          row.querySelector(".js-credits-input").value = "";
          var cb = row.querySelector(".js-exclude-input");
          if (cb) cb.checked = false;
          return;
        }
        row.remove();
      });

      rowsContainer.appendChild(row);
    }

    function refreshGradeInputs() {
      var policy = getPolicy();
      var rows = rowsContainer.querySelectorAll(".course-row");
      rows.forEach(function (row) {
        var oldEl = row.querySelector(".js-grade-input");
        var prevVal = oldEl ? oldEl.value : "";
        var wrap = row.querySelector(".col-grade");
        wrap.innerHTML =
          '<span class="row-mobile-label">' + (inputMode === "letter" ? "Letter Grade" : "Grade Point") + "</span>" +
          (inputMode === "letter"
            ? '<select class="field-control js-grade-input" aria-label="Course grade">' +
              buildGradeOptions(policy, prevVal) +
              "</select>"
            : '<input type="number" class="field-control tabular js-grade-input" step="0.01" min="0" max="' +
              policy.scale +
              '" placeholder="e.g. ' +
              (policy.scale >= 10 ? "8.5" : policy.scale >= 7 ? "6" : "3.7") +
              '" value="' +
              esc(prevVal) +
              '" aria-label="Grade point">');
      });
    }

    function resetRows() {
      rowsContainer.innerHTML = "";
      rowCounter = 0;
      for (var i = 0; i < 4; i++) {
        createCourseRow();
      }
      showError(errorEl, "");
      resultEl.innerHTML =
        '<div class="result-empty">' +
        "Enter your course grades and credit hours, then click <strong>Calculate " +
        metricLabel +
        "</strong> to view your result and weighted breakdown." +
        "</div>";
      if (breakdownWrap) breakdownWrap.innerHTML = "";
    }

    function calculate() {
      var policy = getPolicy();
      var entries = [];
      rowsContainer.querySelectorAll(".course-row").forEach(function (row) {
        var gradeEl = row.querySelector(".js-grade-input");
        var gradeLabel = "";
        if (gradeEl && gradeEl.tagName === "SELECT" && gradeEl.selectedIndex > 0) {
          gradeLabel = gradeEl.options[gradeEl.selectedIndex].getAttribute("data-letter") || "";
        }
        var exclEl = row.querySelector(".js-exclude-input");
        entries.push({
          name: row.querySelector(".js-name-input").value,
          gradePoint: gradeEl.value,
          label: gradeLabel,
          credits: row.querySelector(".js-credits-input").value,
          excluded: exclEl ? exclEl.checked : false
        });
      });

      var res = engine.calculateWeightedCourses(entries, {
        maxScale: policy.scale,
        decimals: 2
      });

      if (!res.ok) {
        showError(errorEl, res.error);
        resultEl.innerHTML =
          '<div class="result-empty">Please resolve the input error above and click <strong>Calculate ' +
          metricLabel +
          "</strong>.</div>";
        if (breakdownWrap) breakdownWrap.innerHTML = "";
        return;
      }

      showError(errorEl, "");
      var badgeCls = policy.status === "estimated" ? "badge-estimated" : "badge-official";
      resultEl.innerHTML =
        '<div class="result-main-label">Calculated ' + metricLabel + "</div>" +
        '<div class="result-main-value">' + esc(res.formatted) + "</div>" +
        '<div class="result-scale-note">out of <strong>' + policy.scale.toFixed(2) + "</strong> &nbsp;·&nbsp; " +
        '<span class="badge ' + badgeCls + '">' + esc(policy.statusLabel) + "</span></div>" +
        '<dl class="result-meta-list">' +
        '<div class="result-meta-row"><dt>Grading System</dt><dd>' + esc(policy.shortName) + "</dd></div>" +
        '<div class="result-meta-row"><dt>Method</dt><dd>Course-based Weighted</dd></div>' +
        '<div class="result-meta-row"><dt>Courses Included</dt><dd>' + res.includedCount + "</dd></div>" +
        (res.excludedCount > 0 ? '<div class="result-meta-row"><dt>Courses Excluded</dt><dd>' + res.excludedCount + "</dd></div>" : "") +
        '<div class="result-meta-row"><dt>Total Credit Hours</dt><dd>' + res.totalCredits + "</dd></div>" +
        '<div class="result-meta-row"><dt>Total Weighted Points</dt><dd>' + res.totalWeightedPoints.toFixed(2) + "</dd></div>" +
        "</dl>" +
        '<div class="formula-box" style="font-size:0.82rem;margin-top:0.9rem;margin-bottom:0;">' +
        res.totalWeightedPoints.toFixed(2) + " ÷ " + res.totalCredits + " = " + esc(res.formatted) +
        "</div>";

      if (breakdownWrap) {
        var trs = res.breakdown
          .map(function (b) {
            if (b.excluded) {
              return (
                '<tr style="opacity:0.65;">' +
                "<td>" + esc(b.name) + ' <span class="badge badge-neutral">Excluded</span></td>' +
                '<td class="num">—</td><td class="num">—</td><td class="num">0.00</td></tr>'
              );
            }
            return (
              "<tr>" +
              "<td>" + esc(b.name) + (b.label ? " (" + esc(b.label) + ")" : "") + "</td>" +
              '<td class="num">' + b.gradePoint.toFixed(2) + "</td>" +
              '<td class="num">' + b.credits + "</td>" +
              '<td class="num">' + b.weightedPoints.toFixed(2) + "</td>" +
              "</tr>"
            );
          })
          .join("");

        breakdownWrap.innerHTML =
          '<div class="breakdown-card">' +
          '<div class="breakdown-card-head"><h3>Calculation Breakdown</h3><span style="font-size:0.8rem;color:#5d6b7a;">Grade Point × Credit Hours</span></div>' +
          '<div class="table-scroll"><table class="data-table">' +
          '<thead><tr><th>Course</th><th class="num">Grade Point</th><th class="num">Credit Hours</th><th class="num">Weighted Points</th></tr></thead>' +
          "<tbody>" + trs + "</tbody>" +
          '<tfoot><tr><td>Total</td><td class="num">—</td><td class="num">' + res.totalCredits + '</td><td class="num">' + res.totalWeightedPoints.toFixed(2) + "</td></tr></tfoot>" +
          "</table></div></div>";
      }
    }

    if (gradeModeRadios) {
      gradeModeRadios.forEach(function (r) {
        r.addEventListener("change", function () {
          if (r.checked) {
            inputMode = r.value;
            refreshGradeInputs();
          }
        });
      });
    }

    addBtn.addEventListener("click", function () {
      createCourseRow();
    });
    calcBtn.addEventListener("click", calculate);
    resetBtn.addEventListener("click", resetRows);

    resetRows();

    return {
      onPolicyChange: function () {
        refreshGradeInputs();
      }
    };
  }

  /**
   * Semester-based CGPA Calculator Controller
   */
  function initSemesterController(config) {
    var rowsContainer = config.rowsContainer;
    var addBtn = config.addBtn;
    var calcBtn = config.calcBtn;
    var resetBtn = config.resetBtn;
    var errorEl = config.errorEl;
    var resultEl = config.resultEl;
    var breakdownWrap = config.breakdownWrap;
    var getPolicy = config.getPolicy;

    var semCounter = 0;

    function createSemesterRow(initial) {
      semCounter++;
      var policy = getPolicy();
      var init = initial || {};
      var row = document.createElement("div");
      row.className = "semester-row";
      row.innerHTML =
        '<div class="col-name">' +
        '<span class="row-mobile-label">Semester Name / Number</span>' +
        '<input type="text" class="field-control js-sem-name" placeholder="Semester ' +
        semCounter +
        '" value="' +
        esc(init.name || "") +
        '" aria-label="Semester name">' +
        "</div>" +
        '<div class="col-sgpa">' +
        '<span class="row-mobile-label">Semester GPA (SGPA)</span>' +
        '<input type="number" class="field-control tabular js-sem-sgpa" step="0.01" min="0" max="' +
        policy.scale +
        '" placeholder="e.g. ' +
        (policy.scale >= 10 ? "8.40" : policy.scale >= 7 ? "6.20" : "3.50") +
        '" value="' +
        esc(init.sgpa || "") +
        '" aria-label="Semester GPA">' +
        "</div>" +
        '<div class="col-credits">' +
        '<span class="row-mobile-label">Total Credit Hours</span>' +
        '<input type="number" class="field-control tabular js-sem-credits" step="0.5" min="0" placeholder="e.g. 15" value="' +
        esc(init.credits || "") +
        '" aria-label="Semester credit hours">' +
        "</div>" +
        '<div class="col-action">' +
        '<button type="button" class="row-remove-btn js-remove-sem" title="Remove semester" aria-label="Remove semester">' +
        TRASH_ICON +
        "</button>" +
        "</div>";

      row.querySelector(".js-remove-sem").addEventListener("click", function () {
        if (rowsContainer.querySelectorAll(".semester-row").length <= 1) {
          row.querySelector(".js-sem-name").value = "";
          row.querySelector(".js-sem-sgpa").value = "";
          row.querySelector(".js-sem-credits").value = "";
          return;
        }
        row.remove();
      });

      rowsContainer.appendChild(row);
    }

    function resetRows() {
      rowsContainer.innerHTML = "";
      semCounter = 0;
      for (var i = 0; i < 4; i++) {
        createSemesterRow();
      }
      showError(errorEl, "");
      resultEl.innerHTML =
        '<div class="result-empty">Enter each semester\'s SGPA and total credit hours, then click <strong>Calculate CGPA</strong>.</div>';
      if (breakdownWrap) breakdownWrap.innerHTML = "";
    }

    function calculate() {
      var policy = getPolicy();
      var entries = [];
      rowsContainer.querySelectorAll(".semester-row").forEach(function (row) {
        entries.push({
          name: row.querySelector(".js-sem-name").value,
          sgpa: row.querySelector(".js-sem-sgpa").value,
          credits: row.querySelector(".js-sem-credits").value
        });
      });

      var res = engine.calculateWeightedSemesters(entries, {
        maxScale: policy.scale,
        decimals: 2
      });

      if (!res.ok) {
        showError(errorEl, res.error);
        resultEl.innerHTML =
          '<div class="result-empty">Please resolve the input error above and try again.</div>';
        if (breakdownWrap) breakdownWrap.innerHTML = "";
        return;
      }

      showError(errorEl, "");
      var badgeCls = policy.status === "estimated" ? "badge-estimated" : "badge-official";
      resultEl.innerHTML =
        '<div class="result-main-label">Calculated CGPA</div>' +
        '<div class="result-main-value">' + esc(res.formatted) + "</div>" +
        '<div class="result-scale-note">out of <strong>' + policy.scale.toFixed(2) + "</strong> &nbsp;·&nbsp; " +
        '<span class="badge ' + badgeCls + '">' + esc(policy.statusLabel) + "</span></div>" +
        '<dl class="result-meta-list">' +
        '<div class="result-meta-row"><dt>Grading System</dt><dd>' + esc(policy.shortName) + "</dd></div>" +
        '<div class="result-meta-row"><dt>Method</dt><dd>Semester-based Weighted</dd></div>' +
        '<div class="result-meta-row"><dt>Semesters Included</dt><dd>' + res.includedCount + "</dd></div>" +
        '<div class="result-meta-row"><dt>Total Credit Hours</dt><dd>' + res.totalCredits + "</dd></div>" +
        '<div class="result-meta-row"><dt>Total Weighted Points</dt><dd>' + res.totalWeightedPoints.toFixed(2) + "</dd></div>" +
        "</dl>" +
        '<div class="formula-box" style="font-size:0.82rem;margin-top:0.9rem;margin-bottom:0;">' +
        res.totalWeightedPoints.toFixed(2) + " ÷ " + res.totalCredits + " = " + esc(res.formatted) +
        "</div>";

      if (breakdownWrap) {
        var trs = res.breakdown
          .map(function (b) {
            return (
              "<tr><td>" + esc(b.name) + '</td><td class="num">' + b.sgpa.toFixed(2) +
              '</td><td class="num">' + b.credits + '</td><td class="num">' + b.weightedPoints.toFixed(2) + "</td></tr>"
            );
          })
          .join("");

        breakdownWrap.innerHTML =
          '<div class="breakdown-card">' +
          '<div class="breakdown-card-head"><h3>Semester Breakdown</h3><span style="font-size:0.8rem;color:#5d6b7a;">SGPA × Semester Credits</span></div>' +
          '<div class="table-scroll"><table class="data-table">' +
          '<thead><tr><th>Semester</th><th class="num">SGPA</th><th class="num">Credit Hours</th><th class="num">Weighted Points</th></tr></thead>' +
          "<tbody>" + trs + "</tbody>" +
          '<tfoot><tr><td>Total</td><td class="num">—</td><td class="num">' + res.totalCredits + '</td><td class="num">' + res.totalWeightedPoints.toFixed(2) + "</td></tr></tfoot>" +
          "</table></div></div>";
      }
    }

    addBtn.addEventListener("click", function () {
      createSemesterRow();
    });
    calcBtn.addEventListener("click", calculate);
    resetBtn.addEventListener("click", resetRows);

    resetRows();
  }

  /**
   * Initialize the active calculator on the current page
   */
  function initPageCalculator() {
    var root = document.querySelector("[data-calculator]");
    if (!root || !engine || !data) return;

    var type = root.getAttribute("data-calculator");
    var countrySel = document.getElementById("calc-country");
    var policySel = document.getElementById("calc-policy");
    var noticeEl = document.getElementById("policy-notice");
    var activePolicy = null;

    if (type === "gpa") {
      var gpaCtrl = null;
      populateCountryAndPolicy(countrySel, policySel, function (policy) {
        activePolicy = policy;
        renderPolicyNotice(noticeEl, policy, "gpa");
        if (gpaCtrl) gpaCtrl.onPolicyChange();
      });
      gpaCtrl = initCourseBasedCalculator({
        rowsContainer: document.getElementById("course-rows"),
        addBtn: document.getElementById("add-course-btn"),
        calcBtn: document.getElementById("calc-gpa-btn"),
        resetBtn: document.getElementById("reset-gpa-btn"),
        errorEl: document.getElementById("calc-error"),
        resultEl: document.getElementById("result-output"),
        breakdownWrap: document.getElementById("breakdown-output"),
        gradeModeRadios: document.querySelectorAll('input[name="grade-input-mode"]'),
        getPolicy: function () { return activePolicy; },
        metricLabel: "GPA",
        allowExclude: false
      });
    } else if (type === "cgpa") {
      var courseCtrl = null;
      populateCountryAndPolicy(countrySel, policySel, function (policy) {
        activePolicy = policy;
        renderPolicyNotice(noticeEl, policy, "cgpa");
        if (courseCtrl) courseCtrl.onPolicyChange();
      });

      courseCtrl = initCourseBasedCalculator({
        rowsContainer: document.getElementById("course-rows"),
        addBtn: document.getElementById("add-course-btn"),
        calcBtn: document.getElementById("calc-course-cgpa-btn"),
        resetBtn: document.getElementById("reset-course-cgpa-btn"),
        errorEl: document.getElementById("calc-course-error"),
        resultEl: document.getElementById("result-output"),
        breakdownWrap: document.getElementById("breakdown-output"),
        gradeModeRadios: document.querySelectorAll('input[name="grade-input-mode"]'),
        getPolicy: function () { return activePolicy; },
        metricLabel: "CGPA",
        allowExclude: true
      });

      initSemesterController({
        rowsContainer: document.getElementById("semester-rows"),
        addBtn: document.getElementById("add-semester-btn"),
        calcBtn: document.getElementById("calc-sem-cgpa-btn"),
        resetBtn: document.getElementById("reset-sem-cgpa-btn"),
        errorEl: document.getElementById("calc-sem-error"),
        resultEl: document.getElementById("result-output"),
        breakdownWrap: document.getElementById("breakdown-output"),
        getPolicy: function () { return activePolicy; }
      });

      // Mode tab switching
      var tabCourse = document.getElementById("tab-course-mode");
      var tabSem = document.getElementById("tab-semester-mode");
      var panelCourse = document.getElementById("panel-course-mode");
      var panelSem = document.getElementById("panel-semester-mode");

      function switchMode(mode) {
        var isCourse = mode === "course";
        tabCourse.setAttribute("aria-selected", isCourse ? "true" : "false");
        tabSem.setAttribute("aria-selected", isCourse ? "false" : "true");
        panelCourse.hidden = !isCourse;
        panelSem.hidden = isCourse;
      }

      tabCourse.addEventListener("click", function () { switchMode("course"); });
      tabSem.addEventListener("click", function () { switchMode("semester"); });
    } else if (type === "cgpa-to-pct") {
      var cgpaInput = document.getElementById("input-cgpa");
      var maxScaleInput = document.getElementById("input-max-scale");
      var errorEl = document.getElementById("calc-error");
      var resultEl = document.getElementById("result-output");
      var form = document.getElementById("cgpa-pct-form");
      var resetBtn = document.getElementById("reset-btn");

      populateCountryAndPolicy(countrySel, policySel, function (policy) {
        activePolicy = policy;
        renderPolicyNotice(noticeEl, policy, "cgpa-to-pct");
        if (maxScaleInput) {
          maxScaleInput.value = policy.scale.toFixed(2);
        }
        if (cgpaInput) {
          cgpaInput.max = String(policy.scale);
          cgpaInput.placeholder = policy.scale >= 10 ? "e.g. 8.20" : policy.scale >= 7 ? "e.g. 5.80" : "e.g. 3.50";
        }
        showError(errorEl, "");
      });

      form.addEventListener("submit", function (e) {
        e.preventDefault();
        var res = engine.convertCgpaToPercentage(cgpaInput.value, activePolicy);
        if (!res.ok) {
          showError(errorEl, res.error);
          resultEl.innerHTML =
            '<div class="result-empty">' +
            (res.unavailable
              ? "Official conversion is unavailable for the selected grading system. See the notice for details."
              : "Please enter a valid CGPA within the selected scale.") +
            "</div>";
          return;
        }
        showError(errorEl, "");
        var badgeCls = res.status === "official" ? "badge-official" : "badge-estimated";
        var badgeText = res.status === "official" ? "Official Policy Based" : "Estimated";
        resultEl.innerHTML =
          '<div class="result-main-label">Converted Percentage</div>' +
          '<div class="result-main-value">' + esc(res.formattedPercentage) + "</div>" +
          '<div class="result-scale-note"><span class="badge ' + badgeCls + '">' + esc(badgeText) + "</span></div>" +
          '<dl class="result-meta-list">' +
          '<div class="result-meta-row"><dt>Entered CGPA</dt><dd>' + res.enteredCgpa + " / " + res.maxScale.toFixed(2) + "</dd></div>" +
          '<div class="result-meta-row"><dt>Maximum Scale</dt><dd>' + res.maxScale.toFixed(2) + "</dd></div>" +
          '<div class="result-meta-row"><dt>Grading System</dt><dd>' + esc(activePolicy.shortName) + "</dd></div>" +
          '<div class="result-meta-row"><dt>Conversion Method</dt><dd>' + esc(res.formulaLabel) + "</dd></div>" +
          "</dl>" +
          '<p style="font-size:0.83rem;margin-top:0.85rem;color:#43505e;">' + esc(res.note) + "</p>";
      });

      resetBtn.addEventListener("click", function () {
        cgpaInput.value = "";
        showError(errorEl, "");
        resultEl.innerHTML =
          '<div class="result-empty">Select your country and university policy, enter your CGPA, and click <strong>Convert to Percentage</strong>.</div>';
      });
    } else if (type === "pct-to-cgpa") {
      var pctInput = document.getElementById("input-percentage");
      var pctErr = document.getElementById("calc-error");
      var pctResult = document.getElementById("result-output");
      var pctForm = document.getElementById("pct-cgpa-form");
      var pctReset = document.getElementById("reset-btn");

      populateCountryAndPolicy(countrySel, policySel, function (policy) {
        activePolicy = policy;
        renderPolicyNotice(noticeEl, policy, "pct-to-cgpa");
        showError(pctErr, "");
      });

      pctForm.addEventListener("submit", function (e) {
        e.preventDefault();
        var res = engine.convertPercentageToCgpa(pctInput.value, activePolicy);
        if (!res.ok) {
          showError(pctErr, res.error);
          pctResult.innerHTML =
            '<div class="result-empty">' +
            (res.unavailable
              ? "Official percentage-to-CGPA conversion is unavailable for the selected grading system."
              : "Please enter a percentage between 0 and 100.") +
            "</div>";
          return;
        }
        showError(pctErr, "");
        var bCls = res.status === "official" ? "badge-official" : "badge-estimated";
        var bText = res.status === "official" ? "Official Policy Based" : "Estimated";
        pctResult.innerHTML =
          '<div class="result-main-label">Equivalent ' + (activePolicy.scale === 7 ? "Grade Point" : "CGPA") + "</div>" +
          '<div class="result-main-value">' + esc(res.formattedCgpa) + "</div>" +
          '<div class="result-scale-note">out of <strong>' + res.maxScale.toFixed(2) + '</strong> &nbsp;·&nbsp; <span class="badge ' + bCls + '">' + esc(bText) + "</span></div>" +
          '<dl class="result-meta-list">' +
          '<div class="result-meta-row"><dt>Entered Percentage</dt><dd>' + res.enteredPercentage.toFixed(2) + "%</dd></div>" +
          (res.letter ? '<div class="result-meta-row"><dt>Grade Band</dt><dd>' + esc(res.letter) + "</dd></div>" : "") +
          (res.label ? '<div class="result-meta-row"><dt>Classification</dt><dd>' + esc(res.label) + "</dd></div>" : "") +
          '<div class="result-meta-row"><dt>Maximum Scale</dt><dd>' + res.maxScale.toFixed(2) + "</dd></div>" +
          '<div class="result-meta-row"><dt>Grading System</dt><dd>' + esc(activePolicy.shortName) + "</dd></div>" +
          '<div class="result-meta-row"><dt>Method</dt><dd>' + esc(res.formulaLabel) + "</dd></div>" +
          "</dl>" +
          '<p style="font-size:0.83rem;margin-top:0.85rem;color:#43505e;">' + esc(res.note) + "</p>";
      });

      pctReset.addEventListener("click", function () {
        pctInput.value = "";
        showError(pctErr, "");
        pctResult.innerHTML =
          '<div class="result-empty">Select your country and grading system, enter your percentage (0–100), and click <strong>Convert to CGPA</strong>.</div>';
      });
    }
  }

  document.addEventListener("DOMContentLoaded", initPageCalculator);
})(window);
