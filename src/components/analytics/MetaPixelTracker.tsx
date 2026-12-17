"use client";

import { Suspense, useEffect, useRef } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { trackMetaEvent } from "@/lib/metaPixel";

function MetaPixelRouteObserver() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const isInitialMountRef = useRef(true);
  const search = searchParams?.toString() ?? "";

  useEffect(() => {
    if (isInitialMountRef.current) {
      isInitialMountRef.current = false;
      return;
    }

    trackMetaEvent("PageView");
  }, [pathname, search]);

  return null;
}

/**
 * Tracks client-side App Router navigation PageView events without
 * duplicating the initial PageView fired by the inline bootstrap script.
 */
export function MetaPixelTracker() {
  return (
    <Suspense fallback={null}>
      <MetaPixelRouteObserver />
    </Suspense>
  );
}
