import { useEffect, useState } from 'react';
import {
  Check,
  Code2,
  FolderDown,
  Link2,
  RotateCcw,
  Smartphone,
} from 'lucide-react';
import { CodeExplorer } from './components/CodeExplorer';
import { MobileSimulator } from './components/MobileSimulator';
import { OfflineIndicator, PWAInstallButton } from './components/PWAControls';
import { createInitialProfile } from './data/androidCodeFiles';
import { IntentOption, ScreenId, UiState, UserProfile } from './types/sambandh';
import { downloadAndroidProjectZip } from './utils/exportAndroidProject';

const SCREEN_TO_FILE: Record<ScreenId, string> = {
  profile: 'profile_activity',
  score_details: 'score_details_activity',
  complete_profile: 'complete_profile_activity',
};

function getInitialMobileViewMode(): boolean {
  if (typeof window === 'undefined') return false;
  const params = new URLSearchParams(window.location.search);
  const isStandalone =
    window.matchMedia('(display-mode: standalone)').matches ||
    (window.navigator as unknown as { standalone?: boolean }).standalone === true;
  return params.get('view') === 'mobile' || isStandalone;
}

export default function App() {
  const [profile, setProfile] = useState<UserProfile>(createInitialProfile);
  const [uiState, setUiState] = useState<UiState>('pending');
  const [activeScreen, setActiveScreen] = useState<ScreenId>('profile');
  const [selectedFileId, setSelectedFileId] = useState<string>('sample_data');
  const [isMobileView, setIsMobileView] = useState<boolean>(getInitialMobileViewMode);
  const [copiedShareLink, setCopiedShareLink] = useState(false);
  const [isDownloadingZip, setIsDownloadingZip] = useState(false);

  useEffect(() => {
    const url = new URL(window.location.href);
    if (isMobileView) {
      url.searchParams.set('view', 'mobile');
    } else {
      url.searchParams.delete('view');
    }
    window.history.replaceState({}, '', url.toString());
  }, [isMobileView]);

  const handleNavigateScreen = (screen: ScreenId) => {
    setActiveScreen(screen);
  };

  const handleJumpScreenWithCode = (screen: ScreenId) => {
    setActiveScreen(screen);
    setSelectedFileId(SCREEN_TO_FILE[screen]);
  };

  const handleCompleteVerification = (data: {
    displayName: string;
    heightCm: number;
    intents: IntentOption[];
  }) => {
    setProfile((prev) => ({
      ...prev,
      displayName: data.displayName,
      heightCm: data.heightCm,
      intents: data.intents,
      isVerified: true,
      consentAccepted: true,
      trustScore: 86,
      trustGrade: 'A',
    }));
    setUiState('loaded');
    setActiveScreen('profile');
  };

  const handleResetDemo = () => {
    setProfile(createInitialProfile());
    setUiState('pending');
    setActiveScreen('profile');
  };

  const handleCopyShareLink = async () => {
    const shareUrl = `${window.location.origin}/?view=mobile`;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopiedShareLink(true);
      window.setTimeout(() => setCopiedShareLink(false), 2000);
    } catch {
      // Ignore clipboard failures in restricted frames
    }
  };

  const handleDownloadZip = async () => {
    if (isDownloadingZip) return;
    setIsDownloadingZip(true);
    try {
      await downloadAndroidProjectZip();
    } finally {
      setIsDownloadingZip(false);
    }
  };

  // Full-Screen Shareable Mobile App Mode (?view=mobile or installed PWA)
  if (isMobileView) {
    return (
      <div className="min-h-screen bg-[#FAF6F0]">
        <div className="mx-auto flex max-w-[480px] items-center justify-between border-b border-[#E5DDD0] bg-[#FAF6F0] px-4 py-2.5">
          <button
            type="button"
            onClick={() => setIsMobileView(false)}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg px-2.5 text-xs font-semibold text-[#1E4638] hover:bg-[#E7F0EC]"
          >
            <Code2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Code &amp; Export</span>
          </button>

          <div className="flex items-center gap-2">
            <PWAInstallButton variant="subtle" />
            <button
              type="button"
              onClick={handleResetDemo}
              aria-label="Reset demo"
              className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg text-[#5F5B54] hover:bg-[#E5DDD0]/50"
            >
              <RotateCcw className="h-4 w-4" />
            </button>
          </div>
        </div>

        <MobileSimulator
          profile={profile}
          uiState={uiState}
          activeScreen={activeScreen}
          fullScreen
          onNavigate={handleNavigateScreen}
          onChangeUiState={setUiState}
          onCompleteVerification={handleCompleteVerification}
        />
        <OfflineIndicator />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F4F4F5] text-zinc-900">
      {/* Top Bar Contract: 3 zones separated by gap-8 */}
      <header className="sticky top-0 z-30 border-b border-zinc-200 bg-white/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-[1380px] items-center justify-between gap-8 px-6 py-3.5">
          <a
            href="#prototype"
            className="font-display text-lg font-semibold tracking-tight text-[#1E4638] whitespace-nowrap shrink-0"
          >
            Sambandh Setu
          </a>

          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-6 text-sm font-medium text-zinc-600"
          >
            <a
              href="#prototype"
              className="hover:text-zinc-900 transition-colors whitespace-nowrap shrink-0"
            >
              Prototype
            </a>
            <a
              href="#kotlin-xml"
              className="hover:text-zinc-900 transition-colors whitespace-nowrap shrink-0"
            >
              Kotlin &amp; XML
            </a>
            <a
              href="#screen-map"
              className="hover:text-zinc-900 transition-colors whitespace-nowrap shrink-0"
            >
              Screen Fixes
            </a>
            <a
              href="#setup-guide"
              className="hover:text-zinc-900 transition-colors whitespace-nowrap shrink-0"
            >
              Build APK
            </a>
          </nav>

          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={handleDownloadZip}
              disabled={isDownloadingZip}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-[#1E4638] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#16362B] disabled:opacity-60 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E4638]"
            >
              <FolderDown className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{isDownloadingZip ? 'Bundling…' : 'Download Android .zip'}</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1380px] space-y-8 px-6 py-8">
        {/* Intro Strip + Shareable Prototype Toolbar */}
        <section id="prototype" className="space-y-5">
          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
            <div className="max-w-2xl">
              <h1 className="font-display text-3xl font-semibold tracking-tight text-zinc-900 text-balance">
                Shareable Mobile Prototype &amp; Android Studio Kit
              </h1>
              <p className="mt-2 text-sm leading-relaxed text-zinc-600">
                Share the full-screen installable Android web prototype link with evaluators on any
                phone, or download the complete Kotlin + XML Gradle project to build a signed or
                debug APK in Android Studio or GitHub Actions.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => setIsMobileView(true)}
                className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-zinc-200 bg-white px-3.5 py-2 text-xs font-semibold text-zinc-900 transition-colors hover:bg-zinc-50 whitespace-nowrap shrink-0"
              >
                <Smartphone className="h-3.5 w-3.5 text-[#1E4638]" aria-hidden="true" />
                <span>Full-Screen Phone Mode</span>
              </button>

              <button
                type="button"
                onClick={handleCopyShareLink}
                className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-zinc-200 bg-white px-3.5 py-2 text-xs font-semibold text-zinc-900 transition-colors hover:bg-zinc-50 whitespace-nowrap shrink-0"
              >
                {copiedShareLink ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-[#1E4638]" aria-hidden="true" />
                    <span>Copied Mobile Link</span>
                  </>
                ) : (
                  <>
                    <Link2 className="h-3.5 w-3.5 text-[#1E4638]" aria-hidden="true" />
                    <span>Copy Shareable App Link</span>
                  </>
                )}
              </button>

              <PWAInstallButton />

              <button
                type="button"
                onClick={handleResetDemo}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-2 text-xs font-semibold text-zinc-700 transition-colors hover:bg-zinc-50 whitespace-nowrap shrink-0"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Reset</span>
              </button>
            </div>
          </div>

          {/* Screen Switcher Bar */}
          <div className="flex items-center gap-1 rounded-xl border border-zinc-200 bg-white p-1 w-fit">
            {(
              [
                { id: 'profile', label: '1. My Profile' },
                { id: 'score_details', label: '2. Score Details' },
                { id: 'complete_profile', label: '3. Complete & Verify' },
              ] as { id: ScreenId; label: string }[]
            ).map((item) => {
              const isActive = activeScreen === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleJumpScreenWithCode(item.id)}
                  className={`min-h-[38px] rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    isActive
                      ? 'bg-[#1E4638] text-white'
                      : 'text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </section>

        {/* Primary Dual Workspace: Phone Simulator + Android Studio Code Explorer */}
        <section className="grid grid-cols-1 items-start gap-8 xl:grid-cols-[410px_1fr]">
          {/* Left Column: Interactive Android Device */}
          <div className="space-y-3">
            <MobileSimulator
              profile={profile}
              uiState={uiState}
              activeScreen={activeScreen}
              onNavigate={handleNavigateScreen}
              onChangeUiState={setUiState}
              onCompleteVerification={handleCompleteVerification}
            />
            <p className="text-center text-xs text-zinc-500">
              Interactive Android preview · Tap rows, Reviewer Switch, or form validation
            </p>
          </div>

          {/* Right Column: Live SampleData State + Ready-to-Paste Kotlin/XML Files */}
          <div id="kotlin-xml" className="space-y-4">
            {/* Live SampleData State Strip */}
            <div className="rounded-2xl border border-zinc-200 bg-white px-5 py-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs font-semibold text-zinc-500">
                  Live In-Memory SampleData State
                </p>
                <div className="flex items-center gap-2 text-xs text-zinc-500">
                  <span>Kotlin + XML</span>
                  <span aria-hidden="true">·</span>
                  <span>View Binding</span>
                  <span aria-hidden="true">·</span>
                  <span>Material 3</span>
                </div>
              </div>

              <div className="mt-3 grid grid-cols-2 gap-4 border-t border-zinc-100 pt-3 sm:grid-cols-5">
                <div>
                  <p className="text-xs text-zinc-500">uiState</p>
                  <p className="mt-0.5 font-mono text-xs font-semibold text-[#1E4638] uppercase">
                    {uiState}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-zinc-500">displayName</p>
                  <p className="mt-0.5 truncate font-mono text-xs font-semibold text-zinc-900">
                    "{profile.displayName}"
                  </p>
                </div>
                <div>
                  <p className="text-xs text-zinc-500">heightCm</p>
                  <p className="mt-0.5 font-mono text-xs font-semibold text-zinc-900 tabular-nums">
                    {profile.heightCm !== null ? `${profile.heightCm} cm` : 'null'}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-zinc-500">isVerified</p>
                  <p className="mt-0.5 font-mono text-xs font-semibold text-zinc-900">
                    {String(profile.isVerified)}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-zinc-500">intents</p>
                  <p className="mt-0.5 truncate font-mono text-xs font-semibold text-zinc-900">
                    {profile.intents.join(', ') || '[]'}
                  </p>
                </div>
              </div>
            </div>

            <CodeExplorer
              selectedFileId={selectedFileId}
              onSelectFile={setSelectedFileId}
            />
          </div>
        </section>

        {/* Part 1 Profile Inspection Fixes & Screen Map */}
        <section
          id="screen-map"
          className="rounded-2xl border border-zinc-200 bg-white p-6"
        >
          <h2 className="font-display text-xl font-semibold text-zinc-900">
            01. Part 1 Profile Fixes Across the 3 Connected Screens
          </h2>
          <div className="mt-4 grid grid-cols-1 gap-6 md:grid-cols-3">
            <div className="border-t border-zinc-200 pt-4">
              <p className="text-sm font-semibold text-[#1E4638]">
                Screen 1 · ProfileActivity.kt
              </p>
              <p className="mt-1.5 text-sm leading-relaxed text-zinc-600">
                Removes duplicate Age and Profession lines, replaces blank Height with a tappable
                Add height action, and swaps the lone green badge for a 4-state Trust Score card
                plus a Reviewer Demo Switch.
              </p>
            </div>

            <div className="border-t border-zinc-200 pt-4">
              <p className="text-sm font-semibold text-[#1E4638]">
                Screen 2 · ScoreDetailsActivity.kt
              </p>
              <p className="mt-1.5 text-sm leading-relaxed text-zinc-600">
                Explains why a new unverified account has no Lakshan Book score yet when pending,
                and displays the 86 / 100 Grade A breakdown across Consistency, Parallelism,
                Pressure, and Follow-through when loaded.
              </p>
            </div>

            <div className="border-t border-zinc-200 pt-4">
              <p className="text-sm font-semibold text-[#1E4638]">
                Screen 3 · CompleteProfileActivity.kt
              </p>
              <p className="mt-1.5 text-sm leading-relaxed text-zinc-600">
                Enforces inline Material TextInputLayout errors for Display Name and Height
                (120–230 cm), blocks selecting more than 2 intents, validates consent, and
                simulates a 1.2s verification save before returning to Screen 1.
              </p>
            </div>
          </div>
        </section>

        {/* Shareable APK Build Guide */}
        <section
          id="setup-guide"
          className="rounded-2xl border border-zinc-200 bg-white p-6"
        >
          <h2 className="font-display text-xl font-semibold text-zinc-900">
            02. Generate &amp; Share Your APK
          </h2>
          <div className="mt-4 grid grid-cols-1 gap-6 md:grid-cols-3">
            <div className="border-t border-zinc-200 pt-4">
              <p className="text-xs font-semibold text-zinc-500">Option A · Instant Mobile Link</p>
              <p className="mt-1 text-sm font-semibold text-zinc-900">
                Installable PWA on Any Phone
              </p>
              <p className="mt-1 text-xs leading-relaxed text-zinc-600">
                Click Copy Shareable App Link and open it in Chrome on Android. Tap Install app to
                place Sambandh Setu on the home screen in full-screen standalone mode offline.
              </p>
            </div>

            <div className="border-t border-zinc-200 pt-4">
              <p className="text-xs font-semibold text-zinc-500">Option B · Cloud APK Build</p>
              <p className="mt-1 text-sm font-semibold text-zinc-900">
                GitHub Actions Artifact (.apk)
              </p>
              <p className="mt-1 text-xs leading-relaxed text-zinc-600">
                Click Download Android .zip and push the extracted folder to GitHub. The included{' '}
                <span className="font-mono">.github/workflows/build-apk.yml</span> compiles{' '}
                <span className="font-mono">app-debug.apk</span> automatically in the cloud.
              </p>
            </div>

            <div className="border-t border-zinc-200 pt-4">
              <p className="text-xs font-semibold text-zinc-500">Option C · Android Studio</p>
              <p className="mt-1 text-sm font-semibold text-zinc-900">
                Local Build APK(s)
              </p>
              <p className="mt-1 text-xs leading-relaxed text-zinc-600">
                Extract <span className="font-mono">sambandh-setu-android-project.zip</span>, open
                in Android Studio Rabbit 3, and run Build &gt; Build Bundle(s) / APK(s) &gt; Build
                APK(s).
              </p>
            </div>
          </div>
        </section>
      </main>

      <OfflineIndicator />
    </div>
  );
}
