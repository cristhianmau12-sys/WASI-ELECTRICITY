"use client";

import Script from "next/script";
import { useConsent } from "@/lib/consent";

/**
 * Google Analytics 4 y píxel de Meta. Solo se cargan si sus IDs están
 * configurados (NEXT_PUBLIC_GA_ID, NEXT_PUBLIC_META_PIXEL_ID); sin IDs no se
 * descarga nada de terceros. Además hace falta que el visitante acepte en el aviso
 * de cookies (src/lib/consent.ts). Con la pista de "modo dueño" (src/lib/dueno.ts) no
 * se cuentan las visitas del propio dueño. Los eventos se envían desde `lib/analytics.ts`.
 */
const GA_ID = process.env.NEXT_PUBLIC_GA_ID;
const PIXEL_ID = process.env.NEXT_PUBLIC_META_PIXEL_ID;
const SAFE_ID = /^[A-Za-z0-9-]{4,30}$/;

export function Analytics() {
  const consent = useConsent();
  const ga = GA_ID && SAFE_ID.test(GA_ID) ? GA_ID : null;
  const pixel = PIXEL_ID && /^\d{5,20}$/.test(PIXEL_ID) ? PIXEL_ID : null;
  if (consent !== "todo") return null;
  return (
    <>
      {ga && (
        <>
          <Script src={`https://www.googletagmanager.com/gtag/js?id=${ga}`} strategy="afterInteractive" />
          <Script id="ga4" strategy="afterInteractive">
            {`if(document.cookie.split('; ').indexOf('ef_dueno=1')>-1)window['ga-disable-${ga}']=true;window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}window.gtag=gtag;gtag('js',new Date());gtag('config','${ga}',{anonymize_ip:true});`}
          </Script>
        </>
      )}
      {pixel && (
        <Script id="meta-pixel" strategy="afterInteractive">
          {`if(document.cookie.split('; ').indexOf('ef_dueno=1')<0)!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${pixel}');fbq('track','PageView');`}
        </Script>
      )}
    </>
  );
}
