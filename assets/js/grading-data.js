/**
 * ScholarScale — Verified Countries & Institutional Grading Policies
 *
 * IMPORTANT: Never invent grading boundaries, formulas, or affiliations.
 * Every entry explicitly declares its verification status:
 *   - "official"   : Documented institutional / regulatory formula or table
 *   - "estimated"  : General mathematical reference or approximate equivalence
 *   - "unavailable": No fixed official conversion (e.g., relative grading)
 */
(function (global) {
  "use strict";

  function round2(n) {
    return Math.round((n + Number.EPSILON) * 100) / 100;
  }

  function findBandByPct(grades, pct) {
    for (var i = 0; i < grades.length; i++) {
      var g = grades[i];
      if (typeof g.minPct === "number" && typeof g.maxPct === "number") {
        if (pct >= g.minPct && pct <= g.maxPct) {
          return g;
        }
      }
    }
    // Check strict upper-open bands where maxPctExclusive is defined
    for (var j = 0; j < grades.length; j++) {
      var b = grades[j];
      if (typeof b.minPct === "number" && typeof b.maxPctExclusive === "number") {
        if (pct >= b.minPct && pct < b.maxPctExclusive) {
          return b;
        }
      }
      if (typeof b.minPct === "number" && b.openTop && pct >= b.minPct && pct <= 100) {
        return b;
      }
    }
    return null;
  }

  var COUNTRIES = [
    {
      id: "pakistan",
      name: "Pakistan",
      shortName: "Pakistan",
      code: "PK",
      slug: "pakistan",
      summary: "HEC uniform 4.00 semester guidelines plus distinct chartered university policies such as NUST and FAST-NUCES."
    },
    {
      id: "india",
      name: "India",
      shortName: "India",
      code: "IN",
      slug: "india",
      summary: "10-point CBCS grading systems with university-specific conversion formulas (VTU, Mumbai University, CBSE 9.5)."
    },
    {
      id: "united-states",
      name: "United States",
      shortName: "USA",
      code: "US",
      slug: "united-states",
      summary: "Standard unweighted 4.00 letter-grade systems with plus/minus and whole-letter variations across institutions."
    },
    {
      id: "united-kingdom",
      name: "United Kingdom",
      shortName: "UK",
      code: "UK",
      slug: "united-kingdom",
      summary: "Percentage-based honours degree classifications (First, 2:1, 2:2, Third) with indicative 4.00 reference ranges."
    },
    {
      id: "canada",
      name: "Canada",
      shortName: "Canada",
      code: "CA",
      slug: "canada",
      summary: "4.00 GPA frameworks with institution-specific percentage cutoffs such as University of Toronto and McGill University."
    },
    {
      id: "bangladesh",
      name: "Bangladesh",
      shortName: "Bangladesh",
      code: "BD",
      slug: "bangladesh",
      summary: "UGC uniform 4.00 grading table widely adopted across public and private universities in Bangladesh."
    },
    {
      id: "australia",
      name: "Australia",
      shortName: "Australia",
      code: "AU",
      slug: "australia",
      summary: "7-point GPA scale (HD, D, C, P, F) used by universities including UQ, Griffith, and other 7-point institutions."
    },
    {
      id: "united-arab-emirates",
      name: "United Arab Emirates",
      shortName: "UAE",
      code: "AE",
      slug: "united-arab-emirates",
      summary: "US-aligned 4.00 credit-hour grading systems including UAEU and Khalifa University."
    },
    {
      id: "saudi-arabia",
      name: "Saudi Arabia",
      shortName: "Saudi Arabia",
      code: "SA",
      slug: "saudi-arabia",
      summary: "Official 5.00 grading scale (such as King Saud University) where failing grade F carries 1.00 quality point."
    },
    {
      id: "malaysia",
      name: "Malaysia",
      shortName: "Malaysia",
      code: "MY",
      slug: "malaysia",
      summary: "4.00 CGPA scales with subtle grade-point differences between institutions such as Universiti Malaya and UiTM."
    },
    {
      id: "general",
      name: "General / Custom Scale",
      shortName: "General",
      code: "GEN",
      slug: "",
      summary: "Standard reference 4.00, 5.00, and 10.00 linear scales when your institution is not yet listed."
    }
  ];

  // Shared grade arrays for reuse
  var HEC_PK_GRADES = [
    { letter: "A", points: 4.00, minPct: 85, maxPct: 100, label: "Excellent", isPass: true },
    { letter: "A-", points: 3.66, minPct: 80, maxPctExclusive: 85, label: "Very Good (some unis use 3.67)", isPass: true },
    { letter: "B+", points: 3.33, minPct: 75, maxPctExclusive: 80, label: "Good", isPass: true },
    { letter: "B", points: 3.00, minPct: 71, maxPctExclusive: 75, label: "Good", isPass: true },
    { letter: "B-", points: 2.66, minPct: 68, maxPctExclusive: 71, label: "Satisfactory (some unis use 2.67)", isPass: true },
    { letter: "C+", points: 2.33, minPct: 64, maxPctExclusive: 68, label: "Satisfactory", isPass: true },
    { letter: "C", points: 2.00, minPct: 61, maxPctExclusive: 64, label: "Average", isPass: true },
    { letter: "C-", points: 1.66, minPct: 58, maxPctExclusive: 61, label: "Below Average (some unis use 1.67)", isPass: true },
    { letter: "D+", points: 1.33, minPct: 54, maxPctExclusive: 58, label: "Marginal Pass", isPass: true },
    { letter: "D", points: 1.00, minPct: 50, maxPctExclusive: 54, label: "Minimum Pass", isPass: true },
    { letter: "F", points: 0.00, minPct: 0, maxPctExclusive: 50, label: "Fail", isPass: false }
  ];

  var BD_UGC_GRADES = [
    { letter: "A+", points: 4.00, minPct: 80, openTop: true, label: "First Class / Distinction", isPass: true },
    { letter: "A", points: 3.75, minPct: 75, maxPctExclusive: 80, label: "First Class", isPass: true },
    { letter: "A-", points: 3.50, minPct: 70, maxPctExclusive: 75, label: "First Class", isPass: true },
    { letter: "B+", points: 3.25, minPct: 65, maxPctExclusive: 70, label: "First Class", isPass: true },
    { letter: "B", points: 3.00, minPct: 60, maxPctExclusive: 65, label: "First Class", isPass: true },
    { letter: "B-", points: 2.75, minPct: 55, maxPctExclusive: 60, label: "Second Class", isPass: true },
    { letter: "C+", points: 2.50, minPct: 50, maxPctExclusive: 55, label: "Second Class", isPass: true },
    { letter: "C", points: 2.25, minPct: 45, maxPctExclusive: 50, label: "Second Class", isPass: true },
    { letter: "D", points: 2.00, minPct: 40, maxPctExclusive: 45, label: "Third Class (Minimum Pass)", isPass: true },
    { letter: "F", points: 0.00, minPct: 0, maxPctExclusive: 40, label: "Fail", isPass: false }
  ];

  var US_PM_GRADES = [
    { letter: "A", points: 4.0, minPct: 93, maxPct: 100, label: "Excellent", isPass: true },
    { letter: "A-", points: 3.7, minPct: 90, maxPctExclusive: 93, label: "Excellent", isPass: true },
    { letter: "B+", points: 3.3, minPct: 87, maxPctExclusive: 90, label: "Good", isPass: true },
    { letter: "B", points: 3.0, minPct: 83, maxPctExclusive: 87, label: "Good", isPass: true },
    { letter: "B-", points: 2.7, minPct: 80, maxPctExclusive: 83, label: "Above Average", isPass: true },
    { letter: "C+", points: 2.3, minPct: 77, maxPctExclusive: 80, label: "Average", isPass: true },
    { letter: "C", points: 2.0, minPct: 73, maxPctExclusive: 77, label: "Satisfactory", isPass: true },
    { letter: "C-", points: 1.7, minPct: 70, maxPctExclusive: 73, label: "Marginal", isPass: true },
    { letter: "D+", points: 1.3, minPct: 67, maxPctExclusive: 70, label: "Below Average", isPass: true },
    { letter: "D", points: 1.0, minPct: 63, maxPctExclusive: 67, label: "Pass", isPass: true },
    { letter: "D-", points: 0.7, minPct: 60, maxPctExclusive: 63, label: "Minimum Pass", isPass: true },
    { letter: "F", points: 0.0, minPct: 0, maxPctExclusive: 60, label: "Fail", isPass: false }
  ];

  var POLICIES = [
    // ================= PAKISTAN =================
    {
      id: "pk-hec-uniform",
      countryId: "pakistan",
      name: "HEC Uniform Semester Policy (4.00 Reference)",
      shortName: "HEC Uniform 4.00",
      scale: 4.0,
      scaleLabel: "4.00",
      gradingType: "Absolute",
      status: "official",
      statusLabel: "HEC Guideline",
      sourceNote: "Based on Higher Education Commission (HEC) Pakistan uniform semester grading guidelines. Individual universities may use 3.67/2.67/1.67 instead of 3.66/2.66/1.66 or apply relative grading.",
      repeatPolicy: "HEC guidelines generally require a minimum D (1.00) to pass a course and 2.00 CGPA to graduate. Check your university handbook for repeated-course replacement rules.",
      grades: HEC_PK_GRADES,
      cgpaToPct: {
        supported: true,
        status: "estimated",
        formulaLabel: "Percentage = (CGPA / 4.00) × 100",
        method: "Linear proportional estimate. HEC does not mandate a single universal CGPA-to-percentage formula; verify your transcript reverse side.",
        convert: function (cgpa) {
          return {
            percentage: round2((cgpa / 4.0) * 100),
            note: "Linear estimate only. Official percentage on Pakistani university transcripts depends on actual course marks or university-specific conversion tables."
          };
        }
      },
      pctToCgpa: {
        supported: true,
        status: "official",
        formulaLabel: "HEC Percentage-to-Grade-Point Table",
        method: "Maps a single-course or equivalent percentage directly to the HEC uniform letter-grade boundary table.",
        convert: function (pct) {
          var band = findBandByPct(HEC_PK_GRADES, pct);
          if (!band) return null;
          return {
            cgpa: band.points,
            letter: band.letter,
            label: band.label,
            note: "Reflects the HEC percentage bracket for a single course (" + band.letter + " = " + band.points.toFixed(2) + "). Cumulative CGPA depends on weighted course grades."
          };
        }
      }
    },
    {
      id: "pk-nust",
      countryId: "pakistan",
      name: "NUST — National University of Sciences & Technology (4.00)",
      shortName: "NUST 4.00",
      scale: 4.0,
      scaleLabel: "4.00",
      gradingType: "Relative",
      status: "official",
      statusLabel: "Verified Scale",
      sourceNote: "NUST uses 0.50 step increments without minus grades (A=4.00, B+=3.50, B=3.00, C+=2.50, C=2.00, D+=1.50, D=1.00, F=0.00) under relative grading.",
      repeatPolicy: "Check the NUST Student Handbook for repeat, F-grade replacement, and credit-hour exclusion rules applicable to your batch.",
      grades: [
        { letter: "A", points: 4.00, label: "Excellent (Relative)", isPass: true },
        { letter: "B+", points: 3.50, label: "Very Good (Relative)", isPass: true },
        { letter: "B", points: 3.00, label: "Good (Relative)", isPass: true },
        { letter: "C+", points: 2.50, label: "Above Average (Relative)", isPass: true },
        { letter: "C", points: 2.00, label: "Average (Relative)", isPass: true },
        { letter: "D+", points: 1.50, label: "Marginal (Relative)", isPass: true },
        { letter: "D", points: 1.00, label: "Minimum Pass (Relative)", isPass: true },
        { letter: "F", points: 0.00, label: "Fail", isPass: false }
      ],
      cgpaToPct: {
        supported: false,
        status: "unavailable",
        formulaLabel: "Not Published (Relative Grading)",
        method: "NUST grades primarily on class-performance curves and does not publish a fixed universal CGPA-to-percentage formula.",
        unavailableReason: "Because NUST uses relative grading, there is no official fixed CGPA-to-percentage conversion formula. Request an official equivalence or letter from the NUST Controller of Examinations if required."
      },
      pctToCgpa: {
        supported: false,
        status: "unavailable",
        formulaLabel: "Not Published (Relative Grading)",
        method: "Letter grades at NUST depend on relative course distribution rather than fixed universal percentage cutoffs.",
        unavailableReason: "No fixed official percentage-to-CGPA table applies across NUST courses because grading is relative to class performance."
      }
    },
    {
      id: "pk-fast",
      countryId: "pakistan",
      name: "FAST-NUCES (4.00 Plus/Minus Scale)",
      shortName: "FAST-NUCES 4.00",
      scale: 4.0,
      scaleLabel: "4.00",
      gradingType: "Absolute / Relative",
      status: "official",
      statusLabel: "Verified Scale",
      sourceNote: "FAST-NUCES uses a 4.00 scale with 0.33/0.34 increments (A+/A=4.00, A-=3.67, B+=3.33, B=3.00, B-=2.67, C+=2.33, C=2.00, C-=1.67, D+=1.33, D=1.00, F=0.00). Courses may use absolute or relative grading.",
      repeatPolicy: "Verify current repeated-course replacement and probation rules with the FAST-NUCES Academic Office.",
      grades: [
        { letter: "A+", points: 4.00, label: "Outstanding", isPass: true },
        { letter: "A", points: 4.00, label: "Excellent", isPass: true },
        { letter: "A-", points: 3.67, label: "Very Good", isPass: true },
        { letter: "B+", points: 3.33, label: "Good", isPass: true },
        { letter: "B", points: 3.00, label: "Good", isPass: true },
        { letter: "B-", points: 2.67, label: "Satisfactory", isPass: true },
        { letter: "C+", points: 2.33, label: "Satisfactory", isPass: true },
        { letter: "C", points: 2.00, label: "Average", isPass: true },
        { letter: "C-", points: 1.67, label: "Below Average", isPass: true },
        { letter: "D+", points: 1.33, label: "Marginal Pass", isPass: true },
        { letter: "D", points: 1.00, label: "Minimum Pass", isPass: true },
        { letter: "F", points: 0.00, label: "Fail", isPass: false }
      ],
      cgpaToPct: {
        supported: false,
        status: "unavailable",
        formulaLabel: "No Fixed Universal Formula",
        method: "Because departments may apply relative grading, FAST-NUCES does not apply one universal percentage conversion across all courses.",
        unavailableReason: "FAST-NUCES combines absolute and relative grading across courses. Use the percentage stated on your official transcript or request a certificate from the registrar."
      },
      pctToCgpa: {
        supported: false,
        status: "unavailable",
        formulaLabel: "No Fixed Universal Table",
        method: "Course percentage thresholds vary when relative grading is used.",
        unavailableReason: "No single percentage-to-CGPA table applies to every FAST-NUCES course."
      }
    },

    // ================= INDIA =================
    {
      id: "in-vtu",
      countryId: "india",
      name: "VTU — Visvesvaraya Technological University (10.0 CBCS)",
      shortName: "VTU 10.0 CBCS",
      scale: 10.0,
      scaleLabel: "10.0",
      gradingType: "Absolute (CBCS)",
      status: "official",
      statusLabel: "Official Formula",
      sourceNote: "VTU official conversion formula for standard CBCS schemes (e.g., 2015, 2017, 2018): Percentage = (CGPA − 0.75) × 10. Verify your specific admission scheme circular.",
      repeatPolicy: "Check the VTU regulations for backlog clearance and grade-card replacement rules for your specific scheme year.",
      grades: [
        { letter: "O / S", points: 10, label: "Outstanding", isPass: true },
        { letter: "A+", points: 9, label: "Excellent", isPass: true },
        { letter: "A", points: 8, label: "Very Good", isPass: true },
        { letter: "B+", points: 7, label: "Good", isPass: true },
        { letter: "B", points: 6, label: "Above Average", isPass: true },
        { letter: "C", points: 5, label: "Average", isPass: true },
        { letter: "P", points: 4, label: "Pass", isPass: true },
        { letter: "F", points: 0, label: "Fail", isPass: false }
      ],
      cgpaToPct: {
        supported: true,
        status: "official",
        formulaLabel: "Percentage = (CGPA − 0.75) × 10",
        method: "VTU CBCS official CGPA-to-percentage formula.",
        convert: function (cgpa) {
          var raw = (cgpa - 0.75) * 10;
          var pct = Math.max(0, Math.min(100, raw));
          return {
            percentage: round2(pct),
            note: raw < 0
              ? "Formula result clamped to 0%. Standard VTU CBCS formula applies to passing CGPAs."
              : (raw > 100 ? "Result clamped to 100%." : "Computed directly using VTU's CBCS formula: (" + cgpa + " − 0.75) × 10.")
          };
        }
      },
      pctToCgpa: {
        supported: true,
        status: "estimated",
        formulaLabel: "CGPA = (Percentage / 10) + 0.75",
        method: "Algebraic inverse of VTU's official CBCS formula (capped at 10.00). Confirm with VTU exam cell for official conversions.",
        convert: function (pct) {
          var cgpa = Math.min(10.0, Math.max(0, pct / 10 + 0.75));
          return {
            cgpa: round2(cgpa),
            note: "Algebraic inverse of VTU's (CGPA − 0.75) × 10 formula, capped at 10.00. Official transcripts use course-level grade points."
          };
        }
      }
    },
    {
      id: "in-mumbai-eng",
      countryId: "india",
      name: "University of Mumbai — Engineering CBCS (7.25 Circular)",
      shortName: "Mumbai Univ. (7.25)",
      scale: 10.0,
      scaleLabel: "10.0",
      gradingType: "CBCS",
      status: "official",
      statusLabel: "Official Circular",
      sourceNote: "References MU Circular Exam./Com./9 of 2018: Percentage = (7.25 × CGPA) + 11. Note: Older 2015 CBGS engineering batches used split formulas (7.1×CGPI+12 for <7; 7.4×CGPI+12 for ≥7). Confirm your batch circular.",
      repeatPolicy: "Verify ATKT and repeat-attempt grading policies with your affiliated college exam cell.",
      grades: [
        { letter: "O", points: 10, label: "Outstanding", isPass: true },
        { letter: "A", points: 9, label: "Excellent", isPass: true },
        { letter: "B", points: 8, label: "Very Good", isPass: true },
        { letter: "C", points: 7, label: "Good", isPass: true },
        { letter: "D", points: 6, label: "Fair", isPass: true },
        { letter: "E", points: 5, label: "Average", isPass: true },
        { letter: "P", points: 4, label: "Pass", isPass: true },
        { letter: "F", points: 0, label: "Fail", isPass: false }
      ],
      cgpaToPct: {
        supported: true,
        status: "official",
        formulaLabel: "Percentage = (7.25 × CGPA) + 11",
        method: "University of Mumbai CBCS Circular (Exam./Com./9 of 2018).",
        convert: function (cgpa) {
          var pct = Math.min(100, (7.25 * cgpa) + 11);
          return {
            percentage: round2(pct),
            note: "Calculated via (7.25 × " + cgpa + ") + 11. Confirm against your college's official conversion certificate."
          };
        }
      },
      pctToCgpa: {
        supported: true,
        status: "estimated",
        formulaLabel: "CGPA = (Percentage − 11) / 7.25",
        method: "Algebraic inverse of MU's (7.25 × CGPA) + 11 formula (clamped 0–10).",
        convert: function (pct) {
          var cgpa = Math.max(0, Math.min(10.0, (pct - 11) / 7.25));
          return {
            cgpa: round2(cgpa),
            note: "Estimated algebraic inverse of MU Circular 9 of 2018. Always verify with your transcript or exam cell."
          };
        }
      }
    },
    {
      id: "in-mumbai-gen",
      countryId: "india",
      name: "University of Mumbai — General CBCS (7.1 Formula)",
      shortName: "Mumbai Univ. (7.1)",
      scale: 10.0,
      scaleLabel: "10.0",
      gradingType: "CBCS",
      status: "official",
      statusLabel: "Official Circular",
      sourceNote: "Widely cited University of Mumbai CBCS general formula: Percentage = (7.1 × CGPA) + 11. Check your specific faculty circular and transcript.",
      repeatPolicy: "Check your college examination cell for ATKT and grade-improvement rules.",
      grades: [
        { letter: "O", points: 10, label: "Outstanding", isPass: true },
        { letter: "A+", points: 9, label: "Excellent", isPass: true },
        { letter: "A", points: 8, label: "Very Good", isPass: true },
        { letter: "B+", points: 7, label: "Good", isPass: true },
        { letter: "B", points: 6, label: "Above Average", isPass: true },
        { letter: "C", points: 5, label: "Average", isPass: true },
        { letter: "D", points: 4, label: "Pass", isPass: true },
        { letter: "F", points: 0, label: "Fail", isPass: false }
      ],
      cgpaToPct: {
        supported: true,
        status: "official",
        formulaLabel: "Percentage = (7.1 × CGPA) + 11",
        method: "University of Mumbai general CBCS conversion formula.",
        convert: function (cgpa) {
          var pct = Math.min(100, (7.1 * cgpa) + 11);
          return {
            percentage: round2(pct),
            note: "Calculated via (7.1 × " + cgpa + ") + 11. Verify which circular applies to your faculty and graduation year."
          };
        }
      },
      pctToCgpa: {
        supported: true,
        status: "estimated",
        formulaLabel: "CGPA = (Percentage − 11) / 7.1",
        method: "Algebraic inverse of MU's (7.1 × CGPA) + 11 formula (clamped 0–10).",
        convert: function (pct) {
          var cgpa = Math.max(0, Math.min(10.0, (pct - 11) / 7.1));
          return {
            cgpa: round2(cgpa),
            note: "Estimated algebraic inverse of the 7.1 MU formula. Confirm with official records."
          };
        }
      }
    },
    {
      id: "in-cbse-95",
      countryId: "india",
      name: "CBSE Class 10 (CCE 10-Point × 9.5 Multiplier)",
      shortName: "CBSE (× 9.5)",
      scale: 10.0,
      scaleLabel: "10.0",
      gradingType: "Secondary Board",
      status: "official",
      statusLabel: "Official CBSE Formula",
      sourceNote: "Official CBSE Class 10 CCE conversion rule: Indicative Percentage = CGPA × 9.5. Note: Not all Indian universities adopt 9.5—always check your university's own formula first.",
      repeatPolicy: "Applicable to legacy CBSE Class 10 CGPA grade sheets. Not a universal university formula.",
      grades: [
        { letter: "A1", points: 10, minPct: 91, maxPct: 100, label: "Top Band", isPass: true },
        { letter: "A2", points: 9, minPct: 81, maxPctExclusive: 91, label: "Very Good", isPass: true },
        { letter: "B1", points: 8, minPct: 71, maxPctExclusive: 81, label: "Good", isPass: true },
        { letter: "B2", points: 7, minPct: 61, maxPctExclusive: 71, label: "Above Average", isPass: true },
        { letter: "C1", points: 6, minPct: 51, maxPctExclusive: 61, label: "Average", isPass: true },
        { letter: "C2", points: 5, minPct: 41, maxPctExclusive: 51, label: "Satisfactory", isPass: true },
        { letter: "D", points: 4, minPct: 33, maxPctExclusive: 41, label: "Pass", isPass: true },
        { letter: "E1 / E2", points: 0, minPct: 0, maxPctExclusive: 33, label: "Needs Improvement", isPass: false }
      ],
      cgpaToPct: {
        supported: true,
        status: "official",
        formulaLabel: "Percentage = CGPA × 9.5",
        method: "CBSE Class 10 CCE indicative percentage multiplier.",
        convert: function (cgpa) {
          return {
            percentage: round2(cgpa * 9.5),
            note: "Official CBSE formula: " + cgpa + " × 9.5. Note that 10.0 CGPA yields 95.0% indicative percentage."
          };
        }
      },
      pctToCgpa: {
        supported: true,
        status: "estimated",
        formulaLabel: "CGPA = Percentage / 9.5",
        method: "Algebraic inverse of CBSE's × 9.5 rule (capped at 10.00).",
        convert: function (pct) {
          var cgpa = Math.min(10.0, pct / 9.5);
          return {
            cgpa: round2(cgpa),
            note: "Estimated via Percentage ÷ 9.5 (capped at 10.00). Actual CBSE grade points derive from subject-wise marks bands."
          };
        }
      }
    },

    // ================= UNITED STATES =================
    {
      id: "us-standard-pm",
      countryId: "united-states",
      name: "US Standard 4.00 Scale (Plus / Minus)",
      shortName: "US 4.00 (+/-)",
      scale: 4.0,
      scaleLabel: "4.00",
      gradingType: "Absolute (Common)",
      status: "official",
      statusLabel: "Standard Reference",
      sourceNote: "Standard unweighted US 4.00 scale using plus/minus steps (A=4.0, A-=3.7, B+=3.3, B=3.0, ..., D-=0.7, F=0.0). A+ is capped at 4.0. Some US schools omit plus/minus or use different percentage cutoffs.",
      repeatPolicy: "Repeat/grade-forgiveness policies vary by US college or university registrar.",
      grades: US_PM_GRADES,
      cgpaToPct: {
        supported: true,
        status: "estimated",
        formulaLabel: "Percentage = (GPA / 4.00) × 100",
        method: "Linear proportional estimate. US colleges do not use a single universal GPA-to-percentage formula.",
        convert: function (cgpa) {
          return {
            percentage: round2((cgpa / 4.0) * 100),
            note: "Rough proportional estimate only; US institutions evaluate transcripts directly on the 4.00 scale."
          };
        }
      },
      pctToCgpa: {
        supported: true,
        status: "estimated",
        formulaLabel: "US Typical Percentage Band Lookup",
        method: "Maps percentage against common US 93/90/87/83/80/77/73/70/67/63/60 cutoffs (varies by institution).",
        convert: function (pct) {
          var band = findBandByPct(US_PM_GRADES, pct);
          if (!band) return null;
          return {
            cgpa: band.points,
            letter: band.letter,
            label: band.label,
            note: "Indicative mapping based on typical US syllabus cutoffs (" + band.letter + " = " + band.points.toFixed(1) + "). Confirm with your specific school."
          };
        }
      }
    },
    {
      id: "us-whole-letter",
      countryId: "united-states",
      name: "US 4.00 Whole-Letter Scale (No Plus/Minus)",
      shortName: "US 4.00 (Whole)",
      scale: 4.0,
      scaleLabel: "4.00",
      gradingType: "Absolute (Whole Letters)",
      status: "official",
      statusLabel: "Standard Reference",
      sourceNote: "Whole-letter US scale (A=4.0, B=3.0, C=2.0, D=1.0, F=0.0) used by institutions that do not distinguish plus/minus grades.",
      repeatPolicy: "Check your registrar's catalog for course-repeat and withdrawal (W) rules.",
      grades: [
        { letter: "A", points: 4.0, minPct: 90, maxPct: 100, label: "Excellent", isPass: true },
        { letter: "B", points: 3.0, minPct: 80, maxPctExclusive: 90, label: "Good", isPass: true },
        { letter: "C", points: 2.0, minPct: 70, maxPctExclusive: 80, label: "Satisfactory", isPass: true },
        { letter: "D", points: 1.0, minPct: 60, maxPctExclusive: 70, label: "Pass", isPass: true },
        { letter: "F", points: 0.0, minPct: 0, maxPctExclusive: 60, label: "Fail", isPass: false }
      ],
      cgpaToPct: {
        supported: true,
        status: "estimated",
        formulaLabel: "Percentage = (GPA / 4.00) × 100",
        method: "Linear proportional estimate only.",
        convert: function (cgpa) {
          return {
            percentage: round2((cgpa / 4.0) * 100),
            note: "Indicative proportional estimate. Whole-letter GPAs do not map uniquely to exact percentages."
          };
        }
      },
      pctToCgpa: {
        supported: true,
        status: "estimated",
        formulaLabel: "90/80/70/60 Whole-Letter Band",
        method: "Indicative US 10-point whole-letter grading boundaries.",
        convert: function (pct) {
          var band = findBandByPct([
            { letter: "A", points: 4.0, minPct: 90, maxPct: 100, label: "Excellent" },
            { letter: "B", points: 3.0, minPct: 80, maxPctExclusive: 90, label: "Good" },
            { letter: "C", points: 2.0, minPct: 70, maxPctExclusive: 80, label: "Satisfactory" },
            { letter: "D", points: 1.0, minPct: 60, maxPctExclusive: 70, label: "Pass" },
            { letter: "F", points: 0.0, minPct: 0, maxPctExclusive: 60, label: "Fail" }
          ], pct);
          if (!band) return null;
          return {
            cgpa: band.points,
            letter: band.letter,
            label: band.label,
            note: "Common whole-letter band mapping (" + band.letter + " = " + band.points.toFixed(1) + ")."
          };
        }
      }
    },

    // ================= UNITED KINGDOM =================
    {
      id: "uk-honours",
      countryId: "united-kingdom",
      name: "UK Honours Degree Classification (Indicative 4.00 Reference)",
      shortName: "UK Honours",
      scale: 4.0,
      scaleLabel: "4.00 (Ref.)",
      gradingType: "Percentage Classification",
      status: "estimated",
      statusLabel: "Indicative Reference",
      sourceNote: "UK universities officially award percentage marks and degree classifications (First 70%+, 2:1 60–69%, 2:2 50–59%, 3rd 40–49%), not a 4.00 GPA. There is no single government-mandated UK-to-US GPA formula.",
      repeatPolicy: "Honours weighting across years (e.g., Year 2 vs Year 3) differs by UK university. Check your programme handbook.",
      grades: [
        { letter: "1st (70%+)", points: 4.0, minPct: 70, openTop: true, label: "First-Class Honours (approx. US 4.0)", isPass: true },
        { letter: "2:1 (60–69%)", points: 3.5, minPct: 60, maxPctExclusive: 70, label: "Upper Second-Class (approx. US 3.3–3.7)", isPass: true },
        { letter: "2:2 (50–59%)", points: 2.9, minPct: 50, maxPctExclusive: 60, label: "Lower Second-Class (approx. US 2.7–3.0)", isPass: true },
        { letter: "3rd (40–49%)", points: 2.1, minPct: 40, maxPctExclusive: 50, label: "Third-Class Honours (approx. US 2.0–2.3)", isPass: true },
        { letter: "Fail (<40%)", points: 0.0, minPct: 0, maxPctExclusive: 40, label: "Fail", isPass: false }
      ],
      cgpaToPct: {
        supported: false,
        status: "unavailable",
        formulaLabel: "No Official Inverse Formula",
        method: "Because UK degrees are graded on percentage bands with stricter upper marks, converting a 4.0 GPA linearly back to a UK percentage is inaccurate.",
        unavailableReason: "UK honours degrees are officially scored in percentages (70%+ = First-Class). There is no official mathematical formula to convert a 4.00 GPA back to a UK percentage."
      },
      pctToCgpa: {
        supported: true,
        status: "estimated",
        formulaLabel: "UK Degree Classification Reference",
        method: "Maps UK percentage to its official Honours band and an approximate US 4.00 reference midpoint (actual evaluations vary by WES/ECE/university).",
        convert: function (pct) {
          if (pct >= 70) {
            return { cgpa: 4.0, letter: "First-Class (1st)", label: "Approx. US 4.0", note: "UK official band: 70%+ is First-Class Honours. US equivalence is indicative only." };
          }
          if (pct >= 60) {
            return { cgpa: 3.5, letter: "Upper Second (2:1)", label: "Approx. US 3.3–3.7", note: "UK official band: 60–69% is 2:1. Midpoint 3.5 shown; evaluators vary between 3.3 and 3.7." };
          }
          if (pct >= 50) {
            return { cgpa: 2.85, letter: "Lower Second (2:2)", label: "Approx. US 2.7–3.0", note: "UK official band: 50–59% is 2:2. Evaluators typically place this around 2.7–3.0." };
          }
          if (pct >= 40) {
            return { cgpa: 2.15, letter: "Third-Class (3rd)", label: "Approx. US 2.0–2.3", note: "UK official band: 40–49% is Third-Class Honours. Evaluators typically place this around 2.0–2.3." };
          }
          return { cgpa: 0.0, letter: "Fail", label: "Below Honours Pass", note: "Below 40% is generally a failing mark on standard UK undergraduate scales." };
        }
      }
    },

    // ================= CANADA =================
    {
      id: "ca-uoft",
      countryId: "canada",
      name: "University of Toronto (UofT 4.00 Scale)",
      shortName: "UofT 4.00",
      scale: 4.0,
      scaleLabel: "4.00",
      gradingType: "Absolute",
      status: "official",
      statusLabel: "Official Scale",
      sourceNote: "Official University of Toronto 4.00 GPA scale: A+ (90–100%) = 4.0, A (85–89%) = 4.0, A- (80–84%) = 3.7, B+ (77–79%) = 3.3, down to F (0–49%) = 0.0.",
      repeatPolicy: "Check your UofT division calendar for repeated-course (EXT) and CR/NCR policies.",
      grades: [
        { letter: "A+", points: 4.0, minPct: 90, maxPct: 100, label: "Excellent", isPass: true },
        { letter: "A", points: 4.0, minPct: 85, maxPctExclusive: 90, label: "Excellent", isPass: true },
        { letter: "A-", points: 3.7, minPct: 80, maxPctExclusive: 85, label: "Excellent", isPass: true },
        { letter: "B+", points: 3.3, minPct: 77, maxPctExclusive: 80, label: "Good", isPass: true },
        { letter: "B", points: 3.0, minPct: 73, maxPctExclusive: 77, label: "Good", isPass: true },
        { letter: "B-", points: 2.7, minPct: 70, maxPctExclusive: 73, label: "Good", isPass: true },
        { letter: "C+", points: 2.3, minPct: 67, maxPctExclusive: 70, label: "Adequate", isPass: true },
        { letter: "C", points: 2.0, minPct: 63, maxPctExclusive: 67, label: "Adequate", isPass: true },
        { letter: "C-", points: 1.7, minPct: 60, maxPctExclusive: 63, label: "Adequate", isPass: true },
        { letter: "D+", points: 1.3, minPct: 57, maxPctExclusive: 60, label: "Marginal", isPass: true },
        { letter: "D", points: 1.0, minPct: 53, maxPctExclusive: 57, label: "Marginal", isPass: true },
        { letter: "D-", points: 0.7, minPct: 50, maxPctExclusive: 53, label: "Marginal", isPass: true },
        { letter: "F", points: 0.0, minPct: 0, maxPctExclusive: 50, label: "Inadequate / Fail", isPass: false }
      ],
      cgpaToPct: {
        supported: false,
        status: "unavailable",
        formulaLabel: "Course-Level Conversion Only",
        method: "UofT calculates GPA from each course's letter/percentage grade rather than converting a cumulative GPA directly back to a percentage.",
        unavailableReason: "University of Toronto does not publish an official reverse formula from cumulative 4.00 GPA to a single percentage average. Use individual course percentages when computing averages."
      },
      pctToCgpa: {
        supported: true,
        status: "official",
        formulaLabel: "UofT Official Grading Scale Table",
        method: "Maps a single-course percentage mark to UofT's published 4.00 grade point.",
        convert: function (pct) {
          var p = POLICIES.find(function (x) { return x.id === "ca-uoft"; });
          var band = findBandByPct(p.grades, pct);
          if (!band) return null;
          return {
            cgpa: band.points,
            letter: band.letter,
            label: band.label,
            note: "Official UofT single-course mapping (" + band.letter + " = " + band.points.toFixed(1) + "). Note: cumulative GPA must be computed course by course, not from an overall percentage average."
          };
        }
      }
    },
    {
      id: "ca-mcgill",
      countryId: "canada",
      name: "McGill University (Undergraduate 4.00 Scale)",
      shortName: "McGill 4.00",
      scale: 4.0,
      scaleLabel: "4.00",
      gradingType: "Absolute",
      status: "official",
      statusLabel: "Official Scale",
      sourceNote: "Official McGill undergraduate 4.00 scale: A (85–100%) = 4.0, A- (80–84%) = 3.7, B+ (75–79%) = 3.3, B (70–74%) = 3.0, B- (65–69%) = 2.7, C+ (60–64%) = 2.3, C (55–59%) = 2.0, D (50–54%) = 1.0, F (0–49%) = 0.0.",
      repeatPolicy: "Under McGill policy, repeated courses and graduate pass thresholds (65%+) differ from undergraduate minimums. Consult McGill eCalendar.",
      grades: [
        { letter: "A", points: 4.0, minPct: 85, maxPct: 100, label: "Excellent", isPass: true },
        { letter: "A-", points: 3.7, minPct: 80, maxPctExclusive: 85, label: "Very Good", isPass: true },
        { letter: "B+", points: 3.3, minPct: 75, maxPctExclusive: 80, label: "Good", isPass: true },
        { letter: "B", points: 3.0, minPct: 70, maxPctExclusive: 75, label: "Good", isPass: true },
        { letter: "B-", points: 2.7, minPct: 65, maxPctExclusive: 70, label: "Satisfactory", isPass: true },
        { letter: "C+", points: 2.3, minPct: 60, maxPctExclusive: 65, label: "Satisfactory", isPass: true },
        { letter: "C", points: 2.0, minPct: 55, maxPctExclusive: 60, label: "Pass", isPass: true },
        { letter: "D", points: 1.0, minPct: 50, maxPctExclusive: 55, label: "Conditional Pass", isPass: true },
        { letter: "F", points: 0.0, minPct: 0, maxPctExclusive: 50, label: "Fail", isPass: false }
      ],
      cgpaToPct: {
        supported: false,
        status: "unavailable",
        formulaLabel: "No Official Reverse Formula",
        method: "McGill reports official GPAs on the 4.00 scale and does not define a single mathematical inverse formula to percentage.",
        unavailableReason: "McGill University does not publish a fixed CGPA-to-percentage conversion formula. Each band spans a percentage range (e.g., A covers 85–100%)."
      },
      pctToCgpa: {
        supported: true,
        status: "official",
        formulaLabel: "McGill Undergraduate Grade Table",
        method: "Maps a single-course undergraduate percentage mark to McGill's 4.00 grade point.",
        convert: function (pct) {
          var p = POLICIES.find(function (x) { return x.id === "ca-mcgill"; });
          var band = findBandByPct(p.grades, pct);
          if (!band) return null;
          return {
            cgpa: band.points,
            letter: band.letter,
            label: band.label,
            note: "Official McGill undergraduate course mapping (" + band.letter + " = " + band.points.toFixed(1) + "). Graduate programs require 65% (B-) or higher to pass."
          };
        }
      }
    },

    // ================= BANGLADESH =================
    {
      id: "bd-ugc",
      countryId: "bangladesh",
      name: "Bangladesh UGC Uniform Grading System (4.00)",
      shortName: "BD UGC 4.00",
      scale: 4.0,
      scaleLabel: "4.00",
      gradingType: "Absolute",
      status: "official",
      statusLabel: "Official UGC Policy",
      sourceNote: "Official University Grants Commission (UGC) of Bangladesh uniform 4.00 grading table (80%+ = A+ 4.00 down to <40% = F 0.00). Minimum pass grade is D (2.00).",
      repeatPolicy: "Check your university's examination ordinance for retake/improvement credit rules (some private universities use slight variations).",
      grades: BD_UGC_GRADES,
      cgpaToPct: {
        supported: true,
        status: "estimated",
        formulaLabel: "Percentage = (CGPA / 4.00) × 100",
        method: "Linear proportional estimate. UGC grades map discrete 5% mark brackets rather than a single linear equation.",
        convert: function (cgpa) {
          return {
            percentage: round2((cgpa / 4.0) * 100),
            note: "Proportional estimate only. Under UGC Bangladesh, a 4.00 (A+) represents 80%–100%, so linear scaling can overstate percentage equivalents."
          };
        }
      },
      pctToCgpa: {
        supported: true,
        status: "official",
        formulaLabel: "UGC Bangladesh Official Grade Table",
        method: "Maps a percentage mark directly to the UGC uniform letter-grade and grade-point table.",
        convert: function (pct) {
          var band = findBandByPct(BD_UGC_GRADES, pct);
          if (!band) return null;
          return {
            cgpa: band.points,
            letter: band.letter,
            label: band.label,
            note: "Official UGC Bangladesh single-course bracket (" + band.letter + " = " + band.points.toFixed(2) + ")."
          };
        }
      }
    },

    // ================= AUSTRALIA =================
    {
      id: "au-7point",
      countryId: "australia",
      name: "Australia 7-Point GPA Scale (UQ / Griffith Standard)",
      shortName: "Australia 7.0",
      scale: 7.0,
      scaleLabel: "7.00",
      gradingType: "Absolute (7-Point)",
      status: "official",
      statusLabel: "Standard 7-Point Scale",
      sourceNote: "Standard Australian 7-point GPA scale: HD (85–100%) = 7, D (75–84%) = 6, C (65–74%) = 5, P (50–64%) = 4, F (0–49%) = 0. Some institutions (e.g., ANU) set HD at 80%+ or assign non-zero fail tiers (1–3).",
      repeatPolicy: "Not all Australian universities use the 7-point scale (several use a 4.0 scale or WAM). Always confirm with your university handbook.",
      grades: [
        { letter: "HD", points: 7, minPct: 85, maxPct: 100, label: "High Distinction", isPass: true },
        { letter: "D", points: 6, minPct: 75, maxPctExclusive: 85, label: "Distinction", isPass: true },
        { letter: "C", points: 5, minPct: 65, maxPctExclusive: 75, label: "Credit", isPass: true },
        { letter: "P", points: 4, minPct: 50, maxPctExclusive: 65, label: "Pass", isPass: true },
        { letter: "F", points: 0, minPct: 0, maxPctExclusive: 50, label: "Fail", isPass: false }
      ],
      cgpaToPct: {
        supported: false,
        status: "unavailable",
        formulaLabel: "No Fixed Reverse Formula",
        method: "Because Pass (4) spans 50–64% and HD (7) spans 85–100%, a 7-point GPA does not convert linearly back to a Weighted Average Mark (WAM).",
        unavailableReason: "Australian universities track WAM (percentage average) directly from unit marks and do not define a universal inverse formula from a 7-point GPA."
      },
      pctToCgpa: {
        supported: true,
        status: "official",
        formulaLabel: "Standard 7-Point Grade Band Table",
        method: "Maps a unit percentage score to standard HD/D/C/P/F grade points (85/75/65/50 thresholds).",
        convert: function (pct) {
          var p = POLICIES.find(function (x) { return x.id === "au-7point"; });
          var band = findBandByPct(p.grades, pct);
          if (!band) return null;
          return {
            cgpa: band.points,
            letter: band.letter,
            label: band.label,
            note: "Standard 7-point single-unit grade (" + band.letter + " = " + band.points + "/7). Note: some institutions like ANU award HD from 80%."
          };
        }
      }
    },

    // ================= UNITED ARAB EMIRATES =================
    {
      id: "ae-uaeu",
      countryId: "united-arab-emirates",
      name: "United Arab Emirates University — UAEU (4.00 Scale)",
      shortName: "UAEU 4.00",
      scale: 4.0,
      scaleLabel: "4.00",
      gradingType: "Absolute",
      status: "official",
      statusLabel: "Official Scale",
      sourceNote: "Official UAEU undergraduate scale: A (90–100%) = 4.00, A- (87–89%) = 3.70, B+ (84–86%) = 3.30, B (80–83%) = 3.00, down to D (60–63%) = 1.00 and F (<60%) = 0.00.",
      repeatPolicy: "Undergraduate students generally need at least 2.00 CGPA to remain in good standing and graduate. Confirm repeat rules with UAEU registrar.",
      grades: [
        { letter: "A", points: 4.00, minPct: 90, maxPct: 100, label: "Excellent", isPass: true },
        { letter: "A-", points: 3.70, minPct: 87, maxPctExclusive: 90, label: "Excellent", isPass: true },
        { letter: "B+", points: 3.30, minPct: 84, maxPctExclusive: 87, label: "Very Good", isPass: true },
        { letter: "B", points: 3.00, minPct: 80, maxPctExclusive: 84, label: "Very Good", isPass: true },
        { letter: "B-", points: 2.70, minPct: 77, maxPctExclusive: 80, label: "Very Good", isPass: true },
        { letter: "C+", points: 2.30, minPct: 74, maxPctExclusive: 77, label: "Good", isPass: true },
        { letter: "C", points: 2.00, minPct: 70, maxPctExclusive: 74, label: "Good", isPass: true },
        { letter: "C-", points: 1.70, minPct: 67, maxPctExclusive: 70, label: "Good", isPass: true },
        { letter: "D+", points: 1.30, minPct: 64, maxPctExclusive: 67, label: "Pass", isPass: true },
        { letter: "D", points: 1.00, minPct: 60, maxPctExclusive: 64, label: "Pass", isPass: true },
        { letter: "F", points: 0.00, minPct: 0, maxPctExclusive: 60, label: "Fail", isPass: false }
      ],
      cgpaToPct: {
        supported: true,
        status: "estimated",
        formulaLabel: "Percentage = (CGPA / 4.00) × 100",
        method: "Proportional estimate only; UAEU evaluates transcripts directly on the 4.00 scale.",
        convert: function (cgpa) {
          return {
            percentage: round2((cgpa / 4.0) * 100),
            note: "Indicative proportional estimate. Check with the UAEU registrar if an official percentage equivalency is required."
          };
        }
      },
      pctToCgpa: {
        supported: true,
        status: "official",
        formulaLabel: "UAEU Official Grade Table",
        method: "Maps a single-course percentage score to UAEU's published 4.00 quality points.",
        convert: function (pct) {
          var p = POLICIES.find(function (x) { return x.id === "ae-uaeu"; });
          var band = findBandByPct(p.grades, pct);
          if (!band) return null;
          return {
            cgpa: band.points,
            letter: band.letter,
            label: band.label,
            note: "Official UAEU single-course mapping (" + band.letter + " = " + band.points.toFixed(2) + ")."
          };
        }
      }
    },
    {
      id: "ae-ku",
      countryId: "united-arab-emirates",
      name: "Khalifa University (4.00 Scale)",
      shortName: "Khalifa Univ. 4.00",
      scale: 4.0,
      scaleLabel: "4.00",
      gradingType: "Letter-Grade 4.00",
      status: "official",
      statusLabel: "Official Scale",
      sourceNote: "Khalifa University undergraduate quality-point scale: A=4.00, A-=3.70, B+=3.30, B=3.00, B-=2.70, C+=2.30, C=2.00, C-=1.70, D=1.00, F/WF/XF=0.00. Course percentage cutoffs are defined in individual syllabi.",
      repeatPolicy: "Confirm repeated-course replacement and WF/XF handling in the Khalifa University Academic Catalog.",
      grades: [
        { letter: "A", points: 4.00, label: "Excellent", isPass: true },
        { letter: "A-", points: 3.70, label: "Very Good", isPass: true },
        { letter: "B+", points: 3.30, label: "Good / Very Good", isPass: true },
        { letter: "B", points: 3.00, label: "Good", isPass: true },
        { letter: "B-", points: 2.70, label: "Satisfactory", isPass: true },
        { letter: "C+", points: 2.30, label: "Satisfactory", isPass: true },
        { letter: "C", points: 2.00, label: "Satisfactory / Pass", isPass: true },
        { letter: "C-", points: 1.70, label: "Less Than Satisfactory", isPass: true },
        { letter: "D", points: 1.00, label: "Minimum Pass", isPass: true },
        { letter: "F / WF / XF", points: 0.00, label: "Fail", isPass: false }
      ],
      cgpaToPct: {
        supported: false,
        status: "unavailable",
        formulaLabel: "Not Published",
        method: "Khalifa University does not publish a fixed university-wide CGPA-to-percentage conversion formula.",
        unavailableReason: "No official CGPA-to-percentage conversion formula is published by Khalifa University."
      },
      pctToCgpa: {
        supported: false,
        status: "unavailable",
        formulaLabel: "Syllabus-Dependent",
        method: "Exact percentage boundaries are determined per course syllabus rather than a single fixed catalog table.",
        unavailableReason: "Khalifa University does not publish one fixed percentage-to-letter table for all courses."
      }
    },

    // ================= SAUDI ARABIA =================
    {
      id: "sa-ksu-5",
      countryId: "saudi-arabia",
      name: "King Saud University / Standard Saudi 5.00 Scale",
      shortName: "Saudi / KSU 5.00",
      scale: 5.0,
      scaleLabel: "5.00",
      gradingType: "Absolute (5.00)",
      status: "official",
      statusLabel: "Official 5.00 Scale",
      sourceNote: "Official 5.00 undergraduate scale used by KSU and most Saudi public universities. IMPORTANT: A failing grade (F, below 60%) carries 1.00 quality point — NOT 0.00.",
      repeatPolicy: "Minimum passing course grade is D (60%, 2.00 points). Minimum cumulative GPA for graduation is typically 2.00 / 5.00. Confirm retake rules with your university deanship.",
      grades: [
        { letter: "A+", points: 5.00, minPct: 95, maxPct: 100, label: "Exceptional", isPass: true },
        { letter: "A", points: 4.75, minPct: 90, maxPctExclusive: 95, label: "Excellent", isPass: true },
        { letter: "B+", points: 4.50, minPct: 85, maxPctExclusive: 90, label: "Superior", isPass: true },
        { letter: "B", points: 4.00, minPct: 80, maxPctExclusive: 85, label: "Very Good", isPass: true },
        { letter: "C+", points: 3.50, minPct: 75, maxPctExclusive: 80, label: "Above Average", isPass: true },
        { letter: "C", points: 3.00, minPct: 70, maxPctExclusive: 75, label: "Good", isPass: true },
        { letter: "D+", points: 2.50, minPct: 65, maxPctExclusive: 70, label: "High Pass", isPass: true },
        { letter: "D", points: 2.00, minPct: 60, maxPctExclusive: 65, label: "Pass", isPass: true },
        { letter: "F", points: 1.00, minPct: 0, maxPctExclusive: 60, label: "Fail (counts as 1.00)", isPass: false }
      ],
      cgpaToPct: {
        supported: true,
        status: "estimated",
        formulaLabel: "Percentage = (GPA / 5.00) × 100",
        method: "Linear proportional estimate. Official Saudi grade points are non-linear (F starts at 1.00 rather than 0.00).",
        convert: function (cgpa) {
          return {
            percentage: round2((cgpa / 5.0) * 100),
            note: "Linear estimate only. Because KSU's 5.00 scale assigns 1.00 to F (<60%) and 4.00 to B (80–84%), linear scaling is only a rough approximation."
          };
        }
      },
      pctToCgpa: {
        supported: true,
        status: "official",
        formulaLabel: "KSU / Saudi 5.00 Official Table",
        method: "Maps a single-course percentage mark to the official Saudi 5.00 grade point (including F = 1.00).",
        convert: function (pct) {
          var p = POLICIES.find(function (x) { return x.id === "sa-ksu-5"; });
          var band = findBandByPct(p.grades, pct);
          if (!band) return null;
          return {
            cgpa: band.points,
            letter: band.letter,
            label: band.label,
            note: "Official Saudi 5.00 single-course mapping (" + band.letter + " = " + band.points.toFixed(2) + " / 5.00)."
          };
        }
      }
    },

    // ================= MALAYSIA =================
    {
      id: "my-um",
      countryId: "malaysia",
      name: "Universiti Malaya — UM (4.00 Scale)",
      shortName: "Univ. Malaya 4.00",
      scale: 4.0,
      scaleLabel: "4.00",
      gradingType: "Absolute",
      status: "official",
      statusLabel: "Official Scale",
      sourceNote: "Official Universiti Malaya grading scheme using .70 / .30 steps (A-=3.70, B+=3.30, B-=2.70, C+=2.30, C=2.00 pass minimum). Grades of C- (1.70) or lower fail graduation requirements.",
      repeatPolicy: "Courses graded C- or below generally require repeating to meet graduation requirements. Check UM Academic Administration rules.",
      grades: [
        { letter: "A+", points: 4.00, minPct: 90, maxPct: 100, label: "High Distinction", isPass: true },
        { letter: "A", points: 4.00, minPct: 80, maxPctExclusive: 90, label: "Distinction", isPass: true },
        { letter: "A-", points: 3.70, minPct: 75, maxPctExclusive: 80, label: "Distinction", isPass: true },
        { letter: "B+", points: 3.30, minPct: 70, maxPctExclusive: 75, label: "Good", isPass: true },
        { letter: "B", points: 3.00, minPct: 65, maxPctExclusive: 70, label: "Good", isPass: true },
        { letter: "B-", points: 2.70, minPct: 60, maxPctExclusive: 65, label: "Good", isPass: true },
        { letter: "C+", points: 2.30, minPct: 55, maxPctExclusive: 60, label: "Pass", isPass: true },
        { letter: "C", points: 2.00, minPct: 50, maxPctExclusive: 55, label: "Pass", isPass: true },
        { letter: "C-", points: 1.70, minPct: 45, maxPctExclusive: 50, label: "Fail (Below Req.)", isPass: false },
        { letter: "D+", points: 1.30, minPct: 40, maxPctExclusive: 45, label: "Fail", isPass: false },
        { letter: "D", points: 1.00, minPct: 35, maxPctExclusive: 40, label: "Fail", isPass: false },
        { letter: "F", points: 0.00, minPct: 0, maxPctExclusive: 35, label: "Fail", isPass: false }
      ],
      cgpaToPct: {
        supported: true,
        status: "estimated",
        formulaLabel: "Percentage = (CGPA / 4.00) × 100",
        method: "Linear proportional estimate only. UM awards discrete mark-to-grade bands (80%+ = 4.00).",
        convert: function (cgpa) {
          return {
            percentage: round2((cgpa / 4.0) * 100),
            note: "Proportional estimate only. At UM, 80%–100% already earns a 4.00 grade point."
          };
        }
      },
      pctToCgpa: {
        supported: true,
        status: "official",
        formulaLabel: "Universiti Malaya Official Grade Table",
        method: "Maps a single-course percentage mark to UM's published 4.00 grade point.",
        convert: function (pct) {
          var p = POLICIES.find(function (x) { return x.id === "my-um"; });
          var band = findBandByPct(p.grades, pct);
          if (!band) return null;
          return {
            cgpa: band.points,
            letter: band.letter,
            label: band.label,
            note: "Official UM single-course mapping (" + band.letter + " = " + band.points.toFixed(2) + ")."
          };
        }
      }
    },
    {
      id: "my-uitm",
      countryId: "malaysia",
      name: "UiTM — Universiti Teknologi MARA (4.00 Scale)",
      shortName: "UiTM 4.00",
      scale: 4.0,
      scaleLabel: "4.00",
      gradingType: "Absolute",
      status: "official",
      statusLabel: "Official Scale",
      sourceNote: "Official UiTM grading scheme using .67 / .33 steps (A-=3.67, B+=3.33, B-=2.67, C+=2.33, C=2.00 pass minimum) and including grade E (0.67).",
      repeatPolicy: "Grades below C (50%) are failing at UiTM. Check UiTM Academic Regulations for repeat policies.",
      grades: [
        { letter: "A+", points: 4.00, minPct: 90, maxPct: 100, label: "Pass", isPass: true },
        { letter: "A", points: 4.00, minPct: 80, maxPctExclusive: 90, label: "Pass", isPass: true },
        { letter: "A-", points: 3.67, minPct: 75, maxPctExclusive: 80, label: "Pass", isPass: true },
        { letter: "B+", points: 3.33, minPct: 70, maxPctExclusive: 75, label: "Pass", isPass: true },
        { letter: "B", points: 3.00, minPct: 65, maxPctExclusive: 70, label: "Pass", isPass: true },
        { letter: "B-", points: 2.67, minPct: 60, maxPctExclusive: 65, label: "Pass", isPass: true },
        { letter: "C+", points: 2.33, minPct: 55, maxPctExclusive: 60, label: "Pass", isPass: true },
        { letter: "C", points: 2.00, minPct: 50, maxPctExclusive: 55, label: "Pass", isPass: true },
        { letter: "C-", points: 1.67, minPct: 47, maxPctExclusive: 50, label: "Fail", isPass: false },
        { letter: "D+", points: 1.33, minPct: 44, maxPctExclusive: 47, label: "Fail", isPass: false },
        { letter: "D", points: 1.00, minPct: 40, maxPctExclusive: 44, label: "Fail", isPass: false },
        { letter: "E", points: 0.67, minPct: 30, maxPctExclusive: 40, label: "Fail", isPass: false },
        { letter: "F", points: 0.00, minPct: 0, maxPctExclusive: 30, label: "Fail", isPass: false }
      ],
      cgpaToPct: {
        supported: true,
        status: "estimated",
        formulaLabel: "Percentage = (CGPA / 4.00) × 100",
        method: "Linear proportional estimate only; UiTM uses discrete percentage bands (80%+ = 4.00).",
        convert: function (cgpa) {
          return {
            percentage: round2((cgpa / 4.0) * 100),
            note: "Proportional estimate only. Official UiTM evaluation uses course-level grade points."
          };
        }
      },
      pctToCgpa: {
        supported: true,
        status: "official",
        formulaLabel: "UiTM Official Grade Table",
        method: "Maps a single-course percentage mark to UiTM's published 4.00 grade point.",
        convert: function (pct) {
          var p = POLICIES.find(function (x) { return x.id === "my-uitm"; });
          var band = findBandByPct(p.grades, pct);
          if (!band) return null;
          return {
            cgpa: band.points,
            letter: band.letter,
            label: band.label,
            note: "Official UiTM single-course mapping (" + band.letter + " = " + band.points.toFixed(2) + ")."
          };
        }
      }
    },

    // ================= GENERAL / CUSTOM REFERENCE =================
    {
      id: "gen-4",
      countryId: "general",
      name: "General 4.00 Scale (Linear Reference)",
      shortName: "General 4.00",
      scale: 4.0,
      scaleLabel: "4.00",
      gradingType: "Reference",
      status: "estimated",
      statusLabel: "Estimated Reference",
      sourceNote: "General-purpose 4.00 reference scale for quick estimates when your university is not listed. Not tied to any specific institution.",
      repeatPolicy: "Institutional repeat, failed, and excluded course rules always override a general scale.",
      grades: US_PM_GRADES,
      cgpaToPct: {
        supported: true,
        status: "estimated",
        formulaLabel: "Percentage = (CGPA / 4.00) × 100",
        method: "Documented linear proportional formula for general reference only.",
        convert: function (cgpa) {
          return { percentage: round2((cgpa / 4.0) * 100), note: "General linear estimate only. Check your university's official conversion policy." };
        }
      },
      pctToCgpa: {
        supported: true,
        status: "estimated",
        formulaLabel: "CGPA = (Percentage / 100) × 4.00",
        method: "Linear proportional estimate for general reference only.",
        convert: function (pct) {
          return { cgpa: round2((pct / 100) * 4.0), note: "General linear estimate only. Always verify against your university's grading table." };
        }
      }
    },
    {
      id: "gen-5",
      countryId: "general",
      name: "General 5.00 Scale (Linear Reference)",
      shortName: "General 5.00",
      scale: 5.0,
      scaleLabel: "5.00",
      gradingType: "Reference",
      status: "estimated",
      statusLabel: "Estimated Reference",
      sourceNote: "General-purpose 5.00 linear reference scale. Note: Saudi universities use a non-linear 5.00 table where F = 1.00 — select Saudi Arabia instead for that policy.",
      repeatPolicy: "Check your institution's official policy for failing, repeated, and transfer credits.",
      grades: [
        { letter: "A", points: 5.0, label: "Excellent", isPass: true },
        { letter: "B", points: 4.0, label: "Very Good", isPass: true },
        { letter: "C", points: 3.0, label: "Good", isPass: true },
        { letter: "D", points: 2.0, label: "Pass", isPass: true },
        { letter: "E", points: 1.0, label: "Marginal / Conditional", isPass: false },
        { letter: "F", points: 0.0, label: "Fail", isPass: false }
      ],
      cgpaToPct: {
        supported: true,
        status: "estimated",
        formulaLabel: "Percentage = (CGPA / 5.00) × 100",
        method: "Linear proportional formula for general reference only.",
        convert: function (cgpa) {
          return { percentage: round2((cgpa / 5.0) * 100), note: "General linear estimate only." };
        }
      },
      pctToCgpa: {
        supported: true,
        status: "estimated",
        formulaLabel: "CGPA = (Percentage / 100) × 5.00",
        method: "Linear proportional estimate for general reference only.",
        convert: function (pct) {
          return { cgpa: round2((pct / 100) * 5.0), note: "General linear estimate only." };
        }
      }
    },
    {
      id: "gen-10",
      countryId: "general",
      name: "General 10.00 Scale (Linear Reference)",
      shortName: "General 10.00",
      scale: 10.0,
      scaleLabel: "10.00",
      gradingType: "Reference",
      status: "estimated",
      statusLabel: "Estimated Reference",
      sourceNote: "General 10-point linear reference scale. For VTU, Mumbai University, or CBSE, select India to use their specific official formulas.",
      repeatPolicy: "Check your institution's official conversion circular before submitting percentages on applications.",
      grades: [
        { letter: "O", points: 10, label: "Outstanding", isPass: true },
        { letter: "A+", points: 9, label: "Excellent", isPass: true },
        { letter: "A", points: 8, label: "Very Good", isPass: true },
        { letter: "B+", points: 7, label: "Good", isPass: true },
        { letter: "B", points: 6, label: "Above Average", isPass: true },
        { letter: "C", points: 5, label: "Average", isPass: true },
        { letter: "P", points: 4, label: "Pass", isPass: true },
        { letter: "F", points: 0, label: "Fail", isPass: false }
      ],
      cgpaToPct: {
        supported: true,
        status: "estimated",
        formulaLabel: "Percentage = (CGPA / 10.00) × 100",
        method: "Linear proportional estimate (equivalent to CGPA × 10). Not official for all universities.",
        convert: function (cgpa) {
          return { percentage: round2((cgpa / 10.0) * 100), note: "General linear estimate (CGPA × 10). Verify your university's specific circular." };
        }
      },
      pctToCgpa: {
        supported: true,
        status: "estimated",
        formulaLabel: "CGPA = (Percentage / 100) × 10.00",
        method: "Linear proportional estimate for general reference only.",
        convert: function (pct) {
          return { cgpa: round2((pct / 100) * 10.0), note: "General linear estimate only (Percentage ÷ 10)." };
        }
      }
    }
  ];

  function getCountryById(id) {
    for (var i = 0; i < COUNTRIES.length; i++) {
      if (COUNTRIES[i].id === id) return COUNTRIES[i];
    }
    return null;
  }

  function getPoliciesByCountry(countryId) {
    return POLICIES.filter(function (p) {
      return p.countryId === countryId;
    });
  }

  function getPolicyById(id) {
    for (var i = 0; i < POLICIES.length; i++) {
      if (POLICIES[i].id === id) return POLICIES[i];
    }
    return null;
  }

  global.GRADING_DATA = {
    COUNTRIES: COUNTRIES,
    POLICIES: POLICIES,
    getCountryById: getCountryById,
    getPoliciesByCountry: getPoliciesByCountry,
    getPolicyById: getPolicyById
  };
})(window);
