import { useRouter } from 'next/router';
import { useState, useEffect } from 'react';
import { createClient } from '@supabase/supabase-js';
import { useTranslation } from 'next-i18next';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import ProgressBar from '../../components/ProgressBar';
import { QUESTIONS } from '../../lib/spiritualGifts';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

// Step layout: 20 questions interspersed with 3 trust/commitment interstitials.
// `info` steps don't count toward the question/score index.
const steps = [
  { type: 'question' }, // Q1
  { type: 'question' }, // Q2
  { type: 'question' }, // Q3
  { type: 'info', key: 'trust' },
  { type: 'question' }, // Q4
  { type: 'question' }, // Q5
  { type: 'question' }, // Q6
  { type: 'question' }, // Q7
  { type: 'question' }, // Q8
  { type: 'question' }, // Q9
  { type: 'info', key: 'encourage' },
  { type: 'question' }, // Q10
  { type: 'question' }, // Q11
  { type: 'question' }, // Q12
  { type: 'question' }, // Q13
  { type: 'question' }, // Q14
  { type: 'question' }, // Q15
  { type: 'question' }, // Q16
  { type: 'info', key: 'finalPush' },
  { type: 'question' }, // Q17
  { type: 'question' }, // Q18
  { type: 'question' }, // Q19
  { type: 'question' }, // Q20
];

const TOTAL_QUESTIONS = steps.filter((s) => s.type === 'question').length;

export default function QuizStep() {
  const { t } = useTranslation('quiz');
  const router = useRouter();
  const { step } = router.query;
  const stepIndex = parseInt(step) - 1;
  const currentStep = steps[stepIndex];

  const [answers, setAnswers] = useState({});
  const [sessionId, setSessionId] = useState('');

  useEffect(() => {
    const storedSessionId = sessionStorage.getItem('sessionId');

    const loadSavedAnswers = async (id) => {
      const { data, error } = await supabase.from('sessions').select('quiz_answers').eq('id', id).single();
      if (error) console.error('❌ Failed to load saved answers:', error);
      else if (data?.quiz_answers) setAnswers(data.quiz_answers);
    };

    const createNewSession = async () => {
      const { data, error } = await supabase.from('sessions').insert({}).select('id').single();
      if (error) console.error('❌ Error creating new session:', error);
      else {
        sessionStorage.setItem('sessionId', data.id);
        setSessionId(data.id);
      }
    };

    if (storedSessionId) {
      setSessionId(storedSessionId);
      loadSavedAnswers(storedSessionId);
    } else {
      createNewSession();
    }

    if (step === '1' && typeof window !== 'undefined' && window.fbq) {
      window.fbq('trackCustom', 'StartQuiz');
    }
  }, []);

  useEffect(() => {
    if (sessionId) sessionStorage.setItem('sessionId', sessionId);
  }, [sessionId]);

  // Number of the current question (1-based) within the 20 scored questions.
  // Score keys in sessions.quiz_answers are these question numbers, NOT step numbers.
  const questionNumber = steps.slice(0, stepIndex + 1).filter((s) => s.type === 'question').length;
  const questionIndex = questionNumber - 1;
  const isScale = QUESTIONS[questionIndex]?.type === 'scale';

  const goToNextStep = () => {
    if (stepIndex < steps.length - 1) {
      router.push(`/quiz/${stepIndex + 2}`);
    } else {
      sessionStorage.setItem('quizAnswers', JSON.stringify(answers));
      router.push('/preview');
    }
  };

  // Single-select, auto-advance. Stores the chosen OPTION INDEX (language-independent).
  const handleAnswer = async (optionIndex) => {
    const qKey = String(questionNumber);
    const newAnswers = { ...answers, [qKey]: [optionIndex] };
    setAnswers(newAnswers);
    sessionStorage.setItem('quizAnswers', JSON.stringify(newAnswers));
    if (sessionId) {
      await supabase.from('sessions').update({ quiz_answers: newAnswers }).eq('id', sessionId);
    }

    if (stepIndex < steps.length - 1) router.push(`/quiz/${stepIndex + 2}`);
    else router.push('/preview');
  };

  const handleNext = () => goToNextStep();
  const handleBack = () => {
    if (stepIndex > 0) router.push(`/quiz/${stepIndex}`);
  };

  if (isNaN(stepIndex) || stepIndex < 0 || stepIndex >= steps.length) {
    return <div className="min-h-screen flex items-center justify-center bg-red-100 text-red-700 font-semibold text-center px-4">⚠️ Invalid step.</div>;
  }

  const Check = () => (
    <svg width="18" height="18" viewBox="0 0 18 18" className="mt-1 flex-shrink-0">
      <circle cx="9" cy="9" r="9" fill="#6366F1" />
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M14.6913 5.69324L7.06342 13.3211L3.93555 10.1932L5.12879 9L7.06342 10.9346L13.498 4.5L14.6913 5.69324Z"
        fill="white"
      />
    </svg>
  );

  const BottomButton = ({ onClick, label }) => (
    <div className="fixed bottom-0 left-0 w-full bg-white px-4 py-4 border-t shadow z-50">
      <div className="max-w-md mx-auto">
        <button
          className="bg-indigo-600 w-full text-white py-3 rounded-xl font-semibold hover:bg-indigo-700 transition"
          onClick={onClick}
        >
          {label}
        </button>
      </div>
    </div>
  );

  // ---------- INFO: TRUST ----------
  if (currentStep.type === 'info' && currentStep.key === 'trust') {
    return (
      <div className="min-h-screen flex flex-col items-center px-4 pt-12 pb-36 bg-gradient-to-b from-indigo-50 to-white text-stone-800">
        <div className="max-w-2xl w-full space-y-5 text-left">
          <span className="text-4xl block text-center">✝️</span>
          <h2 className="text-3xl font-bold text-center text-indigo-900">{t('info.trust.title')}</h2>
          <p className="text-base">{t('info.trust.body1')}</p>
          <p className="text-base text-stone-600">{t('info.trust.body2')}</p>
          <ul className="space-y-2 pt-2">
            {t('info.trust.points', { returnObjects: true }).map((p, i) => (
              <li key={i} className="flex items-start gap-3"><Check /><span>{p}</span></li>
            ))}
          </ul>
          <div className="bg-amber-50 border-l-4 border-amber-400 p-4 rounded-md mt-4">
            <p className="text-sm font-semibold text-amber-800">{t('info.trust.verseTitle')}</p>
            <p className="italic text-stone-700">{t('info.trust.verse')}</p>
          </div>
        </div>
        <BottomButton onClick={handleNext} label={t('next')} />
      </div>
    );
  }

  // ---------- INFO: ENCOURAGE ----------
  if (currentStep.type === 'info' && currentStep.key === 'encourage') {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center px-4 pt-16 pb-36 bg-gradient-to-b from-indigo-50 to-white text-stone-800">
        <div className="max-w-xl w-full space-y-6 text-center">
          <span className="text-5xl block">🕊️</span>
          <h2 className="text-3xl font-bold text-indigo-900">{t('info.encourage.title')}</h2>
          <p className="text-lg text-stone-700">{t('info.encourage.subtitle')}</p>
          <div className="bg-amber-50 border-l-4 border-amber-400 p-4 rounded-md text-left">
            <p className="italic text-stone-700">{t('info.encourage.verse')}</p>
          </div>
        </div>
        <BottomButton onClick={handleNext} label={t('next')} />
      </div>
    );
  }

  // ---------- INFO: FINAL PUSH ----------
  if (currentStep.type === 'info' && currentStep.key === 'finalPush') {
    return (
      <div className="min-h-screen flex flex-col items-center px-4 pt-16 pb-36 bg-gradient-to-b from-indigo-50 to-white text-stone-800">
        <div className="max-w-2xl w-full space-y-5 text-left">
          <h2 className="text-3xl font-bold text-center text-indigo-900">{t('info.finalPush.title')}</h2>
          <p className="text-base">{t('info.finalPush.bodyText1')}</p>
          <h3 className="text-xl font-semibold pt-2">{t('info.finalPush.listTitle')}</h3>
          <ul className="space-y-2">
            {t('info.finalPush.points', { returnObjects: true }).map((p, i) => (
              <li key={i} className="flex items-start gap-3"><Check /><span>{p}</span></li>
            ))}
          </ul>
        </div>
        <BottomButton onClick={handleNext} label={t('next')} />
      </div>
    );
  }

  // ---------- QUESTION ----------
  const questionsArray = t('questions', { returnObjects: true }) || [];
  const question = questionsArray[questionIndex];

  if (!question || !Array.isArray(question.options)) {
    return <div className="min-h-screen flex items-center justify-center bg-red-100 text-red-700 font-semibold text-center px-4">⚠️ Invalid question config.</div>;
  }

  const selectedIndex = answers[String(questionNumber)]?.[0];

  return (
    <div className="relative min-h-screen flex flex-col items-center px-4 pb-24 pt-28 bg-gradient-to-b from-indigo-50 to-white">
      <div className="fixed top-0 w-full bg-indigo-900 py-4 text-center text-white font-bold text-xl z-50">{t('topTitle')}</div>
      <div className="fixed top-14 w-full z-40 px-4 pt-2 bg-gradient-to-b from-indigo-50 to-transparent pb-2">
        <div className="max-w-md mx-auto">
          <ProgressBar currentStep={questionNumber} totalSteps={TOTAL_QUESTIONS} />
          <p className="text-center text-xs text-stone-500 mt-1">{questionNumber} / {TOTAL_QUESTIONS}</p>
        </div>
      </div>

      <div className="bg-white p-6 rounded-2xl shadow-lg w-full max-w-md text-center mt-6">
        <h2 className="text-xl font-bold mb-2 text-stone-900">{question.question}</h2>
        <p className="text-stone-500 text-sm mb-5">{isScale ? t('scaleHint') : t('selectYourPreference')}</p>

        <div className="flex flex-col space-y-3">
          {question.options.map((option, index) => (
            <button
              key={index}
              className={`text-left p-4 rounded-xl text-base transition-all duration-200 border-2 w-full ${
                selectedIndex === index
                  ? 'bg-indigo-600 text-white border-indigo-600'
                  : 'bg-stone-50 text-stone-700 border-transparent hover:border-indigo-300 hover:bg-indigo-50'
              }`}
              onClick={() => handleAnswer(index)}
            >
              {option}
            </button>
          ))}
        </div>
      </div>

      <button className="mt-6 text-stone-400 text-sm underline" onClick={handleBack}>{t('back')}</button>
    </div>
  );
}

export async function getStaticPaths() {
  const stepsCount = steps.length;
  const stepNums = Array.from({ length: stepsCount }, (_, i) => i + 1);
  const paths = ['en', 'hr', 'de', 'pl'].flatMap((locale) =>
    stepNums.map((step) => ({ params: { step: step.toString() }, locale }))
  );
  return { paths, fallback: 'blocking' };
}

export async function getStaticProps({ locale }) {
  return {
    props: {
      ...(await serverSideTranslations(locale, ['quiz'])),
    },
  };
}
