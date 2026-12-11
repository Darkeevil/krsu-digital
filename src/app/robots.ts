import type { MetadataRoute } from "next";
// Demo stand is closed to indexing. Production: allow public sections, disallow /admin, /api, cabinets.
export default function robots(): MetadataRoute.Robots { return { rules: [{ userAgent: "*", disallow: "/" }] }; }
