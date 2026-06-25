// pages/api/send-guide.js
// Emails the buyer their personalized Spiritual Gift guide as a PDF attachment.
// Scoring is recomputed server-side from the paid session (no trust in client).
import { createClient } from '@supabase/supabase-js';
import { Resend } from 'resend';
import { jsPDF } from 'jspdf';
import { scoreGifts } from '../../lib/spiritualGifts';

// Static JSON imports so the content is bundled (works on serverless hosts).
import enSuccess from '../../public/locales/en/success.json';
import hrSuccess from '../../public/locales/hr/success.json';
import deSuccess from '../../public/locales/de/success.json';
import plSuccess from '../../public/locales/pl/success.json';

const SUCCESS = { en: enSuccess, hr: hrSuccess, de: deSuccess, pl: plSuccess };

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

const resend = process.env.RESEND_API_KEY ? new Resend(process.env.RESEND_API_KEY) : null;

function esc(s) {
  return String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

// jsPDF standard fonts don't support smart punctuation; normalize for the PDF only.
function asciiish(s) {
  return String(s ?? '')
    .replace(/[‘’‚]/g, "'")
    .replace(/[“”„]/g, '"')
    .replace(/[–—]/g, '-')
    .replace(/…/g, '...')
    .replace(/ /g, ' ');
}

function buildPdf(gift, S, brand) {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const pageW = doc.internal.pageSize.getWidth();
  const pageH = doc.internal.pageSize.getHeight();
  const margin = 48;
  const maxW = pageW - margin * 2;
  let y = margin;

  const ensure = (h) => { if (y + h > pageH - margin) { doc.addPage(); y = margin; } };
  const text = (str, size, style, color = [40, 40, 60], gap = 6) => {
    doc.setFont('helvetica', style);
    doc.setFontSize(size);
    doc.setTextColor(...color);
    const lines = doc.splitTextToSize(asciiish(str), maxW);
    lines.forEach((ln) => { ensure(size + 4); doc.text(ln, margin, y); y += size + 4; });
    y += gap;
  };
  const heading = (str) => { ensure(28); text(str, 14, 'bold', [79, 70, 229], 4); };
  const bullets = (arr, marker = '-') => {
    doc.setFont('helvetica', 'normal'); doc.setFontSize(11); doc.setTextColor(40, 40, 60);
    arr.forEach((item) => {
      const lines = doc.splitTextToSize(asciiish(`${marker} ${item}`), maxW - 10);
      lines.forEach((ln) => { ensure(16); doc.text(ln, margin + 8, y); y += 15; });
    });
    y += 6;
  };

  // Header
  text(brand, 10, 'bold', [150, 150, 160], 2);
  text(S.primaryHeading, 11, 'normal', [120, 120, 130], 2);
  text(gift.name, 26, 'bold', [49, 46, 129], 4);
  text(gift.subtitle, 12, 'italic', [90, 90, 110], 10);

  heading(S.sections.scripture); text(gift.scripture, 12, 'italic', [70, 70, 90]);
  heading(S.sections.summary); text(gift.summary, 11, 'normal');
  heading(S.sections.strengths); bullets(gift.strengths, '*');
  heading(S.sections.growthEdges); bullets(gift.growthEdges, '!');
  heading(S.sections.howToUse); bullets(gift.howToUse);
  heading(S.sections.sevenDayPlan);
  bullets(gift.sevenDayPlan.map((d) => `${d.day}: ${d.focus}`));
  heading(S.sections.verses); bullets(gift.verses, '"');
  heading(S.sections.blessing); text(gift.callToAction, 12, 'bold', [49, 46, 129]);

  return Buffer.from(doc.output('arraybuffer')).toString('base64');
}

function buildEmailHtml(gift, S, brand) {
  const card = (title, body) => `
    <div style="background:#fff;padding:16px;border-radius:14px;margin:12px 0;box-shadow:0 3px 12px rgba(0,0,0,0.06)">
      <h3 style="margin:0 0 8px;color:#4f46e5;font-size:17px;font-weight:700">${esc(title)}</h3>${body}
    </div>`;
  const ul = (arr) => `<ul style="margin:6px 0 0 18px;padding:0;color:#374151;font-size:14px;line-height:1.6">${arr.map((i) => `<li>${esc(i)}</li>`).join('')}</ul>`;
  return `
  <div style="background:#eef2ff;padding:24px;border-radius:18px;font-family:system-ui,-apple-system,'Segoe UI',Roboto,Arial,sans-serif;max-width:680px;margin:0 auto">
    <div style="background:#fff;border-radius:18px;padding:22px;box-shadow:0 6px 24px rgba(0,0,0,0.08)">
      <p style="margin:0;text-align:center;color:#9ca3af;font-size:12px;font-weight:700;letter-spacing:.05em">${esc(brand)}</p>
      <p style="margin:6px 0 0;text-align:center;color:#6366f1;font-size:12px;text-transform:uppercase;letter-spacing:.06em">${esc(S.primaryHeading)}</p>
      <h2 style="margin:4px 0 4px;text-align:center;color:#312e81;font-size:28px;font-weight:800">${esc(gift.name)}</h2>
      <p style="margin:0 0 12px;text-align:center;color:#6b7280;font-size:14px">${esc(gift.subtitle)}</p>
      ${card(S.sections.scripture, `<p style="margin:0;font-style:italic;color:#4b5563;font-size:14px">${esc(gift.scripture)}</p>`)}
      ${card(S.sections.summary, `<p style="margin:0;color:#374151;font-size:14px;line-height:1.6">${esc(gift.summary)}</p>`)}
      ${card(S.sections.strengths, ul(gift.strengths))}
      ${card(S.sections.growthEdges, ul(gift.growthEdges))}
      ${card(S.sections.howToUse, ul(gift.howToUse))}
      ${card(S.sections.sevenDayPlan, ul(gift.sevenDayPlan.map((d) => `${d.day}: ${d.focus}`)))}
      ${card(S.sections.verses, ul(gift.verses))}
      <div style="background:#312e81;color:#fff;border-radius:14px;padding:16px;text-align:center;margin-top:12px">
        <p style="margin:0;font-size:15px">${esc(gift.callToAction)}</p>
      </div>
      <p style="text-align:center;margin:16px 0 0;color:#9ca3af;font-size:12px">${esc(brand)}</p>
    </div>
  </div>`;
}

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Only POST allowed' });

  const { email, locale } = req.body || {};
  if (!email) return res.status(400).json({ error: 'Email required' });

  const loc = (locale || 'en').split('-')[0];
  const S = SUCCESS[loc] || SUCCESS.en;
  const brand = 'Sacred Gifts';

  try {
    // Only for a paid session; recompute the gift from stored answers.
    const { data: session, error } = await supabase
      .from('sessions')
      .select('id, quiz_answers')
      .eq('email', email)
      .eq('payment_status', true)
      .order('created_at', { ascending: false })
      .limit(1)
      .single();

    if (error || !session) return res.status(403).json({ error: 'No paid session found' });
    if (!session.quiz_answers) return res.status(400).json({ error: 'No answers found' });

    const { primary } = scoreGifts(session.quiz_answers);
    const gift = S.gifts[primary];
    if (!gift) return res.status(500).json({ error: 'Gift content missing' });

    if (resend && process.env.RESEND_SENDER) {
      const pdfBase64 = buildPdf(gift, S, brand);
      await resend.emails.send({
        from: process.env.RESEND_SENDER,
        to: email,
        subject: `${S.primaryHeading}: ${gift.name}`,
        html: buildEmailHtml(gift, S, brand),
        attachments: [{ filename: 'My-Spiritual-Gift-Guide.pdf', content: pdfBase64 }],
      });
    } else {
      console.warn('Resend not configured; skipping guide email');
    }

    return res.status(200).json({ message: 'Guide emailed' });
  } catch (err) {
    console.error('❌ send-guide error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
}
