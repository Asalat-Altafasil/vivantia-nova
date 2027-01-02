// VIVANTIA NOVA / فيفانتيا نوفا — landing content.
// Replaces the Open SaaS demo content. No fake testimonials, pricing,
// metrics, clients or licences. Activities are proposed until verified;
// contact/legal details are REQUIRED placeholders.
// NOTE: bilingual EN/AR + RTL switching is Stage 4 work (i18n layer);
// strings below carry both languages so that stage has one source.
import type { GridFeature } from "./components/FeaturesGrid";

export const features: GridFeature[] = [
  { name: "Dispatch Control · التحكم في الإرسال", description: "Shipment lifecycle from draft to delivered, with allowed transitions per role.", emoji: "🚚", href: "#features", size: "small" },
  { name: "Fleet & Drivers · الأسطول والسائقون", description: "Company vehicles and employed drivers, assigned with a full audit trail.", emoji: "🛣️", href: "#features", size: "small" },
  { name: "Documents · المستندات", description: "Private files, signed short-lived links, permission-checked access.", emoji: "🗂️", href: "#features", size: "medium" },
  { name: "Contracts Control · التحكم في العقود", description: "Obligations, milestones, approvals and renewal alerts.", emoji: "📜", href: "#features", size: "large" },
  { name: "Construction Evidence · أدلة الإنشاءات", description: "Progress, safety and handover records tied to each project.", emoji: "🏗️", href: "#features", size: "large" },
  { name: "Medical Coordination · التنسيق الطبي", description: "Restricted, coordinator-only handling within the licensed scope. No clinical services implied.", emoji: "🩺", href: "#features", size: "small" },
  { name: "Bilingual Operations · عمليات ثنائية اللغة", description: "Arabic RTL and English LTR across web and mobile.", emoji: "🌐", href: "#features", size: "small" },
  { name: "Audit & Approvals · التدقيق والاعتمادات", description: "Who did what, when — approvals as events, never silent edits.", emoji: "✅", href: "#features", size: "medium" },
  { name: "Reports · التقارير", description: "Permission-filtered reports with defined formulas and freshness.", emoji: "📈", href: "#features", size: "medium" },
];

// Principles (components/Principles.tsx), not testimonials: no invented
// proof (playbook Stage 5). Dead demo-shaped testimonials/examples
// exports removed in V19 — nothing imported them.

export const faqs = [
  { id: 1, question: "Is VIVANTIA NOVA operating today? · هل تعمل فيفانتيا نوفا اليوم؟", answer: "It is a planned Saudi enterprise for 2027. Activities, licences and contacts are proposed or REQUIRED placeholders until verified.", href: "#faq" },
  { id: 2, question: "What is VIVANTIA NOVA ONE? · ما هي فيفانتيا نوفا ون؟", answer: "A planned internal operations platform, logistics first — a prototype direction, not a deployed product or public SaaS.", href: "#faq" },
  { id: 3, question: "Does the medical division treat patients? · هل يعالج القطاع الطبي المرضى؟", answer: "No clinical, hospital or pharmacy service is implied. Medical activity is restricted to the actual approved licensed scope, once verified.", href: "#faq" },
  { id: 4, question: "How do I contact the company? · كيف أتواصل مع الشركة؟", answer: "Real contact details are REQUIRED placeholders until supplied.", href: "#faq" },
];

// V16: names are keys into footerContent.items (landingContent.ts) for
// EN/AR rendering in Footer; hrefs are the wired Stage 5 / ONE routes only.
export const footerNavigation = {
  app: [
    { name: "Our Business", href: "/divisions" },
    { name: "Logistics", href: "/logistics" },
    { name: "Medical", href: "/medical" },
    { name: "Construction", href: "/construction" },
    { name: "Contracts", href: "/contracts" },
    { name: "VIVANTIA NOVA ONE", href: "/one" },
  ],
  company: [
    { name: "About", href: "/about" },
    { name: "Contact", href: "/contact" },
    { name: "Privacy", href: "/privacy" },
    { name: "Terms", href: "/terms" },
  ],
};
