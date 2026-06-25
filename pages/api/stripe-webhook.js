import { buffer } from 'micro';
import { createClient } from '@supabase/supabase-js';
import Stripe from 'stripe';
import crypto from 'crypto';
import { BRAND } from '../../lib/brand';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

const sha256 = (s) => crypto.createHash('sha256').update(String(s).trim().toLowerCase()).digest('hex');

// Server-side (Conversions API) Purchase event, matched to the browser pixel
// via event_id = PaymentIntent id. No-op if CAPI isn't configured.
async function sendMetaPurchase(intent) {
  const token = process.env.META_CONVERSIONS_API_TOKEN;
  const pixelId = process.env.META_PIXEL_ID || BRAND.pixelId;
  if (!token || !pixelId) return;

  const md = intent.metadata || {};
  const userData = {};
  if (md.email) userData.em = [sha256(md.email)];
  if (md.fbp) userData.fbp = md.fbp;
  if (md.fbc) userData.fbc = md.fbc;

  const baseUrl = (process.env.NEXT_PUBLIC_BASE_URL || `https://${BRAND.domain}`).replace(/\/+$/, '');
  const body = {
    data: [
      {
        event_name: 'Purchase',
        event_time: Math.floor(Date.now() / 1000),
        event_id: intent.id,
        action_source: 'website',
        event_source_url: `${baseUrl}/success`,
        user_data: userData,
        custom_data: {
          currency: (intent.currency || 'eur').toUpperCase(),
          value: (intent.amount || 0) / 100,
        },
      },
    ],
  };
  if (process.env.META_TEST_EVENT_CODE) body.test_event_code = process.env.META_TEST_EVENT_CODE;

  try {
    const resp = await fetch(`https://graph.facebook.com/v21.0/${pixelId}/events?access_token=${token}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    if (!resp.ok) console.error('Meta CAPI error:', resp.status, await resp.text().catch(() => ''));
    else console.log('✅ Meta CAPI Purchase sent', intent.id);
  } catch (e) {
    console.error('Meta CAPI send failed:', e?.message || e);
  }
}

export const config = {
  api: {
    bodyParser: false,
  },
};

export default async function handler(req, res) {
  console.log('📩 Incoming Stripe webhook');

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).send('Method Not Allowed');
  }

  const sig = req.headers['stripe-signature'];
  let event;

  try {
    const rawBody = await buffer(req);
    event = stripe.webhooks.constructEvent(
      rawBody.toString(),
      sig,
      process.env.STRIPE_WEBHOOK_SECRET
    );
  } catch (err) {
    console.error('❌ Signature verification failed:', err.message);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  console.log(`✅ Stripe event received: ${event.type}`);

  // ✅ Handle subscription payments
  if (event.type === 'invoice.payment_succeeded') {
    const invoice = event.data.object;
    const subscriptionId = invoice.subscription;
    const email = invoice.customer_email || invoice.customer?.email;
    const sessionId = invoice.lines.data[0]?.metadata?.sessionId || invoice.metadata?.sessionId;

    if (!email || !subscriptionId) {
      console.error('❌ Missing email or subscriptionId in invoice');
      return res.status(400).send('Missing data');
    }

    try {
      const subscription = await stripe.subscriptions.retrieve(subscriptionId);
      const periodEnd = subscription.current_period_end;

      // ✅ Always update subscription fields
      await supabase
        .from('sessions')
        .update({
          payment_status: true,
          is_subscriber: true,
          stripe_session_id: subscriptionId,
          subscription_id: subscriptionId,
          subscription_active_until: new Date(periodEnd * 1000).toISOString(),
        })
        .eq('id', sessionId);

      console.log(`✅ Supabase session ${sessionId} updated`);

      // ✅ Check if it's a renewal (not first invoice)
      const isRenewal = invoice.billing_reason === 'subscription_cycle';
      if (isRenewal) {
        console.log(`📧 Sending renewal email to ${email}`);

        const baseUrl = process.env.NEXT_PUBLIC_URL || 'https://yourdomain.com';
        const renewLink = `${baseUrl}/success?email=${encodeURIComponent(email)}&fromRenewal=true`;

        await fetch(`${baseUrl}/api/send-renewal-email`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, link: renewLink }),
        });

        console.log('📨 Renewal email sent!');
      }

      return res.status(200).send('Subscription processed');
    } catch (err) {
      console.error('❌ Error processing invoice:', err.message);
      return res.status(500).send('Internal server error');
    }
  }

  // ✅ Handle one-time payment fallback
  if (event.type === 'payment_intent.succeeded') {
    const intent = event.data.object;
    const email = intent.metadata?.email;
    const sessionId = intent.metadata?.sessionId;

    if (!email || !sessionId) {
      console.error('❌ Missing metadata in one-time payment');
      return res.status(400).send('Missing metadata');
    }

    try {
      await supabase
        .from('sessions')
        .update({
          payment_status: true,
          stripe_session_id: intent.id,
        })
        .eq('id', sessionId);

      console.log(`✅ One-time payment updated session ${sessionId}`);

      // Server-side Purchase to Meta (deduped with the browser pixel by event_id).
      await sendMetaPurchase(intent);

      return res.status(200).send('One-time payment updated');
    } catch (err) {
      console.error('❌ Webhook error:', err.message);
      return res.status(500).send('Internal error');
    }
  }

  return res.status(200).json({ received: true });
}
