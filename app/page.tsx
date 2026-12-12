import { HeroSection } from "@/components/landing/hero-section";
import { BannerCarousel } from "@/components/landing/banner-carousel";
import { TankShowcase } from "@/components/landing/tank-showcase";
import { HowToPlayPreview } from "@/components/landing/how-to-play-preview";
import { ActivitiesFeatures } from "@/components/landing/activities-features";
import { LegalSection } from "@/components/landing/legal-section";

export default function HomePage() {
  return (
    <main>
      <HeroSection />
      <BannerCarousel />
      <TankShowcase />
      <HowToPlayPreview />
      <ActivitiesFeatures />
      <LegalSection />
    </main>
  );
}
