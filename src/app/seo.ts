import { SITE_URL } from "./geo";
export function seo(route: string, title: string, description: string) {
  const url = SITE_URL + route;
  const images = [SITE_URL + "og-kitpick.png"];
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { url, title, description, images },
    twitter: {
      card: "summary_large_image" as const,
      title,
      description,
      images,
    },
  };
}
