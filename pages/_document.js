// pages/_document.js
import { Html, Head, Main, NextScript } from 'next/document';

export default function Document() {
  return (
    <Html lang="en">
      <Head>
        <link rel="icon" href="/favicon.jpg" type="image/jpg" />
        <meta name="theme-color" content="#312e81" />
        <meta name="description" content="Discover the spiritual gift God gave you with this free Scripture-based test." />
        <meta property="og:title" content="Spiritual Gifts Test" />
        <meta property="og:image" content="/favicon.jpg" />
        <meta property="og:description" content="Take the free 3-minute test and discover the spiritual gift God gave you, with a personalized guide." />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        {/* Meta Pixel lives in _app.js (single init) — do not add it here too. */}
      </Head>
      <body>
        <Main />
        <NextScript />
      </body>
    </Html>
  );
}
