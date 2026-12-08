import { Download, Moon, PhoneCall, ScanLine, Sun } from 'lucide-react';
import { Link } from 'react-router-dom';

/**
 * Top application bar with SmartDial branding, tagline, optional PWA install button,
 * and theme toggle.
 */
export default function Navbar({ theme, onToggleTheme, canInstall, onInstallApp }) {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur dark:border-slate-800 dark:bg-slate-900/95">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
        <Link
          to="/"
          className="flex items-center gap-3 rounded-lg focus-visible:outline-none"
          aria-label="SmartDial Home"
        >
          <div className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-white shadow-sm">
            <ScanLine className="h-6 w-6 opacity-90" strokeWidth={2} />
            <PhoneCall
              className="absolute h-3.5 w-3.5 translate-x-0.5 translate-y-0.5 fill-white"
              strokeWidth={2.2}
            />
          </div>
          <div className="leading-tight">
            <span className="block text-lg font-bold tracking-tight text-slate-900 dark:text-white">
              Smart<span className="text-blue-600 dark:text-blue-400">Dial</span>
            </span>
            <span className="block text-[11px] font-medium tracking-wide text-slate-500 dark:text-slate-400">
              Scan. Validate. Connect.
            </span>
          </div>
        </Link>

        <div className="flex items-center gap-2">
          {canInstall && (
            <button
              type="button"
              onClick={onInstallApp}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-blue-700"
            >
              <Download className="h-3.5 w-3.5" />
              Install App
            </button>
          )}

          <span className="hidden items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700 sm:inline-flex dark:border-emerald-900/60 dark:bg-emerald-950/60 dark:text-emerald-300">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            Local-First
          </span>

          <button
            type="button"
            onClick={onToggleTheme}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            title={theme === 'dark' ? 'Light theme' : 'Dark theme'}
          >
            {theme === 'dark' ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
          </button>
        </div>
      </div>
    </header>
  );
}
