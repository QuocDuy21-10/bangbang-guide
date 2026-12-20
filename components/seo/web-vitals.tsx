"use client";

import { useReportWebVitals } from "next/web-vitals";
import { getWebVitalsEndpoint } from "@/lib/env";

type ReportWebVitalsCallback = Parameters<typeof useReportWebVitals>[0];

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
  }
}

const webVitalsEndpoint = getWebVitalsEndpoint();

const handleWebVitals: ReportWebVitalsCallback = (metric) => {
  if (process.env.NODE_ENV === "development") {
    console.info(
      `[Web Vitals] ${metric.name}: ${Math.round(metric.value)} (${metric.rating})`
    );
  }

  if (typeof window !== "undefined" && typeof window.gtag === "function") {
    window.gtag("event", metric.name, {
      value: Math.round(
        metric.name === "CLS" ? metric.value * 1000 : metric.value
      ),
      event_label: metric.id,
      non_interaction: true,
    });
  }

  if (webVitalsEndpoint) {
    const body = JSON.stringify(metric);
    if (navigator.sendBeacon) {
      navigator.sendBeacon(webVitalsEndpoint, body);
    } else {
      void fetch(webVitalsEndpoint, { body, method: "POST", keepalive: true });
    }
  }
};

export function WebVitals() {
  useReportWebVitals(handleWebVitals);
  return null;
}
