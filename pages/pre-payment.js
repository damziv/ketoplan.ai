import Link from 'next/link'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/router'
import { createClient } from '@supabase/supabase-js'
import { useTranslation } from 'next-i18next'
import { serverSideTranslations } from 'next-i18next/serverSideTranslations'
import { scoreGifts, PRICE } from '../lib/spiritualGifts'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
)

export default function PrePayment() {
  const router = useRouter()
  const { t } = useTranslation(['prepayment', 'success'])
  const [primary, setPrimary] = useState(null)

  useEffect(() => {
    const init = async () => {
      const sessionId = sessionStorage.getItem('sessionId')
      if (!sessionId) { router.push('/'); return }

      if (typeof window !== 'undefined' && window.fbq) window.fbq('trackCustom', 'PrePaymentView')

      let quiz = null
      try { quiz = JSON.parse(sessionStorage.getItem('quizAnswers')) } catch {}
      if (!quiz) {
        const { data, error } = await supabase.from('sessions').select('quiz_answers').eq('id', sessionId).single()
        if (!error && data?.quiz_answers) {
          quiz = data.quiz_answers
          sessionStorage.setItem('quizAnswers', JSON.stringify(quiz))
        }
      }
      if (!quiz) return
      setPrimary(scoreGifts(quiz).primary)
    }
    init()
  }, [router])

  const giftName = primary ? t(`gifts.${primary}.name`, { ns: 'success' }) : ''
  const giftSubtitle = primary ? t(`gifts.${primary}.subtitle`, { ns: 'success' }) : ''
  const strengths = primary ? (t(`gifts.${primary}.strengths`, { ns: 'success', returnObjects: true }) || []) : []
  const lockedItems = t('lockedItems', { ns: 'prepayment', returnObjects: true }) || []

  return (
    <div className="bg-gradient-to-b from-indigo-50 to-white min-h-screen px-4 py-10">
      <div className="max-w-3xl mx-auto space-y-6">

        {/* Gift reveal */}
        <div className="bg-white border border-indigo-100 p-6 rounded-2xl shadow text-center">
          <p className="text-sm text-indigo-500 font-semibold uppercase tracking-wide">{t('primaryLabel')}</p>
          <div className="relative inline-block mt-1">
            <h1 className="text-4xl font-extrabold text-indigo-900 blur-md select-none" aria-hidden="true">{giftName}</h1>
            <span className="absolute inset-0 flex items-center justify-center text-3xl">🔒</span>
          </div>
          <p className="text-stone-600 mt-3">{giftSubtitle}</p>
          <p className="text-sm text-indigo-500 mt-3 font-medium">{t('revealNote')}</p>
        </div>

        {/* Strengths preview */}
        {strengths.length > 0 && (
          <div className="bg-white p-6 rounded-2xl shadow">
            <h3 className="text-lg font-bold text-indigo-900 mb-3">{t('strengthsTitle')}</h3>
            <ul className="space-y-2">
              {strengths.slice(0, 3).map((s, i) => (
                <li key={i} className="flex items-start gap-2 text-stone-700"><span className="text-indigo-500">✓</span><span>{s}</span></li>
              ))}
            </ul>
            <p className="italic text-stone-500 text-sm mt-4">{t('stepInfo')}</p>
          </div>
        )}

        {/* Social proof */}
        <div className="bg-indigo-900 text-white p-6 rounded-2xl text-center">
          <p className="text-2xl font-extrabold text-amber-300">{t('peopleReached.number')}</p>
          <p className="text-indigo-100">{t('peopleReached.prefix')} {t('peopleReached.suffix')}</p>
          <p className="text-sm text-indigo-200 mt-2">{t('socialProof')}</p>
        </div>

        {/* Locked guide + CTA */}
        <div className="bg-white p-6 rounded-2xl shadow">
          <h3 className="text-xl font-bold text-center text-indigo-900 mb-4">🔒 {t('lockedTitle')}</h3>
          <ul className="space-y-2 mb-6 max-w-xl mx-auto">
            {lockedItems.map((item, i) => (
              <li key={i} className="flex items-start gap-2 text-stone-700"><span className="text-amber-500">★</span><span>{item}</span></li>
            ))}
          </ul>
          <div className="text-center">
            <p className="text-lg font-semibold mb-1">{t('ctaHeadline')}</p>
            <p className="text-stone-600 mb-4">{t('priceAnchor', { anchor: PRICE.anchorDisplay, price: PRICE.display })}</p>
            <Link href="/offer">
              <span className="inline-block bg-indigo-600 text-white px-8 py-3 rounded-full font-semibold hover:bg-indigo-700 transition">
                {t('buttonCta')}
              </span>
            </Link>
          </div>
        </div>

        <div className="text-sm text-stone-600 bg-stone-100 p-4 rounded-lg text-center">
          {t('guarantee')}
        </div>
      </div>
    </div>
  )
}

export async function getStaticProps({ locale }) {
  return {
    props: {
      ...(await serverSideTranslations(locale, ['prepayment', 'success'])),
    },
  }
}
