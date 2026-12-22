import type { Metadata } from "next";
import { HeroSection } from "@/components/landing/hero-section";
import { BannerCarousel } from "@/components/landing/banner-carousel";
import { TankShowcase } from "@/components/landing/tank-showcase";
import { HowToPlayPreview } from "@/components/landing/how-to-play-preview";
import { ActivitiesFeatures } from "@/components/landing/activities-features";
import { LegalSection } from "@/components/landing/legal-section";
import { AboutSection } from "@/components/landing/about-section";
import { ReviewsSection } from "@/components/landing/reviews-section";
import { FaqSection } from "@/components/landing/faq-section";
import { FAQ_ITEMS } from "@/data/faq";
import { JsonLd } from "@/components/seo/json-ld";
import { GAME_URL } from "@/data/game-content";
import { getReviews, type Reviews } from "@/lib/game-api";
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

const homeJsonLd = (reviews: Reviews | null) => ({
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      name: SITE_NAME,
      url: SITE_URL,
      alternateName: ["BangBang Flash"],
      inLanguage: "vi",
      description: PAGE_METADATA.home.description,
    },
    {
      "@type": "Organization",
      name: SITE_NAME,
      url: SITE_URL,
      logo: absoluteUrl("/icon-192.png"),
    },
    {
      "@type": "FAQPage",
      mainEntity: FAQ_ITEMS.map((f) => ({
        "@type": "Question",
        name: f.question,
        acceptedAnswer: { "@type": "Answer", text: f.answer },
      })),
    },
    {
      // Google shows no app rating for a VideoGame alone, it has to be an app too.
      "@type": ["VideoGame", "WebApplication"],
      applicationCategory: "GameApplication",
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
      ...(reviews &&
        reviews.average !== null && {
          aggregateRating: {
            "@type": "AggregateRating",
            ratingValue: reviews.average,
            ratingCount: reviews.count,
          },
        }),
    },
  ],
});

export default async function HomePage() {
  return (
    <main>
      <JsonLd data={homeJsonLd(await getReviews())} />
      <HeroSection />
      <BannerCarousel />
      <TankShowcase />
      <HowToPlayPreview />
      <ActivitiesFeatures />
      <AboutSection />
      <ReviewsSection />
      <FaqSection />
      <LegalSection />
    </main>
  );
}
