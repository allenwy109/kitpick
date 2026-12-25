export function seo(route: string, title: string, description: string) {
  const url = "https://kitpick.aiotfy.com/" + route;
  const images = ["https://kitpick.aiotfy.com/og-kitpick.png"];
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
