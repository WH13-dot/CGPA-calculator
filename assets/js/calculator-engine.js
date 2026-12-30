/**
 * ScholarScale — Pure Academic Calculation Engine (DOM-free, Independently Testable)
 *
 * Formulas implemented:
 *   Course-based GPA/CGPA: Sum(Grade Points × Credit Hours) / Sum(Credit Hours)
 *   Semester-based CGPA:   Sum(SGPA × Semester Credit Hours) / Sum(Semester Credit Hours)
 *   CGPA -> Percentage:    Delegates strictly to selected verified policy
 *   Percentage -> CGPA:    Delegates strictly to selected verified policy
 */
(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory();
  } else {
    root.ScholarCalcEngine = factory();
  }
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  /**
   * Precise rounding avoiding floating-point artifacts (e.g. 3.5500000000000003).
   */
  function roundTo(value, decimals) {
    var factor = Math.pow(10, typeof decimals === "number" ? decimals : 2);
    return Math.round((value + Number.EPSILON) * factor) / factor;
  }

  function toFiniteNumber(raw) {
    if (raw === null || raw === undefined) return NaN;
    if (typeof raw === "number") return Number.isFinite(raw) ? raw : NaN;
    var trimmed = String(raw).trim();
    if (trimmed === "") return NaN;
    var num = Number(trimmed);
    return Number.isFinite(num) ? num : NaN;
  }

  /**
   * Calculate weighted GPA or CGPA from course entries.
   *
   * @param {Array<{name?:string, gradePoint:number|string, credits:number|string, excluded?:boolean, label?:string}>} courses
   * @param {{maxScale?:number, decimals?:number}} options
   * @returns {Object} { ok, error?, value?, exactValue?, totalCredits?, totalWeightedPoints?, includedCount?, skippedCount?, excludedCount?, maxScale?, breakdown? }
   */
  function calculateWeightedCourses(courses, options) {
    var opts = options || {};
    var maxScale = typeof opts.maxScale === "number" && opts.maxScale > 0 ? opts.maxScale : 4.0;
    var decimals = typeof opts.decimals === "number" ? opts.decimals : 2;

    if (!Array.isArray(courses) || courses.length === 0) {
      return { ok: false, error: "Please add at least one course with a grade point and credit hours." };
    }

    var totalCredits = 0;
    var totalWeightedPoints = 0;
    var breakdown = [];
    var includedCount = 0;
    var skippedCount = 0;
    var excludedCount = 0;

    for (var i = 0; i < courses.length; i++) {
      var row = courses[i] || {};
      var rowLabel = (row.name && String(row.name).trim()) || ("Course " + (i + 1));

      var rawGp = row.gradePoint === null || row.gradePoint === undefined ? "" : String(row.gradePoint).trim();
      var rawCr = row.credits === null || row.credits === undefined ? "" : String(row.credits).trim();

      // Skip completely empty rows
      if (rawGp === "" && rawCr === "") {
        skippedCount++;
        continue;
      }

      if (row.excluded) {
        excludedCount++;
        breakdown.push({
          index: i + 1,
          name: rowLabel,
          label: row.label || "",
          gradePoint: rawGp === "" ? null : toFiniteNumber(rawGp),
          credits: rawCr === "" ? null : toFiniteNumber(rawCr),
          weightedPoints: 0,
          excluded: true
        });
        continue;
      }

      if (rawGp === "") {
        return { ok: false, error: rowLabel + ": Please enter or select a grade point." };
      }
      if (rawCr === "") {
        return { ok: false, error: rowLabel + ": Please enter credit hours." };
      }

      var gp = toFiniteNumber(rawGp);
      var cr = toFiniteNumber(rawCr);

      if (isNaN(gp)) {
        return { ok: false, error: rowLabel + ": Grade point must be a valid number." };
      }
      if (gp < 0 || gp > maxScale) {
        return {
          ok: false,
          error: rowLabel + ": Grade point must be between 0 and " + maxScale.toFixed(2) + " for the selected scale."
        };
      }
      if (isNaN(cr)) {
        return { ok: false, error: rowLabel + ": Credit hours must be a valid number." };
      }
      if (cr <= 0) {
        return { ok: false, error: rowLabel + ": Credit hours must be greater than zero." };
      }

      // Scale by 10000 internally to minimize floating point drift
      var weighted = gp * cr;
      totalCredits += cr;
      totalWeightedPoints += weighted;
      includedCount++;

      breakdown.push({
        index: i + 1,
        name: rowLabel,
        label: row.label || "",
        gradePoint: roundTo(gp, 4),
        credits: roundTo(cr, 4),
        weightedPoints: roundTo(weighted, 4),
        excluded: false
      });
    }

    if (includedCount === 0 || totalCredits <= 0) {
      return {
        ok: false,
        error: "No valid included courses found. Enter at least one course with credit hours greater than zero."
      };
    }

    var exactValue = totalWeightedPoints / totalCredits;

    return {
      ok: true,
      value: roundTo(exactValue, decimals),
      formatted: roundTo(exactValue, decimals).toFixed(decimals),
      exactValue: exactValue,
      totalCredits: roundTo(totalCredits, 4),
      totalWeightedPoints: roundTo(totalWeightedPoints, 4),
      includedCount: includedCount,
      skippedCount: skippedCount,
      excludedCount: excludedCount,
      maxScale: maxScale,
      breakdown: breakdown
    };
  }

  /**
   * Calculate cumulative GPA from semester SGPA entries weighted by credit hours.
   *
   * @param {Array<{name?:string, sgpa:number|string, credits:number|string}>} semesters
   * @param {{maxScale?:number, decimals?:number}} options
   */
  function calculateWeightedSemesters(semesters, options) {
    var opts = options || {};
    var maxScale = typeof opts.maxScale === "number" && opts.maxScale > 0 ? opts.maxScale : 4.0;
    var decimals = typeof opts.decimals === "number" ? opts.decimals : 2;

    if (!Array.isArray(semesters) || semesters.length === 0) {
      return { ok: false, error: "Please add at least one semester with an SGPA and credit hours." };
    }

    var totalCredits = 0;
    var totalWeightedPoints = 0;
    var breakdown = [];
    var includedCount = 0;
    var skippedCount = 0;

    for (var i = 0; i < semesters.length; i++) {
      var row = semesters[i] || {};
      var rowLabel = (row.name && String(row.name).trim()) || ("Semester " + (i + 1));

      var rawSgpa = row.sgpa === null || row.sgpa === undefined ? "" : String(row.sgpa).trim();
      var rawCr = row.credits === null || row.credits === undefined ? "" : String(row.credits).trim();

      if (rawSgpa === "" && rawCr === "") {
        skippedCount++;
        continue;
      }

      if (rawSgpa === "") {
        return { ok: false, error: rowLabel + ": Please enter the semester GPA (SGPA)." };
      }
      if (rawCr === "") {
        return { ok: false, error: rowLabel + ": Please enter total semester credit hours." };
      }

      var sgpa = toFiniteNumber(rawSgpa);
      var cr = toFiniteNumber(rawCr);

      if (isNaN(sgpa)) {
        return { ok: false, error: rowLabel + ": SGPA must be a valid number." };
      }
      if (sgpa < 0 || sgpa > maxScale) {
        return {
          ok: false,
          error: rowLabel + ": SGPA must be between 0 and " + maxScale.toFixed(2) + " for the selected scale."
        };
      }
      if (isNaN(cr)) {
        return { ok: false, error: rowLabel + ": Credit hours must be a valid number." };
      }
      if (cr <= 0) {
        return { ok: false, error: rowLabel + ": Semester credit hours must be greater than zero." };
      }

      var weighted = sgpa * cr;
      totalCredits += cr;
      totalWeightedPoints += weighted;
      includedCount++;

      breakdown.push({
        index: i + 1,
        name: rowLabel,
        sgpa: roundTo(sgpa, 4),
        credits: roundTo(cr, 4),
        weightedPoints: roundTo(weighted, 4)
      });
    }

    if (includedCount === 0 || totalCredits <= 0) {
      return {
        ok: false,
        error: "No valid semesters found. Enter at least one semester with credit hours greater than zero."
      };
    }

    var exactValue = totalWeightedPoints / totalCredits;

    return {
      ok: true,
      value: roundTo(exactValue, decimals),
      formatted: roundTo(exactValue, decimals).toFixed(decimals),
      exactValue: exactValue,
      totalCredits: roundTo(totalCredits, 4),
      totalWeightedPoints: roundTo(totalWeightedPoints, 4),
      includedCount: includedCount,
      skippedCount: skippedCount,
      maxScale: maxScale,
      breakdown: breakdown
    };
  }

  /**
   * Convert CGPA to Percentage strictly using the selected policy.
   */
  function convertCgpaToPercentage(cgpaRaw, policy) {
    if (!policy) {
      return { ok: false, error: "Please select a valid country and grading system." };
    }
    if (!policy.cgpaToPct || !policy.cgpaToPct.supported) {
      return {
        ok: false,
        unavailable: true,
        error: (policy.cgpaToPct && policy.cgpaToPct.unavailableReason) ||
          "No official CGPA-to-percentage conversion policy is available for this grading system."
      };
    }

    var trimmed = cgpaRaw === null || cgpaRaw === undefined ? "" : String(cgpaRaw).trim();
    if (trimmed === "") {
      return { ok: false, error: "Please enter your CGPA value." };
    }
    var cgpa = toFiniteNumber(trimmed);
    if (isNaN(cgpa)) {
      return { ok: false, error: "CGPA must be a valid number." };
    }
    if (cgpa < 0 || cgpa > policy.scale) {
      return {
        ok: false,
        error: "Please enter a CGPA between 0 and " + policy.scale.toFixed(2) + " for " + policy.shortName + "."
      };
    }

    var out = policy.cgpaToPct.convert(cgpa);
    if (!out || typeof out.percentage !== "number" || isNaN(out.percentage)) {
      return { ok: false, error: "Unable to compute percentage for the provided CGPA." };
    }

    return {
      ok: true,
      enteredCgpa: roundTo(cgpa, 4),
      percentage: roundTo(out.percentage, 2),
      formattedPercentage: roundTo(out.percentage, 2).toFixed(2) + "%",
      maxScale: policy.scale,
      status: policy.cgpaToPct.status,
      formulaLabel: policy.cgpaToPct.formulaLabel,
      method: policy.cgpaToPct.method,
      note: out.note || ""
    };
  }

  /**
   * Convert Percentage to CGPA strictly using the selected policy.
   */
  function convertPercentageToCgpa(pctRaw, policy) {
    if (!policy) {
      return { ok: false, error: "Please select a valid country and grading system." };
    }
    if (!policy.pctToCgpa || !policy.pctToCgpa.supported) {
      return {
        ok: false,
        unavailable: true,
        error: (policy.pctToCgpa && policy.pctToCgpa.unavailableReason) ||
          "No official percentage-to-CGPA conversion policy is available for this grading system."
      };
    }

    var trimmed = pctRaw === null || pctRaw === undefined ? "" : String(pctRaw).trim();
    if (trimmed === "") {
      return { ok: false, error: "Please enter your percentage value." };
    }
    var pct = toFiniteNumber(trimmed);
    if (isNaN(pct)) {
      return { ok: false, error: "Percentage must be a valid number." };
    }
    if (pct < 0 || pct > 100) {
      return { ok: false, error: "Please enter a percentage between 0 and 100." };
    }

    var out = policy.pctToCgpa.convert(pct);
    if (!out || typeof out.cgpa !== "number" || isNaN(out.cgpa)) {
      return { ok: false, error: "No matching grade band found for " + pct + "%." };
    }

    return {
      ok: true,
      enteredPercentage: roundTo(pct, 2),
      cgpa: roundTo(out.cgpa, 2),
      formattedCgpa: roundTo(out.cgpa, 2).toFixed(2),
      maxScale: policy.scale,
      letter: out.letter || null,
      label: out.label || null,
      status: policy.pctToCgpa.status,
      formulaLabel: policy.pctToCgpa.formulaLabel,
      method: policy.pctToCgpa.method,
      note: out.note || ""
    };
  }

  return {
    roundTo: roundTo,
    calculateWeightedCourses: calculateWeightedCourses,
    calculateWeightedSemesters: calculateWeightedSemesters,
    convertCgpaToPercentage: convertCgpaToPercentage,
    convertPercentageToCgpa: convertPercentageToCgpa
  };
});
