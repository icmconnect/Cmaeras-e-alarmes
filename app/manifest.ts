import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Floredo",
    short_name: "Floredo",
    description: "Chame o Floredo por voz no celular.",
    id: "/floredo",
    start_url: "/floredo",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    lang: "pt-BR",
    background_color: "#071426",
    theme_color: "#071426",
    icons: [
      { src: "/icon", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icon", sizes: "512x512", type: "image/png", purpose: "maskable" },
      { src: "/floredo-icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any" },
    ],
  };
}
