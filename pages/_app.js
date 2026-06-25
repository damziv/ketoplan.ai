import '../styles/globals.css';
import Head from 'next/head';
import Script from 'next/script';
import { appWithTranslation } from 'next-i18next';
import { BRAND } from '../lib/brand';

function MyApp({ Component, pageProps }) {
  return (
    <>
      <Head>
        <title>{`${BRAND.name} — Spiritual Gifts Test`}</title>
        <link rel="icon" href="/favicon.jpg" />
        <meta name="theme-color" content="#312e81" />
        <meta name="description" content="Discover the spiritual gift God gave you with this free Scripture-based test." />
        <meta property="og:title" content={`${BRAND.name} — Spiritual Gifts Test`} />
        <meta property="og:description" content="Take the free 3-minute test and discover the spiritual gift God gave you." />
        <meta property="og:image" content="/favicon.jpg" />
        <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1" />
      </Head>

      {/* ✅ Hotjar Tracking */}
      <Script
        id="hotjar"
        strategy="afterInteractive"
        dangerouslySetInnerHTML={{
          __html: `(function(h,o,t,j,a,r){
              h.hj=h.hj||function(){(h.hj.q=h.hj.q||[]).push(arguments)};
              h._hjSettings={hjid:6418023,hjsv:6};
              a=o.getElementsByTagName('head')[0];
              r=o.createElement('script');r.async=1;
              r.src=t+h._hjSettings.hjid+j+h._hjSettings.hjsv;
              a.appendChild(r);
          })(window,document,'https://static.hotjar.com/c/hotjar-','.js?sv=');`,
        }}
      />

      {/* ✅ Facebook Pixel 1 */}
      <Script
        id="fb-pixel-1"
        strategy="afterInteractive"
        dangerouslySetInnerHTML={{
          __html: `
            !function(f,b,e,v,n,t,s)
            {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
            n.callMethod.apply(n,arguments):n.queue.push(arguments)};
            if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
            n.queue=[];t=b.createElement(e);t.async=!0;
            t.src=v;s=b.getElementsByTagName(e)[0];
            s.parentNode.insertBefore(t,s)}(window, document,'script',
            'https://connect.facebook.net/en_US/fbevents.js');
            fbq('init', '${BRAND.pixelId}');
            fbq('track', 'PageView');
          `,
        }}
      />

      <noscript>
        <img
          height="1"
          width="1"
          style={{ display: 'none' }}
          src={`https://www.facebook.com/tr?id=${BRAND.pixelId}&ev=PageView&noscript=1`}
        />
      </noscript>

      

      {/* ✅ Google Analytics */}
      <Script
        strategy="afterInteractive"
        src="https://www.googletagmanager.com/gtag/js?id=G-CYTN3T74B4"
      />
      <Script
        id="google-analytics"
        strategy="afterInteractive"
        dangerouslySetInnerHTML={{
          __html: `
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', 'G-CYTN3T74B4');
          `,
        }}
      />

      <Component {...pageProps} />
    </>
  );
}

export default appWithTranslation(MyApp);
