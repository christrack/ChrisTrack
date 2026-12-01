import React, { useState } from 'react';
import {
  ArrowRight,
  Camera,
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  MapPin,
  Moon,
  QrCode,
  ShieldCheck,
  Sun,
  UserCheck,
} from '../ui/ChrisIcons';
import type { UserRole } from '../../types';
import { IMAGES } from '../../data/mockData';
import { BottomSheet, Button, Card, ChrislandLogo } from '../ui/Core';

interface LoginScreenProps {
  onLogin: (role: UserRole, showOnboarding?: boolean) => void;
  onNotify: (title: string, type?: 'success' | 'info' | 'warning' | 'error') => void;
  darkMode?: boolean;
  onToggleDarkMode?: () => void;
}

export function LoginScreen({
  onLogin,
  onNotify,
  darkMode,
  onToggleDarkMode,
}: LoginScreenProps) {
  const [identifier, setIdentifier] = useState('CU/22/CSC/0142');
  const [password, setPassword] = useState('••••••••••••');
  const [showPassword, setShowPassword] = useState(false);
  const [forgotOpen, setForgotOpen] = useState(false);
  const [resetEmail, setResetEmail] = useState('t.adeyemi@chrislanduniversity.edu.ng');
  const [resetSent, setResetSent] = useState(false);
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const upper = identifier.trim().toUpperCase();
    if (upper.startsWith('ADMIN')) {
      onLogin('admin', false);
    } else if (upper.startsWith('STAFF') || upper.startsWith('LEC')) {
      onLogin('lecturer', false);
    } else {
      onLogin('student', true);
    }
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-[#F9FAFB] dark:bg-[#030712]">
      {/* Left Brand / Personal Chrisland Campus Panel */}
      <div className="relative lg:w-[46%] bg-[#1E1B4B] px-6 py-10 sm:px-12 lg:py-16 flex flex-col justify-between text-white overflow-hidden">
        {!heroImgFailed && (
          <img
            src={IMAGES.campusCourtyard}
            alt="Chrisland University Abeokuta campus courtyard"
            referrerPolicy="no-referrer"
            onError={() => setHeroImgFailed(true)}
            className="absolute inset-0 w-full h-full object-cover opacity-50"
          />
        )}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-br from-[#1E1B4B]/92 via-[#312E81]/82 to-[#4F46E5]/75"
        />

        <div className="relative z-10">
          <div className="inline-flex items-center gap-3 bg-white/95 dark:bg-[#111827]/95 backdrop-blur-md px-4 py-2.5 rounded-2xl shadow-sm ring-1 ring-white/20">
            <ChrislandLogo size="md" />
          </div>
          <p className="mt-7 text-xs font-semibold tracking-wide text-[#C7D2FE]">
            Chrisland University · Abeokuta
          </p>
          <h1 className="mt-2 font-display font-bold text-3xl sm:text-4xl lg:text-[42px] leading-[1.12] tracking-tight text-white max-w-md [text-wrap:balance]">
            Calm, verified attendance for every lecture hall.
          </h1>
          <p className="mt-4 text-sm sm:text-base text-[#E0E7FF]/90 max-w-md leading-relaxed">
            Three-factor verification built specifically for Chrisland University lecture rooms,
            combining rotating QR passes, accuracy-aware geofencing, and live selfie proof.
          </p>

          {/* Clean 3-Factor Visual Summary */}
          <div className="mt-7 max-w-md rounded-2xl bg-white/12 backdrop-blur-md border border-white/20 p-4 shadow-sm">
            <div className="flex items-center justify-between text-xs font-semibold text-white mb-3">
              <span>Verification Pipeline</span>
              <span className="text-[#86EFAC]">3 / 3 Passed</span>
            </div>
            <div className="grid grid-cols-3 gap-2 text-xs">
              <div className="rounded-xl bg-white/95 px-3 py-2.5 flex items-center gap-2">
                <QrCode className="w-4 h-4 text-[#6366F1] shrink-0" />
                <span className="font-semibold text-[#111827] truncate">30s QR</span>
              </div>
              <div className="rounded-xl bg-white/95 px-3 py-2.5 flex items-center gap-2">
                <MapPin className="w-4 h-4 text-[#22C55E] shrink-0" />
                <span className="font-semibold text-[#111827] truncate tabular-nums">14m ±8m</span>
              </div>
              <div className="rounded-xl bg-white/95 px-3 py-2.5 flex items-center gap-2">
                <Camera className="w-4 h-4 text-[#6366F1] shrink-0" />
                <span className="font-semibold text-[#111827] truncate">Selfie</span>
              </div>
            </div>
          </div>
        </div>

        <div className="relative z-10 mt-8 grid grid-cols-3 gap-3 max-w-md">
          <div className="bg-white/12 backdrop-blur-md rounded-2xl p-3.5 border border-white/20">
            <p className="font-display font-bold text-lg text-white tabular-nums">30s</p>
            <p className="text-[11px] font-medium text-[#C7D2FE] mt-0.5">Rotating QR</p>
          </div>
          <div className="bg-white/12 backdrop-blur-md rounded-2xl p-3.5 border border-white/20">
            <p className="font-display font-bold text-lg text-white tabular-nums">20–50m</p>
            <p className="text-[11px] font-medium text-[#C7D2FE] mt-0.5">Room Geofence</p>
          </div>
          <div className="bg-white/12 backdrop-blur-md rounded-2xl p-3.5 border border-white/20">
            <p className="font-display font-bold text-lg text-white tabular-nums">75%</p>
            <p className="text-[11px] font-medium text-[#C7D2FE] mt-0.5">Exam Threshold</p>
          </div>
        </div>
      </div>

      {/* Right Login Card */}
      <div className="relative flex-1 flex items-center justify-center p-6 sm:p-10 lg:p-16">
        {onToggleDarkMode && (
          <button
            type="button"
            onClick={onToggleDarkMode}
            aria-label="Toggle light or dark mode"
            className="absolute top-5 right-5 min-h-[44px] min-w-[44px] rounded-xl flex items-center justify-center bg-[#FFFFFF] dark:bg-[#111827] border border-[#E5E7EB] dark:border-[#1F2937] text-[#6B7280] dark:text-[#9CA3AF] hover:text-[#111827] dark:hover:text-white cursor-pointer"
          >
            {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
        )}
        <div className="w-full max-w-md">
          <Card padding="p-6 sm:p-8">
            <div className="mb-6">
              <h2 className="font-display font-bold text-2xl text-[#111827] dark:text-white">
                Sign in to ChrisTrack
              </h2>
              <p className="text-sm text-[#6B7280] dark:text-[#9CA3AF] mt-1">
                Use your Chrisland University matric number or staff ID.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label
                  htmlFor="login-id"
                  className="block text-xs font-semibold text-[#374151] dark:text-[#D1D5DB] mb-1.5"
                >
                  Matric Number / Staff ID
                </label>
                <div className="relative">
                  <UserCheck className="w-4 h-4 text-[#6B7280] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="login-id"
                    type="text"
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    placeholder="e.g. CU/22/CSC/0142"
                    className="w-full min-h-[48px] pl-10 pr-4 rounded-[14px] bg-[#F9FAFB] dark:bg-[#030712] border border-[#E5E7EB] dark:border-[#1F2937] text-sm text-[#111827] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#6366F1]"
                    required
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label
                    htmlFor="login-password"
                    className="block text-xs font-semibold text-[#374151] dark:text-[#D1D5DB]"
                  >
                    Password
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setResetSent(false);
                      setForgotOpen(true);
                    }}
                    className="text-xs font-semibold text-[#6366F1] hover:text-[#4F46E5] dark:text-[#818CF8] cursor-pointer"
                  >
                    Forgot password?
                  </button>
                </div>
                <div className="relative">
                  <Lock className="w-4 h-4 text-[#6B7280] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full min-h-[48px] pl-10 pr-12 rounded-[14px] bg-[#F9FAFB] dark:bg-[#030712] border border-[#E5E7EB] dark:border-[#1F2937] text-sm text-[#111827] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#6366F1]"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-2 top-1/2 -translate-y-1/2 min-h-[40px] min-w-[40px] flex items-center justify-center text-[#6B7280] hover:text-[#111827] dark:hover:text-white cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <Button type="submit" variant="gradient" size="lg" className="w-full mt-2">
                <span>Sign In</span>
                <ArrowRight className="w-4 h-4" />
              </Button>
            </form>

            <div className="mt-6 pt-5 border-t border-[#E5E7EB] dark:border-[#1F2937]">
              <p className="text-xs font-medium text-[#6B7280] dark:text-[#9CA3AF] mb-3">
                Quick Portal Access
              </p>
              <div className="grid grid-cols-3 gap-2">
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() => onLogin('student', true)}
                >
                  Student
                </Button>
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() => onLogin('lecturer', false)}
                >
                  Lecturer
                </Button>
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() => onLogin('admin', false)}
                >
                  Admin
                </Button>
              </div>
            </div>
          </Card>
        </div>
      </div>

      <BottomSheet
        open={forgotOpen}
        onClose={() => setForgotOpen(false)}
        title="Reset Portal Password"
        subtitle="We will send a secure link to your @chrislanduniversity.edu.ng inbox"
      >
        {resetSent ? (
          <div className="text-center py-4">
            <div className="w-14 h-14 rounded-2xl bg-[#F0FDF4] dark:bg-emerald-950/50 text-[#22C55E] flex items-center justify-center mx-auto mb-3">
              <CheckCircle2 className="w-7 h-7" />
            </div>
            <h4 className="font-display font-bold text-base text-[#111827] dark:text-white">
              Reset link dispatched
            </h4>
            <p className="text-sm text-[#6B7280] dark:text-[#9CA3AF] mt-1">
              Check <span className="font-medium text-[#111827] dark:text-white">{resetEmail}</span>{' '}
              within the next 15 minutes.
            </p>
            <Button
              variant="primary"
              className="w-full mt-5"
              onClick={() => setForgotOpen(false)}
            >
              Back to Sign In
            </Button>
          </div>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setResetSent(true);
              onNotify('Password reset link sent to your university email', 'success');
            }}
            className="space-y-4"
          >
            <div>
              <label
                htmlFor="reset-email"
                className="block text-xs font-semibold text-[#374151] dark:text-[#D1D5DB] mb-1.5"
              >
                University Email
              </label>
              <input
                id="reset-email"
                type="email"
                value={resetEmail}
                onChange={(e) => setResetEmail(e.target.value)}
                className="w-full min-h-[48px] px-4 rounded-[14px] bg-[#F9FAFB] dark:bg-[#030712] border border-[#E5E7EB] dark:border-[#1F2937] text-sm text-[#111827] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#6366F1]"
                required
              />
            </div>
            <Button type="submit" variant="primary" className="w-full">
              Send Reset Link
            </Button>
          </form>
        )}
      </BottomSheet>
    </div>
  );
}

interface PermissionOnboardingProps {
  cameraGranted: boolean;
  locationGranted: boolean;
  onAllowCamera: () => void;
  onAllowLocation: () => void;
  onFinish: () => void;
}

export function PermissionOnboarding({
  cameraGranted,
  locationGranted,
  onAllowCamera,
  onAllowLocation,
  onFinish,
}: PermissionOnboardingProps) {
  const [step, setStep] = useState<1 | 2>(1);

  const handleCameraAllow = async () => {
    try {
      if (navigator.mediaDevices?.getUserMedia) {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true });
        stream.getTracks().forEach((t) => t.stop());
      }
    } catch {
      // Fall back cleanly inside prototype sandbox
    }
    onAllowCamera();
    setStep(2);
  };

  const handleLocationAllow = () => {
    try {
      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
          () => {},
          () => {},
          { timeout: 1500 }
        );
      }
    } catch {
      // Sandbox safe
    }
    onAllowLocation();
    onFinish();
  };

  return (
    <div className="min-h-screen bg-[#F9FAFB] dark:bg-[#030712] flex items-center justify-center p-5">
      <div className="w-full max-w-md">
        <div className="flex items-center justify-between mb-6">
          <ChrislandLogo size="sm" />
          <div className="flex items-center gap-2">
            <span
              className={`h-2 rounded-full transition-all ${
                step === 1 ? 'w-7 bg-[#6366F1]' : 'w-2 bg-[#E5E7EB] dark:bg-[#1F2937]'
              }`}
            />
            <span
              className={`h-2 rounded-full transition-all ${
                step === 2 ? 'w-7 bg-[#6366F1]' : 'w-2 bg-[#E5E7EB] dark:bg-[#1F2937]'
              }`}
            />
          </div>
        </div>

        <Card padding="p-6 sm:p-8" className="text-center">
          {step === 1 ? (
            <>
              <div className="w-20 h-20 rounded-3xl chris-gradient mx-auto flex items-center justify-center shadow-sm">
                <Camera className="w-9 h-9 text-[#1E1B4B]" />
              </div>
              <h2 className="mt-6 font-display font-bold text-2xl text-[#111827] dark:text-white [text-wrap:balance]">
                Camera access for live QR & selfie verification
              </h2>
              <p className="mt-3 text-sm text-[#6B7280] dark:text-[#9CA3AF] leading-relaxed">
                ChrisTrack scans your lecturer&apos;s rotating classroom QR code and captures a
                live check-in selfie. Gallery uploads are never used, and your camera turns off
                right after check-in.
              </p>

              <div className="mt-6 text-left bg-[#F9FAFB] dark:bg-[#030712] rounded-2xl p-4 border border-[#E5E7EB] dark:border-[#1F2937] space-y-2.5 text-xs text-[#374151] dark:text-[#D1D5DB]">
                <div className="flex items-center gap-2.5">
                  <ShieldCheck className="w-4 h-4 text-[#22C55E] shrink-0" />
                  <span>Captures live frame only during active attendance</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <ShieldCheck className="w-4 h-4 text-[#22C55E] shrink-0" />
                  <span>Stored securely for lecturer review & audit proof</span>
                </div>
              </div>

              <div className="mt-7 space-y-2.5">
                <Button
                  variant="gradient"
                  size="lg"
                  className="w-full"
                  onClick={handleCameraAllow}
                >
                  {cameraGranted ? 'Camera Allowed · Continue' : 'Allow Camera Access'}
                </Button>
                <Button
                  variant="ghost"
                  size="md"
                  className="w-full"
                  onClick={() => setStep(2)}
                >
                  Skip for now
                </Button>
              </div>
            </>
          ) : (
            <>
              <div className="w-20 h-20 rounded-3xl chris-gradient mx-auto flex items-center justify-center shadow-sm">
                <MapPin className="w-9 h-9 text-[#1E1B4B]" />
              </div>
              <h2 className="mt-6 font-display font-bold text-2xl text-[#111827] dark:text-white [text-wrap:balance]">
                Location access to confirm you&apos;re in the lecture room
              </h2>
              <p className="mt-3 text-sm text-[#6B7280] dark:text-[#9CA3AF] leading-relaxed">
                We check your GPS coordinates and accuracy halo against the classroom&apos;s
                geofence only when you tap Mark Attendance. We never track you in the background.
              </p>

              <div className="mt-6 text-left bg-[#F9FAFB] dark:bg-[#030712] rounded-2xl p-4 border border-[#E5E7EB] dark:border-[#1F2937] space-y-2.5 text-xs text-[#374151] dark:text-[#D1D5DB]">
                <div className="flex items-center gap-2.5">
                  <ShieldCheck className="w-4 h-4 text-[#22C55E] shrink-0" />
                  <span>Accuracy-aware check prevents false indoor rejections</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <ShieldCheck className="w-4 h-4 text-[#22C55E] shrink-0" />
                  <span>Zero background tracking outside check-in</span>
                </div>
              </div>

              <div className="mt-7 space-y-2.5">
                <Button
                  variant="gradient"
                  size="lg"
                  className="w-full"
                  onClick={handleLocationAllow}
                >
                  {locationGranted ? 'Location Allowed · Go to Dashboard' : 'Allow Location While Using App'}
                </Button>
                <Button
                  variant="ghost"
                  size="md"
                  className="w-full"
                  onClick={onFinish}
                >
                  Continue to Dashboard
                </Button>
              </div>
            </>
          )}
        </Card>
      </div>
    </div>
  );
}
