import type { MetadataRoute } from "next";
import {
  PAGE_METADATA,
  SITE_LAST_MODIFIED,
  absoluteUrl,
} from "@/data/seo";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: absoluteUrl(PAGE_METADATA.home.path),
      lastModified: SITE_LAST_MODIFIED,
      changeFrequency: "weekly",
      priority: 1,
      images: [
        absoluteUrl("/images/hero-banner.jpg"),
        absoluteUrl("/images/tanks/tank-iron.png"),
        absoluteUrl("/images/tanks/tank-thunder.png"),
        absoluteUrl("/images/tanks/tank-gundam.png"),
        absoluteUrl("/images/tanks/tank-panda.png"),
      ],
    },
    {
      url: absoluteUrl(PAGE_METADATA.howToPlay.path),
      lastModified: SITE_LAST_MODIFIED,
      changeFrequency: "monthly",
      priority: 0.9,
    },
    {
      url: absoluteUrl(PAGE_METADATA.leaderboard.path),
      lastModified: SITE_LAST_MODIFIED,
      changeFrequency: "daily",
      priority: 0.8,
    },
    {
      url: absoluteUrl(PAGE_METADATA.checkin.path),
      lastModified: SITE_LAST_MODIFIED,
      changeFrequency: "daily",
      priority: 0.8,
    },
    {
      url: absoluteUrl(PAGE_METADATA.bugReport.path),
      lastModified: SITE_LAST_MODIFIED,
      changeFrequency: "daily",
      priority: 0.6,
    },
    {
      url: absoluteUrl(PAGE_METADATA.installPwa.path),
      lastModified: SITE_LAST_MODIFIED,
      changeFrequency: "monthly",
      priority: 0.8,
      images: [
        absoluteUrl("/img/step-1.webp"),
        absoluteUrl("/img/step-2.webp"),
        absoluteUrl("/img/step-3.webp"),
        absoluteUrl("/img/step-4.webp"),
      ],
    },
    {
      url: absoluteUrl(PAGE_METADATA.android.path),
      lastModified: SITE_LAST_MODIFIED,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: absoluteUrl(PAGE_METADATA.legal.path),
      lastModified: SITE_LAST_MODIFIED,
      changeFrequency: "yearly",
      priority: 0.5,
    },
    {
      url: absoluteUrl(PAGE_METADATA.login.path),
      lastModified: SITE_LAST_MODIFIED,
      changeFrequency: "monthly",
      priority: 0.5,
    },
    {
      url: absoluteUrl(PAGE_METADATA.register.path),
      lastModified: SITE_LAST_MODIFIED,
      changeFrequency: "monthly",
      priority: 0.5,
    },
  ];
}
