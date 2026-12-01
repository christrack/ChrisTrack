import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  BarChart3,
  Check,
  ChevronRight,
  Download,
  FileText,
  MapPin,
  Maximize2,
  Minimize2,
  Plus,
  Printer,
  QrCode,
  Radio,
  Search,
  ShieldAlert,
  Users,
  X,
} from '../ui/ChrisIcons';
import type {
  AttendanceRecord,
  Course,
  LectureRoom,
  StudentRosterItem,
} from '../../types';
import {
  CURRENT_LECTURER,
  IMAGES,
  TURNOUT_TREND_DATA,
} from '../../data/mockData';
import {
  Avatar,
  BottomSheet,
  Button,
  Card,
  EmptyState,
  ProgressRing,
  StatusBadge,
} from '../ui/Core';
import { DynamicQRCode } from '../ui/DynamicQRCode';
import { GeoCampusMap } from '../ui/GeoCampusMap';

export type LecturerTab =
  | 'dashboard'
  | 'start_session'
  | 'live_feed'
  | 'review_queue'
  | 'records'
  | 'student_detail'
  | 'reports';

interface LecturerViewsProps {
  activeTab: LecturerTab;
  onNavigate: (tab: LecturerTab) => void;
  courses: Course[];
  rooms: LectureRoom[];
  liveFeed: AttendanceRecord[];
  roster: StudentRosterItem[];
  qrRotationSeconds: number;
  minThreshold: number;
  liveSessionCourseId: string;
  liveSessionRoomId: string;
  liveSessionActive: boolean;
  livePresentCount: number;
  onUpdateLiveSession: (next: {
    courseId?: string;
    roomId?: string;
    active?: boolean;
    presentCount?: number;
  }) => void;
  onApproveCheckIn: (id: string) => void;
  onRejectCheckIn: (id: string) => void;
  onManualAddCheckIn: (studentId: string, courseId: string, reason: string) => void;
  onSimulateCheckIn: (course: Course, room: LectureRoom) => void;
  onNotify: (title: string, type?: 'success' | 'info' | 'warning' | 'error') => void;
}

export function LecturerViews({
  activeTab,
  onNavigate,
  courses,
  rooms,
  liveFeed,
  roster,
  qrRotationSeconds,
  minThreshold,
  liveSessionCourseId,
  liveSessionRoomId,
  liveSessionActive,
  livePresentCount,
  onUpdateLiveSession,
  onApproveCheckIn,
  onRejectCheckIn,
  onManualAddCheckIn,
  onSimulateCheckIn,
  onNotify,
}: LecturerViewsProps) {
  const [qrCountdown, setQrCountdown] = useState(qrRotationSeconds);
  const [qrRotationCount, setQrRotationCount] = useState(1);
  const [projectorFullscreen, setProjectorFullscreen] = useState(false);

  const [liveFilter, setLiveFilter] = useState<'all' | 'verified' | 'needs_review' | 'rejected'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [recordCourseFilter, setRecordCourseFilter] = useState(courses[0]?.id || 'csc-301');
  const [selectedStudentId, setSelectedStudentId] = useState(roster[0]?.id || 'stu-01');
  const [hoveredReportWeek, setHoveredReportWeek] = useState<string | null>(null);
  const [manualModalOpen, setManualModalOpen] = useState(false);
  const [manualStudentId, setManualStudentId] = useState(roster[3]?.id || 'stu-04');
  const [manualCourseId, setManualCourseId] = useState(liveSessionCourseId);
  const [manualReason, setManualReason] = useState('Device battery died inside lecture hall');
  const [inspectedLiveItem, setInspectedLiveItem] = useState<AttendanceRecord | null>(null);

  const selectedCourseId = liveSessionCourseId;
  const selectedRoomId = liveSessionRoomId;
  const sessionActive = liveSessionActive;
  const presentCount = livePresentCount;

  const activeCourse = courses.find((c) => c.id === selectedCourseId) || courses[0];
  const activeRoom = rooms.find((r) => r.id === selectedRoomId) || rooms[0];

  // Auto-rotating QR timer when session is active
  useEffect(() => {
    if (!sessionActive) return;
    setQrCountdown(qrRotationSeconds);
    const timer = window.setInterval(() => {
      setQrCountdown((prev) => {
        if (prev <= 1) {
          setQrRotationCount((c) => c + 1);
          return qrRotationSeconds;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [sessionActive, qrRotationSeconds]);

  const currentQrToken = useMemo(() => {
    return `${activeCourse.code.replace(' ', '')}-${activeRoom.id.slice(-3).toUpperCase()}-R${qrRotationCount}`;
  }, [activeCourse.code, activeRoom.id, qrRotationCount]);

  const reviewQueue = useMemo(
    () => liveFeed.filter((item) => item.status === 'needs_review'),
    [liveFeed]
  );

  const filteredLiveFeed = useMemo(() => {
    if (liveFilter === 'all') return liveFeed;
    return liveFeed.filter((item) => item.status === liveFilter);
  }, [liveFeed, liveFilter]);

  const filteredRoster = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return roster.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        s.matricNumber.toLowerCase().includes(q)
    );
  }, [roster, searchQuery]);

  const selectedStudent = roster.find((s) => s.id === selectedStudentId) || roster[0];

  const handleExportCSV = () => {
    const course = courses.find((c) => c.id === recordCourseFilter) || courses[0];
    const header = 'Matric Number,Student Name,Department,Attendance %,Eligibility\n';
    const rows = filteredRoster
      .map((s) => {
        const rate = s.courseRates[course.id] ?? s.overallRate;
        const elig = rate >= minThreshold ? 'Eligible' : 'Below 75%';
        return `${s.matricNumber},"${s.name}",${s.department},${rate}%,${elig}`;
      })
      .join('\n');
    const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ChrisTrack_${course.code.replace(' ', '_')}_Attendance.csv`;
    a.click();
    URL.revokeObjectURL(url);
    onNotify(`Exported ${course.code} CSV attendance sheet`, 'success');
  };

  // ---------------- 1. LECTURER DASHBOARD ----------------
  if (activeTab === 'dashboard') {
    return (
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-[#6B7280] dark:text-[#9CA3AF]">
              {CURRENT_LECTURER.staffId} · {CURRENT_LECTURER.department}
            </p>
            <h1 className="font-display font-bold text-2xl sm:text-3xl text-[#111827] dark:text-white mt-0.5">
              Welcome, {CURRENT_LECTURER.name}
            </h1>
          </div>

          <Button
            variant="gradient"
            size="md"
            icon={<QrCode className="w-4 h-4" />}
            onClick={() => onNavigate('start_session')}
          >
            Open Projector Session
          </Button>
        </div>

        {/* Live Counters Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Card padding="p-5">
            <p className="text-xs font-medium text-[#6B7280] dark:text-[#9CA3AF]">
              Active Session Turnout
            </p>
            <div className="mt-2 flex items-baseline justify-between">
              <span className="font-display font-bold text-3xl text-[#111827] dark:text-white tabular-nums">
                {presentCount}/{activeCourse.enrolledCount}
              </span>
              <StatusBadge
                status={sessionActive ? 'live' : 'upcoming'}
                label={sessionActive ? `${activeCourse.code} Live` : 'No Live Session'}
              />
            </div>
          </Card>

          <Card
            padding="p-5"
            onClick={() => onNavigate('review_queue')}
          >
            <p className="text-xs font-medium text-[#6B7280] dark:text-[#9CA3AF]">
              Flagged for Review
            </p>
            <div className="mt-2 flex items-baseline justify-between">
              <span className="font-display font-bold text-3xl text-[#111827] dark:text-white tabular-nums">
                {reviewQueue.length}
              </span>
              <StatusBadge
                status={reviewQueue.length > 0 ? 'needs_review' : 'verified'}
                label={reviewQueue.length > 0 ? 'Needs Review' : 'Queue Clear'}
              />
            </div>
          </Card>

          <Card padding="p-5" onClick={() => onNavigate('reports')}>
            <p className="text-xs font-medium text-[#6B7280] dark:text-[#9CA3AF]">
              Average Weekly Turnout
            </p>
            <div className="mt-2 flex items-baseline justify-between">
              <span className="font-display font-bold text-3xl text-[#111827] dark:text-white tabular-nums">
                88.4%
              </span>
              <span className="text-xs font-semibold text-[#22C55E]">+3.1% this wk</span>
            </div>
          </Card>
        </div>

        {/* Today's Lectures & Course Overview */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {courses.map((course) => {
            const room = rooms.find((r) => r.id === course.defaultRoomId) || rooms[0];
            const isLive = course.id === selectedCourseId && sessionActive;
            return (
              <Card key={course.id} padding="p-5" className="flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-[#6366F1] dark:text-[#818CF8]">
                      {course.code}
                    </span>
                    <StatusBadge
                      status={isLive ? 'live' : 'upcoming'}
                      label={isLive ? 'Session Live' : 'Scheduled'}
                    />
                  </div>
                  <h3 className="font-display font-bold text-lg text-[#111827] dark:text-white mt-2">
                    {course.title}
                  </h3>
                  <p className="text-xs text-[#6B7280] dark:text-[#9CA3AF] mt-1">
                    {course.lecturerName} · {room.name} · {course.schedule} · {course.enrolledCount} enrolled
                  </p>
                </div>

                <div className="mt-5 pt-4 border-t border-[#E5E7EB] dark:border-[#1F2937] flex items-center gap-2.5">
                  <Button
                    variant={isLive ? 'gradient' : 'primary'}
                    size="sm"
                    className="flex-1"
                    icon={<QrCode className="w-4 h-4" />}
                    onClick={() => {
                      onUpdateLiveSession({
                        courseId: course.id,
                        roomId: room.id,
                        active: true,
                      });
                      onNavigate('start_session');
                    }}
                  >
                    {isLive ? 'View Projector QR' : 'Start Session'}
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => {
                      setRecordCourseFilter(course.id);
                      onNavigate('records');
                    }}
                  >
                    Records
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      </div>
    );
  }

  // ---------------- 2. START SESSION (PROJECTOR VIEW) ----------------
  if (activeTab === 'start_session') {
    const countdownPct = Math.round((qrCountdown / qrRotationSeconds) * 100);

    return (
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="font-display font-bold text-2xl text-[#111827] dark:text-white">
              Start Lecture Session
            </h1>
            <p className="text-sm text-[#6B7280] dark:text-[#9CA3AF]">
              Project this screen in the lecture hall. QR rotates every {qrRotationSeconds}s.
            </p>
          </div>
          <div className="flex items-center gap-2">
            {sessionActive && (
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setProjectorFullscreen(true)}
                icon={<Maximize2 className="w-4 h-4" />}
              >
                Fullscreen Projector
              </Button>
            )}
            <Button
              variant="secondary"
              size="sm"
              onClick={() => onNavigate('live_feed')}
              icon={<Radio className="w-4 h-4 text-[#3B82F6]" />}
            >
              Live Feed ({liveFeed.length})
            </Button>
          </div>
        </div>

        {/* Course & Room Selector Bar */}
        <Card padding="p-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
            <div>
              <label
                htmlFor="lec-course-sel"
                className="block text-xs font-semibold text-[#374151] dark:text-[#D1D5DB] mb-1.5"
              >
                Course
              </label>
              <select
                id="lec-course-sel"
                value={selectedCourseId}
                onChange={(e) => {
                  const nextCourse = courses.find((c) => c.id === e.target.value);
                  onUpdateLiveSession({
                    courseId: e.target.value,
                    roomId: nextCourse?.defaultRoomId || selectedRoomId,
                  });
                }}
                className="w-full min-h-[44px] px-3 rounded-xl bg-[#F9FAFB] dark:bg-[#030712] border border-[#E5E7EB] dark:border-[#1F2937] text-sm text-[#111827] dark:text-white"
              >
                {courses.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.code} — {c.title}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="lec-room-sel"
                className="block text-xs font-semibold text-[#374151] dark:text-[#D1D5DB] mb-1.5"
              >
                Lecture Room (Geofenced)
              </label>
              <select
                id="lec-room-sel"
                value={selectedRoomId}
                onChange={(e) => onUpdateLiveSession({ roomId: e.target.value })}
                className="w-full min-h-[44px] px-3 rounded-xl bg-[#F9FAFB] dark:bg-[#030712] border border-[#E5E7EB] dark:border-[#1F2937] text-sm text-[#111827] dark:text-white"
              >
                {rooms.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name} ({r.radiusMeters}m radius)
                  </option>
                ))}
              </select>
            </div>

            <div>
              {sessionActive ? (
                <Button
                  variant="danger"
                  size="md"
                  className="w-full"
                  onClick={() => {
                    onUpdateLiveSession({ active: false });
                    onNotify(`Ended ${activeCourse.code} session`, 'info');
                  }}
                >
                  End Session
                </Button>
              ) : (
                <Button
                  variant="gradient"
                  size="md"
                  className="w-full"
                  onClick={() => {
                    onUpdateLiveSession({ active: true });
                    setQrRotationCount((c) => c + 1);
                    onNotify(`Started live QR session for ${activeCourse.code}`, 'success');
                  }}
                >
                  Start Live Session
                </Button>
              )}
            </div>
          </div>
        </Card>

        {/* Projector Display Canvas */}
        {sessionActive ? (
          <Card
            padding="p-6 sm:p-10"
            className="relative overflow-hidden bg-gradient-to-br from-[#EEF2FF]/70 via-[#FFFFFF] to-[#F5F3FF]/70 dark:from-[#1E1B4B]/40 dark:via-[#111827] dark:to-[#111827]"
          >
            <img
              src={IMAGES.lectureHall}
              alt=""
              aria-hidden="true"
              referrerPolicy="no-referrer"
              className="pointer-events-none absolute inset-0 w-full h-full object-cover opacity-[0.05] dark:opacity-[0.09]"
            />
            <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-6 flex flex-col items-center">
                <DynamicQRCode token={currentQrToken} size={270} />
                <p className="mt-3 text-xs font-mono text-[#6B7280] dark:text-[#9CA3AF]">
                  Token: {currentQrToken}
                </p>
              </div>

              <div className="lg:col-span-6 space-y-6 text-center lg:text-left">
                <div>
                  <StatusBadge status="live" label="Projector Mode · Active" />
                  <h2 className="mt-3 font-display font-bold text-3xl sm:text-4xl text-[#111827] dark:text-white">
                    {activeCourse.code}
                  </h2>
                  <p className="text-base text-[#6B7280] dark:text-[#9CA3AF] mt-1">
                    {activeCourse.title} · {activeRoom.name} ({activeRoom.radiusMeters}m geofence)
                  </p>
                </div>

                {/* 30-Second Countdown Ring + Present Counter */}
                <div className="flex flex-wrap items-center justify-center lg:justify-start gap-6">
                  <div className="flex items-center gap-3.5">
                    <ProgressRing
                      percentage={countdownPct}
                      size={88}
                      strokeWidth={8}
                      label={`${qrCountdown}s`}
                      sublabel="Rotates"
                    />
                    <div className="text-left">
                      <p className="text-xs font-medium text-[#6B7280] dark:text-[#9CA3AF]">
                        Dynamic QR Timer
                      </p>
                      <p className="text-sm font-semibold text-[#111827] dark:text-white">
                        Auto-rotates every {qrRotationSeconds}s
                      </p>
                    </div>
                  </div>

                  <div className="px-5 py-3.5 rounded-2xl bg-[#FFFFFF] dark:bg-[#030712] border border-[#E5E7EB] dark:border-[#1F2937]">
                    <p className="text-xs font-medium text-[#6B7280] dark:text-[#9CA3AF]">
                      Live Attendance
                    </p>
                    <p className="font-display font-bold text-2xl sm:text-3xl text-[#111827] dark:text-white tabular-nums mt-0.5">
                      {presentCount} of {activeCourse.enrolledCount} present
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-center lg:justify-start gap-3">
                  <Button
                    variant="secondary"
                    size="sm"
                    icon={<Plus className="w-4 h-4" />}
                    onClick={() => {
                      onUpdateLiveSession({
                        presentCount: Math.min(activeCourse.enrolledCount, presentCount + 1),
                      });
                      onSimulateCheckIn(activeCourse, activeRoom);
                    }}
                  >
                    Simulate Student Check-In
                  </Button>
                  <Button
                    variant="danger"
                    size="sm"
                    onClick={() => {
                      onUpdateLiveSession({ active: false });
                      onNotify(`Ended ${activeCourse.code} session`, 'info');
                    }}
                  >
                    End Session
                  </Button>
                </div>
              </div>
            </div>
          </Card>
        ) : (
          <EmptyState
            icon={<QrCode className="w-7 h-7" />}
            title="No active projector session"
            description="Select your course and lecture room above, then click Start Live Session to project a rotating QR code."
            action={
              <Button variant="gradient" onClick={() => onUpdateLiveSession({ active: true })}>
                Start Live Session
              </Button>
            }
          />
        )}

        {/* Full-bleed Lecture Hall Projector Overlay */}
        {projectorFullscreen && sessionActive && (
          <div className="fixed inset-0 z-50 bg-[#030712] text-white flex flex-col justify-between p-6 sm:p-10">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold tracking-wider text-[#818CF8]">
                  CHRISLAND UNIVERSITY · {activeRoom.name.toUpperCase()}
                </p>
                <h2 className="font-display font-bold text-3xl sm:text-4xl mt-1">
                  {activeCourse.code} — {activeCourse.title}
                </h2>
              </div>
              <Button
                variant="secondary"
                size="md"
                icon={<Minimize2 className="w-4 h-4" />}
                onClick={() => setProjectorFullscreen(false)}
              >
                Exit Projector
              </Button>
            </div>

            <div className="flex flex-col lg:flex-row items-center justify-center gap-12 my-auto">
              <div className="flex flex-col items-center">
                <DynamicQRCode token={currentQrToken} size={320} />
                <p className="mt-4 font-mono text-sm text-slate-400">Token: {currentQrToken}</p>
              </div>
              <div className="space-y-6 text-center lg:text-left">
                <div className="flex items-center justify-center lg:justify-start gap-5">
                  <ProgressRing
                    percentage={countdownPct}
                    size={120}
                    strokeWidth={10}
                    label={`${qrCountdown}s`}
                    sublabel="Rotates"
                  />
                  <div>
                    <p className="text-sm text-slate-400">Dynamic QR Rotation</p>
                    <p className="font-display font-bold text-2xl mt-0.5">
                      Scan with ChrisTrack
                    </p>
                  </div>
                </div>
                <div className="px-6 py-5 rounded-3xl bg-white/5 border border-white/10">
                  <p className="text-sm text-slate-400">Verified Live Check-Ins</p>
                  <p className="font-display font-bold text-4xl sm:text-5xl tabular-nums mt-1">
                    {presentCount} of {activeCourse.enrolledCount} present
                  </p>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>Geofence Radius: {activeRoom.radiusMeters}m · Live Selfie Required</span>
              <Button
                variant="danger"
                size="sm"
                onClick={() => {
                  onUpdateLiveSession({ active: false });
                  setProjectorFullscreen(false);
                  onNotify(`Ended ${activeCourse.code} session`, 'info');
                }}
              >
                End Session
              </Button>
            </div>
          </div>
        )}
      </div>
    );
  }

  // ---------------- 3. LIVE ATTENDANCE FEED ----------------
  if (activeTab === 'live_feed') {
    return (
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="font-display font-bold text-2xl text-[#111827] dark:text-white">
              Live Attendance Feed
            </h1>
            <p className="text-sm text-[#6B7280] dark:text-[#9CA3AF]">
              Real-time student check-ins for {activeCourse.code} · {activeRoom.name}.
            </p>
          </div>
          <Button
            variant="secondary"
            size="sm"
            icon={<Plus className="w-4 h-4" />}
            onClick={() => {
              onUpdateLiveSession({
                presentCount: Math.min(activeCourse.enrolledCount, presentCount + 1),
              });
              onSimulateCheckIn(activeCourse, activeRoom);
            }}
          >
            Simulate Check-In
          </Button>
        </div>

        <div className="flex flex-wrap gap-2">
          {(['all', 'verified', 'needs_review', 'rejected'] as const).map((status) => (
            <button
              key={status}
              onClick={() => setLiveFilter(status)}
              className={`min-h-[40px] px-3.5 rounded-xl text-xs font-semibold capitalize cursor-pointer ${
                liveFilter === status
                  ? 'bg-[#6366F1] text-white'
                  : 'bg-[#FFFFFF] dark:bg-[#111827] border border-[#E5E7EB] dark:border-[#1F2937] text-[#374151] dark:text-[#D1D5DB]'
              }`}
            >
              {status.replace('_', ' ')}
            </button>
          ))}
        </div>

        <Card padding="p-0" className="overflow-hidden divide-y divide-[#E5E7EB] dark:divide-[#1F2937]">
          {filteredLiveFeed.map((item) => (
            <div
              key={item.id}
              onClick={() => setInspectedLiveItem(item)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setInspectedLiveItem(item);
                }
              }}
              className="px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 cursor-pointer hover:bg-[#F9FAFB] dark:hover:bg-[#1F2937]/40 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#6366F1]/50"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <Avatar src={item.selfieUrl} name={item.studentName} size="md" />
                <div className="min-w-0">
                  <p className="font-semibold text-sm text-[#111827] dark:text-white truncate">
                    {item.studentName}{' '}
                    <span className="font-normal text-[#6B7280] dark:text-[#9CA3AF]">
                      · {item.matricNumber}
                    </span>
                  </p>
                  <p className="text-xs text-[#6B7280] dark:text-[#9CA3AF] mt-0.5 tabular-nums">
                    {item.timestampDisplay} · {item.distanceMeters}m from {item.roomName} (±
                    {item.gpsAccuracyMeters}m)
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2 self-end sm:self-auto">
                <StatusBadge status={item.status} />
                {item.status === 'needs_review' ? (
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={(e) => {
                      e.stopPropagation();
                      setInspectedLiveItem(item);
                    }}
                  >
                    Inspect
                  </Button>
                ) : (
                  <ChevronRight className="w-4 h-4 text-[#9CA3AF]" />
                )}
              </div>
            </div>
          ))}
        </Card>

        <BottomSheet
          open={!!inspectedLiveItem}
          onClose={() => setInspectedLiveItem(null)}
          title={inspectedLiveItem ? `${inspectedLiveItem.studentName} · Live Proof` : ''}
          subtitle={
            inspectedLiveItem
              ? `${inspectedLiveItem.matricNumber} · ${inspectedLiveItem.courseCode} · ${inspectedLiveItem.timestampDisplay}`
              : ''
          }
        >
          {inspectedLiveItem && (() => {
            const room = rooms.find((r) => r.id === inspectedLiveItem.roomId) || rooms[0];
            const withinFence =
              inspectedLiveItem.distanceMeters - inspectedLiveItem.gpsAccuracyMeters <=
              inspectedLiveItem.roomRadiusMeters;
            return (
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <StatusBadge status={inspectedLiveItem.status} />
                  <span className="text-xs font-mono text-[#6B7280] dark:text-[#9CA3AF]">
                    Device {inspectedLiveItem.deviceId}
                  </span>
                </div>

                {inspectedLiveItem.flagReason && (
                  <div className="rounded-xl bg-[#FEF9C3] dark:bg-amber-950/40 border border-[#FDE047] dark:border-amber-700/60 px-3.5 py-2.5 text-xs text-[#713F12] dark:text-[#FACC15] flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 shrink-0" />
                    <span>{inspectedLiveItem.flagReason}</span>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <img
                    src={inspectedLiveItem.selfieUrl}
                    alt={`${inspectedLiveItem.studentName} check-in selfie`}
                    referrerPolicy="no-referrer"
                    className="w-full h-44 object-cover rounded-2xl border border-[#E5E7EB] dark:border-[#1F2937]"
                  />
                  <GeoCampusMap
                    roomName={room.name}
                    roomX={room.mapX}
                    roomY={room.mapY}
                    roomRadiusMeters={room.radiusMeters}
                    studentX={inspectedLiveItem.studentMapX}
                    studentY={inspectedLiveItem.studentMapY}
                    gpsAccuracyMeters={inspectedLiveItem.gpsAccuracyMeters}
                    distanceMeters={inspectedLiveItem.distanceMeters}
                    isWithinFence={withinFence}
                    heightClass="h-44"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3 rounded-2xl bg-[#F9FAFB] dark:bg-[#030712] border border-[#E5E7EB] dark:border-[#1F2937] p-3.5 text-xs">
                  <div>
                    <span className="text-[#6B7280] dark:text-[#9CA3AF]">Distance & GPS</span>
                    <p className="font-semibold text-[#111827] dark:text-white tabular-nums mt-0.5">
                      {inspectedLiveItem.distanceMeters}m (±{inspectedLiveItem.gpsAccuracyMeters}m)
                    </p>
                  </div>
                  <div>
                    <span className="text-[#6B7280] dark:text-[#9CA3AF]">Coordinates</span>
                    <p className="font-mono font-medium text-[#111827] dark:text-white mt-0.5">
                      {inspectedLiveItem.coordinates}
                    </p>
                  </div>
                </div>

                {inspectedLiveItem.status === 'needs_review' ? (
                  <div className="flex items-center gap-2.5">
                    <Button
                      variant="primary"
                      size="md"
                      className="flex-1 bg-[#22C55E] hover:bg-[#16A34A]"
                      icon={<Check className="w-4 h-4" />}
                      onClick={() => {
                        onApproveCheckIn(inspectedLiveItem.id);
                        setInspectedLiveItem(null);
                      }}
                    >
                      Approve
                    </Button>
                    <Button
                      variant="danger"
                      size="md"
                      className="flex-1"
                      icon={<X className="w-4 h-4" />}
                      onClick={() => {
                        onRejectCheckIn(inspectedLiveItem.id);
                        setInspectedLiveItem(null);
                      }}
                    >
                      Reject
                    </Button>
                  </div>
                ) : (
                  <Button
                    variant="secondary"
                    className="w-full"
                    onClick={() => setInspectedLiveItem(null)}
                  >
                    Close Proof
                  </Button>
                )}
              </div>
            );
          })()}
        </BottomSheet>
      </div>
    );
  }

  // ---------------- 4. REVIEW QUEUE ----------------
  if (activeTab === 'review_queue') {
    return (
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="font-display font-bold text-2xl text-[#111827] dark:text-white">
              Review Queue
            </h1>
            <p className="text-sm text-[#6B7280] dark:text-[#9CA3AF]">
              Flagged check-ins require lecturer verification before marking present or absent.
            </p>
          </div>

          <Button
            variant="primary"
            size="md"
            icon={<Plus className="w-4 h-4" />}
            onClick={() => setManualModalOpen(true)}
          >
            Manual Add Student
          </Button>
        </div>

        {reviewQueue.length === 0 ? (
          <EmptyState
            icon={<ShieldAlert className="w-7 h-7" />}
            title="Review queue is clear"
            description="All flagged check-ins have been reviewed. Students with genuine issues can still be added manually."
            action={
              <Button variant="secondary" onClick={() => setManualModalOpen(true)}>
                Add Student Manually
              </Button>
            }
          />
        ) : (
          <div className="space-y-5">
            {reviewQueue.map((item) => {
              const room = rooms.find((r) => r.id === item.roomId) || rooms[0];
              return (
                <Card key={item.id} padding="p-5 sm:p-6">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#E5E7EB] dark:border-[#1F2937]">
                    <div className="flex items-center gap-3">
                      <Avatar src={item.selfieUrl} name={item.studentName} size="md" />
                      <div>
                        <h3 className="font-display font-bold text-base text-[#111827] dark:text-white">
                          {item.studentName}
                        </h3>
                        <p className="text-xs text-[#6B7280] dark:text-[#9CA3AF] tabular-nums">
                          {item.matricNumber} · {item.timestampDisplay} · Device {item.deviceId}
                        </p>
                      </div>
                    </div>
                    <StatusBadge status="needs_review" />
                  </div>

                  {/* Anti-Cheat Flag Callout */}
                  <div className="mt-4 rounded-2xl bg-[#FEF9C3] dark:bg-amber-950/40 border border-[#FDE047] dark:border-amber-700/60 p-3.5 flex items-start gap-2.5 text-xs text-[#713F12] dark:text-[#FACC15]">
                    <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-semibold">Flag reason: </span>
                      <span>{item.flagReason || 'Anti-cheat signal triggered'}</span>
                    </div>
                  </div>

                  {/* Side-by-side Selfie vs Map Pin */}
                  <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="rounded-2xl overflow-hidden border border-[#E5E7EB] dark:border-[#1F2937] relative h-52">
                      <img
                        src={item.selfieUrl}
                        alt={item.studentName}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute bottom-2.5 left-2.5 right-2.5 px-3 py-1.5 rounded-xl bg-black/65 backdrop-blur-sm text-white text-xs flex justify-between font-mono">
                        <span>Captured Selfie</span>
                        <span>{item.qrToken}</span>
                      </div>
                    </div>

                    <GeoCampusMap
                      roomName={room.name}
                      roomX={room.mapX}
                      roomY={room.mapY}
                      roomRadiusMeters={room.radiusMeters}
                      studentX={item.studentMapX}
                      studentY={item.studentMapY}
                      gpsAccuracyMeters={item.gpsAccuracyMeters}
                      distanceMeters={item.distanceMeters}
                      isWithinFence={false}
                      heightClass="h-52"
                    />
                  </div>

                  {/* One-tap Approve / Reject */}
                  <div className="mt-5 flex flex-col sm:flex-row gap-3">
                    <Button
                      variant="success"
                      size="md"
                      className="flex-1"
                      icon={<Check className="w-4 h-4" />}
                      onClick={() => onApproveCheckIn(item.id)}
                    >
                      Approve & Mark Present
                    </Button>
                    <Button
                      variant="danger"
                      size="md"
                      className="flex-1"
                      icon={<X className="w-4 h-4" />}
                      onClick={() => onRejectCheckIn(item.id)}
                    >
                      Reject Check-In
                    </Button>
                  </div>
                </Card>
              );
            })}
          </div>
        )}

        {/* Manual Add Sheet */}
        <BottomSheet
          open={manualModalOpen}
          onClose={() => setManualModalOpen(false)}
          title="Manual Attendance Entry"
          subtitle="Record attendance for a student with a verified technical issue"
        >
          <form
            onSubmit={(e) => {
              e.preventDefault();
              onManualAddCheckIn(manualStudentId, manualCourseId, manualReason);
              setManualModalOpen(false);
            }}
            className="space-y-4"
          >
            <div>
              <label
                htmlFor="manual-course"
                className="block text-xs font-semibold text-[#374151] dark:text-[#D1D5DB] mb-1.5"
              >
                Course
              </label>
              <select
                id="manual-course"
                value={manualCourseId}
                onChange={(e) => setManualCourseId(e.target.value)}
                className="w-full min-h-[48px] px-3.5 rounded-xl bg-[#F9FAFB] dark:bg-[#030712] border border-[#E5E7EB] dark:border-[#1F2937] text-sm text-[#111827] dark:text-white"
              >
                {courses.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.code} — {c.title}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label
                htmlFor="manual-stu"
                className="block text-xs font-semibold text-[#374151] dark:text-[#D1D5DB] mb-1.5"
              >
                Student
              </label>
              <select
                id="manual-stu"
                value={manualStudentId}
                onChange={(e) => setManualStudentId(e.target.value)}
                className="w-full min-h-[48px] px-3.5 rounded-xl bg-[#F9FAFB] dark:bg-[#030712] border border-[#E5E7EB] dark:border-[#1F2937] text-sm text-[#111827] dark:text-white"
              >
                {roster.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} ({s.matricNumber})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label
                htmlFor="manual-reason"
                className="block text-xs font-semibold text-[#374151] dark:text-[#D1D5DB] mb-1.5"
              >
                Audit Reason
              </label>
              <input
                id="manual-reason"
                type="text"
                value={manualReason}
                onChange={(e) => setManualReason(e.target.value)}
                className="w-full min-h-[48px] px-3.5 rounded-xl bg-[#F9FAFB] dark:bg-[#030712] border border-[#E5E7EB] dark:border-[#1F2937] text-sm text-[#111827] dark:text-white"
                required
              />
            </div>
            <Button type="submit" variant="primary" className="w-full">
              Confirm Manual Present Entry
            </Button>
          </form>
        </BottomSheet>
      </div>
    );
  }

  // ---------------- 5. COURSE RECORDS ----------------
  if (activeTab === 'records') {
    const course = courses.find((c) => c.id === recordCourseFilter) || courses[0];

    return (
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="font-display font-bold text-2xl text-[#111827] dark:text-white">
              Course Attendance Records
            </h1>
            <p className="text-sm text-[#6B7280] dark:text-[#9CA3AF]">
              Students below {minThreshold}% are highlighted for exam eligibility follow-up.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="secondary"
              size="sm"
              icon={<Download className="w-4 h-4" />}
              onClick={handleExportCSV}
            >
              Export CSV
            </Button>
            <Button
              variant="secondary"
              size="sm"
              icon={<Printer className="w-4 h-4" />}
              onClick={() => {
                window.print();
                onNotify('Prepared printable PDF attendance report', 'info');
              }}
            >
              Export PDF
            </Button>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#6B7280] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by student name or matric number..."
              className="w-full min-h-[44px] pl-10 pr-4 rounded-xl bg-[#FFFFFF] dark:bg-[#111827] border border-[#E5E7EB] dark:border-[#1F2937] text-sm text-[#111827] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#6366F1]"
            />
          </div>

          <select
            aria-label="Filter course records"
            value={recordCourseFilter}
            onChange={(e) => setRecordCourseFilter(e.target.value)}
            className="min-h-[44px] px-3.5 rounded-xl bg-[#FFFFFF] dark:bg-[#111827] border border-[#E5E7EB] dark:border-[#1F2937] text-sm font-medium text-[#111827] dark:text-white"
          >
            {courses.map((c) => (
              <option key={c.id} value={c.id}>
                {c.code} — {c.title}
              </option>
            ))}
          </select>
        </div>

        <Card padding="p-0" className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E5E7EB] dark:border-[#1F2937] bg-[#F9FAFB] dark:bg-[#030712] text-xs font-semibold text-[#6B7280] dark:text-[#9CA3AF]">
                  <th className="py-3.5 px-5">Student</th>
                  <th className="py-3.5 px-4">Matric Number</th>
                  <th className="py-3.5 px-4 text-right">{course.code} Rate</th>
                  <th className="py-3.5 px-4">Eligibility</th>
                  <th className="py-3.5 px-5 text-right">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E7EB] dark:divide-[#1F2937] text-sm">
                {filteredRoster.map((student) => {
                  const rate = student.courseRates[course.id] ?? student.overallRate;
                  const low = rate < minThreshold;
                  return (
                    <tr
                      key={student.id}
                      onClick={() => {
                        setSelectedStudentId(student.id);
                        onNavigate('student_detail');
                      }}
                      className={`cursor-pointer transition-colors ${
                        low
                          ? 'bg-[#FEF2F2]/60 dark:bg-red-950/20 hover:bg-[#FEF2F2] dark:hover:bg-red-950/35'
                          : 'hover:bg-[#F9FAFB] dark:hover:bg-[#1F2937]/40'
                      }`}
                    >
                      <td className="py-3.5 px-5">
                        <div className="flex items-center gap-3">
                          <Avatar src={student.avatar} name={student.name} size="sm" />
                          <span className="font-semibold text-[#111827] dark:text-white">
                            {student.name}
                          </span>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 font-mono text-xs text-[#6B7280] dark:text-[#9CA3AF]">
                        {student.matricNumber}
                      </td>
                      <td
                        className={`py-3.5 px-4 text-right font-bold tabular-nums ${
                          low ? 'text-[#EF4444]' : 'text-[#111827] dark:text-white'
                        }`}
                      >
                        {rate}%
                      </td>
                      <td className="py-3.5 px-4">
                        <StatusBadge
                          status={low ? 'rejected' : 'verified'}
                          label={low ? 'Below 75%' : 'Eligible'}
                        />
                      </td>
                      <td className="py-3.5 px-5 text-right">
                        <ChevronRight className="w-4 h-4 text-[#9CA3AF] inline-block" />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    );
  }

  // ---------------- 6. STUDENT DETAIL SUBPAGE ----------------
  if (activeTab === 'student_detail') {
    const studentHistory = liveFeed.filter((r) => r.studentId === selectedStudent.id);
    const displayLogs = studentHistory.length > 0 ? studentHistory : liveFeed.slice(0, 3);

    return (
      <div className="space-y-6">
        <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-[#6B7280] dark:text-[#9CA3AF]">
          <button
            onClick={() => onNavigate('records')}
            className="inline-flex items-center gap-1 hover:text-[#111827] dark:hover:text-white font-medium cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Course Records</span>
          </button>
          <span>/</span>
          <span className="font-semibold text-[#111827] dark:text-white">
            {selectedStudent.name}
          </span>
        </nav>

        <Card padding="p-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5">
            <div className="flex items-center gap-4">
              <Avatar src={selectedStudent.avatar} name={selectedStudent.name} size="xl" />
              <div>
                <h1 className="font-display font-bold text-2xl text-[#111827] dark:text-white">
                  {selectedStudent.name}
                </h1>
                <p className="text-sm font-medium text-[#6366F1] dark:text-[#818CF8]">
                  {selectedStudent.matricNumber}
                </p>
                <p className="text-xs text-[#6B7280] dark:text-[#9CA3AF] mt-1">
                  {selectedStudent.department} · {selectedStudent.level} · Device{' '}
                  {selectedStudent.deviceId}
                </p>
              </div>
            </div>
            <ProgressRing
              percentage={selectedStudent.overallRate}
              size={92}
              strokeWidth={8}
              sublabel="Overall"
              useWarningColor={selectedStudent.overallRate < minThreshold}
            />
          </div>
        </Card>

        <h2 className="font-display font-bold text-lg text-[#111827] dark:text-white">
          Verified Selfies & Location Proofs
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {displayLogs.map((log) => {
            const room = rooms.find((r) => r.id === log.roomId) || rooms[0];
            return (
              <Card key={log.id} padding="p-4" className="space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-bold text-[#111827] dark:text-white">
                      {log.courseCode} · {log.roomName}
                    </p>
                    <p className="text-xs text-[#6B7280] dark:text-[#9CA3AF] tabular-nums">
                      {log.timestampDisplay}
                    </p>
                  </div>
                  <StatusBadge status={log.status} />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <img
                    src={log.selfieUrl}
                    alt={`${selectedStudent.name} proof`}
                    referrerPolicy="no-referrer"
                    className="w-full h-36 object-cover rounded-xl border border-[#E5E7EB] dark:border-[#1F2937]"
                  />
                  <GeoCampusMap
                    roomName={room.name}
                    roomX={room.mapX}
                    roomY={room.mapY}
                    roomRadiusMeters={room.radiusMeters}
                    studentX={log.studentMapX}
                    studentY={log.studentMapY}
                    gpsAccuracyMeters={log.gpsAccuracyMeters}
                    distanceMeters={log.distanceMeters}
                    isWithinFence={log.status === 'verified'}
                    heightClass="h-36"
                  />
                </div>
              </Card>
            );
          })}
        </div>
      </div>
    );
  }

  // ---------------- 7. REPORTS ----------------
  const lowAttendanceStudents = roster.filter((s) => s.overallRate < minThreshold);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-display font-bold text-2xl text-[#111827] dark:text-white">
            Attendance Analytics & Reports
          </h1>
          <p className="text-sm text-[#6B7280] dark:text-[#9CA3AF]">
            Weekly turnout trends, per-session breakdowns, and students below {minThreshold}%.
          </p>
        </div>
        <Button
          variant="secondary"
          size="sm"
          icon={<FileText className="w-4 h-4" />}
          onClick={handleExportCSV}
        >
          Download Summary CSV
        </Button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card padding="p-4">
          <p className="text-xs font-medium text-[#6B7280] dark:text-[#9CA3AF]">
            6-Week Peak Turnout
          </p>
          <p className="font-display font-bold text-2xl text-[#111827] dark:text-white tabular-nums mt-1">
            94%
          </p>
        </Card>
        <Card padding="p-4">
          <p className="text-xs font-medium text-[#6B7280] dark:text-[#9CA3AF]">
            Courses Monitored
          </p>
          <p className="font-display font-bold text-2xl text-[#111827] dark:text-white tabular-nums mt-1">
            {courses.length}
          </p>
        </Card>
        <Card padding="p-4">
          <p className="text-xs font-medium text-[#6B7280] dark:text-[#9CA3AF]">
            At-Risk (Below {minThreshold}%)
          </p>
          <p className="font-display font-bold text-2xl text-[#EF4444] tabular-nums mt-1">
            {lowAttendanceStudents.length}
          </p>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Turnout Trend SVG Chart */}
        <Card padding="p-6" className="lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <div>
              <h2 className="font-display font-bold text-base text-[#111827] dark:text-white">
                6-Week Turnout Trend
              </h2>
              {hoveredReportWeek && (
                <p className="text-xs font-mono text-[#6366F1] dark:text-[#818CF8] mt-0.5 tabular-nums">
                  {(() => {
                    const row = TURNOUT_TREND_DATA.find((x) => x.week === hoveredReportWeek);
                    return row
                      ? `${row.week}: CSC 301 (${row.csc301}%) · CSC 305 (${row.csc305}%) · MTH 301 (${row.mth301}%)`
                      : '';
                  })()}
                </p>
              )}
            </div>
            <div className="flex items-center gap-4 text-xs text-[#6B7280] dark:text-[#9CA3AF]">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#6366F1]" /> CSC 301
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#22C55E]" /> CSC 305
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#FACC15]" /> MTH 301
              </span>
            </div>
          </div>

          <div className="h-56 w-full">
            <svg viewBox="0 0 360 155" className="w-full h-full overflow-visible">
              <defs>
                <linearGradient id="csc301Area" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#6366F1" stopOpacity="0.22" />
                  <stop offset="100%" stopColor="#6366F1" stopOpacity="0" />
                </linearGradient>
              </defs>
              {[30, 60, 90, 120].map((y) => (
                <line
                  key={y}
                  x1="28"
                  y1={y}
                  x2="345"
                  y2={y}
                  stroke="currentColor"
                  strokeDasharray="3 3"
                  className="text-[#E5E7EB] dark:text-[#1F2937]"
                />
              ))}

              {/* Subtle area fill under CSC 301 */}
              <polygon
                fill="url(#csc301Area)"
                points={`40,136 ${TURNOUT_TREND_DATA.map(
                  (d, i) => `${40 + i * 58},${140 - d.csc301 * 1.15}`
                ).join(' ')} ${40 + (TURNOUT_TREND_DATA.length - 1) * 58},136`}
              />

              {/* CSC 301 line */}
              <polyline
                fill="none"
                stroke="#6366F1"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
                points={TURNOUT_TREND_DATA.map(
                  (d, i) => `${40 + i * 58},${140 - d.csc301 * 1.15}`
                ).join(' ')}
              />
              {/* CSC 305 line */}
              <polyline
                fill="none"
                stroke="#22C55E"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                points={TURNOUT_TREND_DATA.map(
                  (d, i) => `${40 + i * 58},${140 - d.csc305 * 1.15}`
                ).join(' ')}
              />
              {/* MTH 301 line */}
              <polyline
                fill="none"
                stroke="#FACC15"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                points={TURNOUT_TREND_DATA.map(
                  (d, i) => `${40 + i * 58},${140 - d.mth301 * 1.15}`
                ).join(' ')}
              />

              {/* Interactive Data point columns */}
              {TURNOUT_TREND_DATA.map((d, i) => {
                const cx = 40 + i * 58;
                const isHovered = hoveredReportWeek === d.week;
                return (
                  <g
                    key={d.week}
                    onMouseEnter={() => setHoveredReportWeek(d.week)}
                    onMouseLeave={() => setHoveredReportWeek(null)}
                    onClick={() => setHoveredReportWeek((prev) => (prev === d.week ? null : d.week))}
                    className="cursor-pointer"
                  >
                    <rect x={cx - 22} y={10} width={44} height={135} fill="transparent" />
                    {isHovered && (
                      <line
                        x1={cx}
                        y1={16}
                        x2={cx}
                        y2={136}
                        stroke="#6366F1"
                        strokeOpacity="0.35"
                        strokeDasharray="2 2"
                      />
                    )}
                    <circle
                      cx={cx}
                      cy={140 - d.csc301 * 1.15}
                      r={isHovered ? 5 : 3.8}
                      fill="#6366F1"
                      stroke="#FFFFFF"
                      strokeWidth="1.5"
                    />
                    <circle
                      cx={cx}
                      cy={140 - d.csc305 * 1.15}
                      r={isHovered ? 4.2 : 3}
                      fill="#22C55E"
                      stroke="#FFFFFF"
                      strokeWidth="1.2"
                    />
                    <circle
                      cx={cx}
                      cy={140 - d.mth301 * 1.15}
                      r={isHovered ? 4.2 : 3}
                      fill="#FACC15"
                      stroke="#FFFFFF"
                      strokeWidth="1.2"
                    />
                    <text
                      x={cx}
                      y="150"
                      textAnchor="middle"
                      className={`text-[10px] font-medium ${
                        isHovered
                          ? 'fill-[#6366F1] dark:fill-[#818CF8] font-bold'
                          : 'fill-[#6B7280] dark:fill-[#9CA3AF]'
                      }`}
                    >
                      {d.week}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        </Card>

        {/* Per-Session Bar Chart */}
        <Card padding="p-6" className="lg:col-span-5">
          <h2 className="font-display font-bold text-base text-[#111827] dark:text-white mb-4">
            Recent CSC 301 Sessions
          </h2>
          <div className="space-y-3.5">
            {[
              { label: 'Dec 1 (Today)', count: presentCount, total: 60 },
              { label: 'Nov 28', count: 54, total: 60 },
              { label: 'Nov 26', count: 51, total: 60 },
              { label: 'Nov 21', count: 55, total: 60 },
              { label: 'Nov 19', count: 48, total: 60 },
            ].map((s) => {
              const pct = Math.round((s.count / s.total) * 100);
              return (
                <div key={s.label} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="font-medium text-[#111827] dark:text-white">{s.label}</span>
                    <span className="font-mono text-[#6B7280] dark:text-[#9CA3AF] tabular-nums">
                      {s.count}/{s.total} ({pct}%)
                    </span>
                  </div>
                  <div className="h-2.5 rounded-full bg-[#F3F4F6] dark:bg-[#1F2937] overflow-hidden">
                    <div
                      className="h-full rounded-full chris-gradient-cta"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      </div>

      {/* Lowest Attendance Students */}
      <Card padding="p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2.5">
            <Users className="w-5 h-5 text-[#EF4444]" />
            <h2 className="font-display font-bold text-base text-[#111827] dark:text-white">
              Lowest-Attendance Students (Below {minThreshold}%)
            </h2>
          </div>
          <span className="text-xs font-semibold text-[#EF4444] tabular-nums">
            {lowAttendanceStudents.length} students flagged
          </span>
        </div>

        <div className="divide-y divide-[#E5E7EB] dark:divide-[#1F2937]">
          {lowAttendanceStudents.map((s) => (
            <div
              key={s.id}
              onClick={() => {
                setSelectedStudentId(s.id);
                onNavigate('student_detail');
              }}
              className="py-3.5 flex items-center justify-between gap-4 cursor-pointer hover:bg-[#F9FAFB] dark:hover:bg-[#1F2937]/40 px-2 rounded-xl"
            >
              <div className="flex items-center gap-3">
                <Avatar src={s.avatar} name={s.name} size="sm" />
                <div>
                  <p className="text-sm font-semibold text-[#111827] dark:text-white">{s.name}</p>
                  <p className="text-xs text-[#6B7280] dark:text-[#9CA3AF] font-mono">
                    {s.matricNumber} · {s.sessionsAttended}/{s.totalSessions} sessions
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <span className="font-display font-bold text-base text-[#EF4444] tabular-nums">
                  {s.overallRate}%
                </span>
                <ChevronRight className="w-4 h-4 text-[#9CA3AF]" />
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
