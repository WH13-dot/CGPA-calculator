/**
 * GradeLedger — Pure Calculation Engine (Zero DOM Dependencies)
 * Independently testable for accuracy, validation, and edge cases.
 */
(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory();
  } else {
    root.CalculatorEngine = factory();
  }
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  /** Round safely to avoid IEEE-754 floating point noise (e.g., 3.5500000000000003) */
  function roundTo(value, decimals) {
    const d = typeof decimals === "number" ? decimals : 2;
    const factor = Math.pow(10, d);
    return Math.round((value + Number.EPSILON) * factor) / factor;
  }

  /** Parse numeric string strictly; returns null for blank or invalid */
  function parseStrictNumber(raw) {
    if (raw === null || raw === undefined) return null;
    if (typeof raw === "number") {
      return Number.isFinite(raw) ? raw : null;
    }
    const str = String(raw).trim();
    if (str === "") return null;
    if (!/^[+-]?\d*(\.\d+)?$/.test(str)) return null;
    const num = Number(str);
    return Number.isFinite(num) ? num : null;
  }

  function clamp(val, min, max) {
    return Math.min(max, Math.max(min, val));
  }

  /**
   * Course-based weighted GPA / CGPA calculation.
   * Formula: sum(gradePoints * credits) / sum(credits)
   *
   * @param {Array<{name?: string, gradePoints: number|string, letter?: string, credits: number|string}>} rows
   * @param {object} options
   * @param {number} [options.maxScale=4.0]
   * @param {number} [options.minScale=0.0]
   * @returns {{ok: boolean, error?: string, gpa?: number, gpaExact?: number, totalCredits?: number, totalQualityPoints?: number, breakdown?: Array, maxScale?: number}}
   */
  function calculateWeightedCourses(rows, options) {
    const opts = options || {};
    const maxScale = typeof opts.maxScale === "number" ? opts.maxScale : 4.0;
    const minScale = typeof opts.minScale === "number" ? opts.minScale : 0.0;

    if (!Array.isArray(rows) || rows.length === 0) {
      return { ok: false, error: "Please add at least one course row to calculate." };
    }

    const breakdown = [];
    let totalCredits = 0;
    let totalQualityPoints = 0;

    for (let i = 0; i < rows.length; i++) {
      const row = rows[i] || {};
      const rowLabel = row.name && String(row.name).trim()
        ? String(row.name).trim()
        : "Course " + (i + 1);

      const gpEmpty = row.gradePoints === "" || row.gradePoints === null || row.gradePoints === undefined;
      const crEmpty = row.credits === "" || row.credits === null || row.credits === undefined;

      // Skip completely empty rows cleanly
      if (gpEmpty && crEmpty) {
        continue;
      }

      if (gpEmpty) {
        return { ok: false, error: rowLabel + ": Please enter or select a grade point." };
      }
      if (crEmpty) {
        return { ok: false, error: rowLabel + ": Please enter credit hours." };
      }

      const gp = parseStrictNumber(row.gradePoints);
      const cr = parseStrictNumber(row.credits);

      if (gp === null) {
        return { ok: false, error: rowLabel + ": Grade point must be a valid number." };
      }
      if (gp < 0 || gp > maxScale) {
        return {
          ok: false,
          error:
            rowLabel +
            ": Grade point must be between 0 and " +
            maxScale.toFixed(2) +
            " for the selected grading scale.",
        };
      }
      if (gp < minScale && gp !== 0) {
        return {
          ok: false,
          error:
            rowLabel +
            ": Grade point for this policy must be at least " +
            minScale.toFixed(2) +
            " (maximum " +
            maxScale.toFixed(2) +
            ").",
        };
      }
      if (cr === null) {
        return { ok: false, error: rowLabel + ": Credit hours must be a valid number." };
      }
      if (cr <= 0) {
        return { ok: false, error: rowLabel + ": Credit hours must be greater than zero." };
      }

      const qp = gp * cr;
      totalCredits += cr;
      totalQualityPoints += qp;

      breakdown.push({
        name: rowLabel,
        letter: row.letter || "—",
        gradePoints: roundTo(gp, 4),
        credits: roundTo(cr, 4),
        qualityPoints: roundTo(qp, 4),
      });
    }

    if (breakdown.length === 0 || totalCredits <= 0) {
      return {
        ok: false,
        error: "Please enter valid grade points and credit hours for at least one course.",
      };
    }

    const rawGpa = totalQualityPoints / totalCredits;

    return {
      ok: true,
      gpa: roundTo(rawGpa, 2),
      gpaExact: roundTo(rawGpa, 4),
      totalCredits: roundTo(totalCredits, 2),
      totalQualityPoints: roundTo(totalQualityPoints, 2),
      courseCount: breakdown.length,
      maxScale: maxScale,
      breakdown: breakdown,
    };
  }

  /**
   * Semester-based weighted CGPA calculation.
   * Formula: sum(SGPA * semesterCredits) / sum(semesterCredits)
   */
  function calculateWeightedSemesters(rows, options) {
    const opts = options || {};
    const maxScale = typeof opts.maxScale === "number" ? opts.maxScale : 4.0;
    const minScale = typeof opts.minScale === "number" ? opts.minScale : 0.0;

    if (!Array.isArray(rows) || rows.length === 0) {
      return { ok: false, error: "Please add at least one semester row to calculate." };
    }

    const breakdown = [];
    let totalCredits = 0;
    let totalQualityPoints = 0;

    for (let i = 0; i < rows.length; i++) {
      const row = rows[i] || {};
      const rowLabel = row.name && String(row.name).trim()
        ? String(row.name).trim()
        : "Semester " + (i + 1);

      const sgpaEmpty = row.sgpa === "" || row.sgpa === null || row.sgpa === undefined;
      const crEmpty = row.credits === "" || row.credits === null || row.credits === undefined;

      if (sgpaEmpty && crEmpty) {
        continue;
      }
      if (sgpaEmpty) {
        return { ok: false, error: rowLabel + ": Please enter the semester GPA (SGPA)." };
      }
      if (crEmpty) {
        return { ok: false, error: rowLabel + ": Please enter total semester credit hours." };
      }

      const sgpa = parseStrictNumber(row.sgpa);
      const cr = parseStrictNumber(row.credits);

      if (sgpa === null) {
        return { ok: false, error: rowLabel + ": SGPA must be a valid number." };
      }
      if (sgpa < 0 || sgpa > maxScale) {
        return {
          ok: false,
          error:
            rowLabel +
            ": SGPA must be between 0 and " +
            maxScale.toFixed(2) +
            " for the selected grading scale.",
        };
      }
      if (sgpa < minScale && sgpa !== 0) {
        return {
          ok: false,
          error:
            rowLabel +
            ": SGPA for this policy must be at least " +
            minScale.toFixed(2) +
            " (maximum " +
            maxScale.toFixed(2) +
            ").",
        };
      }
      if (cr === null || cr <= 0) {
        return { ok: false, error: rowLabel + ": Semester credit hours must be greater than zero." };
      }

      const qp = sgpa * cr;
      totalCredits += cr;
      totalQualityPoints += qp;

      breakdown.push({
        name: rowLabel,
        sgpa: roundTo(sgpa, 4),
        credits: roundTo(cr, 4),
        qualityPoints: roundTo(qp, 4),
      });
    }

    if (breakdown.length === 0 || totalCredits <= 0) {
      return {
        ok: false,
        error: "Please enter valid SGPA and credit hours for at least one semester.",
      };
    }

    const rawCgpa = totalQualityPoints / totalCredits;

    return {
      ok: true,
      gpa: roundTo(rawCgpa, 2),
      gpaExact: roundTo(rawCgpa, 4),
      totalCredits: roundTo(totalCredits, 2),
      totalQualityPoints: roundTo(totalQualityPoints, 2),
      semesterCount: breakdown.length,
      maxScale: maxScale,
      breakdown: breakdown,
    };
  }

  /**
   * Convert CGPA to Percentage using strictly the selected policy's verified conversion rule.
   */
  function convertCgpaToPercentage(rawCgpa, policy, customMaxScale) {
    if (!policy || !policy.cgpaToPct) {
      return { ok: false, error: "Please select a valid university or grading policy." };
    }

    const rule = policy.cgpaToPct;
    const maxScale =
      typeof customMaxScale === "number" && customMaxScale > 0
        ? customMaxScale
        : policy.maxScale;

    if (rule.mode === "unavailable") {
      return {
        ok: false,
        unavailable: true,
        status: rule.status,
        statusLabel: rule.statusLabel,
        formulaText: rule.formulaText,
        error: rule.note,
      };
    }

    const cgpa = parseStrictNumber(rawCgpa);
    if (cgpa === null) {
      return { ok: false, error: "Please enter a valid numeric CGPA." };
    }
    if (cgpa < 0) {
      return { ok: false, error: "CGPA cannot be negative." };
    }
    if (cgpa > maxScale) {
      return {
        ok: false,
        error: "CGPA cannot exceed the maximum scale of " + maxScale.toFixed(2) + ".",
      };
    }
    if (maxScale <= 0) {
      return { ok: false, error: "Maximum CGPA scale must be greater than zero." };
    }

    let pct;
    let formulaApplied;

    switch (rule.mode) {
      case "linear":
        pct = (cgpa / maxScale) * 100;
        formulaApplied = "(" + cgpa + " / " + maxScale.toFixed(2) + ") × 100";
        break;
      case "multiplier":
        pct = cgpa * rule.multiplier;
        formulaApplied = cgpa + " × " + rule.multiplier;
        break;
      case "offset_multiplier":
        pct = (cgpa + rule.offset) * rule.multiplier;
        formulaApplied = "(" + cgpa + " − " + Math.abs(rule.offset) + ") × " + rule.multiplier;
        break;
      case "linear_affine":
        pct = rule.multiplier * cgpa + rule.constant;
        formulaApplied = "(" + rule.multiplier + " × " + cgpa + ") + " + rule.constant;
        break;
      case "mu_tech":
        if (cgpa < 7) {
          pct = 7.1 * cgpa + 12;
          formulaApplied = "(7.1 × " + cgpa + ") + 12  [CGPA < 7]";
        } else {
          pct = 7.4 * cgpa + 12;
          formulaApplied = "(7.4 × " + cgpa + ") + 12  [CGPA ≥ 7]";
        }
        break;
      default:
        return { ok: false, error: "Unsupported conversion rule for the selected policy." };
    }

    const clampedPct = clamp(pct, 0, 100);
    const wasClamped = Math.abs(clampedPct - pct) > 0.0001;

    return {
      ok: true,
      cgpa: roundTo(cgpa, 4),
      maxScale: maxScale,
      percentage: roundTo(clampedPct, 2),
      percentageCeil: Math.ceil(clampedPct),
      wasClamped: wasClamped,
      formulaText: rule.formulaText,
      formulaApplied: formulaApplied,
      status: rule.status,
      statusLabel: rule.statusLabel,
      note: rule.note,
      policyName: policy.name,
    };
  }

  /**
   * Look up percentage inside a verified grading table (highest matching band first).
   */
  function lookupGradeByPercentage(pct, grades) {
    if (!Array.isArray(grades)) return null;
    const banded = grades
      .filter(function (g) {
        return typeof g.minPct === "number" && typeof g.maxPct === "number";
      })
      .sort(function (a, b) {
        return b.minPct - a.minPct;
      });

    for (let i = 0; i < banded.length; i++) {
      const g = banded[i];
      if (pct >= g.minPct && pct <= g.maxPct + 0.009) {
        return g;
      }
    }
    // Handle edge case e.g. 84.995 between 84.99 and 85
    for (let j = 0; j < banded.length; j++) {
      if (pct >= banded[j].minPct) {
        return banded[j];
      }
    }
    return banded.length ? banded[banded.length - 1] : null;
  }

  /**
   * Convert Percentage to CGPA using strictly the selected policy's verified table or formula.
   */
  function convertPercentageToCgpa(rawPct, policy) {
    if (!policy || !policy.pctToCgpa) {
      return { ok: false, error: "Please select a valid university or grading policy." };
    }

    const rule = policy.pctToCgpa;
    if (rule.mode === "unavailable") {
      return {
        ok: false,
        unavailable: true,
        status: rule.status,
        statusLabel: rule.statusLabel,
        formulaText: rule.formulaText,
        error: rule.note,
      };
    }

    const pct = parseStrictNumber(rawPct);
    if (pct === null) {
      return { ok: false, error: "Please enter a valid numeric percentage." };
    }
    if (pct < 0 || pct > 100) {
      return { ok: false, error: "Percentage must be between 0 and 100." };
    }

    let cgpa;
    let formulaApplied;
    let matchedGrade = null;

    switch (rule.mode) {
      case "table":
        matchedGrade = lookupGradeByPercentage(pct, policy.grades);
        if (!matchedGrade) {
          return {
            ok: false,
            error: "No verified percentage boundary table is available for this policy.",
          };
        }
        cgpa = matchedGrade.points;
        formulaApplied =
          pct + "% falls in " + matchedGrade.minPct + "%–" + Math.round(matchedGrade.maxPct) + "% → " + matchedGrade.letter + " (" + matchedGrade.points.toFixed(2) + ")";
        break;
      case "divisor":
        cgpa = clamp(pct / rule.divisor, 0, policy.maxScale);
        formulaApplied = pct + " ÷ " + rule.divisor;
        break;
      case "inverse_offset_multiplier":
        cgpa = clamp(pct / rule.divisor + rule.offset, 0, policy.maxScale);
        formulaApplied = "(" + pct + " ÷ " + rule.divisor + ") + " + rule.offset;
        break;
      case "inverse_linear_affine":
        cgpa = clamp((pct - rule.constant) / rule.multiplier, 0, policy.maxScale);
        formulaApplied = "(" + pct + " − " + rule.constant + ") ÷ " + rule.multiplier;
        break;
      case "inverse_mu_tech":
        if (pct < 63.8) {
          cgpa = clamp((pct - 12) / 7.1, 0, policy.maxScale);
          formulaApplied = "(" + pct + " − 12) ÷ 7.1  [% < 63.8]";
        } else {
          cgpa = clamp((pct - 12) / 7.4, 0, policy.maxScale);
          formulaApplied = "(" + pct + " − 12) ÷ 7.4  [% ≥ 63.8]";
        }
        break;
      case "linear_reverse":
        cgpa = clamp((pct / 100) * policy.maxScale, 0, policy.maxScale);
        formulaApplied = "(" + pct + " / 100) × " + policy.maxScale.toFixed(2);
        break;
      default:
        return { ok: false, error: "Unsupported conversion rule for the selected policy." };
    }

    return {
      ok: true,
      percentage: roundTo(pct, 2),
      cgpa: roundTo(cgpa, 2),
      maxScale: policy.maxScale,
      scaleUnit: policy.scaleUnit || "CGPA",
      matchedGrade: matchedGrade,
      formulaText: rule.formulaText,
      formulaApplied: formulaApplied,
      status: rule.status,
      statusLabel: rule.statusLabel,
      note: rule.note,
      policyName: policy.name,
    };
  }

  /**
   * Optional standing label for supported policies (e.g., KSU official standings, UK Honours).
   */
  function getStandingLabel(value, policyId) {
    if (policyId === "sa-ksu-5") {
      if (value >= 4.5) return "Excellent (ممتاز)";
      if (value >= 3.75) return "Very Good (جيد جداً)";
      if (value >= 2.75) return "Good (جيد)";
      if (value >= 2.0) return "Pass (مقبول)";
      return "Below Pass (< 2.00)";
    }
    if (policyId === "uk-honours-pct") {
      if (value >= 70) return "First-Class Honours (1st)";
      if (value >= 60) return "Upper Second-Class (2:1)";
      if (value >= 50) return "Lower Second-Class (2:2)";
      if (value >= 40) return "Third-Class Honours (3rd)";
      return "Below Honours Threshold";
    }
    return "";
  }

  return {
    roundTo: roundTo,
    parseStrictNumber: parseStrictNumber,
    calculateWeightedCourses: calculateWeightedCourses,
    calculateWeightedSemesters: calculateWeightedSemesters,
    convertCgpaToPercentage: convertCgpaToPercentage,
    convertPercentageToCgpa: convertPercentageToCgpa,
    lookupGradeByPercentage: lookupGradeByPercentage,
    getStandingLabel: getStandingLabel,
  };
});
