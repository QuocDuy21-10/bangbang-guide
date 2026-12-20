import type { Metadata } from "next";
import { HeroSection } from "@/components/landing/hero-section";
import { BannerCarousel } from "@/components/landing/banner-carousel";
import { TankShowcase } from "@/components/landing/tank-showcase";
import { HowToPlayPreview } from "@/components/landing/how-to-play-preview";
import { ActivitiesFeatures } from "@/components/landing/activities-features";
import { LegalSection } from "@/components/landing/legal-section";
import { JsonLd } from "@/components/seo/json-ld";
import { GAME_URL } from "@/data/game-content";
import {
  PAGE_METADATA,
  SITE_NAME,
  SITE_URL,
  absoluteUrl,
  buildPageMetadata,
} from "@/data/seo";

export const metadata: Metadata = buildPageMetadata({
  ...PAGE_METADATA.home,
  useAbsoluteTitle: true,
});

const homeJsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      name: SITE_NAME,
      url: SITE_URL,
      inLanguage: "vi",
      description: PAGE_METADATA.home.description,
    },
    {
      "@type": "VideoGame",
      name: SITE_NAME,
      url: GAME_URL,
      description: PAGE_METADATA.home.description,
      image: absoluteUrl("/images/hero-banner.jpg"),
      genre: ["Action", "Shooter", "Multiplayer"],
      gamePlatform: ["Web Browser", "Progressive Web App"],
      operatingSystem: "Any",
      inLanguage: "vi",
      isAccessibleForFree: true,
      offers: {
        "@type": "Offer",
        price: "0",
        priceCurrency: "VND",
        availability: "https://schema.org/InStock",
      },
    },
  ],
};

export default function HomePage() {
  return (
    <main>
      <JsonLd data={homeJsonLd} />
      <HeroSection />
      <BannerCarousel />
      <TankShowcase />
      <HowToPlayPreview />
      <ActivitiesFeatures />
      <LegalSection />
    </main>
  );
}
