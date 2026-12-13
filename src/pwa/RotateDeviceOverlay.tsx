import React from 'react';
import { RotateCw, Smartphone } from 'lucide-react';

interface RotateDeviceOverlayProps {
  onTryLockLandscape: () => void;
}

export const RotateDeviceOverlay: React.FC<RotateDeviceOverlayProps> = ({
  onTryLockLandscape,
}) => {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="rotate-device-title"
      className="fixed inset-0 z-40 flex flex-col items-center justify-center bg-slate-950/96 p-6 text-center backdrop-blur-md"
    >
      <div className="relative flex h-24 w-24 items-center justify-center rounded-2xl border border-sky-400/30 bg-sky-500/10">
        <Smartphone className="h-12 w-12 animate-[spin_2.4s_ease-in-out_infinite] text-sky-300" />
        <RotateCw className="absolute -right-2 -top-2 h-6 w-6 text-amber-300" />
      </div>

      <h2
        id="rotate-device-title"
        className="font-pixel mt-6 max-w-xs text-lg leading-relaxed text-amber-300"
      >
        VIRE SEU CELULAR PARA JOGAR
      </h2>
      <p className="mt-2 max-w-xs text-sm text-slate-300">
        O jogo foi pausado automaticamente. Gire o aparelho para a posição horizontal para continuar.
      </p>

      <button
        type="button"
        onClick={onTryLockLandscape}
        className="mt-6 rounded-xl border border-slate-700 bg-slate-900 px-4 py-2.5 text-xs font-semibold text-slate-200 transition-colors hover:bg-slate-800"
      >
        Ajustar para horizontal
      </button>
    </div>
  );
};
