import { usePingPongLab } from '../context/PingPongLabContext';

export function Toast() {
  const { toastMessage } = usePingPongLab();
  if (!toastMessage) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-6 left-1/2 z-50 w-max max-w-[calc(100vw-2rem)] -translate-x-1/2 rounded-md bg-[#0F172A] px-5 py-2.5 text-center text-sm font-medium text-white shadow-lg transition-opacity duration-200 break-keep sm:whitespace-nowrap"
    >
      {toastMessage}
    </div>
  );
}
