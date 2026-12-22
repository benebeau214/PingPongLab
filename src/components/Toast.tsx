import { useSpinMatch } from '../context/SpinMatchContext';

export function Toast() {
  const { toastMessage } = useSpinMatch();
  if (!toastMessage) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-md bg-[#0F172A] px-5 py-2.5 text-sm font-medium text-white shadow-lg transition-opacity duration-200 whitespace-nowrap"
    >
      {toastMessage}
    </div>
  );
}
