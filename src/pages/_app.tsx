import "@/styles/globals.css";
import Script from 'next/script'
import type { AppProps } from "next/app";
import { useRouter } from "next/router";
import { useEffect } from "react";
import { ThemeProvider } from "@/contexts/ThemeProvider";
import { CookieConsent } from "@/components/CookieConsent";
import { Toaster } from "@/components/ui/toaster";
import {
  getMetaPixelIds,
  metaPixelBootstrap,
  metaPixelNoscriptSrc,
  trackMeta,
} from "@/lib/metaPixel";
import { isHiddenInternalPath } from "@/lib/hiddenTeslaCalc";

const META_PIXEL_IDS = getMetaPixelIds();

export default function App({ Component, pageProps }: AppProps) {
  const router = useRouter();
  const hideTracking = isHiddenInternalPath(router.asPath) || isHiddenInternalPath(router.pathname);

  // Track clicks on any tel: link as GA4 "contact_phone" (imported to Google Ads)
  // and as a Meta Pixel Contact event. Both are guarded so a missing script cannot throw.
  useEffect(() => {
    if (hideTracking) return;
    const onClick = (e: MouseEvent) => {
      const target = e.target as Element | null;
      const link = target?.closest?.('a[href^="tel:"]') as HTMLAnchorElement | null;
      if (!link) return;
      const w = window as unknown as { gtag?: (...args: unknown[]) => void };
      if (typeof w.gtag === "function") {
        w.gtag("event", "contact_phone", { link_url: link.href });
      }
      trackMeta("Contact");
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, [hideTracking]);

  // PageView on client-side navigations only. The base snippet already fires
  // PageView on the first load, and routeChangeComplete does not run then.
  useEffect(() => {
    const onRouteChange = (url: string) => {
      if (isHiddenInternalPath(url)) return;
      trackMeta("PageView");
    };
    router.events.on("routeChangeComplete", onRouteChange);
    return () => {
      router.events.off("routeChangeComplete", onRouteChange);
    };
  }, [router.events]);

  return (
    <ThemeProvider>
      {!hideTracking && (
        <>
          <Script
            src="https://www.googletagmanager.com/gtag/js?id=G-X6TG110M6V"
            strategy="afterInteractive"
          />
          <Script id="google-analytics" strategy="afterInteractive">
            {`
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              gtag('js', new Date());
              gtag('config', 'G-X6TG110M6V');
            `}
          </Script>
          <Script
            id="google-tag-manager"
            strategy="afterInteractive"
            dangerouslySetInnerHTML={{
              __html: `(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
})(window,document,'script','dataLayer','GTM-W2XG84SD');`
            }}
          />
          <Script id="meta-pixel" strategy="afterInteractive">
            {metaPixelBootstrap(META_PIXEL_IDS)}
          </Script>
          <noscript>
            {/* Plain img: the 1×1 pixel must load with JavaScript disabled, so next/image does not apply. */}
            {META_PIXEL_IDS.map((pixelId) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                key={pixelId}
                height={1}
                width={1}
                style={{ display: "none" }}
                alt=""
                src={metaPixelNoscriptSrc(pixelId)}
              />
            ))}
          </noscript>
        </>
      )}
      <Component {...pageProps} />
      {!hideTracking && <CookieConsent />}
      <Toaster />
    </ThemeProvider>
  );
}