import React from 'react';
import { RefreshCw, WifiOff, CheckCircle2, X } from 'lucide-react';
import { PWAServiceWorkerState } from './usePWAServiceWorker';

interface PWAStatusBannersProps {
  swState: PWAServiceWorkerState;
}

export const PWAStatusBanners: React.FC<PWAStatusBannersProps> = ({
  swState,
}) => {
  const {
    isOnline,
    needRefresh,
    offlineReady,
    applyUpdate,
    dismissOfflineReady,
    dismissNeedRefresh,
  } = swState;

  return (
    <div className="pointer-events-none fixed bottom-3 left-1/2 z-50 flex w-full max-w-md -translate-x-1/2 flex-col gap-2 px-3 pb-[env(safe-area-inset-bottom)]">
      {!isOnline && (
        <div
          role="status"
          className="pointer-events-auto flex items-center justify-center gap-2 rounded-xl border border-amber-500/60 bg-slate-950/92 px-3.5 py-2 text-xs font-semibold text-amber-200 shadow-lg backdrop-blur-sm"
        >
          <WifiOff className="h-3.5 w-3.5 shrink-0 text-amber-400" />
          <span>Modo offline ativo — usando recursos em cache</span>
        </div>
      )}

      {needRefresh && (
        <div
          role="alert"
          className="pointer-events-auto flex items-center justify-between gap-3 rounded-xl border border-sky-400/60 bg-slate-950/95 px-3.5 py-2.5 text-xs text-slate-100 shadow-xl backdrop-blur-md"
        >
          <span className="font-medium">
            Nova versão disponível para o jogo.
          </span>
          <div className="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              onClick={() => applyUpdate()}
              className="flex items-center gap-1.5 rounded-lg bg-sky-400 px-3 py-1.5 font-bold text-slate-950 transition-colors hover:bg-sky-300 whitespace-nowrap"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Atualizar
            </button>
            <button
              type="button"
              onClick={dismissNeedRefresh}
              aria-label="Adiar atualização"
              className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-800 hover:text-white"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}

      {offlineReady && !needRefresh && (
        <div
          role="status"
          className="pointer-events-auto flex items-center justify-between gap-2 rounded-xl border border-emerald-500/50 bg-slate-950/92 px-3.5 py-2 text-xs text-emerald-200 shadow-lg backdrop-blur-sm"
        >
          <span className="flex items-center gap-2 font-medium">
            <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
            Jogo pronto para jogar offline!
          </span>
          <button
            type="button"
            onClick={dismissOfflineReady}
            aria-label="Fechar aviso offline"
            className="flex h-6 w-6 items-center justify-center rounded text-emerald-300 hover:bg-emerald-500/20"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
    </div>
  );
};
