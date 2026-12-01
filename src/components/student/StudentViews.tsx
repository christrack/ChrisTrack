import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowUpRight,
  Bell,
  BookOpen,
  Calendar as CalendarIcon,
  Camera,
  CheckCheck,
  ChevronRight,
  CloudOff,
  List,
  LogOut,
  MapPin,
  Moon,
  QrCode,
  ShieldCheck,
  Smartphone,
  Sun,
  User,
  Wifi,
} from '../ui/ChrisIcons';
import type {
  AttendanceRecord,
  Course,
  LectureRoom,
  NotificationItem,
  OfflineQueuedCheckIn,
  TodayClass,
  UserRole,
} from '../../types';
import {
  CURRENT_STUDENT,
  IMAGES,
  WEEKLY_ATTENDANCE_BARS,
} from '../../data/mockData';
import {
  Avatar,
  BottomSheet,
  Button,
  Card,
  EmptyState,
  ProgressRing,
  SkeletonCard,
  StatusBadge,
  ToggleSwitch,
} from '../ui/Core';
import { GeoCampusMap } from '../ui/GeoCampusMap';

export type StudentTab =
  | 'home'
  | 'attendance'
  | 'history'
  | 'courses'
  | 'course_detail'
  | 'notifications'
  | 'profile';

interface StudentViewsProps {
  activeTab: StudentTab;
  onNavigate: (tab: StudentTab) => void;
  selectedCourseId: string;
  onSelectCourse: (courseId: string) => void;
  courses: Course[];
  todayClasses: TodayClass[];
  rooms: LectureRoom[];
  records: AttendanceRecord[];
  notifications: NotificationItem[];
  offlineQueue: OfflineQueuedCheckIn[];
  onSyncOfflineQueue: () => void;
  onMarkAllNotificationsRead: () => void;
  onOpenMarkFlow: (liveClass?: TodayClass) => void;
  darkMode: boolean;
  onToggleDarkMode: () => void;
  cameraGranted: boolean;
  locationGranted: boolean;
  onToggleCameraPermission: () => void;
  onToggleLocationPermission: () => void;
  onSwitchRole: (role: UserRole) => void;
  onLogout: () => void;
  onPreviewOnboarding: () => void;
  onOpenComponentKit?: () => void;
  minThreshold: number;
}

export function StudentViews({
  activeTab,
  onNavigate,
  selectedCourseId,
  onSelectCourse,
  courses,
  todayClasses,
  rooms,
  records,
  notifications,
  offlineQueue,
  onSyncOfflineQueue,
  onMarkAllNotificationsRead,
  onOpenMarkFlow,
  darkMode,
  onToggleDarkMode,
  cameraGranted,
  locationGranted,
  onToggleCameraPermission,
  onToggleLocationPermission,
  onSwitchRole,
  onLogout,
  onPreviewOnboarding,
  onOpenComponentKit,
  minThreshold,
}: StudentViewsProps) {
  const [simulateNoLiveClass, setSimulateNoLiveClass] = useState(false);
  const [showSkeleton, setShowSkeleton] = useState(false);
  const [hoveredDay, setHoveredDay] = useState<string | null>(null);
  const [historyCourseFilter, setHistoryCourseFilter] = useState<string>('ALL');
  const [historyMonthFilter, setHistoryMonthFilter] = useState<string>('ALL');
  const [historyStatusFilter, setHistoryStatusFilter] = useState<string>('ALL');
  const [historyViewMode, setHistoryViewMode] = useState<'list' | 'calendar'>('list');
  const [calendarMonth, setCalendarMonth] = useState<'2026-10' | '2026-11' | '2026-12'>('2026-11');
  const [selectedRecord, setSelectedRecord] = useState<AttendanceRecord | null>(null);
  const [notifFilter, setNotifFilter] = useState<'all' | 'unread'>('all');

  const liveClass = simulateNoLiveClass
    ? undefined
    : todayClasses.find((c) => c.status === 'live');

  const { overallPercent, totalAttended, totalSessions } = useMemo(() => {
    const totals = courses.reduce(
      (acc, c) => ({
        attended: acc.attended + c.attendedSessions,
        total: acc.total + c.totalSessions,
      }),
      { attended: 0, total: 0 }
    );
    return {
      overallPercent: totals.total > 0 ? Math.round((totals.attended / totals.total) * 100) : 0,
      totalAttended: totals.attended,
      totalSessions: totals.total,
    };
  }, [courses]);

  const filteredRecords = useMemo(() => {
    return records.filter((r) => {
      if (historyCourseFilter !== 'ALL' && r.courseCode !== historyCourseFilter) return false;
      if (historyMonthFilter !== 'ALL' && !r.dateISO.startsWith(historyMonthFilter)) return false;
      if (historyStatusFilter !== 'ALL' && r.status !== historyStatusFilter) return false;
      return true;
    });
  }, [records, historyCourseFilter, historyMonthFilter, historyStatusFilter]);

  const selectedCourse = courses.find((c) => c.id === selectedCourseId) || courses[0];

  const getRoomById = (roomId: string) =>
    rooms.find((r) => r.id === roomId) || rooms[0];

  const renderRecordDetailSheet = () => {
    if (!selectedRecord) return null;
    const room = getRoomById(selectedRecord.roomId);
    const isWithin =
      selectedRecord.status !== 'absent' &&
      selectedRecord.distanceMeters - selectedRecord.gpsAccuracyMeters <=
        selectedRecord.roomRadiusMeters;

    return (
      <BottomSheet
        open={!!selectedRecord}
        onClose={() => setSelectedRecord(null)}
        title={`${selectedRecord.courseCode} · Attendance Proof`}
        subtitle={selectedRecord.timestampDisplay}
      >
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <StatusBadge status={selectedRecord.status} />
            <span className="text-xs font-mono text-[#6B7280] dark:text-[#9CA3AF]">
              Session {selectedRecord.sessionId}
            </span>
          </div>

          {selectedRecord.flagReason && (
            <div className="rounded-2xl bg-[#FEF9C3] dark:bg-amber-950/50 border border-[#FDE047] dark:border-amber-700/60 p-3.5 text-xs text-[#713F12] dark:text-[#FACC15]">
              <span className="font-semibold">Flag reason: </span>
              {selectedRecord.flagReason}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="rounded-2xl overflow-hidden border border-[#E5E7EB] dark:border-[#1F2937] bg-[#F9FAFB] dark:bg-[#030712]">
              {selectedRecord.status === 'absent' ? (
                <div className="h-44 flex flex-col items-center justify-center text-xs text-[#6B7280] dark:text-[#9CA3AF] p-4 text-center">
                  <Camera className="w-6 h-6 mb-2 opacity-50" />
                  No selfie recorded (Absent)
                </div>
              ) : (
                <div className="relative h-44">
                  <img
                    src={selectedRecord.selfieUrl}
                    alt={`${selectedRecord.studentName} verification selfie`}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute bottom-2 left-2 right-2 px-2.5 py-1 rounded-lg bg-black/65 backdrop-blur-sm text-[11px] font-mono text-white flex justify-between">
                    <span>Live Selfie</span>
                    <span>{selectedRecord.qrToken}</span>
                  </div>
                </div>
              )}
            </div>

            <GeoCampusMap
              roomName={selectedRecord.roomName}
              roomX={room.mapX}
              roomY={room.mapY}
              roomRadiusMeters={selectedRecord.roomRadiusMeters}
              studentX={selectedRecord.status === 'absent' ? undefined : selectedRecord.studentMapX}
              studentY={selectedRecord.status === 'absent' ? undefined : selectedRecord.studentMapY}
              gpsAccuracyMeters={selectedRecord.gpsAccuracyMeters}
              distanceMeters={
                selectedRecord.status === 'absent' ? undefined : selectedRecord.distanceMeters
              }
              isWithinFence={isWithin}
              heightClass="h-44"
            />
          </div>

          <div className="rounded-2xl bg-[#F9FAFB] dark:bg-[#030712] border border-[#E5E7EB] dark:border-[#1F2937] p-4 grid grid-cols-2 gap-3 text-xs">
            <div>
              <span className="text-[#6B7280] dark:text-[#9CA3AF]">Distance to Room</span>
              <p className="font-semibold text-[#111827] dark:text-white tabular-nums mt-0.5">
                {selectedRecord.status === 'absent'
                  ? '—'
                  : `${selectedRecord.distanceMeters}m (limit ${selectedRecord.roomRadiusMeters}m)`}
              </p>
            </div>
            <div>
              <span className="text-[#6B7280] dark:text-[#9CA3AF]">GPS Accuracy</span>
              <p className="font-semibold text-[#111827] dark:text-white tabular-nums mt-0.5">
                {selectedRecord.status === 'absent'
                  ? '—'
                  : `±${selectedRecord.gpsAccuracyMeters}m`}
              </p>
            </div>
            <div>
              <span className="text-[#6B7280] dark:text-[#9CA3AF]">Coordinates</span>
              <p className="font-mono font-medium text-[#111827] dark:text-white mt-0.5">
                {selectedRecord.coordinates}
              </p>
            </div>
            <div>
              <span className="text-[#6B7280] dark:text-[#9CA3AF]">Device ID</span>
              <p className="font-mono font-medium text-[#111827] dark:text-white mt-0.5">
                {selectedRecord.deviceId}
              </p>
            </div>
          </div>
        </div>
      </BottomSheet>
    );
  };

  // ---------------- 1. DASHBOARD ----------------
  if (activeTab === 'home' || activeTab === 'attendance') {
    const activeDaySummary =
      WEEKLY_ATTENDANCE_BARS.find((b) => b.day === hoveredDay) || null;

    return (
      <div className="space-y-7">
        {/* Clean Greeting Header */}
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-[#6B7280] dark:text-[#9CA3AF]">
              Tuesday, Dec 1 · {CURRENT_STUDENT.matricNumber} · {CURRENT_STUDENT.level}
            </p>
            <h1 className="font-display font-bold text-2xl sm:text-3xl text-[#111827] dark:text-white mt-1">
              Good morning, {CURRENT_STUDENT.firstName}
            </h1>
          </div>

          <button
            onClick={() => onNavigate('profile')}
            className="hidden sm:flex items-center gap-3 px-3.5 py-2 rounded-2xl bg-[#FFFFFF] dark:bg-[#111827] border border-[#E5E7EB] dark:border-[#1F2937] hover:border-[#818CF8] transition-colors cursor-pointer"
          >
            <Avatar src={CURRENT_STUDENT.avatar} name={CURRENT_STUDENT.name} size="sm" />
            <div className="text-left">
              <p className="text-xs font-semibold text-[#111827] dark:text-white">
                {CURRENT_STUDENT.department}
              </p>
              <p className="text-[11px] text-[#6B7280] dark:text-[#9CA3AF]">
                View Profile
              </p>
            </div>
          </button>
        </div>

        {/* Active Preview Reset Banner */}
        {(showSkeleton || simulateNoLiveClass) && (
          <Card
            padding="p-3.5 sm:p-4"
            className="bg-[#EEF2FF] dark:bg-[#6366F1]/15 border-[#C7D2FE] dark:border-[#6366F1]/40"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
              <p className="text-xs font-medium text-[#3730A3] dark:text-[#C7D2FE]">
                Preview mode active:{' '}
                <span className="font-semibold">
                  {[
                    showSkeleton ? 'Skeleton Loaders' : null,
                    simulateNoLiveClass ? 'No-Live-Class Empty State' : null,
                  ]
                    .filter(Boolean)
                    .join(' · ')}
                </span>
              </p>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => {
                  setShowSkeleton(false);
                  setSimulateNoLiveClass(false);
                }}
              >
                Exit Preview
              </Button>
            </div>
          </Card>
        )}

        {/* Offline Queue Pending Banner */}
        {offlineQueue.length > 0 && (
          <Card
            padding="p-4"
            className="bg-[#EFF6FF] dark:bg-blue-950/30 border-[#BFDBFE] dark:border-blue-800/60"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#3B82F6]/15 text-[#3B82F6] flex items-center justify-center shrink-0">
                  <CloudOff className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-[#1E3A8A] dark:text-blue-200">
                    {offlineQueue.length} offline check-in ready to sync
                  </p>
                  <p className="text-xs text-[#1D4ED8]/80 dark:text-blue-300/80">
                    {offlineQueue[0].courseCode} · {offlineQueue[0].roomName} (captured{' '}
                    {offlineQueue[0].capturedAt})
                  </p>
                </div>
              </div>
              <Button
                variant="primary"
                size="sm"
                icon={<Wifi className="w-4 h-4" />}
                onClick={onSyncOfflineQueue}
              >
                Sync Now
              </Button>
            </div>
          </Card>
        )}

        {/* Hero Summary + Live Class Spotlight */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          <Card padding="p-6 sm:p-7" className="lg:col-span-7 flex flex-col justify-between">
            <div className="flex flex-col sm:flex-row sm:items-center gap-6">
              <ProgressRing
                percentage={overallPercent}
                size={128}
                strokeWidth={11}
                sublabel="Overall"
                useWarningColor={overallPercent < minThreshold}
              />

              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="font-display font-bold text-lg text-[#111827] dark:text-white">
                    Semester Standing
                  </h2>
                  <span className="text-xs font-medium text-[#6B7280] dark:text-[#9CA3AF] tabular-nums">
                    {minThreshold}% exam minimum
                  </span>
                </div>
                <p className="text-sm text-[#6B7280] dark:text-[#9CA3AF] mt-1 leading-relaxed">
                  You&apos;ve completed{' '}
                  <span className="font-semibold text-[#111827] dark:text-white tabular-nums">
                    {totalAttended} of {totalSessions}
                  </span>{' '}
                  verified sessions across {courses.length} courses this semester.
                </p>

                {/* Interactive Weekly Mini Bar Chart */}
                <div className="mt-5 pt-4 border-t border-[#E5E7EB] dark:border-[#1F2937]">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-medium text-[#6B7280] dark:text-[#9CA3AF]">
                      {activeDaySummary
                        ? `${activeDaySummary.day}: ${activeDaySummary.attended} of ${activeDaySummary.total} attended`
                        : 'Weekly Turnout'}
                    </span>
                    <span className="text-xs font-semibold text-[#6366F1] dark:text-[#818CF8] tabular-nums">
                      12 / 14 classes
                    </span>
                  </div>
                  <div className="grid grid-cols-5 gap-2.5 items-end h-16">
                    {WEEKLY_ATTENDANCE_BARS.map((bar) => {
                      const isSelected = hoveredDay === bar.day;
                      return (
                        <button
                          key={bar.day}
                          type="button"
                          onMouseEnter={() => setHoveredDay(bar.day)}
                          onMouseLeave={() => setHoveredDay(null)}
                          onClick={() =>
                            setHoveredDay((prev) => (prev === bar.day ? null : bar.day))
                          }
                          className="flex flex-col items-center gap-1.5 group cursor-pointer focus:outline-none"
                        >
                          <div
                            className={`w-full h-11 rounded-xl flex items-end overflow-hidden p-1 transition-colors ${
                              isSelected
                                ? 'bg-[#E0E7FF] dark:bg-[#6366F1]/30 ring-1 ring-[#6366F1]/40'
                                : 'bg-[#F3F4F6] dark:bg-[#1F2937] group-hover:bg-[#E0E7FF] dark:group-hover:bg-[#6366F1]/20'
                            }`}
                          >
                            <div
                              className="w-full rounded-lg chris-gradient-cta transition-all duration-300"
                              style={{ height: `${bar.pct}%` }}
                            />
                          </div>
                          <span
                            className={`text-[11px] font-medium ${
                              isSelected
                                ? 'text-[#6366F1] dark:text-[#818CF8] font-bold'
                                : 'text-[#6B7280] dark:text-[#9CA3AF] group-hover:text-[#111827] dark:group-hover:text-white'
                            }`}
                          >
                            {bar.day}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </Card>

          {/* Primary Mark Attendance Spotlight Card */}
          <Card
            padding="p-6 sm:p-7"
            className="lg:col-span-5 relative overflow-hidden flex flex-col justify-between chris-hero-surface"
          >
            <img
              src={IMAGES.lectureHall}
              alt=""
              aria-hidden="true"
              referrerPolicy="no-referrer"
              className="pointer-events-none absolute inset-0 w-full h-full object-cover opacity-[0.07] dark:opacity-[0.12]"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-16 -right-16 w-44 h-44 rounded-full bg-[#8D8FF8]/25 blur-2xl"
            />
            <div className="relative z-10">
              <div className="flex items-center justify-between gap-2">
                <StatusBadge
                  status={liveClass ? 'live' : 'upcoming'}
                  label={liveClass ? 'Class Live Now' : 'No Active Session'}
                />
                {liveClass && (
                  <span className="text-xs font-mono text-[#6B7280] dark:text-[#9CA3AF]">
                    {liveClass.timeRange}
                  </span>
                )}
              </div>

              <h2 className="mt-4 font-display font-bold text-xl text-[#111827] dark:text-white leading-snug">
                {liveClass
                  ? `${liveClass.courseCode} · ${liveClass.courseTitle}`
                  : 'Waiting for next lecture'}
              </h2>

              {liveClass ? (
                <div className="mt-3 flex items-center gap-2.5 text-xs text-[#4B5563] dark:text-[#9CA3AF]">
                  <Avatar src={IMAGES.lecturerMain} name={liveClass.lecturer} size="sm" />
                  <div>
                    <p className="font-semibold text-[#111827] dark:text-white">
                      {liveClass.lecturer}
                    </p>
                    <p>
                      {liveClass.roomName} · {getRoomById(liveClass.roomId).radiusMeters}m geo-fence
                    </p>
                  </div>
                </div>
              ) : (
                <p className="mt-2 text-sm text-[#6B7280] dark:text-[#9CA3AF]">
                  Mark Attendance activates automatically when a lecturer projects a live QR.
                </p>
              )}
            </div>

            <div className="relative z-10 mt-6">
              <Button
                variant={liveClass ? 'gradient' : 'secondary'}
                size="lg"
                disabled={!liveClass}
                onClick={() => liveClass && onOpenMarkFlow(liveClass)}
                icon={<QrCode className="w-5 h-5" />}
                className="w-full"
              >
                {liveClass ? 'Mark Attendance' : 'No Live Class Active'}
              </Button>
              <p className="text-[11px] text-center text-[#6B7280] dark:text-[#9CA3AF] mt-2.5">
                Rotating QR · Room geofence · Live selfie proof
              </p>
            </div>
          </Card>
        </div>

        {/* Today's Classes List */}
        <div>
          <div className="flex items-center justify-between mb-3.5">
            <h2 className="font-display font-bold text-lg text-[#111827] dark:text-white">
              Today&apos;s Classes
            </h2>
            <button
              onClick={() => onNavigate('courses')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#6366F1] hover:text-[#4F46E5] dark:text-[#818CF8] cursor-pointer"
            >
              <span>All courses</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {showSkeleton ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <SkeletonCard />
              <SkeletonCard />
              <SkeletonCard />
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {todayClasses.map((item) => {
                const effectiveStatus =
                  simulateNoLiveClass && item.status === 'live' ? 'upcoming' : item.status;
                return (
                  <Card
                    key={item.id}
                    onClick={() => {
                      if (effectiveStatus === 'live') {
                        onOpenMarkFlow(item);
                      } else {
                        onSelectCourse(item.courseId);
                        onNavigate('course_detail');
                      }
                    }}
                    className="flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold tracking-wide text-[#6366F1] dark:text-[#818CF8]">
                          {item.courseCode}
                        </span>
                        <StatusBadge status={effectiveStatus} />
                      </div>
                      <h3 className="mt-2.5 font-display font-bold text-base text-[#111827] dark:text-white leading-snug">
                        {item.courseTitle}
                      </h3>
                      <p className="text-xs text-[#6B7280] dark:text-[#9CA3AF] mt-1">
                        {item.lecturer}
                      </p>
                    </div>

                    <div className="mt-4 pt-3 border-t border-[#E5E7EB] dark:border-[#1F2937] flex items-center justify-between text-xs text-[#6B7280] dark:text-[#9CA3AF]">
                      <span className="inline-flex items-center gap-1.5 truncate">
                        <MapPin className="w-3.5 h-3.5 shrink-0" />
                        <span className="truncate">{item.roomName}</span>
                      </span>
                      <span className="font-mono tabular-nums shrink-0">{item.timeRange}</span>
                    </div>
                  </Card>
                );
              })}
            </div>
          )}
        </div>

        {/* Recent Verified Proofs Strip */}
        <div>
          <div className="flex items-center justify-between mb-3.5">
            <h2 className="font-display font-bold text-lg text-[#111827] dark:text-white">
              Recent Check-Ins
            </h2>
            <button
              onClick={() => onNavigate('history')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#6366F1] hover:text-[#4F46E5] dark:text-[#818CF8] cursor-pointer"
            >
              <span>Full history</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <Card padding="p-0" className="overflow-hidden divide-y divide-[#E5E7EB] dark:divide-[#1F2937]">
            {records.slice(0, 3).map((rec) => (
              <button
                key={rec.id}
                onClick={() => setSelectedRecord(rec)}
                className="w-full text-left px-5 py-3.5 flex items-center justify-between gap-4 hover:bg-[#F9FAFB] dark:hover:bg-[#1F2937]/50 transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <Avatar src={rec.selfieUrl} name={rec.courseCode} size="sm" />
                  <div className="min-w-0">
                    <p className="font-semibold text-sm text-[#111827] dark:text-white truncate">
                      {rec.courseCode} · {rec.roomName}
                    </p>
                    <p className="text-xs text-[#6B7280] dark:text-[#9CA3AF] truncate tabular-nums">
                      {rec.timestampDisplay}
                      {rec.status !== 'absent' && ` · ${rec.distanceMeters}m (±${rec.gpsAccuracyMeters}m)`}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <StatusBadge status={rec.status} />
                  <ChevronRight className="w-4 h-4 text-[#9CA3AF]" />
                </div>
              </button>
            ))}
          </Card>
        </div>

        {renderRecordDetailSheet()}
      </div>
    );
  }

  // ---------------- 2. ATTENDANCE HISTORY ----------------
  if (activeTab === 'history') {
    const lowCourses = courses.filter(
      (c) => Math.round((c.attendedSessions / c.totalSessions) * 100) < minThreshold
    );

    const monthMeta = {
      '2026-10': { label: 'October 2026', days: 31, startWeekday: 4 },
      '2026-11': { label: 'November 2026', days: 30, startWeekday: 0 },
      '2026-12': { label: 'December 2026', days: 31, startWeekday: 2 },
    }[calendarMonth];

    const calendarDays = Array.from({ length: monthMeta.days }, (_, idx) => {
      const dayNum = idx + 1;
      const iso = `${calendarMonth}-${String(dayNum).padStart(2, '0')}`;
      const match = records.find((r) => r.dateISO === iso);
      return { dayNum, iso, match };
    });

    const verifiedCount = records.filter((r) => r.status === 'verified').length;
    const reviewCount = records.filter((r) => r.status === 'needs_review').length;
    const absentCount = records.filter((r) => r.status === 'absent').length;

    return (
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="font-display font-bold text-2xl text-[#111827] dark:text-white">
              Attendance History
            </h1>
            <p className="text-sm text-[#6B7280] dark:text-[#9CA3AF]">
              Tap any check-in to inspect selfie, GPS pin, and accuracy proof.
            </p>
          </div>

          <div className="inline-flex items-center p-1 rounded-xl bg-[#FFFFFF] dark:bg-[#111827] border border-[#E5E7EB] dark:border-[#1F2937] self-start">
            <button
              onClick={() => setHistoryViewMode('list')}
              className={`min-h-[40px] px-3.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                historyViewMode === 'list'
                  ? 'bg-[#6366F1] text-white'
                  : 'text-[#6B7280] dark:text-[#9CA3AF] hover:text-[#111827] dark:hover:text-white'
              }`}
            >
              <List className="w-4 h-4" />
              <span>List</span>
            </button>
            <button
              onClick={() => setHistoryViewMode('calendar')}
              className={`min-h-[40px] px-3.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                historyViewMode === 'calendar'
                  ? 'bg-[#6366F1] text-white'
                  : 'text-[#6B7280] dark:text-[#9CA3AF] hover:text-[#111827] dark:hover:text-white'
              }`}
            >
              <CalendarIcon className="w-4 h-4" />
              <span>Calendar</span>
            </button>
          </div>
        </div>

        {/* Summary Stats Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <Card padding="p-4">
            <p className="text-xs text-[#6B7280] dark:text-[#9CA3AF]">Verified Check-Ins</p>
            <p className="font-display font-bold text-2xl text-[#22C55E] tabular-nums mt-1">
              {verifiedCount}
            </p>
          </Card>
          <Card padding="p-4">
            <p className="text-xs text-[#6B7280] dark:text-[#9CA3AF]">Under Review</p>
            <p className="font-display font-bold text-2xl text-[#D97706] dark:text-[#FACC15] tabular-nums mt-1">
              {reviewCount}
            </p>
          </Card>
          <Card padding="p-4">
            <p className="text-xs text-[#6B7280] dark:text-[#9CA3AF]">Absent</p>
            <p className="font-display font-bold text-2xl text-[#EF4444] tabular-nums mt-1">
              {absentCount}
            </p>
          </Card>
          <Card padding="p-4">
            <p className="text-xs text-[#6B7280] dark:text-[#9CA3AF]">Overall Standing</p>
            <p className="font-display font-bold text-2xl text-[#6366F1] dark:text-[#818CF8] tabular-nums mt-1">
              {overallPercent}%
            </p>
          </Card>
        </div>

        {lowCourses.length > 0 && (
          <Card
            padding="p-4"
            className="bg-[#FEF9C3]/70 dark:bg-amber-950/35 border-[#FDE047] dark:border-amber-700/60"
          >
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-[#B45309] dark:text-[#FACC15] shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-semibold text-[#713F12] dark:text-[#FACC15]">
                  Exam Eligibility Alert (Below {minThreshold}%)
                </p>
                <p className="text-xs text-[#854D0E] dark:text-amber-200/90 mt-0.5">
                  {lowCourses
                    .map(
                      (c) =>
                        `${c.code} (${Math.round(
                          (c.attendedSessions / c.totalSessions) * 100
                        )}%)`
                    )
                    .join(', ')}{' '}
                  is currently below Chrisland University&apos;s {minThreshold}% attendance
                  requirement.
                </p>
              </div>
            </div>
          </Card>
        )}

        <Card padding="p-5">
          <h2 className="font-display font-bold text-sm text-[#111827] dark:text-white mb-4">
            Course Standing & Exam Eligibility
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {courses.map((course) => {
              const pct = Math.round((course.attendedSessions / course.totalSessions) * 100);
              const below = pct < minThreshold;
              return (
                <div key={course.id} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-[#111827] dark:text-white">
                      {course.code} ·{' '}
                      <span className="font-normal text-[#6B7280] dark:text-[#9CA3AF]">
                        {course.attendedSessions}/{course.totalSessions}
                      </span>
                    </span>
                    <span
                      className={`font-bold tabular-nums ${
                        below ? 'text-[#EF4444]' : 'text-[#22C55E]'
                      }`}
                    >
                      {pct}% {below ? '· Risk' : '· Eligible'}
                    </span>
                  </div>
                  <div className="h-2.5 w-full rounded-full bg-[#F3F4F6] dark:bg-[#1F2937] overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        below ? 'bg-[#EF4444]' : 'chris-gradient-cta'
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </Card>

        <div className="flex flex-wrap items-center gap-2">
          {['ALL', ...courses.map((c) => c.code)].map((code) => (
            <button
              key={code}
              onClick={() => setHistoryCourseFilter(code)}
              className={`min-h-[40px] px-3.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                historyCourseFilter === code
                  ? 'bg-[#6366F1] text-white'
                  : 'bg-[#FFFFFF] dark:bg-[#111827] border border-[#E5E7EB] dark:border-[#1F2937] text-[#374151] dark:text-[#D1D5DB]'
              }`}
            >
              {code === 'ALL' ? 'All Courses' : code}
            </button>
          ))}

          <select
            aria-label="Filter by month"
            value={historyMonthFilter}
            onChange={(e) => setHistoryMonthFilter(e.target.value)}
            className="min-h-[40px] px-3 rounded-xl text-xs font-semibold bg-[#FFFFFF] dark:bg-[#111827] border border-[#E5E7EB] dark:border-[#1F2937] text-[#111827] dark:text-white"
          >
            <option value="ALL">All Months</option>
            <option value="2026-12">December 2026</option>
            <option value="2026-11">November 2026</option>
            <option value="2026-10">October 2026</option>
          </select>

          <select
            aria-label="Filter by status"
            value={historyStatusFilter}
            onChange={(e) => setHistoryStatusFilter(e.target.value)}
            className="min-h-[40px] px-3 rounded-xl text-xs font-semibold bg-[#FFFFFF] dark:bg-[#111827] border border-[#E5E7EB] dark:border-[#1F2937] text-[#111827] dark:text-white"
          >
            <option value="ALL">All Statuses</option>
            <option value="verified">Verified</option>
            <option value="needs_review">Needs Review</option>
            <option value="absent">Absent</option>
          </select>
        </div>

        {historyViewMode === 'list' ? (
          filteredRecords.length === 0 ? (
            <EmptyState
              icon={<CalendarIcon className="w-6 h-6" />}
              title="No attendance records match these filters"
              description="Try clearing your course or status filters to see your full semester log."
              action={
                <Button
                  variant="secondary"
                  onClick={() => {
                    setHistoryCourseFilter('ALL');
                    setHistoryMonthFilter('ALL');
                    setHistoryStatusFilter('ALL');
                  }}
                >
                  Reset Filters
                </Button>
              }
            />
          ) : (
            <Card
              padding="p-0"
              className="overflow-hidden divide-y divide-[#E5E7EB] dark:divide-[#1F2937]"
            >
              {filteredRecords.map((rec) => (
                <button
                  key={rec.id}
                  onClick={() => setSelectedRecord(rec)}
                  className="w-full text-left px-5 py-4 flex items-center justify-between gap-4 hover:bg-[#F9FAFB] dark:hover:bg-[#1F2937]/50 transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <Avatar src={rec.selfieUrl} name={rec.courseCode} size="md" />
                    <div className="min-w-0">
                      <p className="font-semibold text-sm text-[#111827] dark:text-white truncate">
                        {rec.courseCode} · {rec.roomName}
                      </p>
                      <p className="text-xs text-[#6B7280] dark:text-[#9CA3AF] mt-0.5 truncate tabular-nums">
                        {rec.timestampDisplay}
                        {rec.status !== 'absent' &&
                          ` · ${rec.distanceMeters}m (±${rec.gpsAccuracyMeters}m)`}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <StatusBadge status={rec.status} />
                    <ChevronRight className="w-4 h-4 text-[#9CA3AF]" />
                  </div>
                </button>
              ))}
            </Card>
          )
        ) : (
          <Card padding="p-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
              <div className="flex items-center gap-2">
                <h3 className="font-display font-bold text-base text-[#111827] dark:text-white">
                  {monthMeta.label}
                </h3>
                <select
                  aria-label="Select calendar month"
                  value={calendarMonth}
                  onChange={(e) =>
                    setCalendarMonth(e.target.value as '2026-10' | '2026-11' | '2026-12')
                  }
                  className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-[#F9FAFB] dark:bg-[#030712] border border-[#E5E7EB] dark:border-[#1F2937] text-[#111827] dark:text-white"
                >
                  <option value="2026-10">Oct 2026</option>
                  <option value="2026-11">Nov 2026</option>
                  <option value="2026-12">Dec 2026</option>
                </select>
              </div>
              <div className="flex items-center gap-3 text-xs text-[#6B7280] dark:text-[#9CA3AF]">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#22C55E]" /> Verified
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#FACC15]" /> Review
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#EF4444]" /> Absent
                </span>
              </div>
            </div>
            <div className="grid grid-cols-7 gap-2 text-center text-[11px] font-semibold text-[#6B7280] dark:text-[#9CA3AF] mb-2">
              {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
                <div key={d}>{d}</div>
              ))}
            </div>
            <div className="grid grid-cols-7 gap-2">
              {Array.from({ length: monthMeta.startWeekday }).map((_, i) => (
                <div key={`pad-${i}`} className="min-h-[48px]" />
              ))}
              {calendarDays.map(({ dayNum, iso, match }) => {
                const statusBg =
                  match?.status === 'verified'
                    ? 'bg-[#F0FDF4] border-[#BBF7D0] text-[#15803D] dark:bg-emerald-950/50 dark:border-emerald-800 dark:text-emerald-300'
                    : match?.status === 'needs_review'
                    ? 'bg-[#FEF9C3] border-[#FDE047] text-[#854D0E] dark:bg-amber-950/50 dark:border-amber-700 dark:text-[#FACC15]'
                    : match?.status === 'absent'
                    ? 'bg-[#FEF2F2] border-[#FECACA] text-[#B91C1C] dark:bg-red-950/50 dark:border-red-800 dark:text-red-300'
                    : 'bg-[#F9FAFB] border-[#E5E7EB] text-[#6B7280] dark:bg-[#030712] dark:border-[#1F2937] dark:text-[#9CA3AF]';

                return (
                  <button
                    key={iso}
                    disabled={!match}
                    onClick={() => match && setSelectedRecord(match)}
                    className={`min-h-[48px] rounded-xl border flex flex-col items-center justify-center p-1 text-xs font-semibold tabular-nums transition-transform ${statusBg} ${
                      match ? 'cursor-pointer hover:scale-[1.03]' : 'opacity-70 cursor-default'
                    }`}
                  >
                    <span>{dayNum}</span>
                    {match && (
                      <span className="text-[9px] font-medium truncate max-w-full mt-0.5">
                        {match.courseCode.replace(' ', '')}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </Card>
        )}

        {renderRecordDetailSheet()}
      </div>
    );
  }

  // ---------------- 3. MY COURSES ----------------
  if (activeTab === 'courses') {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="font-display font-bold text-2xl text-[#111827] dark:text-white">
            My Courses
          </h1>
          <p className="text-sm text-[#6B7280] dark:text-[#9CA3AF]">
            2026/2027 Harmattan Semester · Tap any course for its session-by-session log.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {courses.map((course) => {
            const pct = Math.round((course.attendedSessions / course.totalSessions) * 100);
            const room = getRoomById(course.defaultRoomId);
            const below = pct < minThreshold;
            return (
              <Card
                key={course.id}
                onClick={() => {
                  onSelectCourse(course.id);
                  onNavigate('course_detail');
                }}
                className="flex items-center justify-between gap-4"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-[#6366F1] dark:text-[#818CF8]">
                      {course.code}
                    </span>
                    {below && <StatusBadge status="needs_review" label="Below 75%" />}
                  </div>
                  <h3 className="font-display font-bold text-base text-[#111827] dark:text-white mt-1.5 truncate">
                    {course.title}
                  </h3>
                  <p className="text-xs text-[#6B7280] dark:text-[#9CA3AF] mt-1">
                    {course.lecturerName} · {room.name}
                  </p>
                  <p className="text-xs font-medium text-[#374151] dark:text-[#D1D5DB] mt-2 tabular-nums">
                    {course.attendedSessions} of {course.totalSessions} sessions attended
                  </p>
                </div>

                <ProgressRing
                  percentage={pct}
                  size={74}
                  strokeWidth={7}
                  useWarningColor={below}
                />
              </Card>
            );
          })}
        </div>
      </div>
    );
  }

  // ---------------- 3B. COURSE DETAIL SUBPAGE ----------------
  if (activeTab === 'course_detail') {
    const courseRecords = records.filter((r) => r.courseId === selectedCourse.id);
    const pct = Math.round(
      (selectedCourse.attendedSessions / selectedCourse.totalSessions) * 100
    );
    const room = getRoomById(selectedCourse.defaultRoomId);
    const matchingLiveClass = !simulateNoLiveClass
      ? todayClasses.find((tc) => tc.courseId === selectedCourse.id && tc.status === 'live')
      : undefined;

    return (
      <div className="space-y-6">
        <nav
          aria-label="Breadcrumb"
          className="flex items-center gap-2 text-xs text-[#6B7280] dark:text-[#9CA3AF]"
        >
          <button
            onClick={() => onNavigate('courses')}
            className="inline-flex items-center gap-1 hover:text-[#111827] dark:hover:text-white font-medium cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>My Courses</span>
          </button>
          <span>/</span>
          <span className="font-semibold text-[#111827] dark:text-white">
            {selectedCourse.code}
          </span>
        </nav>

        <Card padding="p-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs font-bold text-[#6366F1] dark:text-[#818CF8]">
                  {selectedCourse.code} · {selectedCourse.department}
                </span>
                {matchingLiveClass && <StatusBadge status="live" label="Live Now" />}
              </div>
              <h1 className="font-display font-bold text-2xl text-[#111827] dark:text-white mt-1">
                {selectedCourse.title}
              </h1>
              <p className="text-sm text-[#6B7280] dark:text-[#9CA3AF] mt-1">
                {selectedCourse.lecturerName} · {room.name} · {selectedCourse.schedule}
              </p>
              {matchingLiveClass && (
                <div className="mt-4">
                  <Button
                    variant="gradient"
                    size="sm"
                    icon={<QrCode className="w-4 h-4" />}
                    onClick={() => onOpenMarkFlow(matchingLiveClass)}
                  >
                    Mark Attendance Now
                  </Button>
                </div>
              )}
            </div>
            <ProgressRing
              percentage={pct}
              size={96}
              strokeWidth={9}
              sublabel="Attendance"
              useWarningColor={pct < minThreshold}
            />
          </div>
        </Card>

        <div>
          <h2 className="font-display font-bold text-lg text-[#111827] dark:text-white mb-3">
            Session-by-Session Log
          </h2>
          {courseRecords.length === 0 ? (
            <EmptyState
              icon={<BookOpen className="w-6 h-6" />}
              title="No logged sessions yet"
              description="Attendance proofs for this course will appear here as soon as sessions occur."
            />
          ) : (
            <Card
              padding="p-0"
              className="overflow-hidden divide-y divide-[#E5E7EB] dark:divide-[#1F2937]"
            >
              {courseRecords.map((rec) => (
                <button
                  key={rec.id}
                  onClick={() => setSelectedRecord(rec)}
                  className="w-full text-left px-5 py-4 flex items-center justify-between gap-4 hover:bg-[#F9FAFB] dark:hover:bg-[#1F2937]/50 cursor-pointer"
                >
                  <div>
                    <p className="text-sm font-semibold text-[#111827] dark:text-white">
                      {rec.timestampDisplay}
                    </p>
                    <p className="text-xs text-[#6B7280] dark:text-[#9CA3AF] mt-0.5 tabular-nums">
                      {rec.roomName} · Session {rec.sessionId}
                      {rec.status !== 'absent' &&
                        ` · ${rec.distanceMeters}m (±${rec.gpsAccuracyMeters}m)`}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <StatusBadge status={rec.status} />
                    <ChevronRight className="w-4 h-4 text-[#9CA3AF]" />
                  </div>
                </button>
              ))}
            </Card>
          )}
        </div>

        {renderRecordDetailSheet()}
      </div>
    );
  }

  // ---------------- 4. NOTIFICATIONS ----------------
  if (activeTab === 'notifications') {
    const visibleNotifs =
      notifFilter === 'unread' ? notifications.filter((n) => !n.read) : notifications;

    return (
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="font-display font-bold text-2xl text-[#111827] dark:text-white">
              Notifications
            </h1>
            <p className="text-sm text-[#6B7280] dark:text-[#9CA3AF]">
              Live lecture alerts, verification updates, and exam eligibility notices.
            </p>
          </div>
          <Button
            variant="secondary"
            size="sm"
            icon={<CheckCheck className="w-4 h-4" />}
            onClick={onMarkAllNotificationsRead}
          >
            Mark all read
          </Button>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setNotifFilter('all')}
            className={`min-h-[40px] px-4 rounded-xl text-xs font-semibold cursor-pointer ${
              notifFilter === 'all'
                ? 'bg-[#6366F1] text-white'
                : 'bg-[#FFFFFF] dark:bg-[#111827] border border-[#E5E7EB] dark:border-[#1F2937] text-[#6B7280] dark:text-[#9CA3AF]'
            }`}
          >
            All ({notifications.length})
          </button>
          <button
            onClick={() => setNotifFilter('unread')}
            className={`min-h-[40px] px-4 rounded-xl text-xs font-semibold cursor-pointer ${
              notifFilter === 'unread'
                ? 'bg-[#6366F1] text-white'
                : 'bg-[#FFFFFF] dark:bg-[#111827] border border-[#E5E7EB] dark:border-[#1F2937] text-[#6B7280] dark:text-[#9CA3AF]'
            }`}
          >
            Unread ({notifications.filter((n) => !n.read).length})
          </button>
        </div>

        {visibleNotifs.length === 0 ? (
          <EmptyState
            icon={<Bell className="w-6 h-6" />}
            title="You're all caught up"
            description="No unread attendance alerts at the moment."
          />
        ) : (
          <div className="space-y-3">
            {visibleNotifs.map((n) => {
              const badgeType =
                n.type === 'verified'
                  ? 'verified'
                  : n.type === 'under_review'
                  ? 'needs_review'
                  : n.type === 'low_attendance'
                  ? 'rejected'
                  : 'live';
              const badgeLabel =
                n.type === 'verified'
                  ? 'Verified'
                  : n.type === 'under_review'
                  ? 'Under Review'
                  : n.type === 'low_attendance'
                  ? 'Low Attendance'
                  : 'Starting Soon';

              return (
                <Card
                  key={n.id}
                  onClick={() => {
                    if (n.type === 'starting_soon') {
                      onOpenMarkFlow(liveClass);
                    } else if (n.type === 'low_attendance' && n.courseCode) {
                      const matched = courses.find((c) => c.code === n.courseCode);
                      if (matched) {
                        onSelectCourse(matched.id);
                        onNavigate('course_detail');
                      }
                    } else {
                      onNavigate('history');
                    }
                  }}
                  className={!n.read ? 'border-[#818CF8] dark:border-[#6366F1]' : ''}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <StatusBadge status={badgeType} label={badgeLabel} />
                        <span className="text-xs text-[#6B7280] dark:text-[#9CA3AF]">
                          {n.timeAgo}
                        </span>
                      </div>
                      <h3 className="font-display font-bold text-sm sm:text-base text-[#111827] dark:text-white pt-1">
                        {n.title}
                      </h3>
                      <p className="text-xs sm:text-sm text-[#6B7280] dark:text-[#9CA3AF]">
                        {n.message}
                      </p>
                    </div>
                    <ChevronRight className="w-4 h-4 text-[#9CA3AF] shrink-0 mt-1" />
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    );
  }

  // ---------------- 5. PROFILE & SETTINGS ----------------
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display font-bold text-2xl text-[#111827] dark:text-white">
          Profile & Settings
        </h1>
        <p className="text-sm text-[#6B7280] dark:text-[#9CA3AF]">
          Manage your Chrisland University identity, device permissions, and appearance.
        </p>
      </div>

      <Card padding="p-6">
        <div className="flex flex-col sm:flex-row sm:items-center gap-5">
          <Avatar src={CURRENT_STUDENT.avatar} name={CURRENT_STUDENT.name} size="xl" />
          <div className="flex-1 min-w-0">
            <h2 className="font-display font-bold text-xl text-[#111827] dark:text-white">
              {CURRENT_STUDENT.name}
            </h2>
            <p className="text-sm font-medium text-[#6366F1] dark:text-[#818CF8] mt-0.5">
              {CURRENT_STUDENT.matricNumber}
            </p>
            <p className="text-xs text-[#6B7280] dark:text-[#9CA3AF] mt-1">
              {CURRENT_STUDENT.department} · {CURRENT_STUDENT.level} · {CURRENT_STUDENT.college}
            </p>
          </div>
          <div className="flex items-center gap-2 text-xs font-mono px-3 py-2 rounded-xl bg-[#F9FAFB] dark:bg-[#030712] border border-[#E5E7EB] dark:border-[#1F2937] text-[#374151] dark:text-[#D1D5DB]">
            <Smartphone className="w-4 h-4 text-[#6366F1]" />
            <span>{CURRENT_STUDENT.deviceId}</span>
          </div>
        </div>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <Card padding="p-5" className="space-y-4">
          <h3 className="font-display font-bold text-base text-[#111827] dark:text-white">
            Preferences & Device Permissions
          </h3>

          <div className="flex items-center justify-between py-2">
            <div className="flex items-center gap-3">
              {darkMode ? (
                <Moon className="w-5 h-5 text-[#818CF8]" />
              ) : (
                <Sun className="w-5 h-5 text-[#6366F1]" />
              )}
              <div>
                <p className="text-sm font-semibold text-[#111827] dark:text-white">
                  {darkMode ? 'Dark Mode' : 'Light Mode'}
                </p>
                <p className="text-xs text-[#6B7280] dark:text-[#9CA3AF]">
                  Switch between light and dark surfaces
                </p>
              </div>
            </div>
            <ToggleSwitch
              checked={darkMode}
              onChange={onToggleDarkMode}
              label="Toggle dark mode"
            />
          </div>

          <div className="border-t border-[#E5E7EB] dark:border-[#1F2937] pt-3 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Camera className="w-5 h-5 text-[#6366F1]" />
              <div>
                <p className="text-sm font-semibold text-[#111827] dark:text-white">
                  Camera Access
                </p>
                <p className="text-xs text-[#6B7280] dark:text-[#9CA3AF]">
                  QR scanner & live selfie check
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2.5">
              <StatusBadge
                status={cameraGranted ? 'verified' : 'rejected'}
                label={cameraGranted ? 'Allowed' : 'Denied'}
              />
              <ToggleSwitch
                checked={cameraGranted}
                onChange={onToggleCameraPermission}
                label="Toggle camera permission"
              />
            </div>
          </div>

          <div className="border-t border-[#E5E7EB] dark:border-[#1F2937] pt-3 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <MapPin className="w-5 h-5 text-[#6366F1]" />
              <div>
                <p className="text-sm font-semibold text-[#111827] dark:text-white">
                  Location Services
                </p>
                <p className="text-xs text-[#6B7280] dark:text-[#9CA3AF]">
                  Accuracy-aware geofence verification
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2.5">
              <StatusBadge
                status={locationGranted ? 'verified' : 'rejected'}
                label={locationGranted ? 'Allowed' : 'Off'}
              />
              <ToggleSwitch
                checked={locationGranted}
                onChange={onToggleLocationPermission}
                label="Toggle location permission"
              />
            </div>
          </div>

          <div className="pt-2 space-y-2">
            <Button
              variant="ghost"
              size="sm"
              className="w-full"
              icon={<ShieldCheck className="w-4 h-4" />}
              onClick={onPreviewOnboarding}
            >
              Review Permission Onboarding Screens
            </Button>
          </div>
        </Card>

        <Card padding="p-5" className="space-y-4 flex flex-col justify-between">
          <div className="space-y-4">
            <div>
              <h3 className="font-display font-bold text-base text-[#111827] dark:text-white">
                Portal Role & UI State Preview
              </h3>
              <p className="text-xs text-[#6B7280] dark:text-[#9CA3AF] mt-1">
                Explore Student, Lecturer, or Admin views, or test dashboard states.
              </p>
              <div className="mt-3 grid grid-cols-3 gap-2">
                <Button variant="primary" size="sm" onClick={() => onSwitchRole('student')}>
                  <User className="w-3.5 h-3.5" />
                  Student
                </Button>
                <Button variant="secondary" size="sm" onClick={() => onSwitchRole('lecturer')}>
                  Lecturer
                </Button>
                <Button variant="secondary" size="sm" onClick={() => onSwitchRole('admin')}>
                  Admin
                </Button>
              </div>
            </div>

            <div className="pt-3 border-t border-[#E5E7EB] dark:border-[#1F2937] flex flex-wrap gap-2">
              <button
                onClick={() => {
                  setSimulateNoLiveClass((v) => !v);
                  onNavigate('home');
                }}
                className="px-3 py-2 rounded-xl text-xs font-medium bg-[#F9FAFB] dark:bg-[#030712] border border-[#E5E7EB] dark:border-[#1F2937] text-[#374151] dark:text-[#D1D5DB] cursor-pointer"
              >
                {simulateNoLiveClass ? 'Restore Live Class' : 'Test No-Live-Class State'}
              </button>
              <button
                onClick={() => {
                  setShowSkeleton((v) => !v);
                  onNavigate('home');
                }}
                className="px-3 py-2 rounded-xl text-xs font-medium bg-[#F9FAFB] dark:bg-[#030712] border border-[#E5E7EB] dark:border-[#1F2937] text-[#374151] dark:text-[#D1D5DB] cursor-pointer"
              >
                {showSkeleton ? 'Hide Skeleton Loaders' : 'Preview Skeleton Loaders'}
              </button>
              {onOpenComponentKit && (
                <button
                  onClick={onOpenComponentKit}
                  className="px-3 py-2 rounded-xl text-xs font-semibold bg-[#EEF2FF] dark:bg-[#6366F1]/20 border border-[#C7D2FE] dark:border-[#6366F1]/40 text-[#4F46E5] dark:text-[#818CF8] cursor-pointer"
                >
                  Open UI Component Kit
                </button>
              )}
            </div>
          </div>

          <div className="pt-4 border-t border-[#E5E7EB] dark:border-[#1F2937]">
            <Button
              variant="danger"
              size="md"
              className="w-full"
              icon={<LogOut className="w-4 h-4" />}
              onClick={onLogout}
            >
              Sign Out to Login Screen
            </Button>
          </div>
        </Card>
      </div>
    </div>
  );
}
