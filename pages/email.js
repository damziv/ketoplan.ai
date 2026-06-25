import { useState, useEffect } from "react";
import { useRouter } from "next/router";
import { createClient } from "@supabase/supabase-js";
import { useTranslation } from "next-i18next";
import { serverSideTranslations } from "next-i18next/serverSideTranslations";
import { scoreGifts } from "../lib/spiritualGifts";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

export default function EmailPage() {
  const { t } = useTranslation(["email", "success"]);
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [sessionId, setSessionId] = useState("");
  const [error, setError] = useState("");
  const [primary, setPrimary] = useState(null);

  useEffect(() => {
    const run = async () => {
      const savedEmail = sessionStorage.getItem("email");
      const storedSessionId = sessionStorage.getItem("sessionId");
      if (savedEmail) setEmail(savedEmail);
      if (storedSessionId) setSessionId(storedSessionId);

      let qa = null;
      try { qa = JSON.parse(sessionStorage.getItem("quizAnswers")); } catch {}

      if (!qa && storedSessionId) {
        const { data, error } = await supabase
          .from("sessions")
          .select("quiz_answers")
          .eq("id", storedSessionId)
          .single();
        if (!error && data?.quiz_answers) {
          qa = data.quiz_answers;
          sessionStorage.setItem("quizAnswers", JSON.stringify(qa));
        }
      }

      if (!qa) { router.push("/quiz/1"); return; }
      setPrimary(scoreGifts(qa).primary);
    };
    run();
  }, [router]);

  const saveEmailToDatabase = async () => {
    const sid = sessionStorage.getItem("sessionId") || sessionId;
    if (!sid) return;
    await supabase.from("sessions").update({
      email,
      country: router.locale || "en",
    }).eq("id", sid);
  };

  const handleNext = async () => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email) return setError(t("error.fillAll", { ns: "email" }));
    if (!emailRegex.test(email)) return setError(t("error.invalidEmail", { ns: "email" }));

    setError("");
    sessionStorage.setItem("email", email);
    await saveEmailToDatabase();

    if (typeof window !== "undefined" && window.fbq) window.fbq("track", "Lead");
    router.push("/pre-payment");
  };

  const giftName = primary ? t(`gifts.${primary}.name`, { ns: "success" }) : "";
  const giftSubtitle = primary ? t(`gifts.${primary}.subtitle`, { ns: "success" }) : "";
  const giftStrengths = primary ? (t(`gifts.${primary}.strengths`, { ns: "success", returnObjects: true }) || []) : [];

  return (
    <div className="min-h-screen flex flex-col items-center bg-gradient-to-b from-indigo-50 to-white p-5">
      <div className="bg-white p-6 rounded-2xl shadow-md w-full max-w-2xl mt-8">
        <h2 className="text-2xl font-bold mb-1 text-center text-indigo-900">{t("headline", { ns: "email" })}</h2>
        <p className="text-stone-600 text-center mb-5">{t("subheadline", { ns: "email" })}</p>

        {/* Gift teaser */}
        {primary && (
          <div className="bg-indigo-50 border border-indigo-100 rounded-2xl p-5 mb-5 text-center">
            <p className="text-sm text-indigo-500 font-semibold uppercase tracking-wide">{t("giftReveal", { ns: "email" })}</p>
            <div className="relative inline-block mt-1">
              <h3 className="text-3xl font-extrabold text-indigo-900 blur-md select-none" aria-hidden="true">{giftName}</h3>
              <span className="absolute inset-0 flex items-center justify-center text-2xl">🔒</span>
            </div>
            <p className="text-stone-600 mt-2">{giftSubtitle}</p>
          </div>
        )}

        {/* Email form */}
        <div className="max-w-xl mx-auto mb-3 grid grid-cols-1 md:grid-cols-[1fr_auto] gap-3">
          <input
            type="email"
            placeholder={t("fields.email", { ns: "email" })}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full border border-stone-300 rounded-xl p-4 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
          <button
            onClick={handleNext}
            disabled={!email}
            className={`w-full md:w-auto px-6 py-4 rounded-xl font-bold transition-all text-sm ${
              email ? "bg-indigo-600 hover:bg-indigo-700 text-white" : "bg-indigo-300 text-white cursor-not-allowed"
            }`}
          >
            {t("continue", { ns: "email" })} →
          </button>
        </div>
        {error && <p className="text-sm text-red-500 text-center mb-2">{error}</p>}
        <p className="text-xs text-stone-400 text-center mb-4">{t("privacy", { ns: "email" })}</p>

        {/* Teaser strengths + locked rest */}
        {primary && (
          <>
            <p className="font-semibold text-stone-700 mb-2">{t("teaserIntro", { ns: "email" })}</p>
            <ul className="space-y-2 mb-4">
              {giftStrengths.slice(0, 2).map((s, i) => (
                <li key={i} className="flex items-start gap-2 text-stone-700"><span className="text-indigo-500">✓</span><span>{s}</span></li>
              ))}
            </ul>
            <div className="relative">
              <div className="filter blur-sm select-none space-y-2">
                {giftStrengths.slice(2).map((s, i) => (
                  <p key={i}>✓ {s}</p>
                ))}
                <p>✓ Your 7-day step plan, blind spots, and Scriptures…</p>
              </div>
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="bg-white/90 rounded-xl p-4 text-center shadow-sm">
                  <p className="font-semibold text-indigo-900">{t("lockTitle", { ns: "email" })}</p>
                  <p className="text-xs text-stone-500">{t("lockCopy", { ns: "email" })}</p>
                </div>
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
      ...(await serverSideTranslations(locale, ["email", "success"])),
    },
  };
}
