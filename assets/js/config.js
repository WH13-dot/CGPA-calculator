/**
 * ScholarScale — Centralized Site Configuration
 * Update contact details, brand name, domain, or navigation here.
 */
(function (global) {
  "use strict";

  var WHATSAPP_NUMBER_INTL = "+923152961966";
  var WHATSAPP_DIGITS = "923152961966";
  var WHATSAPP_MESSAGE = "Hello, I need help with your academic calculator website.";
  var EMAIL_ADDRESS = "waqashabibpeshawari@gmail.com";

  global.SITE_CONFIG = {
    name: "ScholarScale",
    tagline: "International Academic Calculators",
    description:
      "Transparent GPA, CGPA, and percentage conversion calculators built around documented university grading policies across 10 countries.",
    siteUrl: "https://scholarscale.example",
    year: 2026,
    contact: {
      whatsappDisplay: WHATSAPP_NUMBER_INTL,
      whatsappDigits: WHATSAPP_DIGITS,
      whatsappMessage: WHATSAPP_MESSAGE,
      whatsappUrl:
        "https://wa.me/" +
        WHATSAPP_DIGITS +
        "?text=" +
        encodeURIComponent(WHATSAPP_MESSAGE),
      email: EMAIL_ADDRESS,
      emailUrl: "mailto:" + EMAIL_ADDRESS
    },
    nav: [
      { label: "Home", href: "/" },
      { label: "CGPA Calculator", href: "/cgpa-calculator/" },
      { label: "GPA Calculator", href: "/gpa-calculator/" },
      { label: "CGPA to Percentage", href: "/cgpa-to-percentage/" },
      { label: "Percentage to CGPA", href: "/percentage-to-cgpa/" },
      { label: "Guides", href: "/guides/" },
      { label: "About Us", href: "/about/" },
      { label: "Contact Us", href: "/contact/" }
    ]
  };
})(window);
