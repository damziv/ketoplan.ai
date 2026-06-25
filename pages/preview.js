// File: /pages/preview.js
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import { useTranslation } from 'next-i18next';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import { Carousel } from 'react-responsive-carousel';
import 'react-responsive-carousel/lib/styles/carousel.min.css';

export default function PreviewPage() {
  const router = useRouter();
  const { t } = useTranslation('preview');
  const [progress, setProgress] = useState(0);

  const tips = t('tips', { returnObjects: true }) || [];

  useEffect(() => {
    const sessionId = sessionStorage.getItem('sessionId');
    if (!sessionId) router.push('/quiz/1');
  }, [router]);

  useEffect(() => {
    if (progress < 100) {
      const timer = setTimeout(() => setProgress(progress + 1), 60);
      return () => clearTimeout(timer);
    }
    router.push('/email');
  }, [progress, router]);

  const progressLabel = progress < 50 ? t('progress.analyzing') : t('progress.generating');

  return (
    <div className="min-h-screen flex flex-col items-center bg-gradient-to-b from-indigo-50 to-white p-5">
      <div className="fixed top-0 w-full bg-indigo-900 py-4 text-center text-white font-bold text-xl z-50">
        {t('topTitle')}
      </div>

      <div className="mt-20 w-full max-w-md mx-auto bg-white p-6 rounded-2xl shadow-lg">
        <span className="text-4xl block text-center mb-3">🕊️</span>
        <h2 className="text-lg font-bold text-center mb-6 text-indigo-900">{t('title')}</h2>

        <div className="mb-5 text-left">
          <div className="mb-1 flex items-center justify-between gap-3">
            <div className="text-stone-700">{progressLabel}</div>
            <span className="tabular-nums text-stone-500">{progress}%</span>
          </div>
          <div className="relative overflow-hidden rounded-full bg-stone-100 h-3">
            <div
              className="h-full rounded-full bg-indigo-500 transition-all duration-200"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        <Carousel showThumbs={false} infiniteLoop autoPlay interval={3500} showStatus={false} showArrows={false}>
          {tips.map((tip, i) => (
            <div key={i} className="bg-indigo-50 p-4 rounded-md mb-6 text-left">
              <h3 className="text-lg font-semibold text-indigo-800 mb-2">{tip.title}</h3>
              <p className="text-stone-700 text-base">{tip.text}</p>
            </div>
          ))}
        </Carousel>

        <p className="text-sm text-stone-500 text-center">{t('note')}</p>
      </div>
    </div>
  );
}

export async function getStaticProps({ locale }) {
  return {
    props: {
      ...(await serverSideTranslations(locale, ['preview'])),
    },
  };
}
