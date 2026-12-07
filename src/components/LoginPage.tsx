import React, { useState } from 'react';
import {
  AlertCircle,
  BarChart3,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  GitBranch,
  Loader2,
  Moon,
  ShieldCheck,
  Sun,
  Users,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { DISCLAIMER_TEXT } from '../data/demoData';

const LOGIN_ILLUSTRATION_SRC = '/src/assets/images/hr_recruitment_illustration_1796632276731.jpg';

const GoogleOfficialLogo: React.FC = () => (
  <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
    <path
      fill="#4285F4"
      d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
    />
    <path
      fill="#34A853"
      d="M12 24c3.3 0 6.08-1.09 8.1-2.96l-3.88-3.05c-1.09.73-2.48 1.16-4.22 1.16-3.24 0-5.99-2.19-6.97-5.14H1.02v3.14C3.03 21.14 7.19 24 12 24Z"
    />
    <path
      fill="#FBBC05"
      d="M5.03 14.01c-.25-.73-.39-1.52-.39-2.34 0-.81.14-1.6.39-2.34V6.19H1.02A11.98 11.98 0 0 0 0 11.67c0 1.93.46 3.76 1.02 5.48l4.01-3.14Z"
    />
    <path
      fill="#EA4335"
      d="M12 4.75c1.79 0 3.4.62 4.67 1.83l3.5-3.5C18.07 1.19 15.3 0 12 0 7.19 0 3.03 2.86 1.02 7.01l4.01 3.14c.98-2.95 3.73-5.4 6.97-5.4Z"
    />
  </svg>
);

export const LoginPage: React.FC = () => {
  const { signInWithGoogle, signingIn, authError, clearError, isConfigured, configError } =
    useAuth();
  const { theme, toggleTheme } = useTheme();
  const [imgFailed, setImgFailed] = useState(false);
  const [showSetupGuide, setShowSetupGuide] = useState(!isConfigured);

  const currentHostname =
    typeof window !== 'undefined' ? window.location.hostname : 'your-domain.vercel.app';

  const highlights = [
    {
      icon: Users,
      title: 'Smart Candidate Management',
      detail: 'Structured talent profiles, skill tagging, and duplicate validation.',
    },
    {
      icon: GitBranch,
      title: 'Recruitment Pipeline Tracking',
      detail: 'Synchronized screening decisions and end-to-end hiring stages.',
    },
    {
      icon: BarChart3,
      title: 'Real-Time Business Reports',
      detail: 'Live requisition metrics, status analytics, and instant CSV exports.',
    },
  ];

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-[#F8FAFC] dark:bg-[#0B1120] text-[#101828] dark:text-slate-100">
      {/* Left Section: Midnight Navy Brand & Recruitment Illustration */}
      <section className="lg:col-span-7 relative overflow-hidden bg-[#101828] text-white flex flex-col justify-between p-8 sm:p-12 lg:p-14">
        {/* Subtle Animated Gradient Aura */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -left-24 w-[480px] h-[480px] rounded-full bg-[#2563EB]/25 blur-3xl animate-orane-drift"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-32 right-0 w-[440px] h-[440px] rounded-full bg-[#7C3AED]/20 blur-3xl animate-orane-drift-reverse"
        />

        {/* Brand Header */}
        <div className="relative z-10 flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-[#2563EB] text-white flex items-center justify-center font-display font-bold text-base shadow-sm">
            OR
          </div>
          <div>
            <div className="font-display font-bold text-lg tracking-tight text-white">
              Orane RMS
            </div>
            <div className="text-xs text-slate-300">Enterprise Talent &amp; Recruiting Suite</div>
          </div>
        </div>

        {/* Hero Messaging & Illustration */}
        <div className="relative z-10 my-8 lg:my-6 space-y-6 max-w-2xl">
          <div className="space-y-3">
            <h1 className="font-display text-3xl sm:text-4xl lg:text-[42px] font-bold tracking-tight text-white leading-[1.15] text-balance">
              Smarter Recruitment Starts Here
            </h1>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-xl">
              Manage candidates, streamline hiring and make better talent decisions with Orane RMS.
            </p>
          </div>

          <div className="rounded-xl overflow-hidden border border-white/10 bg-[#0B1120]/70 shadow-2xl">
            {!imgFailed ? (
              <img
                src={LOGIN_ILLUSTRATION_SRC}
                alt="Orane RMS enterprise recruitment pipeline and candidate analytics illustration"
                referrerPolicy="no-referrer"
                onError={() => setImgFailed(true)}
                className="w-full h-56 sm:h-64 lg:h-72 object-cover"
              />
            ) : (
              <div className="w-full h-56 sm:h-64 lg:h-72 bg-gradient-to-br from-[#101828] via-[#172554] to-[#2E1065] flex flex-col items-center justify-center p-6 text-center">
                <BarChart3 className="w-10 h-10 text-[#60A5FA] mb-3" />
                <div className="font-display font-semibold text-base text-white">
                  Unified Talent Pipeline &amp; Executive Analytics
                </div>
                <p className="text-xs text-slate-300 mt-1 max-w-sm">
                  Requisitions, candidate profiles, screening workflows, and real-time reporting.
                </p>
              </div>
            )}
          </div>

          {/* Feature Highlights */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-1">
            {highlights.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="rounded-lg border border-white/10 bg-white/[0.04] p-3.5"
                >
                  <div className="w-7 h-7 rounded-md bg-[#2563EB]/20 text-[#93C5FD] flex items-center justify-center mb-2">
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="font-display text-xs font-semibold text-white">
                    {item.title}
                  </div>
                  <p className="text-[11px] text-slate-300 mt-1 leading-relaxed">{item.detail}</p>
                </div>
              );
            })}
          </div>
        </div>

        <div className="relative z-10 text-xs text-slate-400">
          Protected Workspace · Google Identity Authentication
        </div>
      </section>

      {/* Right Section: Sign-In Card */}
      <section className="lg:col-span-5 flex flex-col justify-between p-6 sm:p-10 lg:p-12">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Recruiting Operations Portal
          </span>
          <button
            type="button"
            onClick={toggleTheme}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
            aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
          >
            {theme === 'dark' ? (
              <>
                <Sun className="w-3.5 h-3.5 text-amber-500" />
                <span>Light</span>
              </>
            ) : (
              <>
                <Moon className="w-3.5 h-3.5 text-slate-600" />
                <span>Dark</span>
              </>
            )}
          </button>
        </div>

        <div className="my-auto py-8 w-full max-w-md mx-auto">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-sm p-7 sm:p-8 space-y-6">
            {/* Brand Logo + Welcome Back */}
            <div className="space-y-4">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-lg bg-[#101828] dark:bg-[#2563EB] text-white flex items-center justify-center font-display font-bold text-sm">
                  OR
                </div>
                <span className="font-display font-bold text-base text-[#101828] dark:text-white">
                  Orane RMS
                </span>
              </div>

              <div>
                <h2 className="font-display text-2xl font-bold text-[#101828] dark:text-white tracking-tight">
                  Welcome Back
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-400 mt-1.5 leading-relaxed">
                  Sign in with your Google account to access the Orane recruitment dashboard,
                  candidate screening workflows, and live reports.
                </p>
              </div>
            </div>

            {/* Missing Firebase Configuration Fallback */}
            {!isConfigured && (
              <div
                role="alert"
                className="p-4 rounded-lg bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-xs text-amber-900 dark:text-amber-200 space-y-2"
              >
                <div className="flex items-center gap-2 font-semibold">
                  <AlertCircle className="w-4 h-4 shrink-0 text-amber-600 dark:text-amber-400" />
                  <span>Firebase Configuration Required</span>
                </div>
                <p className="leading-relaxed">
                  {configError ??
                    'Firebase credentials were not detected. Add VITE_FIREBASE_* environment variables or firebase-applet-config.json to enable Google Sign-In.'}
                </p>
              </div>
            )}

            {/* Auth Error Message */}
            {authError && (
              <div
                role="alert"
                className="p-3.5 rounded-lg bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-xs text-rose-900 dark:text-rose-200 flex items-start justify-between gap-3"
              >
                <div className="flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 text-[#E11D48] mt-0.5" />
                  <span className="leading-relaxed">{authError}</span>
                </div>
                <button
                  type="button"
                  onClick={clearError}
                  className="p-0.5 rounded hover:bg-rose-200/40 dark:hover:bg-rose-800/40 shrink-0"
                  aria-label="Dismiss authentication error"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            {/* Primary Google Sign-In Button */}
            <div className="space-y-3">
              <button
                type="button"
                onClick={signInWithGoogle}
                disabled={signingIn || !isConfigured}
                className="w-full min-h-[46px] px-4 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-750 text-[#101828] dark:text-white font-medium text-sm shadow-xs transition-all duration-150 flex items-center justify-center gap-3 disabled:opacity-55 disabled:cursor-not-allowed focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]"
              >
                {signingIn ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin text-[#2563EB]" />
                    <span>Signing in with Google...</span>
                  </>
                ) : (
                  <>
                    <GoogleOfficialLogo />
                    <span>Continue with Google</span>
                  </>
                )}
              </button>

              <div className="flex items-center justify-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                <ShieldCheck className="w-3.5 h-3.5 text-[#059669] shrink-0" />
                <span>Authenticated via Firebase Google Identity</span>
              </div>
            </div>

            {/* Collapsible Firebase Setup Instructions */}
            <div className="pt-4 border-t border-slate-200 dark:border-slate-800">
              <button
                type="button"
                onClick={() => setShowSetupGuide((prev) => !prev)}
                className="w-full flex items-center justify-between text-xs font-medium text-slate-600 dark:text-slate-400 hover:text-[#2563EB] dark:hover:text-blue-400 transition-colors"
              >
                <span>Firebase &amp; Authorized Domain Setup</span>
                {showSetupGuide ? (
                  <ChevronUp className="w-4 h-4" />
                ) : (
                  <ChevronDown className="w-4 h-4" />
                )}
              </button>

              {showSetupGuide && (
                <div className="mt-3 p-3.5 rounded-lg bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 text-[11px] text-slate-600 dark:text-slate-300 space-y-2 leading-relaxed">
                  <div className="flex items-start gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#059669] shrink-0 mt-0.5" />
                    <span>
                      Enable <strong>Google</strong> under Firebase Console → Authentication →
                      Sign-in method.
                    </span>
                  </div>
                  <div className="flex items-start gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#059669] shrink-0 mt-0.5" />
                    <span>
                      Add{' '}
                      <code className="font-mono px-1 py-0.5 rounded bg-slate-200/70 dark:bg-slate-900">
                        {currentHostname}
                      </code>{' '}
                      under Authentication → Settings → Authorized domains.
                    </span>
                  </div>
                  <div className="flex items-start gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#059669] shrink-0 mt-0.5" />
                    <span>
                      For Vercel deployments, set{' '}
                      <code className="font-mono">VITE_FIREBASE_API_KEY</code>,{' '}
                      <code className="font-mono">VITE_FIREBASE_AUTH_DOMAIN</code>,{' '}
                      <code className="font-mono">VITE_FIREBASE_PROJECT_ID</code>, and{' '}
                      <code className="font-mono">VITE_FIREBASE_APP_ID</code> in Project Environment
                      Variables.
                    </span>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        <footer className="text-[11px] text-slate-500 dark:text-slate-400 text-center lg:text-left leading-relaxed">
          {DISCLAIMER_TEXT}
        </footer>
      </section>
    </div>
  );
};
