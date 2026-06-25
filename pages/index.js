import Link from 'next/link';
import { useRouter } from 'next/router';
import { useTranslation } from 'next-i18next';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import { motion } from 'framer-motion';

export default function Home() {
  const { t } = useTranslation('common');
  const router = useRouter();

  const reviews = t('reviews.list', { returnObjects: true });
  const why = t('whyUs.points', { returnObjects: true });
  const discover = t('discover.items', { returnObjects: true });

  const start = (gender) => {
    try { sessionStorage.setItem('gender', gender); } catch {}
    // router.push keeps the active locale prefix (e.g. /de/quiz/1).
    router.push('/quiz/1');
  };

  return (
    <div className="flex flex-col min-h-screen bg-white">
      {/* HERO */}
      <section className="relative flex flex-col justify-center items-center px-6 py-20 bg-gradient-to-b from-indigo-900 via-indigo-800 to-indigo-700 text-white">
        <div className="relative z-10 flex flex-col items-center text-center w-full max-w-2xl">
          <span className="text-5xl mb-4">✝️</span>
          <h1 className="text-4xl md:text-5xl font-extrabold leading-tight mb-4">
            {t('hero.titleLine1')} <span className="text-amber-300">{t('hero.titleLine2')}</span>
          </h1>
          <p className="text-lg md:text-xl text-indigo-100 mb-2">{t('hero.description')}</p>
          <p className="text-amber-200 text-sm font-medium mb-8">{t('hero.subdescription')}</p>

          <p className="text-indigo-100 font-medium mb-4">{t('hero.startPrompt')}</p>
          <div className="flex gap-5 justify-center mb-6">
            <button
              onClick={() => start('female')}
              className="flex flex-col items-center bg-white text-indigo-800 hover:bg-amber-50 p-5 rounded-2xl shadow-xl w-36 transition-transform hover:scale-105"
            >
              <span className="text-3xl mb-2">🙎‍♀️</span>
              <span className="font-bold">{t('gender.female')}</span>
            </button>
            <button
              onClick={() => start('male')}
              className="flex flex-col items-center bg-white text-indigo-800 hover:bg-amber-50 p-5 rounded-2xl shadow-xl w-36 transition-transform hover:scale-105"
            >
              <span className="text-3xl mb-2">🙎‍♂️</span>
              <span className="font-bold">{t('gender.male')}</span>
            </button>
          </div>

          <ul className="text-indigo-50 text-sm font-medium py-3 px-6 rounded-xl bg-white/10 backdrop-blur mb-3">
            <li>{t('hero.personalized')}</li>
            <li>{t('hero.noSignup')}</li>
          </ul>
          <div className="flex justify-center items-center text-amber-300 text-xl">
            ★★★★★ <span className="ml-2 text-sm text-indigo-100">{t('hero.rating')}</span>
          </div>
        </div>
      </section>

      {/* DISCOVER */}
      <section className="bg-indigo-50 text-stone-800 px-6 py-16">
        <div className="max-w-2xl mx-auto">
          <h2 className="text-2xl font-bold text-center mb-6">{t('discover.title')}</h2>
          <ul className="space-y-3 max-w-xl mx-auto">
            {discover.map((item, i) => (
              <li key={i} className="flex items-start gap-3 bg-white p-4 rounded-xl shadow-sm">
                <span className="text-indigo-600 text-xl font-bold">✓</span>
                <span>{item}</span>
              </li>
            ))}
          </ul>

          <div className="flex justify-center mt-10">
            <button
              onClick={() => start('female')}
              className="bg-indigo-600 hover:bg-indigo-700 text-white text-lg font-bold py-4 px-8 rounded-xl shadow-xl transition-transform hover:scale-105"
            >
              {t('hero.cta')}
            </button>
          </div>
        </div>

        {/* Reviews */}
        <div className="mt-16 w-full max-w-4xl mx-auto">
          <h3 className="text-lg font-bold text-center mb-6">{t('reviews.title')}</h3>
          <div className="grid md:grid-cols-3 gap-4">
            {reviews.map((review, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.15 }}
                className="bg-white p-5 rounded-xl shadow-md text-center"
              >
                <p className="text-amber-400 mb-2">★★★★★</p>
                <p className="text-stone-700 italic mb-3">{review.text}</p>
                <p className="text-sm font-semibold text-stone-800">{review.name}, {review.age}</p>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Why Us */}
        <div className="mt-16 w-full max-w-md mx-auto bg-white p-6 rounded-2xl shadow-lg">
          <h3 className="text-2xl font-bold text-center mb-6">{t('whyUs.title')}</h3>
          <ul className="space-y-3">
            {why.map((text, index) => (
              <li key={index} className="flex items-start gap-3 p-3 bg-indigo-50 rounded-md">
                <span className="text-indigo-600 text-xl font-bold">✓</span>
                <span className="text-stone-700">{text}</span>
              </li>
            ))}
          </ul>
          <div className="flex justify-center mt-8">
            <button
              onClick={() => start('female')}
              className="bg-amber-400 hover:bg-amber-500 text-indigo-900 text-lg font-bold py-3 px-8 rounded-xl shadow-lg transition-transform hover:scale-105"
            >
              {t('finalCta')}
            </button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="w-full bg-indigo-950 text-indigo-200 text-sm text-center py-6">
        <div className="container mx-auto flex flex-col md:flex-row items-center justify-center gap-4">
          <p>© {new Date().getFullYear()} {t('brand')} — {t('footer.rights')}</p>
          <div className="flex space-x-4">
            <Link href="/privacy-policy" className="hover:text-white transition">{t('footer.privacy')}</Link>
            <Link href="/terms" className="hover:text-white transition">{t('footer.terms')}</Link>
            <Link href="/cookie-policy" className="hover:text-white transition">{t('footer.cookies')}</Link>
            <Link href="/refund-policy" className="hover:text-white transition">{t('footer.refunds')}</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

export async function getStaticProps({ locale }) {
  return {
    props: {
      ...(await serverSideTranslations(locale, ['common'])),
    },
  };
}
