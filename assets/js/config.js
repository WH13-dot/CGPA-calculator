/**
 * Central Site Configuration
 * Update site name, domain, contact details, and navigation in one place.
 */
(function (global) {
  "use strict";

  const SITE_CONFIG = {
    name: "GradeLedger",
    tagline: "International Academic Calculator",
    domain: "https://gradeledger.example",
    year: 2026,
    contact: {
      whatsappDisplay: "03152961966",
      whatsappIntl: "+923152961966",
      whatsappDigits: "923152961966",
      whatsappMessage: "Hello, I need help with your academic calculator website.",
      get whatsappUrl() {
        return (
          "https://wa.me/" +
          this.whatsappDigits +
          "?text=" +
          encodeURIComponent(this.whatsappMessage)
        );
      },
      email: "waqashabibpeshawari@gmail.com",
      get emailUrl() {
        return "mailto:" + this.email;
      },
    },
    nav: [
      { label: "Home", href: "/", id: "home" },
      { label: "CGPA Calculator", href: "/cgpa-calculator/", id: "cgpa" },
      { label: "GPA Calculator", href: "/gpa-calculator/", id: "gpa" },
      { label: "CGPA to Percentage", href: "/cgpa-to-percentage/", id: "cgpa-pct" },
      { label: "Percentage to CGPA", href: "/percentage-to-cgpa/", id: "pct-cgpa" },
      { label: "Guides", href: "/guides/", id: "guides" },
      { label: "About Us", href: "/about/", id: "about" },
      { label: "Contact Us", href: "/contact/", id: "contact" },
    ],
    footerGuides: [
      { label: "What is CGPA?", href: "/guides/what-is-cgpa/" },
      { label: "What is GPA?", href: "/guides/what-is-gpa/" },
      { label: "What is SGPA?", href: "/guides/what-is-sgpa/" },
      { label: "GPA vs CGPA", href: "/guides/difference-between-gpa-and-cgpa/" },
      { label: "What Are Credit Hours?", href: "/guides/what-are-credit-hours/" },
      { label: "How Is CGPA Calculated?", href: "/guides/how-is-cgpa-calculated/" },
      { label: "How Is GPA Calculated?", href: "/guides/how-is-gpa-calculated/" },
      { label: "University Grading Systems", href: "/guides/university-grading-systems/" },
    ],
    footerInfo: [
      { label: "About Us", href: "/about/" },
      { label: "Contact Us", href: "/contact/" },
      { label: "Privacy Policy", href: "/privacy-policy/" },
      { label: "Terms and Conditions", href: "/terms/" },
      { label: "Disclaimer", href: "/disclaimer/" },
    ],
  };

  global.SITE_CONFIG = SITE_CONFIG;
})(window);
