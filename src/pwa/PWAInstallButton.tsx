import React, { useState } from 'react';
import { CheckCircle2, Download, Share, PlusSquare, X } from 'lucide-react';
import { usePWAInstall } from './usePWAInstall';

interface PWAInstallButtonProps {
  compact?: boolean;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  compact = false,
}) => {
  const {
    isInstallable,
    isInstalled,
    isIOS,
    justInstalled,
    install,
    dismissInstalledNotice,
  } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (justInstalled) {
    return (
      <div className="flex items-center justify-between gap-2 rounded-xl border border-emerald-500/50 bg-emerald-500/15 px-3.5 py-2.5 text-xs font-semibold text-emerald-200">
        <span className="flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
          Super Aventura instalado!
        </span>
        <button
          type="button"
          onClick={dismissInstalledNotice}
          aria-label="Fechar aviso"
          className="rounded p-0.5 text-emerald-300 hover:bg-emerald-500/20"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
    );
  }

  if (isInstalled) {
    return null;
  }

  if (!isInstallable && !isIOS) {
    return null;
  }

  const handleClick = async () => {
    if (isInstallable) {
      await install();
    } else if (isIOS) {
      setShowIOSGuide(true);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        className={`flex items-center justify-center gap-2 rounded-xl border border-amber-400/70 bg-amber-400 text-slate-950 shadow-lg transition-transform duration-150 hover:bg-amber-300 active:scale-[0.98] whitespace-nowrap shrink-0 ${
          compact ? 'px-3.5 py-2 text-xs font-extrabold' : 'px-5 py-3 text-xs font-extrabold sm:text-sm'
        }`}
      >
        <Download className="h-4 w-4 shrink-0" />
        INSTALAR JOGO
      </button>

      {showIOSGuide && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="ios-install-title"
        >
          <div className="w-full max-w-sm rounded-2xl border border-slate-700 bg-slate-900 p-6 text-left shadow-2xl">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3
                  id="ios-install-title"
                  className="font-pixel text-base text-amber-300"
                >
                  INSTALAR NO IPHONE / IPAD
                </h3>
                <p className="mt-1 text-xs text-slate-300">
                  Jogue em tela cheia e offline direto da sua tela inicial.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                aria-label="Fechar instruções"
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-700 text-slate-300 hover:bg-slate-800"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <ol className="mt-4 space-y-3 text-sm text-slate-200">
              <li className="flex items-start gap-3 rounded-xl border border-slate-800 bg-slate-950/70 p-3">
                <Share className="mt-0.5 h-5 w-5 shrink-0 text-sky-400" />
                <span>
                  1. Toque no ícone <strong>Compartilhar</strong> na barra do navegador Safari.
                </span>
              </li>
              <li className="flex items-start gap-3 rounded-xl border border-slate-800 bg-slate-950/70 p-3">
                <PlusSquare className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400" />
                <span>
                  2. Role as opções e toque em{' '}
                  <strong>Adicionar à Tela de Início</strong>.
                </span>
              </li>
            </ol>

            <button
              type="button"
              onClick={() => setShowIOSGuide(false)}
              className="mt-5 w-full rounded-xl bg-emerald-500 py-2.5 text-sm font-bold text-slate-950 transition-colors hover:bg-emerald-400"
            >
              Entendi
            </button>
          </div>
        </div>
      )}
    </>
  );
};
