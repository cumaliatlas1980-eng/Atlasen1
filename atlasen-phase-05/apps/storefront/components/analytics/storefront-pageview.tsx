'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useRef } from 'react';
import posthog from 'posthog-js';

export function StorefrontPageview() {
  const pathname = usePathname();
  const lastTrackedPath = useRef<string | null>(null);

  useEffect(() => {
    function trackCurrentPath(force = false) {
      if (!pathname || pathname === '/account/verify-email' || pathname === '/account/reset-password') {
        lastTrackedPath.current = pathname;
        return;
      }
      if (!force && lastTrackedPath.current === pathname) return;
      lastTrackedPath.current = pathname;
      if (!posthog.has_opted_in_capturing()) return;

      // Do not send query strings or URL fragments; they can contain personal or one-time values.
      posthog.capture('$pageview', {
        $current_url: window.location.origin + pathname,
      });
    }

    const handleConsentEnabled = () => trackCurrentPath(true);
    window.addEventListener('atlasen:analytics-consent-enabled', handleConsentEnabled);
    trackCurrentPath();

    return () => {
      window.removeEventListener('atlasen:analytics-consent-enabled', handleConsentEnabled);
    };
  }, [pathname]);

  return null;
}
