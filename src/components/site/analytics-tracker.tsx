"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

import { trackAnalyticsEvent } from "@/lib/analytics-client";

export function AnalyticsTracker() {
  const pathname = usePathname();

  useEffect(() => {
    const query = window.location.search.replace(/^\?/, "");
    const pageUrl = `${window.location.origin}${pathname}${query ? `?${query}` : ""}`;

    void trackAnalyticsEvent({
      eventType: "page_view",
      path: pathname,
      referrer: document.referrer || null,
      pageUrl,
    });
  }, [pathname]);

  return null;
}
