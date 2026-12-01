import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  Check,
  Link2,
  MapPin,
  Plus,
  RotateCcw,
  Save,
  Search,
  UserPlus,
  Users,
} from '../ui/ChrisIcons';
import type {
  AdminUserItem,
  AttendanceRecord,
  Course,
  LectureRoom,
  SystemSettings,
  UserRole,
} from '../../types';
import { IMAGES, INITIAL_SYSTEM_SETTINGS } from '../../data/mockData';
import { Avatar, BottomSheet, Button, Card, EmptyState, StatusBadge } from '../ui/Core';
import { GeoCampusMap } from '../ui/GeoCampusMap';

export type AdminTab = 'rooms' | 'courses' | 'users' | 'flagged_log' | 'settings';

interface AdminViewsProps {
  activeTab: AdminTab;
  onNavigate?: (tab: AdminTab) => void;
  rooms: LectureRoom[];
  onUpdateRoom: (room: LectureRoom) => void;
  onAddRoom: (room: LectureRoom) => void;
  courses: Course[];
  onAddCourse: (course: Course) => void;
  onUpdateCourse: (course: Course) => void;
  onSyncLecturerCourses: (lecturer: AdminUserItem, courseIds: string[]) => void;
  users: AdminUserItem[];
  onAddUser: (user: AdminUserItem) => void;
  onToggleUserStatus: (id: string) => void;
  flaggedLogs: AttendanceRecord[];
  onApproveFlag?: (id: string) => void;
  onRejectFlag?: (id: string) => void;
  settings: SystemSettings;
  onSaveSettings: (next: SystemSettings) => void;
  onNotify: (title: string, type?: 'success' | 'info' | 'warning' | 'error') => void;
}

export function AdminViews({
  activeTab,
  onNavigate,
  rooms,
  onUpdateRoom,
  onAddRoom,
  courses,
  onAddCourse,
  onUpdateCourse,
  onSyncLecturerCourses,
  users,
  onAddUser,
  onToggleUserStatus,
  flaggedLogs,
  onApproveFlag,
  onRejectFlag,
  settings,
  onSaveSettings,
  onNotify,
}: AdminViewsProps) {
  const lecturers = useMemo(
    () => users.filter((u) => u.role === 'lecturer'),
    [users]
  );

  const [selectedRoomId, setSelectedRoomId] = useState(rooms[0]?.id || 'room-conas-lt1');
  const [addRoomOpen, setAddRoomOpen] = useState(false);
  const [newRoomName, setNewRoomName] = useState('');
  const [newRoomBuilding, setNewRoomBuilding] = useState('Engineering Block');
  const [newRoomCapacity, setNewRoomCapacity] = useState(90);
  const [newRoomRadius, setNewRoomRadius] = useState(settings.defaultRadiusMeters);

  // Course management & lecturer linking state
  const [courseSearch, setCourseSearch] = useState('');
  const [courseLecturerFilter, setCourseLecturerFilter] = useState<string>('ALL');
  const [addCourseOpen, setAddCourseOpen] = useState(false);
  const [newCourseCode, setNewCourseCode] = useState('');
  const [newCourseTitle, setNewCourseTitle] = useState('');
  const [newCourseDept, setNewCourseDept] = useState('Computer Science');
  const [newCourseLevel, setNewCourseLevel] = useState('300 Level');
  const [newCourseSchedule, setNewCourseSchedule] = useState('Wed · 14:00 – 16:00');
  const [newCourseLecturerId, setNewCourseLecturerId] = useState(lecturers[0]?.id || '');
  const [newCourseRoomId, setNewCourseRoomId] = useState(rooms[0]?.id || '');
  const [newCourseEnrolled, setNewCourseEnrolled] = useState(65);

  const [editingCourse, setEditingCourse] = useState<Course | null>(null);
  const [editLecturerId, setEditLecturerId] = useState<string>('');
  const [editRoomId, setEditRoomId] = useState<string>('');
  const [editSchedule, setEditSchedule] = useState<string>('');
  const [editEnrolled, setEditEnrolled] = useState<number>(60);

  // User & lecturer multi-course linking state
  const [userSearch, setUserSearch] = useState('');
  const [userRoleFilter, setUserRoleFilter] = useState<'all' | 'student' | 'lecturer'>('all');
  const [addUserOpen, setAddUserOpen] = useState(false);
  const [newUserName, setNewUserName] = useState('');
  const [newUserRole, setNewUserRole] = useState<UserRole>('lecturer');
  const [newUserIdentifier, setNewUserIdentifier] = useState('');
  const [newUserDept, setNewUserDept] = useState('Computer Science');

  const [linkingLecturer, setLinkingLecturer] = useState<AdminUserItem | null>(null);
  const [linkedCourseIds, setLinkedCourseIds] = useState<string[]>([]);

  // Settings & audit log state
  const [draftSettings, setDraftSettings] = useState<SystemSettings>(settings);
  const [inspectFlag, setInspectFlag] = useState<AttendanceRecord | null>(null);

  useEffect(() => {
    setDraftSettings(settings);
  }, [settings]);

  const selectedRoom = rooms.find((r) => r.id === selectedRoomId) || rooms[0];
  const openFlagsCount = flaggedLogs.filter(
    (f) => f.status === 'needs_review' || f.status === 'rejected' || !!f.flagReason
  ).length;

  const openEditCourseSheet = (course: Course) => {
    setEditingCourse(course);
    setEditLecturerId(course.lecturerId || '');
    setEditRoomId(course.defaultRoomId);
    setEditSchedule(course.schedule);
    setEditEnrolled(course.enrolledCount);
  };

  const openLinkLecturerCoursesSheet = (lecturer: AdminUserItem) => {
    setLinkingLecturer(lecturer);
    const assigned = courses
      .filter((c) => c.lecturerId === lecturer.id || c.lecturerName === lecturer.name)
      .map((c) => c.id);
    setLinkedCourseIds(assigned);
  };

  const renderAdminSummaryStrip = () => (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
      <Card
        padding="p-4"
        onClick={onNavigate ? () => onNavigate('rooms') : undefined}
        className={
          activeTab === 'rooms' ? 'border-[#6366F1] dark:border-[#818CF8]' : ''
        }
      >
        <p className="text-xs font-medium text-[#6B7280] dark:text-[#9CA3AF]">Geofenced Rooms</p>
        <p className="font-display font-bold text-2xl text-[#111827] dark:text-white tabular-nums mt-1">
          {rooms.length}
        </p>
      </Card>
      <Card
        padding="p-4"
        onClick={onNavigate ? () => onNavigate('courses') : undefined}
        className={
          activeTab === 'courses' ? 'border-[#6366F1] dark:border-[#818CF8]' : ''
        }
      >
        <p className="text-xs font-medium text-[#6B7280] dark:text-[#9CA3AF]">Active Courses</p>
        <p className="font-display font-bold text-2xl text-[#111827] dark:text-white tabular-nums mt-1">
          {courses.length}
        </p>
      </Card>
      <Card
        padding="p-4"
        onClick={onNavigate ? () => onNavigate('users') : undefined}
        className={
          activeTab === 'users' ? 'border-[#6366F1] dark:border-[#818CF8]' : ''
        }
      >
        <p className="text-xs font-medium text-[#6B7280] dark:text-[#9CA3AF]">Portal Accounts</p>
        <p className="font-display font-bold text-2xl text-[#111827] dark:text-white tabular-nums mt-1">
          {users.length}
        </p>
      </Card>
      <Card
        padding="p-4"
        onClick={onNavigate ? () => onNavigate('flagged_log') : undefined}
        className={
          activeTab === 'flagged_log' ? 'border-[#6366F1] dark:border-[#818CF8]' : ''
        }
      >
        <p className="text-xs font-medium text-[#6B7280] dark:text-[#9CA3AF]">Flagged Events</p>
        <p className="font-display font-bold text-2xl text-[#EF4444] tabular-nums mt-1">
          {openFlagsCount}
        </p>
      </Card>
    </div>
  );

  // ---------------- 1. MANAGE LECTURE ROOMS ----------------
  if (activeTab === 'rooms') {
    return (
      <div className="space-y-6">
        {renderAdminSummaryStrip()}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="font-display font-bold text-2xl text-[#111827] dark:text-white">
              Lecture Rooms & Geofencing
            </h1>
            <p className="text-sm text-[#6B7280] dark:text-[#9CA3AF]">
              Click on the campus map to drop or adjust a room pin, and tune its radius (20–50m).
            </p>
          </div>
          <Button
            variant="gradient"
            size="md"
            icon={<Plus className="w-4 h-4" />}
            onClick={() => setAddRoomOpen(true)}
          >
            Add Lecture Room
          </Button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Room Selector List */}
          <Card padding="p-0" className="lg:col-span-5 overflow-hidden divide-y divide-[#E5E7EB] dark:divide-[#1F2937]">
            {rooms.map((room) => {
              const active = room.id === selectedRoom.id;
              return (
                <button
                  key={room.id}
                  onClick={() => setSelectedRoomId(room.id)}
                  className={`w-full text-left px-5 py-4 flex items-center justify-between gap-3 transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#EEF2FF] dark:bg-[#6366F1]/20'
                      : 'hover:bg-[#F9FAFB] dark:hover:bg-[#1F2937]/40'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <MapPin
                        className={`w-4 h-4 shrink-0 ${
                          active ? 'text-[#6366F1]' : 'text-[#6B7280] dark:text-[#9CA3AF]'
                        }`}
                      />
                      <span className="font-display font-bold text-sm text-[#111827] dark:text-white truncate">
                        {room.name}
                      </span>
                    </div>
                    <p className="text-xs text-[#6B7280] dark:text-[#9CA3AF] mt-0.5 truncate">
                      {room.building} · Cap {room.capacity}
                    </p>
                  </div>
                  <span className="font-mono text-xs font-semibold text-[#6366F1] dark:text-[#818CF8] tabular-nums shrink-0">
                    {room.radiusMeters}m
                  </span>
                </button>
              );
            })}
          </Card>

          {/* Interactive Map Pin Drop & Radius Preview */}
          <Card padding="p-5 sm:p-6" className="lg:col-span-7 space-y-5">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="font-display font-bold text-lg text-[#111827] dark:text-white">
                  {selectedRoom.name}
                </h2>
                <p className="text-xs text-[#6B7280] dark:text-[#9CA3AF] font-mono tabular-nums">
                  {selectedRoom.lat.toFixed(5)}° N, {selectedRoom.lng.toFixed(5)}° E ·{' '}
                  {selectedRoom.building}
                </p>
              </div>
              <StatusBadge status="info" label={`${selectedRoom.radiusMeters}m radius`} />
            </div>

            <GeoCampusMap
              roomName={selectedRoom.name}
              roomX={selectedRoom.mapX}
              roomY={selectedRoom.mapY}
              roomRadiusMeters={selectedRoom.radiusMeters}
              interactivePinDrop={true}
              onPinDrop={(x, y) => {
                const updatedLat = +(7.147 + (100 - y) * 0.00004).toFixed(5);
                const updatedLng = +(3.3155 + x * 0.00004).toFixed(5);
                onUpdateRoom({
                  ...selectedRoom,
                  mapX: x,
                  mapY: y,
                  lat: updatedLat,
                  lng: updatedLng,
                });
                onNotify(`Updated geo-pin for ${selectedRoom.name}`, 'success');
              }}
              heightClass="h-72"
            />

            {/* Radius Slider 20 - 50m */}
            <div className="rounded-2xl bg-[#F9FAFB] dark:bg-[#030712] border border-[#E5E7EB] dark:border-[#1F2937] p-4 space-y-3">
              <div className="flex items-center justify-between">
                <label
                  htmlFor="radius-slider"
                  className="text-sm font-semibold text-[#111827] dark:text-white"
                >
                  Geofence Radius
                </label>
                <span className="font-mono text-sm font-bold text-[#6366F1] dark:text-[#818CF8] tabular-nums">
                  {selectedRoom.radiusMeters} meters
                </span>
              </div>
              <input
                id="radius-slider"
                type="range"
                min={20}
                max={50}
                step={5}
                value={selectedRoom.radiusMeters}
                onChange={(e) =>
                  onUpdateRoom({
                    ...selectedRoom,
                    radiusMeters: Number(e.target.value),
                  })
                }
                className="w-full chris-slider cursor-pointer"
              />
              <div className="flex justify-between text-[11px] text-[#6B7280] dark:text-[#9CA3AF] font-mono">
                <span>20m (Tight Lab)</span>
                <span>30m (Standard)</span>
                <span>50m (Large Hall)</span>
              </div>
            </div>
          </Card>
        </div>

        <BottomSheet
          open={addRoomOpen}
          onClose={() => setAddRoomOpen(false)}
          title="Add Lecture Room"
          subtitle="Create a new geofenced classroom on Chrisland campus"
        >
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!newRoomName.trim()) return;
              const newRoom: LectureRoom = {
                id: `room-${Date.now()}`,
                name: newRoomName.trim(),
                building: newRoomBuilding,
                capacity: Number(newRoomCapacity) || 90,
                lat: 7.1487,
                lng: 3.3176,
                mapX: 50,
                mapY: 45,
                radiusMeters: newRoomRadius,
              };
              onAddRoom(newRoom);
              setSelectedRoomId(newRoom.id);
              setNewRoomName('');
              setAddRoomOpen(false);
            }}
            className="space-y-4"
          >
            <div>
              <label className="block text-xs font-semibold text-[#374151] dark:text-[#D1D5DB] mb-1.5">
                Room Name
              </label>
              <input
                type="text"
                value={newRoomName}
                onChange={(e) => setNewRoomName(e.target.value)}
                placeholder="e.g. CONAS LT 2"
                className="w-full min-h-[48px] px-4 rounded-xl bg-[#F9FAFB] dark:bg-[#030712] border border-[#E5E7EB] dark:border-[#1F2937] text-sm text-[#111827] dark:text-white"
                required
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#374151] dark:text-[#D1D5DB] mb-1.5">
                  Building
                </label>
                <input
                  type="text"
                  value={newRoomBuilding}
                  onChange={(e) => setNewRoomBuilding(e.target.value)}
                  className="w-full min-h-[48px] px-4 rounded-xl bg-[#F9FAFB] dark:bg-[#030712] border border-[#E5E7EB] dark:border-[#1F2937] text-sm text-[#111827] dark:text-white"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#374151] dark:text-[#D1D5DB] mb-1.5">
                  Seat Capacity
                </label>
                <input
                  type="number"
                  min={15}
                  max={600}
                  value={newRoomCapacity}
                  onChange={(e) => setNewRoomCapacity(Number(e.target.value))}
                  className="w-full min-h-[48px] px-4 rounded-xl bg-[#F9FAFB] dark:bg-[#030712] border border-[#E5E7EB] dark:border-[#1F2937] text-sm text-[#111827] dark:text-white tabular-nums"
                  required
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#374151] dark:text-[#D1D5DB] mb-1.5">
                Initial Radius ({newRoomRadius}m)
              </label>
              <input
                type="range"
                min={20}
                max={50}
                step={5}
                value={newRoomRadius}
                onChange={(e) => setNewRoomRadius(Number(e.target.value))}
                className="w-full accent-[#6366F1]"
              />
            </div>
            <Button type="submit" variant="gradient" className="w-full">
              Save Lecture Room
            </Button>
          </form>
        </BottomSheet>
      </div>
    );
  }

  // ---------------- 2. MANAGE COURSES & LECTURER ASSIGNMENTS ----------------
  if (activeTab === 'courses') {
    const filteredCourses = courses.filter((c) => {
      if (courseLecturerFilter === 'UNASSIGNED' && c.lecturerId) return false;
      if (
        courseLecturerFilter !== 'ALL' &&
        courseLecturerFilter !== 'UNASSIGNED' &&
        c.lecturerId !== courseLecturerFilter
      ) {
        return false;
      }
      const q = courseSearch.trim().toLowerCase();
      if (!q) return true;
      return (
        c.code.toLowerCase().includes(q) ||
        c.title.toLowerCase().includes(q) ||
        c.lecturerName.toLowerCase().includes(q)
      );
    });

    return (
      <div className="space-y-6">
        {renderAdminSummaryStrip()}

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="font-display font-bold text-2xl text-[#111827] dark:text-white">
              Courses & Lecturer Assignments
            </h1>
            <p className="text-sm text-[#6B7280] dark:text-[#9CA3AF]">
              Link lecturers to courses, assign lecture rooms, and sync schedules across portals.
            </p>
          </div>
          <Button
            variant="gradient"
            size="md"
            icon={<Plus className="w-4 h-4" />}
            onClick={() => {
              setNewCourseLecturerId(lecturers[0]?.id || '');
              setNewCourseRoomId(rooms[0]?.id || '');
              setAddCourseOpen(true);
            }}
          >
            Add Course
          </Button>
        </div>

        {/* Lecturer Workload Quick Filter Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {lecturers.map((lec) => {
            const count = courses.filter(
              (c) => c.lecturerId === lec.id || c.lecturerName === lec.name
            ).length;
            const active = courseLecturerFilter === lec.id;
            return (
              <Card
                key={lec.id}
                padding="p-4"
                onClick={() =>
                  setCourseLecturerFilter((prev) => (prev === lec.id ? 'ALL' : lec.id))
                }
                className={`flex items-center justify-between gap-3 ${
                  active ? 'border-[#6366F1] bg-[#EEF2FF]/60 dark:bg-[#6366F1]/15' : ''
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <Avatar src={lec.avatar} name={lec.name} size="sm" />
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#111827] dark:text-white truncate">
                      {lec.name}
                    </p>
                    <p className="text-[11px] font-mono text-[#6B7280] dark:text-[#9CA3AF] truncate">
                      {lec.identifier}
                    </p>
                  </div>
                </div>
                <span className="text-xs font-bold text-[#6366F1] dark:text-[#818CF8] tabular-nums shrink-0">
                  {count} {count === 1 ? 'course' : 'courses'}
                </span>
              </Card>
            );
          })}
        </div>

        {/* Search & Lecturer Filter Bar */}
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#6B7280] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={courseSearch}
              onChange={(e) => setCourseSearch(e.target.value)}
              placeholder="Search course code, title, or lecturer..."
              className="w-full min-h-[44px] pl-10 pr-4 rounded-xl bg-[#FFFFFF] dark:bg-[#111827] border border-[#E5E7EB] dark:border-[#1F2937] text-sm text-[#111827] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#6366F1]"
            />
          </div>
          <select
            aria-label="Filter courses by lecturer"
            value={courseLecturerFilter}
            onChange={(e) => setCourseLecturerFilter(e.target.value)}
            className="min-h-[44px] px-3.5 rounded-xl bg-[#FFFFFF] dark:bg-[#111827] border border-[#E5E7EB] dark:border-[#1F2937] text-sm font-medium text-[#111827] dark:text-white"
          >
            <option value="ALL">All Lecturers</option>
            <option value="UNASSIGNED">Unassigned Only</option>
            {lecturers.map((l) => (
              <option key={l.id} value={l.id}>
                {l.name}
              </option>
            ))}
          </select>
        </div>

        {filteredCourses.length === 0 ? (
          <EmptyState
            icon={<BookOpen className="w-6 h-6" />}
            title="No courses match your filter"
            description="Clear the search or lecturer filter, or create a new university course."
            action={
              <Button
                variant="secondary"
                onClick={() => {
                  setCourseSearch('');
                  setCourseLecturerFilter('ALL');
                }}
              >
                Reset Filters
              </Button>
            }
          />
        ) : (
          <Card padding="p-0" className="overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#E5E7EB] dark:border-[#1F2937] bg-[#F9FAFB] dark:bg-[#030712] text-xs font-semibold text-[#6B7280] dark:text-[#9CA3AF]">
                    <th className="py-3.5 px-5">Course</th>
                    <th className="py-3.5 px-4">Linked Lecturer</th>
                    <th className="py-3.5 px-4">Assigned Room</th>
                    <th className="py-3.5 px-4 text-right">Enrolled</th>
                    <th className="py-3.5 px-5 text-right">Assignment</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5E7EB] dark:divide-[#1F2937] text-sm">
                  {filteredCourses.map((c) => {
                    const room = rooms.find((r) => r.id === c.defaultRoomId) || rooms[0];
                    const linkedUser = lecturers.find((l) => l.id === c.lecturerId);
                    const isUnassigned = !c.lecturerId && c.lecturerName === 'Unassigned';
                    return (
                      <tr
                        key={c.id}
                        onClick={() => openEditCourseSheet(c)}
                        className="cursor-pointer hover:bg-[#F9FAFB] dark:hover:bg-[#1F2937]/40 transition-colors"
                      >
                        <td className="py-3.5 px-5">
                          <p className="font-bold text-[#111827] dark:text-white">{c.code}</p>
                          <p className="text-xs text-[#6B7280] dark:text-[#9CA3AF]">
                            {c.title} · {c.schedule}
                          </p>
                        </td>
                        <td className="py-3.5 px-4">
                          {isUnassigned ? (
                            <StatusBadge status="needs_review" label="Unassigned" />
                          ) : (
                            <div className="flex items-center gap-2.5">
                              <Avatar
                                src={linkedUser?.avatar || c.lecturerAvatar}
                                name={c.lecturerName}
                                size="sm"
                              />
                              <div>
                                <p className="font-medium text-[#111827] dark:text-white">
                                  {c.lecturerName}
                                </p>
                                {linkedUser && (
                                  <p className="text-[11px] font-mono text-[#6B7280] dark:text-[#9CA3AF]">
                                    {linkedUser.identifier}
                                  </p>
                                )}
                              </div>
                            </div>
                          )}
                        </td>
                        <td className="py-3.5 px-4 text-[#6B7280] dark:text-[#9CA3AF] tabular-nums">
                          {room.name} ({room.radiusMeters}m)
                        </td>
                        <td className="py-3.5 px-4 text-right font-mono font-semibold text-[#111827] dark:text-white tabular-nums">
                          {c.enrolledCount}
                        </td>
                        <td
                          className="py-3.5 px-5 text-right"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <Button
                            variant="secondary"
                            size="sm"
                            icon={<Link2 className="w-3.5 h-3.5" />}
                            onClick={() => openEditCourseSheet(c)}
                          >
                            Link Lecturer
                          </Button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </Card>
        )}

        {/* Link Lecturer & Edit Course Assignment Sheet */}
        <BottomSheet
          open={!!editingCourse}
          onClose={() => setEditingCourse(null)}
          title={editingCourse ? `Assign Lecturer · ${editingCourse.code}` : ''}
          subtitle={editingCourse?.title}
        >
          {editingCourse && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const chosenLecturer = lecturers.find((l) => l.id === editLecturerId);
                onUpdateCourse({
                  ...editingCourse,
                  lecturerId: chosenLecturer ? chosenLecturer.id : undefined,
                  lecturerName: chosenLecturer ? chosenLecturer.name : 'Unassigned',
                  lecturerAvatar: chosenLecturer?.avatar || IMAGES.lecturerMain,
                  defaultRoomId: editRoomId || editingCourse.defaultRoomId,
                  schedule: editSchedule.trim() || editingCourse.schedule,
                  enrolledCount: Number(editEnrolled) || editingCourse.enrolledCount,
                });
                setEditingCourse(null);
              }}
              className="space-y-4"
            >
              <div>
                <label
                  htmlFor="edit-course-lecturer"
                  className="block text-xs font-semibold text-[#374151] dark:text-[#D1D5DB] mb-1.5"
                >
                  Assigned Lecturer
                </label>
                <select
                  id="edit-course-lecturer"
                  value={editLecturerId}
                  onChange={(e) => setEditLecturerId(e.target.value)}
                  className="w-full min-h-[48px] px-3.5 rounded-xl bg-[#F9FAFB] dark:bg-[#030712] border border-[#E5E7EB] dark:border-[#1F2937] text-sm text-[#111827] dark:text-white"
                >
                  <option value="">Unassigned (No lecturer linked)</option>
                  {lecturers.map((l) => (
                    <option key={l.id} value={l.id}>
                      {l.name} ({l.identifier} · {l.department})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="edit-course-room"
                  className="block text-xs font-semibold text-[#374151] dark:text-[#D1D5DB] mb-1.5"
                >
                  Default Lecture Room
                </label>
                <select
                  id="edit-course-room"
                  value={editRoomId}
                  onChange={(e) => setEditRoomId(e.target.value)}
                  className="w-full min-h-[48px] px-3.5 rounded-xl bg-[#F9FAFB] dark:bg-[#030712] border border-[#E5E7EB] dark:border-[#1F2937] text-sm text-[#111827] dark:text-white"
                >
                  {rooms.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.name} ({r.radiusMeters}m geofence)
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="edit-course-schedule"
                    className="block text-xs font-semibold text-[#374151] dark:text-[#D1D5DB] mb-1.5"
                  >
                    Lecture Schedule
                  </label>
                  <input
                    id="edit-course-schedule"
                    type="text"
                    value={editSchedule}
                    onChange={(e) => setEditSchedule(e.target.value)}
                    className="w-full min-h-[48px] px-3.5 rounded-xl bg-[#F9FAFB] dark:bg-[#030712] border border-[#E5E7EB] dark:border-[#1F2937] text-sm text-[#111827] dark:text-white"
                  />
                </div>
                <div>
                  <label
                    htmlFor="edit-course-enrolled"
                    className="block text-xs font-semibold text-[#374151] dark:text-[#D1D5DB] mb-1.5"
                  >
                    Enrolled Students
                  </label>
                  <input
                    id="edit-course-enrolled"
                    type="number"
                    min={1}
                    max={500}
                    value={editEnrolled}
                    onChange={(e) => setEditEnrolled(Number(e.target.value))}
                    className="w-full min-h-[48px] px-3.5 rounded-xl bg-[#F9FAFB] dark:bg-[#030712] border border-[#E5E7EB] dark:border-[#1F2937] text-sm text-[#111827] dark:text-white tabular-nums"
                  />
                </div>
              </div>

              <Button type="submit" variant="gradient" className="w-full" icon={<Save className="w-4 h-4" />}>
                Save Course Assignment
              </Button>
            </form>
          )}
        </BottomSheet>

        {/* Add Course BottomSheet */}
        <BottomSheet
          open={addCourseOpen}
          onClose={() => setAddCourseOpen(false)}
          title="Add University Course"
          subtitle="Create a course and link a lecturer and geofenced room"
        >
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!newCourseCode.trim() || !newCourseTitle.trim()) return;
              const chosenLecturer = lecturers.find((l) => l.id === newCourseLecturerId);
              onAddCourse({
                id: `course-${Date.now()}`,
                code: newCourseCode.trim().toUpperCase(),
                title: newCourseTitle.trim(),
                department: newCourseDept.trim() || 'Computer Science',
                level: newCourseLevel,
                lecturerId: chosenLecturer ? chosenLecturer.id : undefined,
                lecturerName: chosenLecturer ? chosenLecturer.name : 'Unassigned',
                lecturerAvatar: chosenLecturer?.avatar || IMAGES.lecturerMain,
                defaultRoomId: newCourseRoomId || rooms[0].id,
                schedule: newCourseSchedule.trim() || 'Wed · 14:00 – 16:00',
                totalSessions: 12,
                attendedSessions: 12,
                enrolledCount: Number(newCourseEnrolled) || 65,
              });
              setNewCourseCode('');
              setNewCourseTitle('');
              setAddCourseOpen(false);
            }}
            className="space-y-4"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#374151] dark:text-[#D1D5DB] mb-1.5">
                  Course Code
                </label>
                <input
                  type="text"
                  value={newCourseCode}
                  onChange={(e) => setNewCourseCode(e.target.value)}
                  placeholder="e.g. CSC 309"
                  className="w-full min-h-[48px] px-4 rounded-xl bg-[#F9FAFB] dark:bg-[#030712] border border-[#E5E7EB] dark:border-[#1F2937] text-sm text-[#111827] dark:text-white"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#374151] dark:text-[#D1D5DB] mb-1.5">
                  Department
                </label>
                <input
                  type="text"
                  value={newCourseDept}
                  onChange={(e) => setNewCourseDept(e.target.value)}
                  className="w-full min-h-[48px] px-4 rounded-xl bg-[#F9FAFB] dark:bg-[#030712] border border-[#E5E7EB] dark:border-[#1F2937] text-sm text-[#111827] dark:text-white"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#374151] dark:text-[#D1D5DB] mb-1.5">
                Course Title
              </label>
              <input
                type="text"
                value={newCourseTitle}
                onChange={(e) => setNewCourseTitle(e.target.value)}
                placeholder="e.g. Artificial Intelligence Foundations"
                className="w-full min-h-[48px] px-4 rounded-xl bg-[#F9FAFB] dark:bg-[#030712] border border-[#E5E7EB] dark:border-[#1F2937] text-sm text-[#111827] dark:text-white"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#374151] dark:text-[#D1D5DB] mb-1.5">
                Link Lecturer
              </label>
              <select
                value={newCourseLecturerId}
                onChange={(e) => setNewCourseLecturerId(e.target.value)}
                className="w-full min-h-[48px] px-3.5 rounded-xl bg-[#F9FAFB] dark:bg-[#030712] border border-[#E5E7EB] dark:border-[#1F2937] text-sm text-[#111827] dark:text-white"
              >
                <option value="">Unassigned (Link later)</option>
                {lecturers.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.name} ({l.identifier})
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#374151] dark:text-[#D1D5DB] mb-1.5">
                  Assigned Lecture Room
                </label>
                <select
                  value={newCourseRoomId}
                  onChange={(e) => setNewCourseRoomId(e.target.value)}
                  className="w-full min-h-[48px] px-3.5 rounded-xl bg-[#F9FAFB] dark:bg-[#030712] border border-[#E5E7EB] dark:border-[#1F2937] text-sm text-[#111827] dark:text-white"
                >
                  {rooms.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#374151] dark:text-[#D1D5DB] mb-1.5">
                  Level
                </label>
                <select
                  value={newCourseLevel}
                  onChange={(e) => setNewCourseLevel(e.target.value)}
                  className="w-full min-h-[48px] px-3.5 rounded-xl bg-[#F9FAFB] dark:bg-[#030712] border border-[#E5E7EB] dark:border-[#1F2937] text-sm text-[#111827] dark:text-white"
                >
                  <option value="100 Level">100 Level</option>
                  <option value="200 Level">200 Level</option>
                  <option value="300 Level">300 Level</option>
                  <option value="400 Level">400 Level</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#374151] dark:text-[#D1D5DB] mb-1.5">
                  Schedule
                </label>
                <input
                  type="text"
                  value={newCourseSchedule}
                  onChange={(e) => setNewCourseSchedule(e.target.value)}
                  className="w-full min-h-[48px] px-3.5 rounded-xl bg-[#F9FAFB] dark:bg-[#030712] border border-[#E5E7EB] dark:border-[#1F2937] text-sm text-[#111827] dark:text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#374151] dark:text-[#D1D5DB] mb-1.5">
                  Enrolled Count
                </label>
                <input
                  type="number"
                  min={1}
                  max={500}
                  value={newCourseEnrolled}
                  onChange={(e) => setNewCourseEnrolled(Number(e.target.value))}
                  className="w-full min-h-[48px] px-3.5 rounded-xl bg-[#F9FAFB] dark:bg-[#030712] border border-[#E5E7EB] dark:border-[#1F2937] text-sm text-[#111827] dark:text-white tabular-nums"
                />
              </div>
            </div>

            <Button type="submit" variant="gradient" className="w-full">
              Create & Link Course
            </Button>
          </form>
        </BottomSheet>
      </div>
    );
  }

  // ---------------- 3. USERS DIRECTORY ----------------
  if (activeTab === 'users') {
    const filteredUsers = users.filter((u) => {
      if (userRoleFilter !== 'all' && u.role !== userRoleFilter) return false;
      const q = userSearch.trim().toLowerCase();
      return (
        u.name.toLowerCase().includes(q) ||
        u.identifier.toLowerCase().includes(q) ||
        u.department.toLowerCase().includes(q)
      );
    });

    return (
      <div className="space-y-6">
        {renderAdminSummaryStrip()}

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="font-display font-bold text-2xl text-[#111827] dark:text-white">
              Users & Roles
            </h1>
            <p className="text-sm text-[#6B7280] dark:text-[#9CA3AF]">
              Manage student & lecturer accounts and link lecturers directly to their courses.
            </p>
          </div>
          <Button
            variant="gradient"
            size="md"
            icon={<UserPlus className="w-4 h-4" />}
            onClick={() => setAddUserOpen(true)}
          >
            Add Account
          </Button>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#6B7280] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={userSearch}
              onChange={(e) => setUserSearch(e.target.value)}
              placeholder="Search name, matric number, staff ID, or department..."
              className="w-full min-h-[44px] pl-10 pr-4 rounded-xl bg-[#FFFFFF] dark:bg-[#111827] border border-[#E5E7EB] dark:border-[#1F2937] text-sm text-[#111827] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#6366F1]"
            />
          </div>
          <div className="flex gap-2">
            {(['all', 'student', 'lecturer'] as const).map((r) => (
              <button
                key={r}
                onClick={() => setUserRoleFilter(r)}
                className={`min-h-[44px] px-4 rounded-xl text-xs font-semibold capitalize cursor-pointer ${
                  userRoleFilter === r
                    ? 'bg-[#6366F1] text-white'
                    : 'bg-[#FFFFFF] dark:bg-[#111827] border border-[#E5E7EB] dark:border-[#1F2937] text-[#6B7280] dark:text-[#9CA3AF]'
                }`}
              >
                {r}
              </button>
            ))}
          </div>
        </div>

        {filteredUsers.length === 0 ? (
          <EmptyState
            icon={<Users className="w-6 h-6" />}
            title="No portal accounts found"
            description="Adjust your search query or role filter to find students and lecturers."
            action={
              <Button
                variant="secondary"
                onClick={() => {
                  setUserSearch('');
                  setUserRoleFilter('all');
                }}
              >
                Reset Filters
              </Button>
            }
          />
        ) : (
          <Card padding="p-0" className="overflow-hidden divide-y divide-[#E5E7EB] dark:divide-[#1F2937]">
            {filteredUsers.map((u) => {
              const linkedCourses =
                u.role === 'lecturer'
                  ? courses.filter((c) => c.lecturerId === u.id || c.lecturerName === u.name)
                  : [];
              return (
                <div
                  key={u.id}
                  className="px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <Avatar src={u.avatar} name={u.name} size="md" />
                    <div className="min-w-0">
                      <p className="font-semibold text-sm text-[#111827] dark:text-white truncate">
                        {u.name}
                      </p>
                      <p className="text-xs text-[#6B7280] dark:text-[#9CA3AF] font-mono truncate">
                        {u.identifier} · {u.role} · {u.department}
                      </p>
                      {u.role === 'lecturer' && (
                        <p className="text-xs text-[#6366F1] dark:text-[#818CF8] font-medium mt-1 truncate">
                          {linkedCourses.length > 0
                            ? `Linked courses: ${linkedCourses.map((c) => c.code).join(', ')}`
                            : 'No courses linked yet'}
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2.5 self-end sm:self-auto shrink-0">
                    {u.role === 'lecturer' && (
                      <Button
                        variant="secondary"
                        size="sm"
                        icon={<Link2 className="w-3.5 h-3.5" />}
                        onClick={() => openLinkLecturerCoursesSheet(u)}
                      >
                        Link Courses ({linkedCourses.length})
                      </Button>
                    )}
                    <StatusBadge
                      status={u.status === 'active' ? 'verified' : 'rejected'}
                      label={u.status === 'active' ? 'Active' : 'Suspended'}
                    />
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => onToggleUserStatus(u.id)}
                    >
                      {u.status === 'active' ? 'Suspend' : 'Restore'}
                    </Button>
                  </div>
                </div>
              );
            })}
          </Card>
        )}

        {/* Multi-Course Link Sheet for a Specific Lecturer */}
        <BottomSheet
          open={!!linkingLecturer}
          onClose={() => setLinkingLecturer(null)}
          title={linkingLecturer ? `Link Courses · ${linkingLecturer.name}` : ''}
          subtitle={
            linkingLecturer
              ? `${linkingLecturer.identifier} · Select all courses taught by this lecturer`
              : ''
          }
        >
          {linkingLecturer && (
            <div className="space-y-4">
              <div className="space-y-2 max-h-[45vh] overflow-y-auto pr-1">
                {courses.map((c) => {
                  const checked = linkedCourseIds.includes(c.id);
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() =>
                        setLinkedCourseIds((prev) =>
                          prev.includes(c.id)
                            ? prev.filter((id) => id !== c.id)
                            : [...prev, c.id]
                        )
                      }
                      className={`w-full text-left px-4 py-3 rounded-2xl border flex items-center justify-between gap-3 transition-colors cursor-pointer ${
                        checked
                          ? 'bg-[#EEF2FF] dark:bg-[#6366F1]/20 border-[#6366F1]'
                          : 'bg-[#F9FAFB] dark:bg-[#030712] border-[#E5E7EB] dark:border-[#1F2937]'
                      }`}
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-[#111827] dark:text-white">
                          {c.code} — {c.title}
                        </p>
                        <p className="text-xs text-[#6B7280] dark:text-[#9CA3AF] truncate">
                          Currently: {c.lecturerName} · {c.schedule}
                        </p>
                      </div>
                      <div
                        className={`w-6 h-6 rounded-lg flex items-center justify-center shrink-0 border ${
                          checked
                            ? 'bg-[#6366F1] border-[#6366F1] text-white'
                            : 'border-[#D1D5DB] dark:border-[#374151]'
                        }`}
                      >
                        {checked && <Check className="w-4 h-4" />}
                      </div>
                    </button>
                  );
                })}
              </div>

              <Button
                variant="gradient"
                className="w-full"
                icon={<Save className="w-4 h-4" />}
                onClick={() => {
                  onSyncLecturerCourses(linkingLecturer, linkedCourseIds);
                  setLinkingLecturer(null);
                }}
              >
                Save Course Links ({linkedCourseIds.length} selected)
              </Button>
            </div>
          )}
        </BottomSheet>

        {/* Add Account BottomSheet */}
        <BottomSheet
          open={addUserOpen}
          onClose={() => setAddUserOpen(false)}
          title="Add University Account"
          subtitle="Create a lecturer or student profile in ChrisTrack"
        >
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!newUserName.trim() || !newUserIdentifier.trim()) return;
              onAddUser({
                id: `usr-${Date.now()}`,
                name: newUserName.trim(),
                identifier: newUserIdentifier.trim().toUpperCase(),
                role: newUserRole,
                department: newUserDept.trim() || 'Computer Science',
                status: 'active',
                avatar: newUserRole === 'lecturer' ? IMAGES.lecturerMain : IMAGES.studentMain,
              });
              setNewUserName('');
              setNewUserIdentifier('');
              setAddUserOpen(false);
            }}
            className="space-y-4"
          >
            <div>
              <label className="block text-xs font-semibold text-[#374151] dark:text-[#D1D5DB] mb-1.5">
                Portal Role
              </label>
              <div className="grid grid-cols-2 gap-2">
                {(['lecturer', 'student'] as const).map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setNewUserRole(r)}
                    className={`min-h-[44px] rounded-xl text-xs font-semibold capitalize border cursor-pointer ${
                      newUserRole === r
                        ? 'bg-[#6366F1] border-[#6366F1] text-white'
                        : 'bg-[#F9FAFB] dark:bg-[#030712] border-[#E5E7EB] dark:border-[#1F2937] text-[#374151] dark:text-[#D1D5DB]'
                    }`}
                  >
                    {r}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#374151] dark:text-[#D1D5DB] mb-1.5">
                Full Name
              </label>
              <input
                type="text"
                value={newUserName}
                onChange={(e) => setNewUserName(e.target.value)}
                placeholder={newUserRole === 'lecturer' ? 'e.g. Dr. Ngozi Okafor' : 'e.g. Deborah Alabi'}
                className="w-full min-h-[48px] px-4 rounded-xl bg-[#F9FAFB] dark:bg-[#030712] border border-[#E5E7EB] dark:border-[#1F2937] text-sm text-[#111827] dark:text-white"
                required
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#374151] dark:text-[#D1D5DB] mb-1.5">
                  {newUserRole === 'lecturer' ? 'Staff ID' : 'Matric Number'}
                </label>
                <input
                  type="text"
                  value={newUserIdentifier}
                  onChange={(e) => setNewUserIdentifier(e.target.value)}
                  placeholder={newUserRole === 'lecturer' ? 'STAFF/CONAS/032' : 'CU/23/CSC/0041'}
                  className="w-full min-h-[48px] px-4 rounded-xl bg-[#F9FAFB] dark:bg-[#030712] border border-[#E5E7EB] dark:border-[#1F2937] text-sm text-[#111827] dark:text-white"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#374151] dark:text-[#D1D5DB] mb-1.5">
                  Department
                </label>
                <input
                  type="text"
                  value={newUserDept}
                  onChange={(e) => setNewUserDept(e.target.value)}
                  className="w-full min-h-[48px] px-4 rounded-xl bg-[#F9FAFB] dark:bg-[#030712] border border-[#E5E7EB] dark:border-[#1F2937] text-sm text-[#111827] dark:text-white"
                  required
                />
              </div>
            </div>
            <Button type="submit" variant="gradient" className="w-full">
              Create {newUserRole === 'lecturer' ? 'Lecturer' : 'Student'} Account
            </Button>
          </form>
        </BottomSheet>
      </div>
    );
  }

  // ---------------- 4. FLAGGED ATTEMPTS LOG ----------------
  if (activeTab === 'flagged_log') {
    const flagged = flaggedLogs.filter(
      (f) => f.status === 'needs_review' || f.status === 'rejected' || !!f.flagReason
    );

    return (
      <div className="space-y-6">
        {renderAdminSummaryStrip()}

        <div>
          <h1 className="font-display font-bold text-2xl text-[#111827] dark:text-white">
            Anti-Cheat & Flagged Attempts Log
          </h1>
          <p className="text-sm text-[#6B7280] dark:text-[#9CA3AF]">
            University-wide audit trail of mock-location, shared device, and distance anomalies.
          </p>
        </div>

        {flagged.length === 0 ? (
          <EmptyState
            icon={<AlertTriangle className="w-6 h-6" />}
            title="No flagged attempts recorded"
            description="Anti-cheat alerts from all lecture rooms will appear here for university audit."
          />
        ) : (
          <div className="space-y-3">
            {flagged.map((item) => (
              <Card
                key={item.id}
                padding="p-5"
                onClick={() => setInspectFlag(item)}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-3.5">
                    <Avatar src={item.selfieUrl} name={item.studentName} size="md" />
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-bold text-sm text-[#111827] dark:text-white">
                          {item.studentName}
                        </span>
                        <span className="font-mono text-xs text-[#6B7280] dark:text-[#9CA3AF]">
                          {item.matricNumber}
                        </span>
                      </div>
                      <p className="text-xs text-[#6B7280] dark:text-[#9CA3AF] mt-0.5 tabular-nums">
                        {item.courseCode} · {item.roomName} · {item.timestampDisplay} ·{' '}
                        {item.distanceMeters}m (±{item.gpsAccuracyMeters}m)
                      </p>
                    </div>
                  </div>
                  <StatusBadge status={item.status} />
                </div>
                {item.flagReason && (
                  <div className="mt-3 rounded-xl bg-[#F9FAFB] dark:bg-[#030712] border border-[#E5E7EB] dark:border-[#1F2937] px-3.5 py-2.5 text-xs text-[#374151] dark:text-[#D1D5DB] flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 text-[#FACC15] shrink-0" />
                    <span>{item.flagReason}</span>
                  </div>
                )}
              </Card>
            ))}
          </div>
        )}

        <BottomSheet
          open={!!inspectFlag}
          onClose={() => setInspectFlag(null)}
          title={inspectFlag ? `${inspectFlag.studentName} · Flag Audit` : ''}
          subtitle={inspectFlag ? `${inspectFlag.matricNumber} · ${inspectFlag.courseCode}` : ''}
        >
          {inspectFlag && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <StatusBadge status={inspectFlag.status} />
                <span className="text-xs font-mono text-[#6B7280] dark:text-[#9CA3AF]">
                  Device {inspectFlag.deviceId}
                </span>
              </div>
              {inspectFlag.flagReason && (
                <div className="rounded-xl bg-[#FEF9C3] dark:bg-amber-950/50 border border-[#FDE047] dark:border-amber-700/60 p-3 text-xs text-[#713F12] dark:text-[#FACC15]">
                  <span className="font-semibold">Audit signal: </span>
                  {inspectFlag.flagReason}
                </div>
              )}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <img
                  src={inspectFlag.selfieUrl}
                  alt={inspectFlag.studentName}
                  referrerPolicy="no-referrer"
                  className="w-full h-44 object-cover rounded-2xl border border-[#E5E7EB] dark:border-[#1F2937]"
                />
                <GeoCampusMap
                  roomName={inspectFlag.roomName}
                  roomX={(rooms.find((r) => r.id === inspectFlag.roomId) || rooms[0]).mapX}
                  roomY={(rooms.find((r) => r.id === inspectFlag.roomId) || rooms[0]).mapY}
                  roomRadiusMeters={inspectFlag.roomRadiusMeters}
                  studentX={inspectFlag.studentMapX}
                  studentY={inspectFlag.studentMapY}
                  gpsAccuracyMeters={inspectFlag.gpsAccuracyMeters}
                  distanceMeters={inspectFlag.distanceMeters}
                  isWithinFence={false}
                  heightClass="h-44"
                />
              </div>
              <div className="space-y-2.5">
                {inspectFlag.status === 'needs_review' && (onApproveFlag || onRejectFlag) && (
                  <div className="flex items-center gap-2.5">
                    {onApproveFlag && (
                      <Button
                        variant="primary"
                        className="flex-1 bg-[#22C55E] hover:bg-[#16A34A]"
                        icon={<Check className="w-4 h-4" />}
                        onClick={() => {
                          onApproveFlag(inspectFlag.id);
                          setInspectFlag(null);
                        }}
                      >
                        Approve Check-In
                      </Button>
                    )}
                    {onRejectFlag && (
                      <Button
                        variant="danger"
                        className="flex-1"
                        onClick={() => {
                          onRejectFlag(inspectFlag.id);
                          setInspectFlag(null);
                        }}
                      >
                        Reject Check-In
                      </Button>
                    )}
                  </div>
                )}
                <Button
                  variant="secondary"
                  className="w-full"
                  onClick={() => {
                    onNotify(`Escalated ${inspectFlag.matricNumber} audit log to Academic Affairs`, 'info');
                    setInspectFlag(null);
                  }}
                >
                  Escalate to Academic Affairs
                </Button>
              </div>
            </div>
          )}
        </BottomSheet>
      </div>
    );
  }

  // ---------------- 5. SYSTEM SETTINGS ----------------
  return (
    <div className="space-y-6">
      {renderAdminSummaryStrip()}

      <div>
        <h1 className="font-display font-bold text-2xl text-[#111827] dark:text-white">
          System Settings
        </h1>
        <p className="text-sm text-[#6B7280] dark:text-[#9CA3AF]">
          Global verification policies applied to all Chrisland University courses and rooms.
        </p>
      </div>

      <Card padding="p-6" className="max-w-2xl space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label
              htmlFor="set-qr"
              className="block text-xs font-semibold text-[#374151] dark:text-[#D1D5DB] mb-1.5"
            >
              QR Rotation Interval
            </label>
            <select
              id="set-qr"
              value={draftSettings.qrRotationSeconds}
              onChange={(e) =>
                setDraftSettings({ ...draftSettings, qrRotationSeconds: Number(e.target.value) })
              }
              className="w-full min-h-[48px] px-3.5 rounded-xl bg-[#F9FAFB] dark:bg-[#030712] border border-[#E5E7EB] dark:border-[#1F2937] text-sm text-[#111827] dark:text-white"
            >
              <option value={15}>15 seconds</option>
              <option value={30}>30 seconds (Default)</option>
              <option value={45}>45 seconds</option>
              <option value={60}>60 seconds</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="set-rad"
              className="block text-xs font-semibold text-[#374151] dark:text-[#D1D5DB] mb-1.5"
            >
              Default Room Radius
            </label>
            <select
              id="set-rad"
              value={draftSettings.defaultRadiusMeters}
              onChange={(e) =>
                setDraftSettings({
                  ...draftSettings,
                  defaultRadiusMeters: Number(e.target.value),
                })
              }
              className="w-full min-h-[48px] px-3.5 rounded-xl bg-[#F9FAFB] dark:bg-[#030712] border border-[#E5E7EB] dark:border-[#1F2937] text-sm text-[#111827] dark:text-white"
            >
              <option value={20}>20 meters</option>
              <option value={25}>25 meters</option>
              <option value={30}>30 meters (Default)</option>
              <option value={40}>40 meters</option>
              <option value={50}>50 meters</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="set-thresh"
              className="block text-xs font-semibold text-[#374151] dark:text-[#D1D5DB] mb-1.5"
            >
              Exam Eligibility Threshold
            </label>
            <select
              id="set-thresh"
              value={draftSettings.minAttendanceThreshold}
              onChange={(e) =>
                setDraftSettings({
                  ...draftSettings,
                  minAttendanceThreshold: Number(e.target.value),
                })
              }
              className="w-full min-h-[48px] px-3.5 rounded-xl bg-[#F9FAFB] dark:bg-[#030712] border border-[#E5E7EB] dark:border-[#1F2937] text-sm text-[#111827] dark:text-white"
            >
              <option value={70}>70%</option>
              <option value={75}>75% (Senate Standard)</option>
              <option value={80}>80%</option>
            </select>
          </div>
        </div>

        <div className="border-t border-[#E5E7EB] dark:border-[#1F2937] pt-5 space-y-3.5">
          <h3 className="font-display font-bold text-sm text-[#111827] dark:text-white">
            Anti-Cheat & Resilience Policies
          </h3>
          {[
            {
              key: 'detectMockLocation' as const,
              label: 'Flag mock-location GPS providers',
              desc: 'Routes suspected spoofing check-ins to lecturer Needs Review queue',
            },
            {
              key: 'detectSharedDevice' as const,
              label: 'Flag shared device IDs within same session',
              desc: 'Alerts lecturer when one smartphone submits attendance for two matric numbers',
            },
            {
              key: 'detectReusedSelfie' as const,
              label: 'Flag duplicate selfie perceptual hashes',
              desc: 'Prevents submitting screenshots or repeated photos',
            },
            {
              key: 'offlineQueueEnabled' as const,
              label: 'Allow encrypted offline check-in queue',
              desc: 'Stores signed QR + GPS + selfie proof locally during brief campus Wi-Fi drops',
            },
          ].map((item) => (
            <label
              key={item.key}
              className="flex items-center justify-between gap-4 py-1.5 cursor-pointer"
            >
              <div>
                <p className="text-sm font-medium text-[#111827] dark:text-white">{item.label}</p>
                <p className="text-xs text-[#6B7280] dark:text-[#9CA3AF]">{item.desc}</p>
              </div>
              <input
                type="checkbox"
                checked={draftSettings[item.key]}
                onChange={(e) =>
                  setDraftSettings({ ...draftSettings, [item.key]: e.target.checked })
                }
                className="w-5 h-5 accent-[#6366F1] rounded cursor-pointer shrink-0"
              />
            </label>
          ))}
        </div>

        <div className="pt-2 flex flex-col sm:flex-row gap-3">
          <Button
            variant="gradient"
            size="lg"
            className="flex-1"
            icon={<Save className="w-4 h-4" />}
            onClick={() => onSaveSettings(draftSettings)}
          >
            Save System Configuration
          </Button>
          <Button
            variant="secondary"
            size="lg"
            icon={<RotateCcw className="w-4 h-4" />}
            onClick={() => {
              setDraftSettings(INITIAL_SYSTEM_SETTINGS);
              onSaveSettings(INITIAL_SYSTEM_SETTINGS);
            }}
          >
            Reset Defaults
          </Button>
        </div>
      </Card>
    </div>
  );
}
