import type { NextConfig } from "next";

// Demo: classic dynamic rendering (session cookie drives most pages), so Cache Components stays off.
const nextConfig: NextConfig = {
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Robots-Tag", value: "noindex, nofollow" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" }, { key: "Content-Security-Policy", value: "frame-ancestors 'self'" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
    ];
  },
  // Old krsu.kg paths → new IA (full table in docs/CONTENT_MIGRATION.md)
  async redirects() {
    return [
      { source: "/molodezh/associaciya-vypusknikov", destination: "/alumni", permanent: false },
      { source: "/obrazovanie/fakultety", destination: "/university/structure", permanent: false },
      { source: "/postupayushhim", destination: "/admissions", permanent: false },
      { source: "/postupayushhim/priemnaya-kampaniya", destination: "/admissions", permanent: false },
      { source: "/universitet/novosti", destination: "/media", permanent: false },
      { source: "/universitet/fond-celevogo-kapitala-krsu", destination: "/alumni/endowment", permanent: false },
      { source: "/universitet/kontakty-i-rekvizity", destination: "/university/contacts", permanent: false },
      { source: "/nauka-i-innovacii", destination: "/research", permanent: false },
      { source: "/mezhdunarodnaya-deyatelnost", destination: "/international", permanent: false },
      { source: "/obuchayushhimsya/kalendar-meropriyatij", destination: "/events", permanent: false },
      { source: "/obuchayushhimsya/studentu-universiteta", destination: "/students", permanent: false },
      { source: "/karta-sajta", destination: "/site-map", permanent: false },
    ];
  },
};

export default nextConfig;
