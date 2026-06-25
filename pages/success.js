// pages/success.js
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/router";
import { motion } from "framer-motion";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";
import { useTranslation } from "next-i18next";
import { serverSideTranslations } from "next-i18next/serverSideTranslations";
import { scoreGifts, PRICE } from "../lib/spiritualGifts";

export default function SuccessPage() {
  const { t } = useTranslation("success");
  const router = useRouter();

  const [result, setResult] = useState(null); // { ranked, primary, secondary }
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [email, setEmail] = useState("");
  const [progress, setProgress] = useState(0);
  const [ready, setReady] = useState(false);

  const steps = t("steps", { returnObjects: true });
  const pdfRef = useRef(null);

  useEffect(() => {
    const storedEmail = sessionStorage.getItem("email") || router.query.email;
    if (storedEmail) setEmail(storedEmail);
    else if (router.isReady) setError(t("error"));
  }, [router.isReady, router.query.email, t]);

  useEffect(() => {
    if (!email) return;
    let cancelled = false;

    const fetchResult = async (attempt = 0) => {
      try {
        const res = await fetch("/api/get-latest-session", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email }),
        });
        const data = await res.json();

        // Webhook may not have marked the session paid yet — retry a few times.
        if (res.status === 403 && attempt < 4) {
          setError(t("finalizingPayment"));
          setTimeout(() => !cancelled && fetchResult(attempt + 1), 2500);
          return;
        }
        if (!res.ok) throw new Error(data.error || t("genericError"));

        let answers = data.quiz_answers;
        if (!answers || Object.keys(answers).length === 0) {
          try { answers = JSON.parse(sessionStorage.getItem("quizAnswers")); } catch {}
        }
        if (!answers) throw new Error(t("error"));

        const scored = scoreGifts(answers);
        if (cancelled) return;
        setError("");
        setResult(scored);

        if (typeof window !== "undefined" && window.fbq) {
          const paid = Number(sessionStorage.getItem("purchaseValue")) || PRICE.value;
          // Share the Stripe PaymentIntent id as event_id so Meta de-dups this
          // browser event against the server-side (Conversions API) one.
          const eventId = router.query.payment_intent;
          window.fbq(
            "track",
            "Purchase",
            { value: paid, currency: "EUR" },
            eventId ? { eventID: eventId } : undefined
          );
        }

        // Email the guide (PDF) once per browser session.
        if (!sessionStorage.getItem("guideSent")) {
          sessionStorage.setItem("guideSent", "1");
          fetch("/api/send-guide", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email, locale: router.locale }),
          }).catch(() => {});
        }

        setTimeout(() => !cancelled && setReady(true), 1200);
      } catch (err) {
        if (!cancelled) setError(err.message || t("genericError"));
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    fetchResult();
    const interval = setInterval(() => setProgress((p) => (p < 100 ? p + 25 : 100)), 900);
    return () => { cancelled = true; clearInterval(interval); };
  }, [email, t]);

  const downloadPDF = async () => {
    const input = pdfRef.current;
    if (!input) return;
    const canvas = await html2canvas(input, { scale: 2, useCORS: true });
    const imgData = canvas.toDataURL("image/png");
    const pdf = new jsPDF("p", "mm", "a4");
    const imgWidth = 210;
    const pageHeight = 297;
    const imgHeight = (canvas.height * imgWidth) / canvas.width;
    let heightLeft = imgHeight;
    let position = 0;
    pdf.addImage(imgData, "PNG", 0, position, imgWidth, imgHeight);
    heightLeft -= pageHeight;
    while (heightLeft > 0) {
      position -= pageHeight;
      pdf.addPage();
      pdf.addImage(imgData, "PNG", 0, position, imgWidth, imgHeight);
      heightLeft -= pageHeight;
    }
    pdf.save("My-Spiritual-Gift-Guide.pdf");
  };

  const Section = ({ title, children }) => (
    <div className="mb-6 p-5 bg-white rounded-2xl shadow-sm text-left">
      <h3 className="text-xl font-semibold text-indigo-800 mb-3">{title}</h3>
      <div className="text-stone-700">{children}</div>
    </div>
  );

  const gift = result ? t(`gifts.${result.primary}`, { returnObjects: true }) : null;

  return (
    <div className="min-h-screen flex flex-col items-center bg-gradient-to-b from-indigo-50 to-white p-5 pb-16">
      <div className="bg-white p-6 rounded-2xl shadow-md w-full max-w-3xl mt-6">
        {error && !result && (
          <p className="text-amber-700 text-base font-medium my-4 text-center">{error}</p>
        )}

        {loading && !error && !ready && (
          <div className="mt-2">
            <p className="text-stone-800 text-lg font-semibold mb-1 text-center">{t("generating")}</p>
            <p className="text-sm text-stone-500 mb-6 text-center">{t("warning")}</p>
            {steps.map((step, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: progress >= (index + 1) * 25 ? 1 : 0.3, x: 0 }}
                transition={{ duration: 0.8 }}
                className="mb-4"
              >
                <p className="font-medium text-stone-700 mb-1">{step}</p>
                <div className="w-full h-2 bg-stone-200 rounded-full overflow-hidden">
                  <motion.div
                    className="h-full bg-indigo-500"
                    animate={{ width: progress >= (index + 1) * 25 ? "100%" : "0%" }}
                    transition={{ duration: 1 }}
                  />
                </div>
              </motion.div>
            ))}
          </div>
        )}

        {result && gift && ready && (
          <>
            <div className="text-center mb-2">
              <p className="text-sm uppercase tracking-wide text-indigo-500 font-semibold">{t("primaryHeading")}</p>
              <h1 className="text-4xl font-extrabold text-indigo-900 mt-1">{gift.name}</h1>
              <p className="text-stone-600 mt-2 max-w-xl mx-auto">{gift.subtitle}</p>
            </div>

            <div className="flex flex-col items-center gap-2 my-5">
              <button
                onClick={downloadPDF}
                className="bg-indigo-600 text-white py-3 px-6 rounded-xl font-semibold hover:bg-indigo-700 transition"
              >
                {t("downloadBtn")}
              </button>
              <p className="text-stone-400 text-xs">{t("planEmailNote")}</p>
            </div>

            <div ref={pdfRef} className="bg-gradient-to-b from-indigo-50/40 to-white p-4 rounded-xl">
              {/* Gift profile bars */}
              <Section title={t("scoreTitle")}>
                <div className="space-y-3">
                  {result.ranked.map((r) => (
                    <div key={r.gift}>
                      <div className="flex justify-between text-sm mb-1">
                        <span className={r.gift === result.primary ? "font-bold text-indigo-800" : "text-stone-600"}>
                          {t(`gifts.${r.gift}.name`)}
                        </span>
                        <span className="text-stone-500 tabular-nums">{r.pct}%</span>
                      </div>
                      <div className="w-full h-2.5 bg-stone-200 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full ${r.gift === result.primary ? "bg-indigo-600" : "bg-indigo-300"}`}
                          style={{ width: `${r.pct}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </Section>

              <Section title={t("sections.scripture")}>
                <p className="italic text-stone-700">{gift.scripture}</p>
              </Section>

              <Section title={t("sections.summary")}>
                <p>{gift.summary}</p>
              </Section>

              <Section title={t("sections.strengths")}>
                <ul className="space-y-2">
                  {gift.strengths.map((s, i) => (
                    <li key={i} className="flex items-start gap-2"><span className="text-indigo-500">✓</span><span>{s}</span></li>
                  ))}
                </ul>
              </Section>

              <Section title={t("sections.growthEdges")}>
                <ul className="space-y-2">
                  {gift.growthEdges.map((s, i) => (
                    <li key={i} className="flex items-start gap-2"><span className="text-amber-500">!</span><span>{s}</span></li>
                  ))}
                </ul>
              </Section>

              <Section title={t("sections.howToUse")}>
                <ul className="list-disc ml-5 space-y-1">
                  {gift.howToUse.map((s, i) => <li key={i}>{s}</li>)}
                </ul>
              </Section>

              <Section title={t("sections.sevenDayPlan")}>
                <div className="grid md:grid-cols-2 gap-3">
                  {gift.sevenDayPlan.map((d, i) => (
                    <div key={i} className="p-3 rounded-xl bg-indigo-50">
                      <p className="font-semibold text-indigo-800">{d.day}</p>
                      <p className="text-stone-700 text-sm">{d.focus}</p>
                    </div>
                  ))}
                </div>
              </Section>

              <Section title={t("sections.verses")}>
                <ul className="space-y-2">
                  {gift.verses.map((v, i) => <li key={i} className="italic text-stone-700">{v}</li>)}
                </ul>
              </Section>

              {/* Secondary gift */}
              <Section title={t("sections.secondary")}>
                <p className="font-semibold text-indigo-800">{t(`gifts.${result.secondary}.name`)}</p>
                <p className="text-sm text-stone-600 mt-1">{t(`gifts.${result.secondary}.subtitle`)}</p>
              </Section>

              <div className="text-center p-5 bg-indigo-900 text-white rounded-2xl">
                <p className="text-lg font-medium">{gift.callToAction}</p>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export async function getStaticProps({ locale }) {
  return {
    props: {
      ...(await serverSideTranslations(locale, ["success"])),
    },
  };
}
