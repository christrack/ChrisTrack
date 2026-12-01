import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlertTriangle,
  ArrowLeft,
  Camera,
  CameraOff,
  CheckCircle2,
  ChevronDown,
  Clock,
  CloudOff,
  LocateOff,
  MapPin,
  QrCode,
  RefreshCw,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  SlidersHorizontal,
  Wifi,
  X,
} from '../ui/ChrisIcons';
import type {
  AttendanceRecord,
  LectureRoom,
  OfflineQueuedCheckIn,
  TodayClass,
  VerificationScenario,
} from '../../types';
import { CURRENT_STUDENT, IMAGES } from '../../data/mockData';
import { Button, Card, StatusBadge } from '../ui/Core';
import { GeoCampusMap } from '../ui/GeoCampusMap';

interface MarkAttendanceFlowProps {
  open: boolean;
  liveClass: TodayClass;
  room: LectureRoom;
  qrRotationSeconds: number;
  onClose: () => void;
  onVerifiedComplete: (record: AttendanceRecord) => void;
  onOfflineQueue: (item: OfflineQueuedCheckIn) => void;
  onSyncOfflineItem: (id: string) => void;
}

type FlowStep = 'scan_qr' | 'location_check' | 'selfie_capture' | 'result';

const SCENARIO_LABELS: { id: VerificationScenario; label: string }[] = [
  { id: 'happy', label: 'All Pass' },
  { id: 'expired_qr', label: 'Expired QR' },
  { id: 'too_far', label: 'Too Far' },
  { id: 'weak_gps', label: 'Weak GPS' },
  { id: 'camera_denied', label: 'Camera Denied' },
  { id: 'location_off', label: 'Location Off' },
  { id: 'offline_queue', label: 'No Internet' },
  { id: 'anti_cheat_flag', label: 'Anti-Cheat Flag' },
];

export function MarkAttendanceFlow({
  open,
  liveClass,
  room,
  qrRotationSeconds,
  onClose,
  onVerifiedComplete,
  onOfflineQueue,
  onSyncOfflineItem,
}: MarkAttendanceFlowProps) {
  const [step, setStep] = useState<FlowStep>('scan_qr');
  const [scenario, setScenario] = useState<VerificationScenario>('happy');
  const [showSimulatorBar, setShowSimulatorBar] = useState(false);
  const [qrCountdown, setQrCountdown] = useState(qrRotationSeconds);
  const [qrError, setQrError] = useState(false);
  const [capturedSelfie, setCapturedSelfie] = useState<string | null>(null);
  const [isScanning, setIsScanning] = useState(false);
  const [isCheckingGps, setIsCheckingGps] = useState(false);
  const [gpsChecked, setGpsChecked] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [resultType, setResultType] = useState<'verified' | 'needs_review' | 'offline'>('verified');
  const [queuedOfflineId, setQueuedOfflineId] = useState<string | null>(null);
  const [cameraActive, setCameraActive] = useState(false);
  const [deviceGpsNote, setDeviceGpsNote] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  useEffect(() => {
    if (open) {
      setStep('scan_qr');
      setScenario('happy');
      setQrCountdown(qrRotationSeconds);
      setQrError(false);
      setCapturedSelfie(null);
      setIsScanning(false);
      setGpsChecked(false);
      setSubmitting(false);
    } else {
      stopCamera();
    }
  }, [open, qrRotationSeconds]);

  useEffect(() => {
    if (!open) return;
    const timer = window.setInterval(() => {
      setQrCountdown((prev) => (prev <= 1 ? qrRotationSeconds : prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [open, qrRotationSeconds]);

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setCameraActive(false);
  };

  useEffect(() => {
    if (!open) return;
    if (scenario === 'camera_denied') {
      stopCamera();
      return;
    }
    if ((step === 'scan_qr' || step === 'selfie_capture') && !capturedSelfie) {
      let cancelled = false;
      if (navigator.mediaDevices?.getUserMedia) {
        navigator.mediaDevices
          .getUserMedia({
            video: { facingMode: step === 'selfie_capture' ? 'user' : 'environment' },
          })
          .then((stream) => {
            if (cancelled) {
              stream.getTracks().forEach((t) => t.stop());
              return;
            }
            streamRef.current = stream;
            if (videoRef.current) {
              videoRef.current.srcObject = stream;
            }
            setCameraActive(true);
          })
          .catch(() => {
            setCameraActive(false);
          });
      }
      return () => {
        cancelled = true;
        stopCamera();
      };
    } else {
      stopCamera();
    }
  }, [open, step, scenario, capturedSelfie]);

  if (!open) return null;

  const gpsValues = (() => {
    switch (scenario) {
      case 'too_far':
        return {
          distance: 84,
          accuracy: 9,
          studentX: room.mapX + 24,
          studentY: room.mapY + 18,
          passes: false,
        };
      case 'weak_gps':
        return {
          distance: 36,
          accuracy: 65,
          studentX: room.mapX + 9,
          studentY: room.mapY - 8,
          passes: false,
        };
      case 'anti_cheat_flag':
        return {
          distance: 19,
          accuracy: 6,
          studentX: room.mapX + 4,
          studentY: room.mapY + 3,
          passes: true,
        };
      default:
        return {
          distance: 14,
          accuracy: 8,
          studentX: room.mapX + 4,
          studentY: room.mapY + 3,
          passes: 14 - 8 <= room.radiusMeters,
        };
    }
  })();

  const handleScenarioChange = (next: VerificationScenario) => {
    setScenario(next);
    setQrError(next === 'expired_qr');
    if (next === 'camera_denied' || next === 'expired_qr') {
      setStep('scan_qr');
    } else if (next === 'too_far' || next === 'weak_gps' || next === 'location_off') {
      setStep('location_check');
      setGpsChecked(true);
    } else if (next === 'offline_queue' || next === 'anti_cheat_flag') {
      setStep('selfie_capture');
    }
  };

  const handleScanQR = () => {
    setIsScanning(true);
    window.setTimeout(() => {
      setIsScanning(false);
      if (scenario === 'expired_qr') {
        setQrError(true);
        return;
      }
      setQrError(false);
      setStep('location_check');
      setIsCheckingGps(true);
      window.setTimeout(() => {
        setIsCheckingGps(false);
        setGpsChecked(true);
      }, 420);
    }, 450);
  };

  const handleRetryQR = () => {
    setScenario('happy');
    setQrError(false);
    setQrCountdown(qrRotationSeconds);
  };

  const handleRetryGPS = () => {
    setIsCheckingGps(true);
    setDeviceGpsNote(null);
    window.setTimeout(() => {
      setScenario('happy');
      setIsCheckingGps(false);
      setGpsChecked(true);
    }, 420);
  };

  const handleMeasureRealGps = () => {
    if (!navigator.geolocation) {
      setDeviceGpsNote('Browser geolocation unavailable; using campus simulator.');
      return;
    }
    setIsCheckingGps(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setIsCheckingGps(false);
        setDeviceGpsNote(
          `Device GPS lock: ${pos.coords.latitude.toFixed(4)}°, ${pos.coords.longitude.toFixed(
            4
          )}° (±${Math.round(pos.coords.accuracy)}m)`
        );
      },
      () => {
        setIsCheckingGps(false);
        setDeviceGpsNote('Location permission denied or timed out in preview iframe.');
      },
      { enableHighAccuracy: true, timeout: 4000 }
    );
  };

  const handleCaptureSelfie = () => {
    if (cameraActive && videoRef.current && videoRef.current.videoWidth > 0) {
      const canvas = document.createElement('canvas');
      canvas.width = 480;
      canvas.height = 480;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        const vw = videoRef.current.videoWidth;
        const vh = videoRef.current.videoHeight;
        const minDim = Math.min(vw, vh);
        ctx.drawImage(
          videoRef.current,
          (vw - minDim) / 2,
          (vh - minDim) / 2,
          minDim,
          minDim,
          0,
          0,
          480,
          480
        );
        setCapturedSelfie(canvas.toDataURL('image/jpeg', 0.85));
        return;
      }
    }
    setCapturedSelfie(IMAGES.studentMain);
  };

  const handleConfirmSubmission = () => {
    setSubmitting(true);
    const selfie = capturedSelfie || IMAGES.studentMain;
    const nowTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    window.setTimeout(() => {
      setSubmitting(false);

      if (scenario === 'offline_queue') {
        const qId = `off-${Date.now()}`;
        setQueuedOfflineId(qId);
        setResultType('offline');
        onOfflineQueue({
          id: qId,
          courseCode: liveClass.courseCode,
          courseTitle: liveClass.courseTitle,
          roomName: room.name,
          capturedAt: `Today · ${nowTime}`,
          distanceMeters: gpsValues.distance,
          gpsAccuracyMeters: gpsValues.accuracy,
          selfieUrl: selfie,
          qrSessionId: liveClass.sessionId,
        });
        setStep('result');
        return;
      }

      const isFlagged = scenario === 'anti_cheat_flag';
      const newRecord: AttendanceRecord = {
        id: `att-${Date.now()}`,
        studentId: CURRENT_STUDENT.id,
        studentName: CURRENT_STUDENT.name,
        matricNumber: CURRENT_STUDENT.matricNumber,
        courseId: liveClass.courseId,
        courseCode: liveClass.courseCode,
        courseTitle: liveClass.courseTitle,
        roomId: room.id,
        roomName: room.name,
        sessionId: liveClass.sessionId,
        qrToken: 'CT-301-92F1',
        dateISO: '2026-12-01',
        timestampDisplay: `Dec 1, 2026 · ${nowTime}`,
        status: isFlagged ? 'needs_review' : 'verified',
        distanceMeters: gpsValues.distance,
        gpsAccuracyMeters: gpsValues.accuracy,
        roomRadiusMeters: room.radiusMeters,
        coordinates: `${room.lat.toFixed(4)}° N, ${room.lng.toFixed(4)}° E`,
        studentMapX: gpsValues.studentX,
        studentMapY: gpsValues.studentY,
        deviceId: CURRENT_STUDENT.deviceId,
        selfieUrl: selfie,
        flagReason: isFlagged
          ? 'Mock-location service detected during GPS handshake'
          : undefined,
      };

      onVerifiedComplete(newRecord);
      setResultType(isFlagged ? 'needs_review' : 'verified');
      setStep('result');
    }, 500);
  };

  const stepIndex =
    step === 'scan_qr' ? 1 : step === 'location_check' ? 2 : step === 'selfie_capture' ? 3 : 4;

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 16 }}
      transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
      className="fixed inset-0 z-50 bg-[#F9FAFB] dark:bg-[#030712] flex flex-col overflow-hidden"
      role="dialog"
      aria-modal="true"
      aria-label="Mark Attendance Verification Flow"
    >
      {/* Top Stepper Header */}
      <header className="shrink-0 chris-glass border-b border-[#E5E7EB] dark:border-[#1F2937] px-4 sm:px-6 py-3">
        <div className="max-w-3xl mx-auto flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={onClose}
              aria-label="Exit check-in flow"
              className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-[#6B7280] hover:bg-[#F3F4F6] dark:hover:bg-[#1F2937] dark:text-[#9CA3AF] cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <p className="font-display font-bold text-sm sm:text-base text-[#111827] dark:text-white truncate">
                {liveClass.courseCode} · {room.name}
              </p>
              <p className="text-xs text-[#6B7280] dark:text-[#9CA3AF] truncate">
                {step === 'result'
                  ? 'Verification Summary'
                  : `Step ${stepIndex} of 3 · ${
                      step === 'scan_qr'
                        ? 'Scan Lecturer QR'
                        : step === 'location_check'
                        ? 'Accuracy-Aware Location Check'
                        : 'Live Selfie Capture'
                    }`}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => setShowSimulatorBar((v) => !v)}
              className={`min-h-[38px] px-3 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                showSimulatorBar || scenario !== 'happy'
                  ? 'bg-[#E0E7FF] dark:bg-[#6366F1]/25 border-[#818CF8] text-[#4F46E5] dark:text-[#818CF8]'
                  : 'bg-[#FFFFFF] dark:bg-[#111827] border-[#E5E7EB] dark:border-[#1F2937] text-[#6B7280] dark:text-[#9CA3AF]'
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Test Scenarios</span>
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform ${
                  showSimulatorBar ? 'rotate-180' : ''
                }`}
              />
            </button>
            <StatusBadge status="live" label={liveClass.sessionId} />
          </div>
        </div>

        {/* 3-Step Progress Bar */}
        {step !== 'result' && (
          <div className="max-w-3xl mx-auto mt-3 grid grid-cols-3 gap-2">
            {[1, 2, 3].map((idx) => (
              <div
                key={idx}
                className={`h-1.5 rounded-full transition-colors duration-300 ${
                  idx <= stepIndex
                    ? 'bg-[#6366F1]'
                    : 'bg-[#E5E7EB] dark:bg-[#1F2937]'
                }`}
              />
            ))}
          </div>
        )}
      </header>

      {/* Collapsible Scenario Simulator Tray */}
      <AnimatePresence>
        {showSimulatorBar && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.16 }}
            className="shrink-0 bg-[#EEF2FF] dark:bg-[#111827] border-b border-[#E5E7EB] dark:border-[#1F2937] px-4 overflow-hidden"
          >
            <div className="max-w-3xl mx-auto py-2.5 flex items-center gap-1.5 overflow-x-auto">
              <span className="text-[11px] font-semibold text-[#4F46E5] dark:text-[#818CF8] whitespace-nowrap mr-1.5">
                Simulate state:
              </span>
              {SCENARIO_LABELS.map((item) => (
                <button
                  key={item.id}
                  onClick={() => handleScenarioChange(item.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    scenario === item.id
                      ? 'bg-[#6366F1] text-white shadow-sm'
                      : 'bg-white dark:bg-[#1F2937] text-[#374151] dark:text-[#D1D5DB] hover:bg-white/90 dark:hover:bg-[#374151]'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Stepper Viewport */}
      <main className="flex-1 overflow-y-auto px-4 sm:px-6 py-6 sm:py-8">
        <div className="max-w-xl mx-auto">
          <AnimatePresence mode="wait">
            <motion.div
              key={`${step}-${scenario}-${qrError ? 'err' : 'ok'}`}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
              className="space-y-5"
            >
              {/* STEP 1: SCAN QR */}
              {step === 'scan_qr' && (
                <>
                  {scenario === 'camera_denied' ? (
                    <Card padding="p-6 sm:p-8" className="text-center">
                      <div className="w-16 h-16 rounded-2xl bg-[#FEF2F2] dark:bg-red-950/50 text-[#EF4444] flex items-center justify-center mx-auto">
                        <CameraOff className="w-8 h-8" />
                      </div>
                      <h2 className="mt-5 font-display font-bold text-xl text-[#111827] dark:text-white">
                        Camera access is disabled
                      </h2>
                      <p className="mt-2 text-sm text-[#6B7280] dark:text-[#9CA3AF] leading-relaxed">
                        ChrisTrack needs live camera access to scan the dynamic classroom QR code
                        and capture your verification selfie. Enable camera permissions in your
                        browser settings, then retry.
                      </p>
                      <div className="mt-6 flex flex-col sm:flex-row gap-3">
                        <Button
                          variant="primary"
                          className="flex-1"
                          onClick={() => setScenario('happy')}
                          icon={<RefreshCw className="w-4 h-4" />}
                        >
                          Enable & Retry Camera
                        </Button>
                        <Button variant="secondary" className="flex-1" onClick={onClose}>
                          Cancel Check-In
                        </Button>
                      </div>
                    </Card>
                  ) : qrError ? (
                    <Card padding="p-6 sm:p-8" className="text-center">
                      <div className="w-16 h-16 rounded-2xl bg-[#FEF9C3] dark:bg-amber-950/50 text-[#B45309] dark:text-[#FACC15] flex items-center justify-center mx-auto">
                        <Clock className="w-8 h-8" />
                      </div>
                      <h2 className="mt-5 font-display font-bold text-xl text-[#111827] dark:text-white">
                        Code expired, scan the new one
                      </h2>
                      <p className="mt-2 text-sm text-[#6B7280] dark:text-[#9CA3AF] leading-relaxed">
                        Lecturer QR codes rotate every {qrRotationSeconds} seconds and are locked to{' '}
                        <span className="font-medium text-[#111827] dark:text-white">
                          {room.name}
                        </span>
                        . Point your camera at the newly refreshed screen code.
                      </p>
                      <div className="mt-6 flex flex-col sm:flex-row gap-3">
                        <Button
                          variant="gradient"
                          className="flex-1"
                          onClick={handleRetryQR}
                          icon={<QrCode className="w-4 h-4" />}
                        >
                          Scan New QR Code
                        </Button>
                        <Button variant="secondary" className="flex-1" onClick={onClose}>
                          Close
                        </Button>
                      </div>
                    </Card>
                  ) : (
                    <Card padding="p-5 sm:p-6">
                      <div className="flex items-center justify-between gap-3 mb-4">
                        <div>
                          <h2 className="font-display font-bold text-lg text-[#111827] dark:text-white">
                            Align lecturer&apos;s QR code
                          </h2>
                          <p className="text-xs text-[#6B7280] dark:text-[#9CA3AF]">
                            Point at the projected screen in {room.name}
                          </p>
                        </div>
                        <span className="px-3 py-1.5 rounded-xl bg-[#E0E7FF] dark:bg-[#6366F1]/20 text-[#4F46E5] dark:text-[#818CF8] text-xs font-semibold tabular-nums">
                          Rotates in {qrCountdown}s
                        </span>
                      </div>

                      {/* Camera Viewfinder with Indigo Brackets & Animated Scan Line */}
                      <div className="relative aspect-[4/3] w-full rounded-2xl overflow-hidden bg-[#0F172A] flex items-center justify-center ring-1 ring-black/10">
                        {cameraActive ? (
                          <video
                            ref={videoRef}
                            autoPlay
                            playsInline
                            muted
                            className="absolute inset-0 w-full h-full object-cover"
                          />
                        ) : (
                          <div className="absolute inset-0 bg-gradient-to-br from-[#0F172A] via-[#1E1B4B] to-[#0F172A] flex flex-col items-center justify-center">
                            <QrCode className="w-24 h-24 text-white/15" />
                            <p className="text-xs text-slate-400 mt-3">
                              Live QR Viewfinder · {room.name}
                            </p>
                          </div>
                        )}

                        <div className="relative w-56 h-56">
                          <span className="absolute top-0 left-0 w-8 h-8 border-t-4 border-l-4 border-[#6366F1] rounded-tl-xl" />
                          <span className="absolute top-0 right-0 w-8 h-8 border-t-4 border-r-4 border-[#6366F1] rounded-tr-xl" />
                          <span className="absolute bottom-0 left-0 w-8 h-8 border-b-4 border-l-4 border-[#6366F1] rounded-bl-xl" />
                          <span className="absolute bottom-0 right-0 w-8 h-8 border-b-4 border-r-4 border-[#6366F1] rounded-br-xl" />
                          <div className="absolute left-3 right-3 top-2 h-0.5 bg-gradient-to-r from-transparent via-[#818CF8] to-transparent shadow-[0_0_12px_#6366F1] animate-scan-line" />
                        </div>
                      </div>

                      <div className="mt-5 flex flex-col gap-3">
                        <Button
                          variant="gradient"
                          size="lg"
                          loading={isScanning}
                          onClick={handleScanQR}
                          icon={<QrCode className="w-5 h-5" />}
                          className="w-full"
                        >
                          {isScanning
                            ? 'Validating Session Token...'
                            : 'Detect & Verify QR Code'}
                        </Button>
                        <p className="text-center text-xs text-[#6B7280] dark:text-[#9CA3AF]">
                          QR tokens expire every {qrRotationSeconds}s and cannot be reused from
                          screenshots.
                        </p>
                      </div>
                    </Card>
                  )}
                </>
              )}

              {/* STEP 2: LOCATION CHECK */}
              {step === 'location_check' && (
                <>
                  {scenario === 'location_off' ? (
                    <Card padding="p-6 sm:p-8" className="text-center">
                      <div className="w-16 h-16 rounded-2xl bg-[#FEF2F2] dark:bg-red-950/50 text-[#EF4444] flex items-center justify-center mx-auto">
                        <LocateOff className="w-8 h-8" />
                      </div>
                      <h2 className="mt-5 font-display font-bold text-xl text-[#111827] dark:text-white">
                        Location services are turned off
                      </h2>
                      <p className="mt-2 text-sm text-[#6B7280] dark:text-[#9CA3AF] leading-relaxed">
                        Turn on GPS / High-Accuracy Location on your device so ChrisTrack can verify
                        you are inside {room.name}&apos;s {room.radiusMeters}m zone.
                      </p>
                      <div className="mt-6 flex flex-col sm:flex-row gap-3">
                        <Button
                          variant="primary"
                          className="flex-1"
                          onClick={handleRetryGPS}
                          icon={<MapPin className="w-4 h-4" />}
                        >
                          Turn On & Retry GPS
                        </Button>
                        <Button
                          variant="secondary"
                          className="flex-1"
                          onClick={() => setStep('scan_qr')}
                        >
                          Back
                        </Button>
                      </div>
                    </Card>
                  ) : (
                    <Card padding="p-5 sm:p-6" className="space-y-4">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <h2 className="font-display font-bold text-lg text-[#111827] dark:text-white">
                            Verify classroom location
                          </h2>
                          <p className="text-xs text-[#6B7280] dark:text-[#9CA3AF]">
                            Accuracy-aware check overlaps your GPS halo with {room.name}
                          </p>
                        </div>
                        {gpsChecked && (
                          <StatusBadge
                            status={
                              scenario === 'weak_gps'
                                ? 'needs_review'
                                : gpsValues.passes
                                ? 'verified'
                                : 'rejected'
                            }
                            label={
                              scenario === 'weak_gps'
                                ? 'Weak GPS'
                                : gpsValues.passes
                                ? 'In Range'
                                : 'Too Far'
                            }
                          />
                        )}
                      </div>

                      <GeoCampusMap
                        roomName={room.name}
                        roomX={room.mapX}
                        roomY={room.mapY}
                        roomRadiusMeters={room.radiusMeters}
                        studentX={gpsValues.studentX}
                        studentY={gpsValues.studentY}
                        gpsAccuracyMeters={gpsValues.accuracy}
                        distanceMeters={gpsValues.distance}
                        isWithinFence={gpsValues.passes && scenario !== 'weak_gps'}
                        heightClass="h-64"
                      />

                      {scenario === 'weak_gps' ? (
                        <div className="rounded-2xl bg-[#FEF9C3] dark:bg-amber-950/40 border border-[#FDE047] dark:border-amber-700/60 p-4">
                          <div className="flex items-start gap-3">
                            <AlertTriangle className="w-5 h-5 text-[#B45309] dark:text-[#FACC15] shrink-0 mt-0.5" />
                            <div>
                              <p className="text-sm font-semibold text-[#713F12] dark:text-[#FACC15]">
                                Weak GPS signal (±{gpsValues.accuracy}m accuracy)
                              </p>
                              <p className="text-xs text-[#854D0E] dark:text-amber-200/90 mt-1 leading-relaxed">
                                Move near a window or step outside the room briefly so your phone
                                locks onto satellites, then retry.
                              </p>
                            </div>
                          </div>
                        </div>
                      ) : !gpsValues.passes ? (
                        <div className="rounded-2xl bg-[#FEF2F2] dark:bg-red-950/40 border border-[#FECACA] dark:border-red-800/60 p-4">
                          <div className="flex items-start gap-3">
                            <MapPin className="w-5 h-5 text-[#EF4444] shrink-0 mt-0.5" />
                            <div>
                              <p className="text-sm font-semibold text-[#991B1B] dark:text-red-300 tabular-nums">
                                {gpsValues.distance}m from {room.name} (limit {room.radiusMeters}m)
                              </p>
                              <p className="text-xs text-[#B91C1C] dark:text-red-200/80 mt-1">
                                Your accuracy halo (±{gpsValues.accuracy}m) does not overlap the
                                room geofence. Walk inside {room.name} and retry.
                              </p>
                            </div>
                          </div>
                        </div>
                      ) : (
                        <div className="rounded-2xl bg-[#F0FDF4] dark:bg-emerald-950/40 border border-[#BBF7D0] dark:border-emerald-800/60 p-4">
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2.5">
                              <CheckCircle2 className="w-5 h-5 text-[#22C55E] shrink-0" />
                              <span className="text-sm font-semibold text-[#15803D] dark:text-emerald-300 tabular-nums">
                                {gpsValues.distance}m from room, GPS ±{gpsValues.accuracy}m ✓
                              </span>
                            </div>
                            <span className="text-xs font-mono text-[#166534] dark:text-emerald-400 tabular-nums">
                              {room.radiusMeters}m radius
                            </span>
                          </div>
                          <p className="text-xs text-[#166534]/85 dark:text-emerald-300/80 mt-1.5">
                            Overlap confirmed: {gpsValues.distance}m − ±{gpsValues.accuracy}m ={' '}
                            {Math.max(0, gpsValues.distance - gpsValues.accuracy)}m ≤{' '}
                            {room.radiusMeters}m room radius.
                          </p>
                        </div>
                      )}

                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <button
                          type="button"
                          onClick={handleMeasureRealGps}
                          className="font-semibold text-[#6366F1] hover:text-[#4F46E5] dark:text-[#818CF8] cursor-pointer"
                        >
                          Read real device GPS coordinates
                        </button>
                        {deviceGpsNote && (
                          <span className="font-mono text-[11px] text-[#6B7280] dark:text-[#9CA3AF]">
                            {deviceGpsNote}
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-3 pt-1">
                        <Button
                          variant="secondary"
                          onClick={() => setStep('scan_qr')}
                          icon={<ArrowLeft className="w-4 h-4" />}
                        >
                          Back
                        </Button>
                        {gpsValues.passes && scenario !== 'weak_gps' ? (
                          <Button
                            variant="gradient"
                            size="lg"
                            loading={isCheckingGps}
                            onClick={() => setStep('selfie_capture')}
                            className="flex-1"
                          >
                            Continue to Selfie Check
                          </Button>
                        ) : (
                          <Button
                            variant="primary"
                            size="lg"
                            loading={isCheckingGps}
                            onClick={handleRetryGPS}
                            icon={<RefreshCw className="w-4 h-4" />}
                            className="flex-1"
                          >
                            Retry Location Check
                          </Button>
                        )}
                      </div>
                    </Card>
                  )}
                </>
              )}

              {/* STEP 3: SELFIE CAPTURE */}
              {step === 'selfie_capture' && (
                <Card padding="p-5 sm:p-6" className="space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h2 className="font-display font-bold text-lg text-[#111827] dark:text-white">
                        Live selfie verification
                      </h2>
                      <p className="text-xs text-[#6B7280] dark:text-[#9CA3AF]">
                        Center your face inside the circular guide · Gallery uploads disabled
                      </p>
                    </div>
                    <StatusBadge status="info" label="Live Camera" />
                  </div>

                  <div className="relative aspect-square max-w-[340px] mx-auto w-full rounded-3xl overflow-hidden bg-[#0F172A] border border-[#E5E7EB] dark:border-[#1F2937] flex items-center justify-center">
                    {capturedSelfie ? (
                      <img
                        src={capturedSelfie}
                        alt="Captured attendance selfie"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    ) : cameraActive ? (
                      <video
                        ref={videoRef}
                        autoPlay
                        playsInline
                        muted
                        className="w-full h-full object-cover scale-x-[-1]"
                      />
                    ) : (
                      <div className="relative w-full h-full">
                        <img
                          src={IMAGES.studentMain}
                          alt="Live camera preview"
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover opacity-85"
                        />
                        <div className="absolute inset-0 bg-black/20" />
                      </div>
                    )}

                    {!capturedSelfie && (
                      <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
                        <div className="w-56 h-56 rounded-full border-[3px] border-dashed border-[#818CF8] shadow-[0_0_0_999px_rgba(3,7,18,0.45)]" />
                      </div>
                    )}

                    <div className="absolute bottom-3 left-3 right-3 px-3 py-2 rounded-xl bg-black/65 backdrop-blur-md text-white text-[11px] font-mono flex items-center justify-between">
                      <span className="truncate">{liveClass.sessionId}</span>
                      <span className="tabular-nums">
                        {gpsValues.distance}m · ±{gpsValues.accuracy}m
                      </span>
                    </div>
                  </div>

                  <div className="rounded-2xl bg-[#F9FAFB] dark:bg-[#030712] border border-[#E5E7EB] dark:border-[#1F2937] p-3.5 grid grid-cols-2 gap-y-2 gap-x-4 text-xs">
                    <div>
                      <span className="text-[#6B7280] dark:text-[#9CA3AF]">Student</span>
                      <p className="font-semibold text-[#111827] dark:text-white truncate">
                        {CURRENT_STUDENT.matricNumber}
                      </p>
                    </div>
                    <div>
                      <span className="text-[#6B7280] dark:text-[#9CA3AF]">Device ID</span>
                      <p className="font-mono font-medium text-[#111827] dark:text-white">
                        {CURRENT_STUDENT.deviceId}
                      </p>
                    </div>
                    <div>
                      <span className="text-[#6B7280] dark:text-[#9CA3AF]">Coordinates</span>
                      <p className="font-mono font-medium text-[#111827] dark:text-white tabular-nums">
                        {room.lat.toFixed(4)}° N, {room.lng.toFixed(4)}° E
                      </p>
                    </div>
                    <div>
                      <span className="text-[#6B7280] dark:text-[#9CA3AF]">Room Fence</span>
                      <p className="font-semibold text-[#111827] dark:text-white">{room.name}</p>
                    </div>
                  </div>

                  {capturedSelfie ? (
                    <div className="flex items-center gap-3">
                      <Button
                        variant="secondary"
                        size="lg"
                        onClick={() => setCapturedSelfie(null)}
                        icon={<RotateCcw className="w-4 h-4" />}
                        className="flex-1"
                      >
                        Retake
                      </Button>
                      <Button
                        variant="gradient"
                        size="lg"
                        loading={submitting}
                        onClick={handleConfirmSubmission}
                        icon={<ShieldCheck className="w-4 h-4" />}
                        className="flex-1"
                      >
                        Confirm & Submit
                      </Button>
                    </div>
                  ) : (
                    <div className="flex items-center gap-3">
                      <Button
                        variant="secondary"
                        onClick={() => setStep('location_check')}
                        icon={<ArrowLeft className="w-4 h-4" />}
                      >
                        Back
                      </Button>
                      <Button
                        variant="gradient"
                        size="lg"
                        onClick={handleCaptureSelfie}
                        icon={<Camera className="w-5 h-5" />}
                        className="flex-1"
                      >
                        Capture Live Selfie
                      </Button>
                    </div>
                  )}
                </Card>
              )}

              {/* RESULTS SCREEN */}
              {step === 'result' && (
                <Card padding="p-6 sm:p-8" className="text-center">
                  {resultType === 'verified' && (
                    <>
                      <motion.div
                        initial={{ scale: 0.7, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{ type: 'spring', stiffness: 320, damping: 20 }}
                        className="w-20 h-20 rounded-full bg-[#F0FDF4] dark:bg-emerald-950/60 border-4 border-[#BBF7D0] dark:border-emerald-800 text-[#22C55E] flex items-center justify-center mx-auto"
                      >
                        <CheckCircle2 className="w-10 h-10" />
                      </motion.div>
                      <div className="mt-4">
                        <StatusBadge status="verified" label="Verified" />
                      </div>
                      <h2 className="mt-3 font-display font-bold text-2xl text-[#111827] dark:text-white">
                        Attendance Confirmed
                      </h2>
                      <p className="mt-1.5 text-sm text-[#6B7280] dark:text-[#9CA3AF]">
                        Your QR token, classroom location, and live selfie all passed verification.
                      </p>
                    </>
                  )}

                  {resultType === 'needs_review' && (
                    <>
                      <div className="w-20 h-20 rounded-full bg-[#FEF9C3] dark:bg-amber-950/60 border-4 border-[#FDE047] dark:border-amber-700 text-[#B45309] dark:text-[#FACC15] flex items-center justify-center mx-auto">
                        <ShieldAlert className="w-10 h-10" />
                      </div>
                      <div className="mt-4">
                        <StatusBadge status="needs_review" label="Pending Review" />
                      </div>
                      <h2 className="mt-3 font-display font-bold text-2xl text-[#111827] dark:text-white">
                        Sent to Lecturer for Review
                      </h2>
                      <p className="mt-1.5 text-sm text-[#6B7280] dark:text-[#9CA3AF]">
                        An anti-cheat signal flagged this check-in (mock-location provider
                        detected). Your proof has been saved and queued for {liveClass.lecturer} to
                        review.
                      </p>
                    </>
                  )}

                  {resultType === 'offline' && (
                    <>
                      <div className="w-20 h-20 rounded-full bg-[#EFF6FF] dark:bg-blue-950/60 border-4 border-[#BFDBFE] dark:border-blue-800 text-[#3B82F6] flex items-center justify-center mx-auto">
                        <CloudOff className="w-10 h-10" />
                      </div>
                      <div className="mt-4">
                        <StatusBadge status="info" label="Queued Offline" />
                      </div>
                      <h2 className="mt-3 font-display font-bold text-2xl text-[#111827] dark:text-white">
                        Saved in Offline Queue
                      </h2>
                      <p className="mt-1.5 text-sm text-[#6B7280] dark:text-[#9CA3AF]">
                        No internet connection detected. Your signed QR token, GPS proof, and
                        stamped selfie will upload automatically once your connection returns.
                      </p>
                    </>
                  )}

                  <div className="mt-6 text-left rounded-2xl bg-[#F9FAFB] dark:bg-[#030712] border border-[#E5E7EB] dark:border-[#1F2937] p-4 space-y-2.5 text-sm">
                    <div className="flex items-center gap-3 pb-2.5 border-b border-[#E5E7EB] dark:border-[#1F2937]">
                      <img
                        src={capturedSelfie || IMAGES.studentMain}
                        alt="Submitted verification selfie"
                        referrerPolicy="no-referrer"
                        className="w-12 h-12 rounded-xl object-cover border border-[#E5E7EB] dark:border-[#1F2937] shrink-0"
                      />
                      <div className="min-w-0">
                        <p className="font-semibold text-[#111827] dark:text-white truncate">
                          {CURRENT_STUDENT.name}
                        </p>
                        <p className="text-xs font-mono text-[#6B7280] dark:text-[#9CA3AF] truncate">
                          {CURRENT_STUDENT.matricNumber} · Live selfie stamped
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-[#6B7280] dark:text-[#9CA3AF]">Course</span>
                      <span className="font-semibold text-[#111827] dark:text-white">
                        {liveClass.courseCode}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-[#6B7280] dark:text-[#9CA3AF]">Room</span>
                      <span className="font-semibold text-[#111827] dark:text-white">
                        {room.name}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-[#6B7280] dark:text-[#9CA3AF]">Distance & GPS</span>
                      <span className="font-mono text-xs font-semibold text-[#111827] dark:text-white tabular-nums">
                        {gpsValues.distance}m (±{gpsValues.accuracy}m)
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-[#6B7280] dark:text-[#9CA3AF]">Timestamp</span>
                      <span className="font-mono text-xs font-medium text-[#111827] dark:text-white tabular-nums">
                        Dec 1, 2026 ·{' '}
                        {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                  </div>

                  <div className="mt-6 space-y-2.5">
                    {resultType === 'offline' && (
                      <Button
                        variant="secondary"
                        size="lg"
                        className="w-full"
                        icon={<Wifi className="w-4 h-4 text-[#22C55E]" />}
                        onClick={() => {
                          setResultType('verified');
                          onSyncOfflineItem(queuedOfflineId || '');
                        }}
                      >
                        Simulate Back Online & Sync Now
                      </Button>
                    )}
                    <Button variant="gradient" size="lg" className="w-full" onClick={onClose}>
                      Done · Return to Dashboard
                    </Button>
                  </div>
                </Card>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>
    </motion.div>
  );
}
