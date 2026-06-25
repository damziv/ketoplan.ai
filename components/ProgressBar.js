// Clean progress bar (step counter is shown separately by the caller)
export default function ProgressBar({ currentStep, totalSteps }) {
  const percentage = Math.min(100, Math.max(0, (currentStep / totalSteps) * 100));
  return (
    <div className="w-full bg-stone-200 h-2.5 rounded-full overflow-hidden">
      <div
        className="bg-indigo-600 h-full rounded-full transition-all duration-300"
        style={{ width: `${percentage}%` }}
      />
    </div>
  );
}
