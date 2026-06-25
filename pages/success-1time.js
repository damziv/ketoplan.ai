// pages/success-1time.js
import { useEffect } from 'react'
import Link from 'next/link'
import { BRAND } from '../lib/brand'
import { PRICE } from '../lib/spiritualGifts'

export default function SuccessOneTime() {
  useEffect(() => {
    if (typeof window !== 'undefined' && window.fbq) {
      window.fbq('trackCustom', 'PurchaseRetarget')
      window.fbq('track', 'Purchase', { value: PRICE.value, currency: 'EUR' })
    }
  }, [])

  return (
    <div className="min-h-screen bg-gradient-to-b from-indigo-50 to-white flex items-center justify-center px-4">
      <div className="max-w-xl w-full bg-white border border-indigo-100 rounded-2xl p-8 text-center shadow">
        <span className="text-4xl">🕊️</span>
        <h1 className="text-3xl font-bold mt-3 mb-3 text-indigo-900">Thank you for your purchase! 🎉</h1>
        <p className="text-stone-700">
          Your <strong>{BRAND.product}</strong> is on the way.
          <br />Please check your inbox — if you don't see it in a few minutes, check spam too.
        </p>
        <p className="text-sm text-stone-500 mt-4">
          Didn't get it? Contact us at <a className="underline" href={`mailto:${BRAND.supportEmail}`}>{BRAND.supportEmail}</a>.
        </p>

        <Link href="/" className="inline-block mt-6 bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-full font-medium">
          Back to Home
        </Link>
      </div>
    </div>
  )
}
