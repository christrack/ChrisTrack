export type UserRole = 'student' | 'lecturer' | 'admin';

export type AttendanceStatus = 'verified' | 'needs_review' | 'rejected' | 'absent' | 'live' | 'upcoming';

export type VerificationScenario =
  | 'happy'
  | 'expired_qr'
  | 'too_far'
  | 'weak_gps'
  | 'camera_denied'
  | 'location_off'
  | 'offline_queue'
  | 'anti_cheat_flag';

export interface LectureRoom {
  id: string;
  name: string;
  building: string;
  capacity: number;
  lat: number;
  lng: number;
  /** Normalized campus map coordinates (0 - 100) */
  mapX: number;
  mapY: number;
  radiusMeters: number;
}

export interface Course {
  id: string;
  code: string;
  title: string;
  department: string;
  level: string;
  lecturerId?: string;
  lecturerName: string;
  lecturerAvatar: string;
  defaultRoomId: string;
  schedule: string;
  totalSessions: number;
  attendedSessions: number;
  enrolledCount: number;
}

export interface TodayClass {
  id: string;
  courseId: string;
  courseCode: string;
  courseTitle: string;
  lecturer: string;
  roomId: string;
  roomName: string;
  timeRange: string;
  status: 'live' | 'verified' | 'upcoming' | 'missed';
  sessionId: string;
}

export interface AttendanceRecord {
  id: string;
  studentId: string;
  studentName: string;
  matricNumber: string;
  courseId: string;
  courseCode: string;
  courseTitle: string;
  roomId: string;
  roomName: string;
  sessionId: string;
  qrToken: string;
  dateISO: string;
  timestampDisplay: string;
  status: 'verified' | 'needs_review' | 'rejected' | 'absent';
  distanceMeters: number;
  gpsAccuracyMeters: number;
  roomRadiusMeters: number;
  coordinates: string;
  studentMapX: number;
  studentMapY: number;
  deviceId: string;
  selfieUrl: string;
  flagReason?: string;
  syncedOffline?: boolean;
}

export interface NotificationItem {
  id: string;
  type: 'starting_soon' | 'verified' | 'under_review' | 'low_attendance';
  title: string;
  message: string;
  timeAgo: string;
  read: boolean;
  courseCode?: string;
}

export interface StudentRosterItem {
  id: string;
  name: string;
  matricNumber: string;
  department: string;
  level: string;
  avatar: string;
  overallRate: number;
  courseRates: Record<string, number>;
  sessionsAttended: number;
  totalSessions: number;
  lastCheckIn: string;
  deviceId: string;
}

export interface SystemSettings {
  qrRotationSeconds: number;
  defaultRadiusMeters: number;
  minAttendanceThreshold: number;
  detectMockLocation: boolean;
  detectSharedDevice: boolean;
  detectReusedSelfie: boolean;
  offlineQueueEnabled: boolean;
}

export interface AdminUserItem {
  id: string;
  name: string;
  identifier: string;
  role: UserRole;
  department: string;
  status: 'active' | 'suspended';
  avatar?: string;
}

export interface OfflineQueuedCheckIn {
  id: string;
  courseCode: string;
  courseTitle: string;
  roomName: string;
  capturedAt: string;
  distanceMeters: number;
  gpsAccuracyMeters: number;
  selfieUrl: string;
  qrSessionId: string;
}
