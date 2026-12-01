import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlertTriangle,
  BarChart3,
  Bell,
  BookOpen,
  Building2,
  ChevronRight,
  ClipboardList,
  Clock,
  Home,
  LogOut,
  MapPin,
  Moon,
  QrCode,
  Radio,
  Search,
  Settings,
  ShieldAlert,
  Sun,
  User,
  Users,
} from './components/ui/ChrisIcons';
import type {
  AdminUserItem,
  AttendanceRecord,
  Course,
  LectureRoom,
  NotificationItem,
  OfflineQueuedCheckIn,
  SystemSettings,
  TodayClass,
  UserRole,
} from './types';
import {
  CURRENT_LECTURER,
  CURRENT_STUDENT,
  IMAGES,
  INITIAL_ADMIN_USERS,
  INITIAL_ATTENDANCE_RECORDS,
  INITIAL_COURSES,
  INITIAL_NOTIFICATIONS,
  INITIAL_ROOMS,
  INITIAL_SYSTEM_SETTINGS,
  LECTURER_LIVE_CHECKINS,
  STUDENT_ROSTER,
  TODAY_CLASSES,
} from './data/mockData';
import {
  Avatar,
  Button,
  ChrislandLogo,
  ToastContainer,
  type ToastMessage,
} from './components/ui/Core';
import { LoginScreen, PermissionOnboarding } from './components/auth/AuthScreens';
import { MarkAttendanceFlow } from './components/student/MarkAttendanceFlow';
import { StudentViews, type StudentTab } from './components/student/StudentViews';
import { LecturerViews, type LecturerTab } from './components/lecturer/LecturerViews';
import { AdminViews, type AdminTab } from './components/admin/AdminViews';
import {
  CommandPalette,
  ComponentLibrarySheet,
} from './components/ui/CommandPalette';

type AuthStage = 'authenticated' | 'login' | 'onboarding';

export default function App() {
  const [authStage, setAuthStage] = useState<AuthStage>('authenticated');
  const [role, setRole] = useState<UserRole>('student');
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    try {
      return localStorage.getItem('christrack_theme') === 'dark';
    } catch {
      return false;
    }
  });

  const [cameraGranted, setCameraGranted] = useState(true);
  const [locationGranted, setLocationGranted] = useState(true);

  const [studentTab, setStudentTab] = useState<StudentTab>('home');
  const [selectedCourseId, setSelectedCourseId] = useState('csc-301');
  const [lecturerTab, setLecturerTab] = useState<LecturerTab>('dashboard');
  const [adminTab, setAdminTab] = useState<AdminTab>('rooms');

  const [rooms, setRooms] = useState<LectureRoom[]>(INITIAL_ROOMS);
  const [courses, setCourses] = useState<Course[]>(INITIAL_COURSES);
  const [todayClasses, setTodayClasses] = useState<TodayClass[]>(TODAY_CLASSES);
  const [studentRecords, setStudentRecords] = useState<AttendanceRecord[]>(
    INITIAL_ATTENDANCE_RECORDS
  );
  const [lecturerLiveFeed, setLecturerLiveFeed] =
    useState<AttendanceRecord[]>(LECTURER_LIVE_CHECKINS);
  const [notifications, setNotifications] =
    useState<NotificationItem[]>(INITIAL_NOTIFICATIONS);
  const [offlineQueue, setOfflineQueue] = useState<OfflineQueuedCheckIn[]>([]);
  const [adminUsers, setAdminUsers] = useState<AdminUserItem[]>(INITIAL_ADMIN_USERS);
  const [systemSettings, setSystemSettings] = useState<SystemSettings>(
    INITIAL_SYSTEM_SETTINGS
  );

  const [markFlowOpen, setMarkFlowOpen] = useState(false);
  const [commandOpen, setCommandOpen] = useState(false);
  const [componentKitOpen, setComponentKitOpen] = useState(false);
  const [activeLiveClass, setActiveLiveClass] = useState<TodayClass>(TODAY_CLASSES[0]);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  // Shared live lecture session state synced between Lecturer Projector & Student Dashboard
  const [liveSessionCourseId, setLiveSessionCourseId] = useState<string>(
    INITIAL_COURSES[0]?.id || 'csc-301'
  );
  const [liveSessionRoomId, setLiveSessionRoomId] = useState<string>(
    INITIAL_ROOMS[0]?.id || 'room-conas-lt1'
  );
  const [liveSessionActive, setLiveSessionActive] = useState<boolean>(true);
  const [livePresentCount, setLivePresentCount] = useState<number>(42);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
    try {
      localStorage.setItem('christrack_theme', darkMode ? 'dark' : 'light');
    } catch {
      // Ignore storage errors
    }
  }, [darkMode]);

  useEffect(() => {
    const handleGlobalKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandOpen((v) => !v);
      }
    };
    window.addEventListener('keydown', handleGlobalKey);
    return () => window.removeEventListener('keydown', handleGlobalKey);
  }, []);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [role, studentTab, lecturerTab, adminTab]);

  const notify = (
    title: string,
    type: 'success' | 'info' | 'warning' | 'error' = 'info'
  ) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-2), { id, title, type }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3600);
  };

  const unreadCount = notifications.filter((n) => !n.read).length;

  const handleOpenMarkFlow = (cls?: TodayClass) => {
    const target = cls || todayClasses.find((c) => c.status === 'live') || todayClasses[0];
    setActiveLiveClass(target);
    setMarkFlowOpen(true);
  };

  const handleVerifiedComplete = (record: AttendanceRecord) => {
    setStudentRecords((prev) => [record, ...prev]);
    setLecturerLiveFeed((prev) => [record, ...prev]);

    if (record.status === 'verified') {
      setTodayClasses((prev) =>
        prev.map((tc) =>
          tc.courseId === record.courseId ? { ...tc, status: 'verified' } : tc
        )
      );
      setCourses((prev) =>
        prev.map((c) =>
          c.id === record.courseId
            ? { ...c, attendedSessions: Math.min(c.totalSessions, c.attendedSessions + 1) }
            : c
        )
      );
      if (record.courseId === liveSessionCourseId) {
        setLivePresentCount((n) => n + 1);
      }
      setNotifications((prev) => [
        {
          id: `n-${Date.now()}`,
          type: 'verified',
          title: `${record.courseCode} Attendance Verified`,
          message: `Checked in at ${record.roomName} (${record.distanceMeters}m, GPS ±${record.gpsAccuracyMeters}m).`,
          timeAgo: 'Just now',
          read: false,
          courseCode: record.courseCode,
        },
        ...prev,
      ]);
      notify(`${record.courseCode} attendance verified`, 'success');
    } else {
      setNotifications((prev) => [
        {
          id: `n-${Date.now()}`,
          type: 'under_review',
          title: `${record.courseCode} Sent for Review`,
          message: record.flagReason || 'Check-in queued for lecturer verification.',
          timeAgo: 'Just now',
          read: false,
          courseCode: record.courseCode,
        },
        ...prev,
      ]);
      notify(`${record.courseCode} check-in sent to lecturer review`, 'warning');
    }
  };

  const handleOfflineQueue = (item: OfflineQueuedCheckIn) => {
    setOfflineQueue((prev) => [item, ...prev]);
    notify('Check-in saved to offline queue', 'info');
  };

  const handleSyncOfflineQueue = () => {
    if (offlineQueue.length === 0) return;
    const syncedRecords: AttendanceRecord[] = offlineQueue.map((item) => {
      const matchedCourse =
        courses.find((c) => c.code === item.courseCode) || courses[0];
      const matchedRoom =
        rooms.find((r) => r.name === item.roomName) ||
        rooms.find((r) => r.id === matchedCourse.defaultRoomId) ||
        rooms[0];

      return {
        id: `att-sync-${item.id}`,
        studentId: CURRENT_STUDENT.id,
        studentName: CURRENT_STUDENT.name,
        matricNumber: CURRENT_STUDENT.matricNumber,
        courseId: matchedCourse.id,
        courseCode: matchedCourse.code,
        courseTitle: item.courseTitle || matchedCourse.title,
        roomId: matchedRoom.id,
        roomName: matchedRoom.name,
        sessionId: item.qrSessionId,
        qrToken: 'CT-OFFLINE-SYNC',
        dateISO: '2026-12-01',
        timestampDisplay: `${item.capturedAt} (Synced)`,
        status: 'verified',
        distanceMeters: item.distanceMeters,
        gpsAccuracyMeters: item.gpsAccuracyMeters,
        roomRadiusMeters: matchedRoom.radiusMeters,
        coordinates: `${matchedRoom.lat.toFixed(4)}° N, ${matchedRoom.lng.toFixed(4)}° E`,
        studentMapX: matchedRoom.mapX + 2,
        studentMapY: matchedRoom.mapY + 2,
        deviceId: CURRENT_STUDENT.deviceId,
        selfieUrl: item.selfieUrl,
        syncedOffline: true,
      };
    });

    setStudentRecords((prev) => [...syncedRecords, ...prev]);
    setLecturerLiveFeed((prev) => [...syncedRecords, ...prev]);
    setTodayClasses((prev) =>
      prev.map((tc) =>
        syncedRecords.some((s) => s.courseId === tc.courseId)
          ? { ...tc, status: 'verified' }
          : tc
      )
    );
    setCourses((prev) =>
      prev.map((c) => {
        const addedCount = syncedRecords.filter((s) => s.courseId === c.id).length;
        return addedCount > 0
          ? { ...c, attendedSessions: Math.min(c.totalSessions, c.attendedSessions + addedCount) }
          : c;
      })
    );
    const liveMatches = syncedRecords.filter((s) => s.courseId === liveSessionCourseId).length;
    if (liveMatches > 0) {
      setLivePresentCount((n) => n + liveMatches);
    }
    setOfflineQueue([]);
    notify('Offline check-ins synced & verified', 'success');
  };

  const handleUpdateLiveSession = (next: {
    courseId?: string;
    roomId?: string;
    active?: boolean;
    presentCount?: number;
  }) => {
    const targetCourseId = next.courseId ?? liveSessionCourseId;
    const targetRoomId = next.roomId ?? liveSessionRoomId;
    const targetActive = next.active ?? liveSessionActive;

    if (next.courseId !== undefined) setLiveSessionCourseId(next.courseId);
    if (next.roomId !== undefined) setLiveSessionRoomId(next.roomId);
    if (next.active !== undefined) setLiveSessionActive(next.active);
    if (next.presentCount !== undefined) setLivePresentCount(next.presentCount);

    const matchedRoom = rooms.find((r) => r.id === targetRoomId) || rooms[0];
    const matchedCourse = courses.find((c) => c.id === targetCourseId) || courses[0];

    setTodayClasses((prev) => {
      const hasCourse = prev.some((tc) => tc.courseId === targetCourseId);
      const updated = prev.map((tc) => {
        if (tc.courseId === targetCourseId) {
          return {
            ...tc,
            roomId: matchedRoom.id,
            roomName: matchedRoom.name,
            status: targetActive ? ('live' as const) : tc.status === 'verified' ? ('verified' as const) : ('upcoming' as const),
          };
        }
        if (targetActive && tc.status === 'live') {
          return { ...tc, status: 'upcoming' as const };
        }
        return tc;
      });

      if (!hasCourse && targetActive && matchedCourse) {
        return [
          {
            id: `tc-live-${matchedCourse.id}`,
            courseId: matchedCourse.id,
            courseCode: matchedCourse.code,
            courseTitle: matchedCourse.title,
            lecturer: matchedCourse.lecturerName,
            roomId: matchedRoom.id,
            roomName: matchedRoom.name,
            timeRange: matchedCourse.schedule.split('·')[1]?.trim() || 'Live Session',
            status: 'live',
            sessionId: `SES-${matchedCourse.code.replace(' ', '')}-LIVE`,
          },
          ...updated,
        ];
      }
      return updated;
    });
  };

  const handleUpdateCourse = (updated: Course) => {
    setCourses((prev) => prev.map((c) => (c.id === updated.id ? updated : c)));
    const assignedRoom = rooms.find((r) => r.id === updated.defaultRoomId) || rooms[0];
    setTodayClasses((prev) =>
      prev.map((tc) =>
        tc.courseId === updated.id
          ? {
              ...tc,
              lecturer: updated.lecturerName,
              roomId: assignedRoom.id,
              roomName: assignedRoom.name,
            }
          : tc
      )
    );
    notify(`Updated ${updated.code} → ${updated.lecturerName}`, 'success');
  };

  const handleSyncLecturerCourses = (lecturer: AdminUserItem, courseIds: string[]) => {
    setCourses((prev) =>
      prev.map((c) => {
        const shouldLink = courseIds.includes(c.id);
        if (shouldLink) {
          return {
            ...c,
            lecturerId: lecturer.id,
            lecturerName: lecturer.name,
            lecturerAvatar: lecturer.avatar || IMAGES.lecturerMain,
          };
        }
        if (c.lecturerId === lecturer.id || c.lecturerName === lecturer.name) {
          return {
            ...c,
            lecturerId: undefined,
            lecturerName: 'Unassigned',
          };
        }
        return c;
      })
    );
    setTodayClasses((prev) =>
      prev.map((tc) => {
        if (courseIds.includes(tc.courseId)) {
          return { ...tc, lecturer: lecturer.name };
        }
        if (tc.lecturer === lecturer.name) {
          return { ...tc, lecturer: 'Unassigned' };
        }
        return tc;
      })
    );
    notify(`Linked ${courseIds.length} course(s) to ${lecturer.name}`, 'success');
  };

  const handleApproveCheckIn = (id: string) => {
    setLecturerLiveFeed((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, status: 'verified', flagReason: undefined } : item
      )
    );
    setStudentRecords((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, status: 'verified', flagReason: undefined } : item
      )
    );
    notify('Approved student check-in', 'success');
  };

  const handleRejectCheckIn = (id: string) => {
    setLecturerLiveFeed((prev) =>
      prev.map((item) => (item.id === id ? { ...item, status: 'rejected' } : item))
    );
    setStudentRecords((prev) =>
      prev.map((item) => (item.id === id ? { ...item, status: 'rejected' } : item))
    );
    notify('Rejected flagged check-in', 'error');
  };

  const handleManualAdd = (studentId: string, courseId: string, reason: string) => {
    const stu = STUDENT_ROSTER.find((s) => s.id === studentId) || STUDENT_ROSTER[0];
    const course = courses.find((c) => c.id === courseId) || courses[0];
    const room = rooms.find((r) => r.id === course.defaultRoomId) || rooms[0];
    const entry: AttendanceRecord = {
      id: `manual-${Date.now()}`,
      studentId: stu.id,
      studentName: stu.name,
      matricNumber: stu.matricNumber,
      courseId: course.id,
      courseCode: course.code,
      courseTitle: course.title,
      roomId: room.id,
      roomName: room.name,
      sessionId: 'MANUAL-LECTURER',
      qrToken: 'MANUAL',
      dateISO: '2026-12-01',
      timestampDisplay: `Manual Entry · ${new Date().toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      })}`,
      status: 'verified',
      distanceMeters: 0,
      gpsAccuracyMeters: 0,
      roomRadiusMeters: room.radiusMeters,
      coordinates: `${room.lat.toFixed(4)}° N, ${room.lng.toFixed(4)}° E`,
      studentMapX: room.mapX,
      studentMapY: room.mapY,
      deviceId: 'LECTURER-OVERRIDE',
      selfieUrl: stu.avatar,
      flagReason: `Manual add: ${reason}`,
    };
    setLecturerLiveFeed((prev) => [entry, ...prev]);
    notify(`Marked ${stu.name} present manually`, 'success');
  };

  const handleSimulateStudentCheckIn = (course: Course, room: LectureRoom) => {
    const sampleStudents = [
      { name: 'Chinedu Okafor', matric: 'CU/22/CSC/0089', img: IMAGES.studentChinedu },
      { name: 'Aisha Bello', matric: 'CU/22/CSC/0114', img: IMAGES.studentAisha },
      { name: 'Tunde Bakare', matric: 'CU/22/CSC/0176', img: IMAGES.studentTunde },
    ];
    const pick = sampleStudents[Math.floor(Math.random() * sampleStudents.length)];
    const entry: AttendanceRecord = {
      id: `sim-${Date.now()}`,
      studentId: 'stu-sim',
      studentName: pick.name,
      matricNumber: pick.matric,
      courseId: course.id,
      courseCode: course.code,
      courseTitle: course.title,
      roomId: room.id,
      roomName: room.name,
      sessionId: `SES-${course.code.replace(' ', '')}`,
      qrToken: 'CT-LIVE',
      dateISO: '2026-12-01',
      timestampDisplay: new Date().toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      }),
      status: 'verified',
      distanceMeters: 11,
      gpsAccuracyMeters: 6,
      roomRadiusMeters: room.radiusMeters,
      coordinates: `${room.lat.toFixed(4)}° N, ${room.lng.toFixed(4)}° E`,
      studentMapX: room.mapX + 2,
      studentMapY: room.mapY + 2,
      deviceId: 'DEV-SIM-101',
      selfieUrl: pick.img,
    };
    setLecturerLiveFeed((prev) => [entry, ...prev]);
    notify(`${pick.name} checked into ${course.code}`, 'success');
  };

  if (authStage === 'login') {
    return (
      <>
        <ToastContainer
          toasts={toasts}
          onDismiss={(id) => setToasts((p) => p.filter((t) => t.id !== id))}
        />
        <LoginScreen
          onLogin={(nextRole, showOnboarding) => {
            setRole(nextRole);
            setAuthStage(showOnboarding ? 'onboarding' : 'authenticated');
            notify(`Signed in as ${nextRole}`, 'success');
          }}
          onNotify={notify}
          darkMode={darkMode}
          onToggleDarkMode={() => setDarkMode((d) => !d)}
        />
      </>
    );
  }

  if (authStage === 'onboarding') {
    return (
      <>
        <ToastContainer
          toasts={toasts}
          onDismiss={(id) => setToasts((p) => p.filter((t) => t.id !== id))}
        />
        <PermissionOnboarding
          cameraGranted={cameraGranted}
          locationGranted={locationGranted}
          onAllowCamera={() => {
            setCameraGranted(true);
            notify('Camera permission allowed', 'success');
          }}
          onAllowLocation={() => {
            setLocationGranted(true);
            notify('Location permission allowed', 'success');
          }}
          onFinish={() => setAuthStage('authenticated')}
        />
      </>
    );
  }

  const studentDesktopNav: {
    id: StudentTab;
    label: string;
    Icon: React.ComponentType<{ className?: string }>;
    badge?: number;
  }[] = [
    { id: 'home', label: 'Dashboard', Icon: Home },
    { id: 'attendance', label: 'Mark Attendance', Icon: QrCode },
    { id: 'history', label: 'Attendance History', Icon: Clock },
    { id: 'courses', label: 'My Courses', Icon: BookOpen },
    { id: 'notifications', label: 'Notifications', Icon: Bell, badge: unreadCount },
    { id: 'profile', label: 'Profile & Settings', Icon: User },
  ];

  const lecturerDesktopNav: {
    id: LecturerTab;
    label: string;
    Icon: React.ComponentType<{ className?: string }>;
    badge?: number;
  }[] = [
    { id: 'dashboard', label: 'Dashboard', Icon: Home },
    { id: 'start_session', label: 'Start Session (QR)', Icon: QrCode },
    { id: 'live_feed', label: 'Live Attendance', Icon: Radio },
    {
      id: 'review_queue',
      label: 'Review Queue',
      Icon: ShieldAlert,
      badge: lecturerLiveFeed.filter((r) => r.status === 'needs_review').length,
    },
    { id: 'records', label: 'Course Records', Icon: ClipboardList },
    { id: 'reports', label: 'Reports', Icon: BarChart3 },
  ];

  const adminDesktopNav: {
    id: AdminTab;
    label: string;
    Icon: React.ComponentType<{ className?: string }>;
  }[] = [
    { id: 'rooms', label: 'Lecture Rooms', Icon: MapPin },
    { id: 'courses', label: 'Courses', Icon: Building2 },
    { id: 'users', label: 'Users & Roles', Icon: Users },
    { id: 'flagged_log', label: 'Flagged Attempts', Icon: AlertTriangle },
    { id: 'settings', label: 'System Settings', Icon: Settings },
  ];

  const mobileTabs =
    role === 'student'
      ? [
          {
            id: 'home',
            label: 'Home',
            Icon: Home,
            active: studentTab === 'home',
            onClick: () => setStudentTab('home'),
          },
          {
            id: 'attendance',
            label: 'Attendance',
            Icon: QrCode,
            active: studentTab === 'attendance',
            onClick: () => handleOpenMarkFlow(),
          },
          {
            id: 'history',
            label: 'History',
            Icon: Clock,
            active:
              studentTab === 'history' ||
              studentTab === 'courses' ||
              studentTab === 'course_detail',
            onClick: () => setStudentTab('history'),
          },
          {
            id: 'profile',
            label: 'Profile',
            Icon: User,
            active: studentTab === 'profile' || studentTab === 'notifications',
            onClick: () => setStudentTab('profile'),
          },
        ]
      : role === 'lecturer'
      ? [
          {
            id: 'dashboard',
            label: 'Home',
            Icon: Home,
            active: lecturerTab === 'dashboard',
            onClick: () => setLecturerTab('dashboard'),
          },
          {
            id: 'start_session',
            label: 'Session',
            Icon: QrCode,
            active: lecturerTab === 'start_session' || lecturerTab === 'live_feed',
            onClick: () => setLecturerTab('start_session'),
          },
          {
            id: 'review_queue',
            label: 'Review',
            Icon: ShieldAlert,
            active: lecturerTab === 'review_queue',
            onClick: () => setLecturerTab('review_queue'),
          },
          {
            id: 'records',
            label: 'Records',
            Icon: ClipboardList,
            active:
              lecturerTab === 'records' ||
              lecturerTab === 'student_detail' ||
              lecturerTab === 'reports',
            onClick: () => setLecturerTab('records'),
          },
        ]
      : [
          {
            id: 'rooms',
            label: 'Rooms',
            Icon: MapPin,
            active: adminTab === 'rooms',
            onClick: () => setAdminTab('rooms'),
          },
          {
            id: 'courses',
            label: 'Courses',
            Icon: Building2,
            active: adminTab === 'courses' || adminTab === 'users',
            onClick: () => setAdminTab('courses'),
          },
          {
            id: 'flagged_log',
            label: 'Flagged',
            Icon: AlertTriangle,
            active: adminTab === 'flagged_log',
            onClick: () => setAdminTab('flagged_log'),
          },
          {
            id: 'settings',
            label: 'Settings',
            Icon: Settings,
            active: adminTab === 'settings',
            onClick: () => setAdminTab('settings'),
          },
        ];

  const liveRoomForFlow =
    rooms.find((r) => r.id === activeLiveClass.roomId) || rooms[0];

  const activeUserDisplay =
    role === 'student'
      ? {
          name: CURRENT_STUDENT.name,
          sub: CURRENT_STUDENT.matricNumber,
          avatar: CURRENT_STUDENT.avatar,
        }
      : role === 'lecturer'
      ? {
          name: CURRENT_LECTURER.name,
          sub: CURRENT_LECTURER.staffId,
          avatar: CURRENT_LECTURER.avatar,
        }
      : {
          name: 'ICT Admin Unit',
          sub: 'ADMIN/ICT/001',
          avatar: undefined,
        };

  const selectedCourseObj =
    courses.find((c) => c.id === selectedCourseId) || courses[0];

  const breadcrumbTrail: Array<{ label: string; onClick?: () => void }> =
    role === 'student'
      ? studentTab === 'course_detail'
        ? [
            { label: 'Student Portal', onClick: () => setStudentTab('home') },
            { label: 'My Courses', onClick: () => setStudentTab('courses') },
            { label: selectedCourseObj?.code || 'Course Detail' },
          ]
        : [
            { label: 'Student Portal', onClick: () => setStudentTab('home') },
            {
              label:
                studentDesktopNav.find((n) => n.id === studentTab)?.label || 'Dashboard',
            },
          ]
      : role === 'lecturer'
      ? lecturerTab === 'student_detail'
        ? [
            { label: 'Lecturer Portal', onClick: () => setLecturerTab('dashboard') },
            { label: 'Course Records', onClick: () => setLecturerTab('records') },
            { label: 'Student Detail' },
          ]
        : [
            { label: 'Lecturer Portal', onClick: () => setLecturerTab('dashboard') },
            {
              label:
                lecturerDesktopNav.find((n) => n.id === lecturerTab)?.label || 'Dashboard',
            },
          ]
      : [
          { label: 'Admin Console', onClick: () => setAdminTab('rooms') },
          {
            label:
              adminDesktopNav.find((n) => n.id === adminTab)?.label || 'Overview',
          },
        ];

  const currentViewKey =
    role === 'student'
      ? `student-${studentTab}`
      : role === 'lecturer'
      ? `lecturer-${lecturerTab}`
      : `admin-${adminTab}`;

  return (
    <div className="min-h-screen bg-[#F9FAFB] dark:bg-[#030712] text-[#111827] dark:text-[#F9FAFB] flex flex-col lg:flex-row">
      <ToastContainer
        toasts={toasts}
        onDismiss={(id) => setToasts((p) => p.filter((t) => t.id !== id))}
      />

      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-[272px] lg:flex-col lg:fixed lg:inset-y-0 bg-[#FFFFFF] dark:bg-[#111827] border-r border-[#E5E7EB] dark:border-[#1F2937] z-30">
        <div className="p-5 border-b border-[#E5E7EB] dark:border-[#1F2937]">
          <ChrislandLogo size="md" />
          <p className="text-[11px] font-medium text-[#6B7280] dark:text-[#9CA3AF] mt-2">
            Chrisland University · Abeokuta
          </p>

          <div className="mt-4 grid grid-cols-3 gap-1 p-1 rounded-xl bg-[#F9FAFB] dark:bg-[#030712] border border-[#E5E7EB] dark:border-[#1F2937]">
            {(['student', 'lecturer', 'admin'] as UserRole[]).map((r) => {
              const active = role === r;
              return (
                <button
                  key={r}
                  onClick={() => setRole(r)}
                  className={`relative py-1.5 rounded-lg text-xs font-semibold capitalize transition-colors cursor-pointer ${
                    active
                      ? 'text-white'
                      : 'text-[#6B7280] dark:text-[#9CA3AF] hover:text-[#111827] dark:hover:text-white'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="role-switch-pill"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="absolute inset-0 rounded-lg bg-[#6366F1] shadow-sm"
                    />
                  )}
                  <span className="relative z-10">{r}</span>
                </button>
              );
            })}
          </div>
        </div>

        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
          {role === 'student' &&
            studentDesktopNav.map((item) => {
              const Icon = item.Icon;
              const isActive =
                studentTab === item.id ||
                (item.id === 'courses' && studentTab === 'course_detail');
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    if (item.id === 'attendance') {
                      handleOpenMarkFlow();
                    } else {
                      setStudentTab(item.id);
                    }
                  }}
                  className={`relative w-full min-h-[44px] px-3.5 rounded-xl flex items-center justify-between text-sm font-medium transition-colors cursor-pointer ${
                    isActive
                      ? 'text-[#4F46E5] dark:text-[#818CF8] font-semibold'
                      : 'text-[#4B5563] dark:text-[#9CA3AF] hover:bg-[#F3F4F6] dark:hover:bg-[#1F2937]'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="sidebar-active-pill"
                      transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                      className="absolute inset-0 rounded-xl bg-[#E0E7FF] dark:bg-[#6366F1]/20"
                    />
                  )}
                  <span className="relative z-10 flex items-center gap-3 min-w-0">
                    <Icon className="w-4 h-4 shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </span>
                  {item.badge !== undefined && item.badge > 0 && (
                    <span className="relative z-10 px-2 py-0.5 rounded-full text-[11px] font-bold bg-[#6366F1] text-white tabular-nums">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}

          {role === 'lecturer' &&
            lecturerDesktopNav.map((item) => {
              const Icon = item.Icon;
              const isActive =
                lecturerTab === item.id ||
                (item.id === 'records' && lecturerTab === 'student_detail');
              return (
                <button
                  key={item.id}
                  onClick={() => setLecturerTab(item.id)}
                  className={`relative w-full min-h-[44px] px-3.5 rounded-xl flex items-center justify-between text-sm font-medium transition-colors cursor-pointer ${
                    isActive
                      ? 'text-[#4F46E5] dark:text-[#818CF8] font-semibold'
                      : 'text-[#4B5563] dark:text-[#9CA3AF] hover:bg-[#F3F4F6] dark:hover:bg-[#1F2937]'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="sidebar-active-pill"
                      transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                      className="absolute inset-0 rounded-xl bg-[#E0E7FF] dark:bg-[#6366F1]/20"
                    />
                  )}
                  <span className="relative z-10 flex items-center gap-3 min-w-0">
                    <Icon className="w-4 h-4 shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </span>
                  {item.badge !== undefined && item.badge > 0 && (
                    <span className="relative z-10 px-2 py-0.5 rounded-full text-[11px] font-bold bg-[#FACC15] text-[#713F12] tabular-nums">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}

          {role === 'admin' &&
            adminDesktopNav.map((item) => {
              const Icon = item.Icon;
              const isActive = adminTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setAdminTab(item.id)}
                  className={`relative w-full min-h-[44px] px-3.5 rounded-xl flex items-center gap-3 text-sm font-medium transition-colors cursor-pointer ${
                    isActive
                      ? 'text-[#4F46E5] dark:text-[#818CF8] font-semibold'
                      : 'text-[#4B5563] dark:text-[#9CA3AF] hover:bg-[#F3F4F6] dark:hover:bg-[#1F2937]'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="sidebar-active-pill"
                      transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                      className="absolute inset-0 rounded-xl bg-[#E0E7FF] dark:bg-[#6366F1]/20"
                    />
                  )}
                  <Icon className="relative z-10 w-4 h-4 shrink-0" />
                  <span className="relative z-10 truncate">{item.label}</span>
                </button>
              );
            })}
        </nav>

        <div className="p-4 border-t border-[#E5E7EB] dark:border-[#1F2937] space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <Avatar src={activeUserDisplay.avatar} name={activeUserDisplay.name} size="sm" />
              <div className="min-w-0">
                <p className="text-xs font-semibold text-[#111827] dark:text-white truncate">
                  {activeUserDisplay.name}
                </p>
                <p className="text-[11px] text-[#6B7280] dark:text-[#9CA3AF] truncate font-mono">
                  {activeUserDisplay.sub}
                </p>
              </div>
            </div>
            <button
              onClick={() => setDarkMode((d) => !d)}
              aria-label="Toggle light or dark mode"
              className="min-h-[40px] min-w-[40px] rounded-xl flex items-center justify-center bg-[#F9FAFB] dark:bg-[#030712] border border-[#E5E7EB] dark:border-[#1F2937] text-[#6B7280] dark:text-[#9CA3AF] hover:text-[#111827] dark:hover:text-white cursor-pointer"
            >
              {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>
          <button
            onClick={() => setAuthStage('login')}
            className="w-full min-h-[40px] px-3 rounded-xl flex items-center justify-center gap-2 text-xs font-semibold text-[#6B7280] dark:text-[#9CA3AF] hover:bg-[#F3F4F6] dark:hover:bg-[#1F2937] cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out / View Login</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 lg:pl-[272px] flex flex-col min-h-screen">
        {/* Sleek Desktop Workspace Bar */}
        <header className="hidden lg:flex sticky top-0 z-20 h-16 px-10 chris-glass border-b border-[#E5E7EB] dark:border-[#1F2937] items-center justify-between gap-4">
          <nav aria-label="Workspace Breadcrumbs" className="flex items-center gap-1.5 text-xs">
            {breadcrumbTrail.map((crumb, idx) => {
              const isLast = idx === breadcrumbTrail.length - 1;
              return (
                <React.Fragment key={`${crumb.label}-${idx}`}>
                  {idx > 0 && (
                    <ChevronRight className="w-3.5 h-3.5 text-[#9CA3AF] shrink-0" />
                  )}
                  {crumb.onClick && !isLast ? (
                    <button
                      onClick={crumb.onClick}
                      className="font-medium text-[#6B7280] dark:text-[#9CA3AF] hover:text-[#111827] dark:hover:text-white transition-colors cursor-pointer"
                    >
                      {crumb.label}
                    </button>
                  ) : (
                    <span className="font-semibold text-[#111827] dark:text-white">
                      {crumb.label}
                    </span>
                  )}
                </React.Fragment>
              );
            })}
          </nav>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setCommandOpen(true)}
              aria-label="Open quick command search"
              className="min-h-[40px] px-3.5 rounded-xl border border-[#E5E7EB] dark:border-[#1F2937] bg-[#FFFFFF] dark:bg-[#111827] text-xs text-[#6B7280] dark:text-[#9CA3AF] hover:text-[#111827] dark:hover:text-white hover:border-[#6366F1]/50 flex items-center gap-2.5 transition-colors cursor-pointer"
            >
              <Search className="w-3.5 h-3.5 shrink-0" />
              <span>Search courses, rooms, portals...</span>
              <kbd className="px-1.5 py-0.5 rounded-md bg-[#F3F4F6] dark:bg-[#1F2937] text-[10px] font-mono font-semibold text-[#6B7280] dark:text-[#9CA3AF]">
                ⌘K
              </kbd>
            </button>

            {role === 'student' && (
              <>
                <button
                  onClick={() => setStudentTab('notifications')}
                  aria-label="Open notifications"
                  className="relative min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl border border-[#E5E7EB] dark:border-[#1F2937] bg-[#FFFFFF] dark:bg-[#111827] text-[#6B7280] dark:text-[#9CA3AF] hover:text-[#111827] dark:hover:text-white cursor-pointer"
                >
                  <Bell className="w-4 h-4" />
                  {unreadCount > 0 && (
                    <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-[#6366F1]" />
                  )}
                </button>
                <Button
                  variant="gradient"
                  size="sm"
                  icon={<QrCode className="w-4 h-4" />}
                  onClick={() => handleOpenMarkFlow()}
                >
                  Mark Attendance
                </Button>
              </>
            )}
            {role === 'lecturer' && (
              <Button
                variant="gradient"
                size="sm"
                icon={<QrCode className="w-4 h-4" />}
                onClick={() => setLecturerTab('start_session')}
              >
                Start Live QR
              </Button>
            )}
            {role === 'admin' && (
              <Button
                variant="gradient"
                size="sm"
                icon={<MapPin className="w-4 h-4" />}
                onClick={() => setAdminTab('rooms')}
              >
                Manage Geofences
              </Button>
            )}
          </div>
        </header>

        {/* Compact Mobile Top Header */}
        <header className="lg:hidden sticky top-0 z-30 h-14 px-4 chris-glass border-b border-[#E5E7EB] dark:border-[#1F2937] flex items-center justify-between gap-2">
          <ChrislandLogo size="sm" />

          <div className="flex items-center gap-1">
            <select
              aria-label="Switch portal role"
              value={role}
              onChange={(e) => setRole(e.target.value as UserRole)}
              className="h-9 px-2.5 rounded-xl bg-[#F9FAFB] dark:bg-[#030712] border border-[#E5E7EB] dark:border-[#1F2937] text-xs font-semibold text-[#111827] dark:text-white capitalize"
            >
              <option value="student">Student</option>
              <option value="lecturer">Lecturer</option>
              <option value="admin">Admin</option>
            </select>

            <button
              onClick={() => setCommandOpen(true)}
              aria-label="Search courses and portals"
              className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-[#6B7280] dark:text-[#9CA3AF]"
            >
              <Search className="w-5 h-5" />
            </button>

            {role === 'student' && (
              <button
                onClick={() => setStudentTab('notifications')}
                aria-label="Open notifications"
                className="relative min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-[#6B7280] dark:text-[#9CA3AF]"
              >
                <Bell className="w-5 h-5" />
                {unreadCount > 0 && (
                  <span className="absolute top-2.5 right-2.5 w-2 h-2 rounded-full bg-[#6366F1]" />
                )}
              </button>
            )}

            <button
              onClick={() => setDarkMode((d) => !d)}
              aria-label="Toggle dark mode"
              className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-[#6B7280] dark:text-[#9CA3AF]"
            >
              {darkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>
          </div>
        </header>

        {/* Animated Page Container */}
        <main className="flex-1 px-4 sm:px-6 lg:px-10 py-6 lg:py-8 pb-24 lg:pb-12 max-w-6xl w-full mx-auto">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentViewKey}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
            >
              {role === 'student' && (
                <StudentViews
                  activeTab={studentTab}
                  onNavigate={setStudentTab}
                  selectedCourseId={selectedCourseId}
                  onSelectCourse={setSelectedCourseId}
                  courses={courses}
                  todayClasses={todayClasses}
                  rooms={rooms}
                  records={studentRecords}
                  notifications={notifications}
                  offlineQueue={offlineQueue}
                  onSyncOfflineQueue={handleSyncOfflineQueue}
                  onMarkAllNotificationsRead={() => {
                    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
                    notify('Marked all notifications as read', 'info');
                  }}
                  onOpenMarkFlow={handleOpenMarkFlow}
                  darkMode={darkMode}
                  onToggleDarkMode={() => setDarkMode((d) => !d)}
                  cameraGranted={cameraGranted}
                  locationGranted={locationGranted}
                  onToggleCameraPermission={() => setCameraGranted((v) => !v)}
                  onToggleLocationPermission={() => setLocationGranted((v) => !v)}
                  onSwitchRole={(r) => setRole(r)}
                  onLogout={() => setAuthStage('login')}
                  onPreviewOnboarding={() => setAuthStage('onboarding')}
                  onOpenComponentKit={() => setComponentKitOpen(true)}
                  minThreshold={systemSettings.minAttendanceThreshold}
                />
              )}

              {role === 'lecturer' && (
                <LecturerViews
                  activeTab={lecturerTab}
                  onNavigate={setLecturerTab}
                  courses={courses}
                  rooms={rooms}
                  liveFeed={lecturerLiveFeed}
                  roster={STUDENT_ROSTER}
                  qrRotationSeconds={systemSettings.qrRotationSeconds}
                  minThreshold={systemSettings.minAttendanceThreshold}
                  liveSessionCourseId={liveSessionCourseId}
                  liveSessionRoomId={liveSessionRoomId}
                  liveSessionActive={liveSessionActive}
                  livePresentCount={livePresentCount}
                  onUpdateLiveSession={handleUpdateLiveSession}
                  onApproveCheckIn={handleApproveCheckIn}
                  onRejectCheckIn={handleRejectCheckIn}
                  onManualAddCheckIn={handleManualAdd}
                  onSimulateCheckIn={handleSimulateStudentCheckIn}
                  onNotify={notify}
                />
              )}

              {role === 'admin' && (
                <AdminViews
                  activeTab={adminTab}
                  onNavigate={setAdminTab}
                  rooms={rooms}
                  onUpdateRoom={(updated) => {
                    setRooms((prev) => prev.map((r) => (r.id === updated.id ? updated : r)));
                    setTodayClasses((prev) =>
                      prev.map((tc) =>
                        tc.roomId === updated.id ? { ...tc, roomName: updated.name } : tc
                      )
                    );
                  }}
                  onAddRoom={(room) => {
                    setRooms((prev) => [...prev, room]);
                    notify(`Added lecture room ${room.name}`, 'success');
                  }}
                  courses={courses}
                  onAddCourse={(course) => {
                    setCourses((prev) => [...prev, course]);
                    notify(`Added course ${course.code} (${course.lecturerName})`, 'success');
                  }}
                  onUpdateCourse={handleUpdateCourse}
                  onSyncLecturerCourses={handleSyncLecturerCourses}
                  users={adminUsers}
                  onAddUser={(user) => {
                    setAdminUsers((prev) => [user, ...prev]);
                    notify(`Added ${user.role} account ${user.name}`, 'success');
                  }}
                  onToggleUserStatus={(id) => {
                    setAdminUsers((prev) =>
                      prev.map((u) =>
                        u.id === id
                          ? { ...u, status: u.status === 'active' ? 'suspended' : 'active' }
                          : u
                      )
                    );
                    notify('Updated user account status', 'info');
                  }}
                  flaggedLogs={[...lecturerLiveFeed, ...studentRecords]}
                  onApproveFlag={handleApproveCheckIn}
                  onRejectFlag={handleRejectCheckIn}
                  settings={systemSettings}
                  onSaveSettings={(next) => {
                    setSystemSettings(next);
                    notify('Saved ChrisTrack system configuration', 'success');
                  }}
                  onNotify={notify}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </main>

        {/* Mobile Bottom Tab Bar */}
        <nav
          aria-label="Mobile Bottom Navigation"
          className="lg:hidden fixed bottom-0 left-0 right-0 z-30 h-16 chris-glass border-t border-[#E5E7EB] dark:border-[#1F2937] grid grid-cols-4 items-center px-1"
        >
          {mobileTabs.map((tab) => {
            const Icon = tab.Icon;
            return (
              <button
                key={tab.id}
                onClick={tab.onClick}
                className={`relative min-h-[48px] flex flex-col items-center justify-center gap-0.5 rounded-xl transition-colors cursor-pointer ${
                  tab.active
                    ? 'text-[#6366F1] dark:text-[#818CF8]'
                    : 'text-[#6B7280] dark:text-[#9CA3AF]'
                }`}
              >
                {tab.active && (
                  <span className="absolute top-0.5 w-6 h-0.5 rounded-full bg-[#6366F1] dark:bg-[#818CF8]" />
                )}
                <Icon className="w-5 h-5" />
                <span className="text-[10px] font-semibold tracking-tight">{tab.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Full-Screen Mark Attendance Clickable Prototype */}
      <AnimatePresence>
        {markFlowOpen && (
          <MarkAttendanceFlow
            open={markFlowOpen}
            liveClass={activeLiveClass}
            room={liveRoomForFlow}
            qrRotationSeconds={systemSettings.qrRotationSeconds}
            onClose={() => setMarkFlowOpen(false)}
            onVerifiedComplete={handleVerifiedComplete}
            onOfflineQueue={handleOfflineQueue}
            onSyncOfflineItem={() => handleSyncOfflineQueue()}
          />
        )}
      </AnimatePresence>

      {/* Global Command Palette (Cmd/Ctrl + K) */}
      <CommandPalette
        open={commandOpen}
        onClose={() => setCommandOpen(false)}
        courses={courses}
        rooms={rooms}
        darkMode={darkMode}
        onToggleDarkMode={() => setDarkMode((d) => !d)}
        onOpenMarkFlow={() => handleOpenMarkFlow()}
        onSwitchRole={(r) => setRole(r)}
        onNavigateSection={(targetRole, tab) => {
          setRole(targetRole);
          if (targetRole === 'student') setStudentTab(tab as StudentTab);
          if (targetRole === 'lecturer') setLecturerTab(tab as LecturerTab);
          if (targetRole === 'admin') setAdminTab(tab as AdminTab);
        }}
        onSelectCourse={(courseId) => {
          setRole('student');
          setSelectedCourseId(courseId);
          setStudentTab('course_detail');
        }}
        onOpenComponentKit={() => setComponentKitOpen(true)}
      />

      {/* Reusable UI Component Library Showcase */}
      <ComponentLibrarySheet
        open={componentKitOpen}
        onClose={() => setComponentKitOpen(false)}
      />
    </div>
  );
}
