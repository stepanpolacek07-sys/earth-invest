import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Earth Invest — 65 % Investice & 35 % Trading",
    short_name: "Earth Invest",
    description: "Osobní správa investičního portfolia (ETF & akcie) a řízený swing trading.",
    start_url: "/",
    display: "standalone",
    background_color: "#0D1310",
    theme_color: "#0D1310",
    orientation: "portrait",
  };
}
