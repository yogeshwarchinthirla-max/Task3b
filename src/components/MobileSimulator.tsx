import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Check,
  ChevronRight,
  Loader2,
  Lock,
  ShieldCheck,
  ShieldQuestion,
} from 'lucide-react';
import { ALL_INTENTS } from '../data/androidCodeFiles';
import { IntentOption, ScreenId, UiState, UserProfile } from '../types/sambandh';

interface MobileSimulatorProps {
  profile: UserProfile;
  uiState: UiState;
  activeScreen: ScreenId;
  fullScreen?: boolean;
  onNavigate: (screen: ScreenId) => void;
  onChangeUiState: (state: UiState) => void;
  onCompleteVerification: (data: {
    displayName: string;
    heightCm: number;
    intents: IntentOption[];
  }) => void;
}

export const MobileSimulator: React.FC<MobileSimulatorProps> = ({
  profile,
  uiState,
  activeScreen,
  fullScreen = false,
  onNavigate,
  onChangeUiState,
  onCompleteVerification,
}) => {
  // Screen 3 form state
  const [nameInput, setNameInput] = useState(profile.displayName);
  const [heightInput, setHeightInput] = useState(profile.heightCm ? String(profile.heightCm) : '');
  const [selectedIntents, setSelectedIntents] = useState<IntentOption[]>(profile.intents);
  const [consentChecked, setConsentChecked] = useState(profile.consentAccepted);

  const [nameError, setNameError] = useState<string | null>(null);
  const [heightError, setHeightError] = useState<string | null>(null);
  const [intentError, setIntentError] = useState<string | null>(null);
  const [consentError, setConsentError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  // Sync form when entering Screen 3 or when profile resets externally
  useEffect(() => {
    if (activeScreen === 'complete_profile') {
      setNameInput(profile.displayName);
      setHeightInput(profile.heightCm ? String(profile.heightCm) : '');
      setSelectedIntents(profile.intents);
      setConsentChecked(profile.consentAccepted);
      setNameError(null);
      setHeightError(null);
      setIntentError(null);
      setConsentError(null);
      setIsSaving(false);
    }
  }, [activeScreen, profile]);

  const validateName = (value: string): boolean => {
    if (!value.trim()) {
      setNameError('Display name cannot be empty.');
      return false;
    }
    setNameError(null);
    return true;
  };

  const validateHeight = (value: string): boolean => {
    const trimmed = value.trim();
    if (!trimmed) {
      setHeightError('Enter your height in cm.');
      return false;
    }
    const parsed = Number(trimmed);
    if (!Number.isInteger(parsed) || parsed < 120 || parsed > 230) {
      setHeightError('Enter a realistic height between 120 and 230 cm.');
      return false;
    }
    setHeightError(null);
    return true;
  };

  const handleToggleIntent = (intent: IntentOption) => {
    if (isSaving) return;
    if (selectedIntents.includes(intent)) {
      const next = selectedIntents.filter((item) => item !== intent);
      setSelectedIntents(next);
      if (next.length > 0) setIntentError(null);
    } else {
      if (selectedIntents.length >= 2) {
        setIntentError('You can select up to 2 intents only.');
        return;
      }
      setSelectedIntents([...selectedIntents, intent]);
      setIntentError(null);
    }
  };

  const handleSubmitForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (isSaving) return;

    const isNameOk = validateName(nameInput);
    const isHeightOk = validateHeight(heightInput);
    const isIntentOk =
      selectedIntents.length >= 1
        ? (setIntentError(null), true)
        : (setIntentError('Select at least 1 intent before saving.'), false);
    const isConsentOk = consentChecked
      ? (setConsentError(null), true)
      : (setConsentError('Please accept the live face-check consent to continue.'), false);

    if (!isNameOk || !isHeightOk || !isIntentOk || !isConsentOk) {
      return;
    }

    setIsSaving(true);
    window.setTimeout(() => {
      onCompleteVerification({
        displayName: nameInput.trim(),
        heightCm: Number(heightInput.trim()),
        intents: selectedIntents,
      });
      setIsSaving(false);
    }, 1200);
  };

  const handleRetryFromProfile = () => {
    onChangeUiState('loading');
    window.setTimeout(() => {
      onChangeUiState(profile.isVerified ? 'loaded' : 'pending');
    }, 900);
  };

  const handleRetryFromDetails = () => {
    onChangeUiState('loading');
    window.setTimeout(() => {
      onChangeUiState('loaded');
    }, 900);
  };

  const avatarInitial = profile.displayName.trim().charAt(0).toUpperCase() || 'S';

  return (
    <div
      className={
        fullScreen
          ? 'mx-auto w-full max-w-[480px] bg-[#FAF6F0] text-[#1F2421]'
          : 'mx-auto w-full max-w-[390px] rounded-[42px] border-[8px] border-[#1F2421] bg-[#1F2421] p-1.5 shadow-xl'
      }
    >
      {/* Inner Android Screen Viewport */}
      <div
        className={
          fullScreen
            ? 'flex flex-col bg-[#FAF6F0] text-[#1F2421]'
            : 'flex h-[736px] flex-col overflow-hidden rounded-[34px] bg-[#FAF6F0] text-[#1F2421]'
        }
      >
        {/* Android Status Bar (only in desktop bezel preview) */}
        {!fullScreen && (
          <div className="flex shrink-0 items-center justify-between px-6 pt-3 pb-2 text-[11px] font-medium text-[#5F5B54] tabular-nums">
            <span>9:41</span>
            <div className="h-3.5 w-20 rounded-full bg-[#1F2421]/90" aria-hidden="true" />
            <span>5G · 94%</span>
          </div>
        )}

        {/* Scrollable Activity Content */}
        <div
          className={
            fullScreen
              ? 'flex-1 px-5 pb-10 pt-4'
              : 'flex-1 overflow-y-auto px-5 pb-6 pt-2'
          }
        >
          {activeScreen === 'profile' && (
            <div className="space-y-4">
              {/* Screen 1 Top Bar */}
              <div>
                <h2 className="font-display text-2xl font-semibold tracking-tight text-[#1E4638]">
                  My Profile
                </h2>
                <p className="mt-0.5 text-xs text-[#5F5B54]">
                  Identity, preferences &amp; Lakshan Book standing
                </p>
              </div>

              {/* Cleaned Profile Card */}
              <section
                aria-label="Profile overview"
                className="rounded-2xl border border-[#E5DDD0] bg-[#FFFDF9] p-4"
              >
                <div className="flex items-center gap-3.5">
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full border border-[#E5DDD0] bg-[#E7F0EC] font-display text-xl font-semibold text-[#1E4638]">
                    {avatarInitial}
                  </div>
                  <div className="min-w-0">
                    <h3 className="truncate text-lg font-bold text-[#1F2421] tabular-nums">
                      {profile.displayName} · {profile.age}
                    </h3>
                    <p className="truncate text-xs text-[#5F5B54]">{profile.location}</p>
                  </div>
                </div>

                <div className="my-3.5 h-px bg-[#E5DDD0]" />

                <dl className="space-y-2 text-sm">
                  <div className="flex items-baseline justify-between gap-3">
                    <dt className="text-xs text-[#5F5B54]">Education</dt>
                    <dd className="font-medium text-[#1F2421]">{profile.education}</dd>
                  </div>
                  <div className="flex items-baseline justify-between gap-3">
                    <dt className="text-xs text-[#5F5B54]">Profession</dt>
                    <dd className="font-medium text-[#1F2421]">{profile.profession}</dd>
                  </div>
                  <div className="flex items-baseline justify-between gap-3">
                    <dt className="text-xs text-[#5F5B54]">Height</dt>
                    <dd className="tabular-nums">
                      {profile.heightCm !== null ? (
                        <span className="font-medium text-[#1F2421]">{profile.heightCm} cm</span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => onNavigate('complete_profile')}
                          className="min-h-[32px] font-semibold text-[#B84A5B] underline decoration-[#B84A5B]/50 underline-offset-2 transition-colors hover:text-[#963645] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E4638]"
                        >
                          Add height
                        </button>
                      )}
                    </dd>
                  </div>
                </dl>
              </section>

              {/* Trust Score (Lakshan Book) Card — 4 UI States */}
              <section
                aria-label="Lakshan Book trust score"
                className="rounded-2xl border border-[#E5DDD0] bg-[#FFFDF9] p-4"
              >
                <p className="text-xs font-semibold text-[#5F5B54]">Lakshan Book Trust Score</p>

                {uiState === 'pending' && (
                  <div className="mt-2.5">
                    <p className="text-base font-bold text-[#1F2421]">Score pending</p>
                    <p className="mt-1 text-xs leading-relaxed text-[#5F5B54]">
                      Complete verification to unlock your 0–100 Lakshan Book trust score
                    </p>
                    <button
                      type="button"
                      onClick={() => onNavigate('complete_profile')}
                      className="mt-3.5 flex min-h-[44px] w-full items-center justify-center rounded-xl bg-[#1E4638] px-4 py-2.5 text-sm font-semibold text-[#FFFDF9] transition-colors hover:bg-[#16362B] active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E4638]"
                    >
                      Complete Verification
                    </button>
                  </div>
                )}

                {uiState === 'loading' && (
                  <div className="mt-3 flex items-center gap-3 py-2">
                    <Loader2 className="h-5 w-5 animate-spin text-[#1E4638]" aria-hidden="true" />
                    <span className="text-sm text-[#5F5B54]">Loading your trust score…</span>
                  </div>
                )}

                {uiState === 'error' && (
                  <div className="mt-2.5">
                    <div className="flex items-start gap-2.5 text-[#B91C1C]">
                      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                      <p className="text-xs leading-relaxed font-medium">
                        Could not load score. Check connection and try again.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={handleRetryFromProfile}
                      className="mt-3 inline-flex min-h-[40px] items-center justify-center rounded-xl border border-[#B84A5B] px-4 py-1.5 text-xs font-semibold text-[#B84A5B] transition-colors hover:bg-[#F9EAEC] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B84A5B]"
                    >
                      Retry
                    </button>
                  </div>
                )}

                {uiState === 'loaded' && (
                  <div className="mt-2.5">
                    <p className="text-xl font-bold text-[#1E4638] tabular-nums">
                      {profile.trustScore} / 100 · Grade {profile.trustGrade}
                    </p>
                    <div className="mt-2 inline-flex items-center gap-1.5 rounded-lg bg-[#E7F0EC] px-2.5 py-1 text-xs font-semibold text-[#1E4638]">
                      <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Identity Verified</span>
                    </div>
                  </div>
                )}
              </section>

              {/* Quick Action Rows & My Journey */}
              <section
                aria-label="Profile actions"
                className="overflow-hidden rounded-2xl border border-[#E5DDD0] bg-[#FFFDF9]"
              >
                <button
                  type="button"
                  onClick={() => onNavigate('score_details')}
                  className="flex min-h-[50px] w-full items-center justify-between px-4 py-3 text-left transition-colors hover:bg-[#F3ECE1]/60 focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#1E4638]"
                >
                  <span className="text-sm font-semibold text-[#1F2421]">View Score Details</span>
                  <ChevronRight className="h-4 w-4 text-[#5F5B54]" aria-hidden="true" />
                </button>

                <div className="mx-4 h-px bg-[#E5DDD0]" />

                <button
                  type="button"
                  onClick={() => onNavigate('complete_profile')}
                  className="flex min-h-[50px] w-full items-center justify-between px-4 py-3 text-left transition-colors hover:bg-[#F3ECE1]/60 focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#1E4638]"
                >
                  <span className="text-sm font-semibold text-[#1F2421]">
                    Complete Verification / Edit Info
                  </span>
                  <ChevronRight className="h-4 w-4 text-[#5F5B54]" aria-hidden="true" />
                </button>

                <div className="mx-4 h-px bg-[#E5DDD0]" />

                <div className="px-4 py-3">
                  <p className="text-xs text-[#5F5B54]">My Journey</p>
                  <p className="mt-0.5 text-sm font-semibold text-[#1E4638]">
                    {profile.intents.length > 0
                      ? profile.intents.join(' · ')
                      : 'No intent selected yet'}
                  </p>
                </div>
              </section>

              {/* Reviewer Demo Switch */}
              <section aria-label="Reviewer demo state switch" className="pt-1">
                <p className="text-xs font-medium text-[#5F5B54]">Reviewer Demo Switch</p>
                <div className="mt-2 grid grid-cols-4 gap-1 rounded-xl border border-[#E5DDD0] bg-[#F3ECE1] p-1">
                  {(['pending', 'loading', 'error', 'loaded'] as UiState[]).map((stateKey) => {
                    const active = uiState === stateKey;
                    return (
                      <button
                        key={stateKey}
                        type="button"
                        onClick={() => onChangeUiState(stateKey)}
                        className={`min-h-[36px] rounded-lg px-2 text-xs font-semibold capitalize transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#1E4638] ${
                          active
                            ? 'bg-[#1E4638] text-[#FFFDF9] shadow-xs'
                            : 'text-[#5F5B54] hover:text-[#1F2421]'
                        }`}
                      >
                        {stateKey}
                      </button>
                    );
                  })}
                </div>
              </section>
            </div>
          )}

          {activeScreen === 'score_details' && (
            <div className="space-y-4">
              {/* Screen 2 Top Bar */}
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onNavigate('profile')}
                  aria-label="Back to My Profile"
                  className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-[#1E4638] transition-colors hover:bg-[#E7F0EC] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E4638]"
                >
                  <ArrowLeft className="h-5 w-5" />
                </button>
                <h2 className="font-display text-xl font-semibold text-[#1E4638]">
                  Trust Score Details
                </h2>
              </div>

              {uiState === 'pending' && (
                <div className="rounded-2xl border border-[#E5DDD0] bg-[#FFFDF9] p-5">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#F9EAEC] text-[#B84A5B]">
                    <ShieldQuestion className="h-6 w-6" aria-hidden="true" />
                  </div>
                  <h3 className="mt-3.5 text-base font-bold text-[#1F2421]">No Trust Score Yet</h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#5F5B54]">
                    New accounts stay ungraded until live verification is completed. Start
                    verification to generate your 0–100 Lakshan Book score.
                  </p>
                  <button
                    type="button"
                    onClick={() => onNavigate('complete_profile')}
                    className="mt-4 flex min-h-[44px] w-full items-center justify-center rounded-xl bg-[#1E4638] px-4 py-2.5 text-sm font-semibold text-[#FFFDF9] transition-colors hover:bg-[#16362B]"
                  >
                    Start Verification
                  </button>
                </div>
              )}

              {uiState === 'loading' && (
                <div className="flex h-56 flex-col items-center justify-center rounded-2xl border border-[#E5DDD0] bg-[#FFFDF9] p-5">
                  <Loader2 className="h-7 w-7 animate-spin text-[#1E4638]" aria-hidden="true" />
                  <p className="mt-3 text-sm text-[#5F5B54]">Fetching score details…</p>
                </div>
              )}

              {uiState === 'error' && (
                <div className="rounded-2xl border border-[#E5DDD0] bg-[#FFFDF9] p-5">
                  <div className="flex items-start gap-2.5 text-[#B91C1C]">
                    <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
                    <p className="text-sm font-medium leading-relaxed">
                      Could not load score. Check connection and try again.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleRetryFromDetails}
                    className="mt-4 inline-flex min-h-[44px] items-center justify-center rounded-xl border border-[#B84A5B] px-5 py-2 text-sm font-semibold text-[#B84A5B] transition-colors hover:bg-[#F9EAEC]"
                  >
                    Retry
                  </button>
                </div>
              )}

              {uiState === 'loaded' && (
                <div className="space-y-4">
                  <div className="rounded-2xl border border-[#E5DDD0] bg-[#FFFDF9] p-5">
                    <p className="text-xs font-semibold text-[#5F5B54]">Lakshan Book Standing</p>
                    <p className="mt-1 font-display text-3xl font-bold text-[#1E4638] tabular-nums">
                      {profile.trustScore} / 100 · Grade {profile.trustGrade}
                    </p>
                    <p className="mt-2 text-xs font-semibold text-[#B84A5B]">
                      {profile.recoveryNote}
                    </p>
                  </div>

                  <div className="rounded-2xl border border-[#E5DDD0] bg-[#FFFDF9] px-4 py-2">
                    {profile.signals.map((signal, idx) => (
                      <div key={signal.id}>
                        <div className="py-3">
                          <p className="text-sm font-bold text-[#1F2421]">{signal.label}</p>
                          <p className="mt-0.5 text-xs font-semibold text-[#1E4638]">
                            {signal.status}
                          </p>
                          <p className="mt-0.5 text-xs text-[#5F5B54]">{signal.detail}</p>
                        </div>
                        {idx < profile.signals.length - 1 && <div className="h-px bg-[#E5DDD0]" />}
                      </div>
                    ))}
                  </div>

                  <div className="flex items-start gap-2 rounded-xl bg-[#F3ECE1] p-3.5 text-xs leading-relaxed text-[#5F5B54]">
                    <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#1E4638]" aria-hidden="true" />
                    <span>
                      Private message content is never read—only patterns and verified reports
                      count.
                    </span>
                  </div>
                </div>
              )}
            </div>
          )}

          {activeScreen === 'complete_profile' && (
            <form onSubmit={handleSubmitForm} noValidate className="space-y-4">
              {/* Screen 3 Top Bar */}
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={isSaving}
                  onClick={() => onNavigate('profile')}
                  aria-label="Back to My Profile"
                  className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-[#1E4638] transition-colors hover:bg-[#E7F0EC] disabled:opacity-50"
                >
                  <ArrowLeft className="h-5 w-5" />
                </button>
                <h2 className="font-display text-xl font-semibold text-[#1E4638]">
                  Complete Profile &amp; Verify
                </h2>
              </div>

              {/* Display Name */}
              <div>
                <label
                  htmlFor="sim-display-name"
                  className="block text-xs font-semibold text-[#1F2421]"
                >
                  Display Name
                </label>
                <input
                  id="sim-display-name"
                  type="text"
                  value={nameInput}
                  disabled={isSaving}
                  onChange={(e) => {
                    setNameInput(e.target.value);
                    validateName(e.target.value);
                  }}
                  placeholder="Enter display name"
                  className={`mt-1.5 w-full rounded-xl border bg-[#FFFDF9] px-3.5 py-3 text-sm text-[#1F2421] outline-none transition-colors focus:ring-2 ${
                    nameError
                      ? 'border-[#B91C1C] focus:ring-[#B91C1C]/20'
                      : 'border-[#E5DDD0] focus:border-[#1E4638] focus:ring-[#1E4638]/20'
                  }`}
                />
                {nameError && (
                  <p className="mt-1 text-xs font-medium text-[#B91C1C]">{nameError}</p>
                )}
              </div>

              {/* Height (cm) */}
              <div>
                <label
                  htmlFor="sim-height-cm"
                  className="block text-xs font-semibold text-[#1F2421]"
                >
                  Height (cm)
                </label>
                <input
                  id="sim-height-cm"
                  type="number"
                  inputMode="numeric"
                  min={120}
                  max={230}
                  value={heightInput}
                  disabled={isSaving}
                  onChange={(e) => {
                    setHeightInput(e.target.value);
                    validateHeight(e.target.value);
                  }}
                  placeholder="e.g. 172"
                  className={`mt-1.5 w-full rounded-xl border bg-[#FFFDF9] px-3.5 py-3 text-sm text-[#1F2421] tabular-nums outline-none transition-colors focus:ring-2 ${
                    heightError
                      ? 'border-[#B91C1C] focus:ring-[#B91C1C]/20'
                      : 'border-[#E5DDD0] focus:border-[#1E4638] focus:ring-[#1E4638]/20'
                  }`}
                />
                {heightError && (
                  <p className="mt-1 text-xs font-medium text-[#B91C1C]">{heightError}</p>
                )}
              </div>

              {/* Looking For (Intent Chips, max 2) */}
              <div>
                <p className="text-xs font-semibold text-[#1F2421]">
                  Looking For (choose 1 or 2)
                </p>
                <div className="mt-2 grid grid-cols-2 gap-2">
                  {ALL_INTENTS.map((intent) => {
                    const checked = selectedIntents.includes(intent);
                    return (
                      <button
                        key={intent}
                        type="button"
                        disabled={isSaving}
                        onClick={() => handleToggleIntent(intent)}
                        className={`flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#1E4638] ${
                          checked
                            ? 'border-[#1E4638] bg-[#E7F0EC] text-[#1E4638]'
                            : 'border-[#E5DDD0] bg-[#FFFDF9] text-[#5F5B54] hover:border-[#1E4638]/40'
                        }`}
                      >
                        {checked && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
                        <span>{intent}</span>
                      </button>
                    );
                  })}
                </div>
                {intentError && (
                  <p className="mt-1.5 text-xs font-medium text-[#B91C1C]">{intentError}</p>
                )}
              </div>

              {/* Verification Consent Checkbox */}
              <div>
                <label className="flex min-h-[44px] cursor-pointer items-start gap-2.5 rounded-xl border border-[#E5DDD0] bg-[#FFFDF9] p-3">
                  <input
                    type="checkbox"
                    checked={consentChecked}
                    disabled={isSaving}
                    onChange={(e) => {
                      setConsentChecked(e.target.checked);
                      if (e.target.checked) setConsentError(null);
                    }}
                    className="mt-0.5 h-4 w-4 accent-[#1E4638]"
                  />
                  <span className="text-xs leading-relaxed text-[#1F2421]">
                    I agree to complete a live face-check verification
                  </span>
                </label>
                {consentError && (
                  <p className="mt-1 text-xs font-medium text-[#B91C1C]">{consentError}</p>
                )}
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={isSaving}
                className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-[#1E4638] px-4 py-3 text-sm font-semibold text-[#FFFDF9] transition-colors hover:bg-[#16362B] disabled:cursor-not-allowed disabled:opacity-75"
              >
                {isSaving ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    <span>Saving…</span>
                  </>
                ) : (
                  <span>Save &amp; Simulate Verification</span>
                )}
              </button>
            </form>
          )}
        </div>

        {/* Android Gesture Pill (only in desktop bezel preview) */}
        {!fullScreen && (
          <div className="flex shrink-0 justify-center py-2">
            <div className="h-1 w-24 rounded-full bg-[#1F2421]/25" aria-hidden="true" />
          </div>
        )}
      </div>
    </div>
  );
};
