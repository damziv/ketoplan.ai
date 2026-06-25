import { useRouter } from 'next/router'
import { useEffect, useState } from 'react'
import { useTranslation } from 'next-i18next'
import { serverSideTranslations } from 'next-i18next/serverSideTranslations'
import { PRICE } from '../lib/spiritualGifts'

export default function OfferPage() {
  const router = useRouter()
  const { t } = useTranslation('offer')
  const [timeLeft, setTimeLeft] = useState(null)

  // Persist a real per-user deadline so the countdown doesn't reset on reload.
  useEffect(() => {
    const KEY = 'offerDeadline'
    let deadline = Number(localStorage.getItem(KEY))
    if (!deadline || isNaN(deadline)) {
      deadline = Date.now() + 15 * 60 * 1000
      localStorage.setItem(KEY, String(deadline))
    }
    const tick = () => setTimeLeft(Math.max(0, Math.floor((deadline - Date.now()) / 1000)))
    tick()
    const timer = setInterval(tick, 1000)
    return () => clearInterval(timer)
  }, [])

  const formatTime = (seconds) => {
    if (seconds == null) return '15:00'
    const m = Math.floor(seconds / 60)
    const s = seconds % 60
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`
  }

  const included = t('whatsIncludedItems', { returnObjects: true }) || []
  const perks = t('priceCard.perks', { returnObjects: true }) || []
  const testimonials = t('testimonials', { returnObjects: true }) || []
  const faqItems = t('faqItems', { returnObjects: true }) || []

  const buy = () => router.push('/payment/one-time')

  return (
    <div className="min-h-screen bg-gradient-to-b from-indigo-50 to-white px-4 py-10">
      {/* Countdown bar */}
      <div className="fixed top-0 left-0 right-0 z-50 bg-amber-100 border-b border-amber-300 text-amber-800 text-center py-3 flex flex-col md:flex-row items-center justify-center gap-4 px-4">
        <span className="font-medium">{t('countdownMessage', { time: formatTime(timeLeft) })}</span>
        <button onClick={buy} className="bg-indigo-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-indigo-700 transition">
          {t('getMyGuide')}
        </button>
      </div>

      <div className="max-w-3xl mx-auto pt-24 space-y-8">
        {/* Headline */}
        <div className="text-center">
          <span className="text-4xl">🎁</span>
          <h2 className="text-3xl font-extrabold text-indigo-900 mt-2">{t('discountHeadline')}</h2>
          <p className="text-stone-600 mt-2">{t('discountSubtext')}</p>
        </div>

        {/* Price card */}
        <div className="bg-white rounded-2xl border-2 border-indigo-200 shadow-xl p-8 text-center">
          <h3 className="text-xl font-bold text-indigo-900">{t('priceCard.title')}</h3>
          <p className="text-stone-500 text-sm mb-4">{t('priceCard.tagline')}</p>
          <div className="flex items-end justify-center gap-3 mb-1">
            <span className="text-stone-400 line-through text-xl">{PRICE.anchorDisplay}</span>
            <span className="text-5xl font-extrabold text-indigo-700">{PRICE.display}</span>
          </div>
          <ul className="text-left max-w-xs mx-auto my-6 space-y-2">
            {perks.map((p, i) => (
              <li key={i} className="flex items-start gap-2 text-stone-700"><span className="text-indigo-500">✓</span><span>{p}</span></li>
            ))}
          </ul>
          <button onClick={buy} className="w-full bg-indigo-600 text-white py-4 rounded-xl text-lg font-bold hover:bg-indigo-700 transition">
            {t('priceCard.cta')} — {PRICE.display}
          </button>
          <p className="text-xs text-stone-400 mt-3">{t('priceCard.secure')}</p>
        </div>

        {/* What's included */}
        <div className="bg-white rounded-2xl shadow p-6">
          <h3 className="text-xl font-bold text-center text-indigo-900 mb-1">{t('whatsIncludedTitle')}</h3>
          <p className="text-center text-stone-600 mb-5">{t('whatsIncludedSubtext')}</p>
          <ul className="space-y-3 max-w-xl mx-auto">
            {included.map((item, i) => (
              <li key={i} className="flex items-start gap-3 text-stone-700">
                <svg width="18" height="18" viewBox="0 0 18 18" className="mt-1 flex-shrink-0">
                  <circle cx="9" cy="9" r="9" fill="#6366F1" />
                  <path fillRule="evenodd" clipRule="evenodd" d="M14.6913 5.69324L7.06342 13.3211L3.93555 10.1932L5.12879 9L7.06342 10.9346L13.498 4.5L14.6913 5.69324Z" fill="white" />
                </svg>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Testimonials */}
        <div>
          <h2 className="text-2xl font-bold text-center text-indigo-900 mb-6">{t('testimonialsTitle')}</h2>
          <div className="grid md:grid-cols-3 gap-4">
            {testimonials.map((tm, i) => (
              <div key={i} className="bg-white p-5 rounded-xl shadow text-sm">
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-10 h-10 rounded-full bg-indigo-600 text-white flex items-center justify-center font-bold">
                    {tm.name?.[0]}
                  </div>
                  <p className="font-semibold text-stone-800">{tm.name}, {tm.age}</p>
                </div>
                <p className="text-amber-400 mb-1">★★★★★</p>
                <p className="italic text-stone-700">{tm.text}</p>
              </div>
            ))}
          </div>
        </div>

        {/* FAQ */}
        <div>
          <h2 className="text-2xl font-bold text-center text-indigo-900 mb-6">{t('faqTitle')}</h2>
          <div className="space-y-4 max-w-2xl mx-auto">
            {faqItems.map((faq, i) => (
              <div key={i} className="bg-white p-4 rounded-xl shadow-sm">
                <h3 className="font-semibold text-stone-800">{faq.question}</h3>
                <p className="text-sm text-stone-600 mt-1">{faq.answer}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Guarantee */}
        <div className="bg-indigo-50 border border-indigo-100 rounded-2xl p-6 text-center">
          <h3 className="font-bold text-indigo-900 mb-1">🛡️ {t('guaranteeTitle')}</h3>
          <p className="text-sm text-stone-600">{t('guaranteeText')}</p>
        </div>

        <div className="text-center pb-6">
          <button onClick={buy} className="bg-amber-400 hover:bg-amber-500 text-indigo-900 text-lg font-bold py-4 px-10 rounded-xl shadow-lg transition">
            {t('priceCard.cta')} — {PRICE.display}
          </button>
          <p className="text-xs text-stone-400 mt-3">{t('trustBadgeNote')}</p>
        </div>
      </div>
    </div>
  )
}

export async function getStaticProps({ locale }) {
  return {
    props: {
      ...(await serverSideTranslations(locale, ['offer'])),
    },
  }
}
