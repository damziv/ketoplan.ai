// File: /pages/payment/[plan].js
import { useRouter } from 'next/router';
import { useState, useEffect } from 'react';
import { loadStripe } from '@stripe/stripe-js';
import { Elements, PaymentElement, useStripe, useElements } from '@stripe/react-stripe-js';
import { useTranslation } from 'next-i18next';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import { PRICE, formatEuros } from '../../lib/spiritualGifts';

const stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLIC_KEY);

// Read a browser cookie (for Meta _fbp/_fbc → Conversions API matching).
const readCookie = (name) => {
  if (typeof document === 'undefined') return undefined;
  const m = document.cookie.match('(^|;)\\s*' + name + '\\s*=\\s*([^;]+)');
  return m ? m.pop() : undefined;
};

export default function PaymentPage() {
  const router = useRouter();
  const { t } = useTranslation('payment');
  const { plan } = router.query;

  const [step, setStep] = useState('amount'); // 'amount' | 'pay'
  const [amountCents, setAmountCents] = useState(PRICE.defaultCents);
  const [customEuro, setCustomEuro] = useState('');
  const [clientSecret, setClientSecret] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Single one-time product only.
  useEffect(() => {
    if (plan && plan !== 'one-time') router.replace('/offer');
  }, [plan, router]);

  // Fire pixel on reaching payment (once per session)
  useEffect(() => {
    if (typeof window !== 'undefined' && window.fbq) {
      if (!sessionStorage.getItem('fbq_payment_seen')) {
        window.fbq('track', 'InitiateCheckout', { content_category: 'spiritual-gifts', value: PRICE.value, currency: 'EUR' });
        window.fbq('trackCustom', 'ReachedPayment');
        sessionStorage.setItem('fbq_payment_seen', '1');
      }
    }
  }, []);

  const isPreset = PRICE.presets.some((p) => p.cents === amountCents) && !customEuro;

  const pickPreset = (cents) => {
    setCustomEuro('');
    setAmountCents(cents);
    setError('');
  };

  const onCustom = (val) => {
    setCustomEuro(val);
    const euros = parseFloat(val.replace(',', '.'));
    if (Number.isFinite(euros)) setAmountCents(Math.round(euros * 100));
    setError('');
  };

  const proceed = async () => {
    const email = sessionStorage.getItem('email');
    const sessionId = sessionStorage.getItem('sessionId');
    if (!email || !sessionId) { router.push('/email'); return; }
    if (!Number.isFinite(amountCents) || amountCents < PRICE.minCents) {
      setError(t('minNote', { min: formatEuros(PRICE.minCents) }));
      return;
    }
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/create-subscription', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email,
          sessionId,
          plan: 'one-time',
          amount: amountCents,
          fbp: readCookie('_fbp'),
          fbc: readCookie('_fbc'),
        }),
      });
      if (!res.ok) throw new Error('Failed to start payment');
      const { clientSecret } = await res.json();
      setClientSecret(clientSecret);
      setStep('pay');
    } catch (e) {
      console.error('❌', e);
      setError(t('loadingPayment'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center bg-gradient-to-b from-indigo-50 to-white p-5">
      <div className="fixed top-0 w-full bg-indigo-900 py-4 text-center text-white font-bold text-xl z-50">
        {t('topTitle')}
      </div>

      <div className="bg-white p-6 rounded-2xl shadow-md w-full max-w-md text-center mt-20">
        <h2 className="text-2xl font-bold mb-2 text-indigo-900">{t('paymentTitle')}</h2>
        <p className="mb-4 text-stone-600 text-sm">{t('paymentSubtitle')}</p>

        {step === 'amount' && (
          <div className="text-left">
            <p className="font-semibold text-stone-800 mb-1">{t('chooseAmount')}</p>
            <p className="text-stone-500 text-sm mb-4">{t('chooseSubtitle')}</p>

            <div className="grid grid-cols-3 gap-3 mb-4">
              {PRICE.presets.map((p) => {
                const active = isPreset && amountCents === p.cents;
                return (
                  <button
                    key={p.cents}
                    onClick={() => pickPreset(p.cents)}
                    className={`relative py-4 rounded-xl border-2 font-bold transition ${
                      active ? 'border-indigo-600 bg-indigo-600 text-white' : 'border-stone-200 bg-stone-50 text-stone-700 hover:border-indigo-300'
                    }`}
                  >
                    {p.cents === PRICE.defaultCents && (
                      <span className="absolute -top-2 left-1/2 -translate-x-1/2 bg-amber-400 text-indigo-900 text-[10px] font-bold px-2 py-0.5 rounded-full whitespace-nowrap">
                        {t('suggestedBadge')}
                      </span>
                    )}
                    {p.label}
                  </button>
                );
              })}
            </div>

            <label className="block text-sm text-stone-600 mb-1">{t('customLabel')}</label>
            <input
              type="number"
              min="1"
              step="0.5"
              inputMode="decimal"
              value={customEuro}
              onChange={(e) => onCustom(e.target.value)}
              placeholder="…"
              className={`w-full border-2 rounded-xl p-3 mb-2 focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                customEuro ? 'border-indigo-600' : 'border-stone-200'
              }`}
            />
            <p className="text-xs text-stone-400 mb-4">{t('minNote', { min: formatEuros(PRICE.minCents) })}</p>

            {error && <p className="text-sm text-red-500 mb-2">{error}</p>}

            <button
              onClick={proceed}
              disabled={loading || amountCents < PRICE.minCents}
              className="w-full bg-indigo-600 text-white py-3 rounded-xl font-semibold hover:bg-indigo-700 transition disabled:opacity-60"
            >
              {loading ? t('loadingPayment') : `${t('continueBtn')} · ${formatEuros(amountCents)}`}
            </button>
          </div>
        )}

        {step === 'pay' && clientSecret && (
          <>
            <p className="font-bold text-indigo-700 text-lg mb-1">{t('youArePaying', { price: formatEuros(amountCents) })}</p>
            <button
              onClick={() => setStep('amount')}
              className="text-stone-400 text-xs underline mb-3"
            >
              {t('changeAmount')}
            </button>
            <Elements stripe={stripePromise} options={{ clientSecret }}>
              <CheckoutForm amountCents={amountCents} />
            </Elements>
          </>
        )}
      </div>
    </div>
  );
}

function CheckoutForm({ amountCents }) {
  const { t } = useTranslation('payment');
  const router = useRouter();
  const stripe = useStripe();
  const elements = useElements();
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!stripe || !elements) return;
    setLoading(true);

    // Remember the real amount so /success fires Purchase with the true value.
    try { sessionStorage.setItem('purchaseValue', String(amountCents / 100)); } catch {}

    if (typeof window !== 'undefined' && window.fbq) {
      window.fbq('track', 'AddPaymentInfo', { value: amountCents / 100, currency: 'EUR' });
    }

    // Keep the locale on the post-payment page (e.g. /de/success).
    const localePrefix = router.locale && router.locale !== 'en' ? `/${router.locale}` : '';
    const { error } = await stripe.confirmPayment({
      elements,
      confirmParams: { return_url: `${window.location.origin}${localePrefix}/success` },
    });

    if (error) {
      console.error(error.message);
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col space-y-4 mt-2">
      <PaymentElement />
      <div className="flex justify-center space-x-2 mt-2">
        <img src="/images/visa.png" alt="Visa" className="h-6" />
        <img src="/images/mastercard.png" alt="Mastercard" className="h-6" />
        <img src="/images/ssl.jpeg" alt="SSL Secure" className="h-6" />
      </div>
      <p className="text-sm text-stone-500 text-center">{t('paymentNote')}</p>
      <button
        type="submit"
        disabled={!stripe || loading}
        className="bg-indigo-600 text-white py-3 px-6 rounded-xl font-semibold hover:bg-indigo-700 transition disabled:opacity-60"
      >
        {loading ? t('processing') : t('payNow', { price: formatEuros(amountCents) })}
      </button>
    </form>
  );
}

export async function getServerSideProps({ locale }) {
  return {
    props: {
      ...(await serverSideTranslations(locale, ['payment'])),
    },
  };
}
