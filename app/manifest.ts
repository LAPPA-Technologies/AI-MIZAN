import type { MetadataRoute } from "next";

// Web app manifest: lets phones install AI-Mizan as an app (Add to Home screen).
// Arabic first, since the site opens in Arabic by default.
export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "الميزان AI-Mizan",
    short_name: "AI-Mizan",
    description:
      "القانون المغربي ببساطة: النصوص، الحاسبات والأدلة. Le droit marocain simplement : textes, simulateurs et guides.",
    lang: "ar",
    dir: "rtl",
    start_url: "/?source=app",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#ffffff",
    theme_color: "#ffffff",
    categories: ["education", "utilities", "reference"],
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" }
    ],
    shortcuts: [
      { name: "الحاسبات", short_name: "الحاسبات", url: "/simulateurs?source=app" },
      { name: "القوانين", short_name: "القوانين", url: "/laws?source=app" },
      { name: "السياقة", short_name: "السياقة", url: "/conduite?source=app" }
    ]
  };
}
