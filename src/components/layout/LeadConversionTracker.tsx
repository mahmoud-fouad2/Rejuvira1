"use client";

import { useEffect } from "react";

import {
  trackContactLinkConversion,
  trackLeadConversion,
} from "@/lib/lead-conversion-tracking";

export function LeadConversionTracker({
  verifiedRequestId,
}: {
  verifiedRequestId: string | null;
}) {
  useEffect(() => {
    const handleContactClick = (event: MouseEvent) => {
      const target = event.target;
      if (!(target instanceof Element)) return;

      const anchor = target.closest<HTMLAnchorElement>("a[href]");
      if (!anchor) return;

      const href = anchor.href;
      const normalizedHref = href.toLowerCase();
      if (normalizedHref.startsWith("tel:")) {
        if (anchor.dataset.googleAdsPhoneCta === "true") return;
        trackContactLinkConversion("phone");
        return;
      }

      if (
        normalizedHref.includes("wa.me/") ||
        normalizedHref.includes("api.whatsapp.com/") ||
        normalizedHref.includes("whatsapp.com/")
      ) {
        trackContactLinkConversion("whatsapp");
      }
    };

    document.addEventListener("click", handleContactClick, true);

    // The initial document verified the receipt before rendering. Dispatch
    // without waiting for a second round trip that navigation could cancel.
    if (verifiedRequestId) {
      const tracked = trackLeadConversion({
        requestId: verifiedRequestId,
        snapDedupId: `rv_snap_${verifiedRequestId}`,
        formType: "redirect_form",
        source: "Lead form redirect",
        path: window.location.pathname,
      });
      if (tracked) {
        window.dataLayer = window.dataLayer || [];
        window.dataLayer.push({
          event: "form_success",
          form_name: "booking",
        });
      }
    }

    return () => {
      document.removeEventListener("click", handleContactClick, true);
    };
  }, [verifiedRequestId]);

  return null;
}
