// VIVANTIA NOVA / فيفانتيا نوفا — JSON-LD structured data.
// Replaces the Open SaaS demo schema ("Your Open SaaS App", fake offer).
// Only factually valid fields: no URL, logo URL, offer, price, rating or
// contact until the real domain and company facts are supplied (REQUIRED).
const schema = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      name: "VIVANTIA NOVA",
      alternateName: "فيفانتيا نوفا",
      slogan: "PROGRESS. CONNECTED. · نتقدم معاً",
      description:
        "A United Enterprise for a Smarter Tomorrow. Planned Saudi enterprise (2027) coordinating logistics, medical services, construction and contracts. مؤسسة متكاملة نحو مستقبل أكثر ذكاءً.",
    },
    {
      "@type": "WebSite",
      name: "VIVANTIA NOVA",
      alternateName: "فيفانتيا نوفا",
      inLanguage: ["en", "ar"],
    },
  ],
};

export function SchemaMarkup() {
  return <script type="application/ld+json">{JSON.stringify(schema)}</script>;
}
