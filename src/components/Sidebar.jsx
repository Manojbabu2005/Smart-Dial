import {
  History,
  LayoutDashboard,
  PhoneOutgoing,
  ScanText,
  Settings,
  Users,
} from 'lucide-react';
import { NavLink } from 'react-router-dom';

export const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', shortLabel: 'Home', icon: LayoutDashboard },
  { to: '/scan', label: 'Scan Contacts', shortLabel: 'Scan', icon: ScanText },
  { to: '/contacts', label: 'Contact List', shortLabel: 'Contacts', icon: Users },
  { to: '/calling', label: 'Start Calling', shortLabel: 'Call', icon: PhoneOutgoing },
  { to: '/history', label: 'Call History', shortLabel: 'History', icon: History },
  { to: '/settings', label: 'Settings', shortLabel: 'Settings', icon: Settings },
];

/**
 * Responsive navigation: persistent left sidebar on desktop and thumb-friendly
 * bottom navigation bar on mobile screens for one-handed operation.
 */
export default function Sidebar() {
  return (
    <>
      {/* Desktop Sidebar */}
      <aside
        aria-label="Primary navigation"
        className="hidden w-64 shrink-0 border-r border-slate-200 bg-white px-3 py-5 lg:block dark:border-slate-800 dark:bg-slate-900"
      >
        <nav className="space-y-1">
          {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={({ isActive }) =>
                `flex min-h-[44px] items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white'
                }`
              }
            >
              <Icon className="h-5 w-5 shrink-0" />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="mt-8 rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-800/50">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Workflow
          </p>
          <ol className="mt-2 space-y-1.5 text-xs text-slate-600 dark:text-slate-300">
            <li>1. Capture or upload number list</li>
            <li>2. Verify extracted Indian numbers</li>
            <li>3. Dial sequentially via SIM</li>
          </ol>
        </div>
      </aside>

      {/* Mobile One-Handed Bottom Navigation */}
      <nav
        aria-label="Mobile navigation"
        className="fixed inset-x-0 bottom-0 z-30 border-t border-slate-200 bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden dark:border-slate-800 dark:bg-slate-900/95"
      >
        <div className="grid grid-cols-6">
          {NAV_ITEMS.map(({ to, shortLabel, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              aria-label={label}
              className={({ isActive }) =>
                `flex min-h-[56px] flex-col items-center justify-center gap-1 px-1 py-1.5 text-[11px] font-medium transition-colors ${
                  isActive
                    ? 'text-blue-600 dark:text-blue-400'
                    : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <span
                    className={`flex h-7 w-10 items-center justify-center rounded-full transition-colors ${
                      isActive ? 'bg-blue-50 dark:bg-blue-950/80' : ''
                    }`}
                  >
                    <Icon className="h-5 w-5" />
                  </span>
                  <span className="truncate">{shortLabel}</span>
                </>
              )}
            </NavLink>
          ))}
        </div>
      </nav>
    </>
  );
}
