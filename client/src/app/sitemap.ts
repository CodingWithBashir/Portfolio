import type { MetadataRoute } from "next";

const SITE = "https://codingwithbashir.is-a.dev";

export default function sitemap(): MetadataRoute.Sitemap {
  const routes = ["", "/projects", "/courses", "/certificates", "/contact"];
  return routes.map((r) => ({ url: `${SITE}${r}`, lastModified: new Date(), changeFrequency: "monthly", priority: r === "" ? 1 : 0.7 }));
}
