import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlertTriangle,
  ArrowRight,
  BarChart3,
  BookOpen,
  ClipboardList,
  Clock,
  Command,
  Layers,
  MapPin,
  Moon,
  QrCode,
  Search,
  Settings,
  Shield,
  ShieldAlert,
  Sun,
  User,
  X,
} from './ChrisIcons';
import type { Course, LectureRoom, UserRole } from '../../types';
import {
  BottomSheet,
  Button,
  ProgressRing,
  StatusBadge,
} from './Core';
import { DynamicQRCode } from './DynamicQRCode';

export interface CommandItem {
  id: string;
  label: string;
  subtitle: string;
  category: 'Actions' | 'Navigation' | 'Courses' | 'Rooms' | 'Portals';
  icon: React.ReactNode;
  onSelect: () => void;
}

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  courses: Course[];
  rooms: LectureRoom[];
  darkMode: boolean;
  onToggleDarkMode: () => void;
  onOpenMarkFlow: () => void;
  onSwitchRole: (role: UserRole) => void;
  onNavigateSection?: (role: UserRole, tab: string) => void;
  onSelectCourse: (courseId: string) => void;
  onOpenComponentKit: () => void;
}

export function CommandPalette({
  open,
  onClose,
  courses,
  rooms,
  darkMode,
  onToggleDarkMode,
  onOpenMarkFlow,
  onSwitchRole,
  onNavigateSection,
  onSelectCourse,
  onOpenComponentKit,
}: CommandPaletteProps) {
  const [query, setQuery] = useState('');

  useEffect(() => {
    if (open) setQuery('');
  }, [open]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (open) onClose();
      } else if (e.key === 'Escape' && open) {
        onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const items: CommandItem[] = useMemo(() => {
    const go = (role: UserRole, tab: string) => {
      if (onNavigateSection) {
        onNavigateSection(role, tab);
      } else {
        onSwitchRole(role);
      }
      onClose();
    };

    const list: CommandItem[] = [
      {
        id: 'act-mark',
        label: 'Mark Attendance (Live Stepper)',
        subtitle: 'Launch QR, GPS geofence & selfie verification',
        category: 'Actions',
        icon: <QrCode className="w-4 h-4 text-[#6366F1]" />,
        onSelect: () => {
          onClose();
          onOpenMarkFlow();
        },
      },
      {
        id: 'act-theme',
        label: darkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode',
        subtitle: 'Toggle ChrisTrack surface theme',
        category: 'Actions',
        icon: darkMode ? (
          <Sun className="w-4 h-4 text-[#FACC15]" />
        ) : (
          <Moon className="w-4 h-4 text-[#6366F1]" />
        ),
        onSelect: () => {
          onToggleDarkMode();
          onClose();
        },
      },
      {
        id: 'act-kit',
        label: 'Open UI Component Library',
        subtitle: 'Inspect ChrisTrack tokens, badges, rings & QR kit',
        category: 'Actions',
        icon: <Layers className="w-4 h-4 text-[#6366F1]" />,
        onSelect: () => {
          onClose();
          onOpenComponentKit();
        },
      },
      {
        id: 'nav-stu-history',
        label: 'Student · Attendance History & Calendar',
        subtitle: 'Filter past records, selfies & 75% eligibility bars',
        category: 'Navigation',
        icon: <Clock className="w-4 h-4 text-[#6366F1]" />,
        onSelect: () => go('student', 'history'),
      },
      {
        id: 'nav-lec-projector',
        label: 'Lecturer · Start Session / Live QR Projector',
        subtitle: 'Project rotating 30s QR & live class counter',
        category: 'Navigation',
        icon: <QrCode className="w-4 h-4 text-[#3B82F6]" />,
        onSelect: () => go('lecturer', 'start_session'),
      },
      {
        id: 'nav-lec-review',
        label: 'Lecturer · Review Queue',
        subtitle: 'Approve or reject flagged student check-ins',
        category: 'Navigation',
        icon: <ShieldAlert className="w-4 h-4 text-[#FACC15]" />,
        onSelect: () => go('lecturer', 'review_queue'),
      },
      {
        id: 'nav-lec-records',
        label: 'Lecturer · Course Records & CSV/PDF Export',
        subtitle: 'Searchable roster table & attendance percentages',
        category: 'Navigation',
        icon: <ClipboardList className="w-4 h-4 text-[#3B82F6]" />,
        onSelect: () => go('lecturer', 'records'),
      },
      {
        id: 'nav-lec-reports',
        label: 'Lecturer · Attendance Reports',
        subtitle: 'Turnout trends & lowest-attendance student alerts',
        category: 'Navigation',
        icon: <BarChart3 className="w-4 h-4 text-[#3B82F6]" />,
        onSelect: () => go('lecturer', 'reports'),
      },
      {
        id: 'nav-adm-courses',
        label: 'Admin · Courses & Lecturer Linking',
        subtitle: 'Assign lecturers to courses and inspect workloads',
        category: 'Navigation',
        icon: <BookOpen className="w-4 h-4 text-[#818CF8]" />,
        onSelect: () => go('admin', 'courses'),
      },
      {
        id: 'nav-adm-flags',
        label: 'Admin · Anti-Cheat & Flagged Attempts Log',
        subtitle: 'University-wide audit trail of flagged check-ins',
        category: 'Navigation',
        icon: <AlertTriangle className="w-4 h-4 text-[#EF4444]" />,
        onSelect: () => go('admin', 'flagged_log'),
      },
      {
        id: 'nav-adm-settings',
        label: 'Admin · System Settings',
        subtitle: 'QR rotation interval, default radius & 75% threshold',
        category: 'Navigation',
        icon: <Settings className="w-4 h-4 text-[#818CF8]" />,
        onSelect: () => go('admin', 'settings'),
      },
      {
        id: 'role-student',
        label: 'Switch to Student Portal',
        subtitle: 'Temiloluwa Adeyemi · CU/22/CSC/0142',
        category: 'Portals',
        icon: <User className="w-4 h-4 text-[#22C55E]" />,
        onSelect: () => {
          onSwitchRole('student');
          onClose();
        },
      },
      {
        id: 'role-lecturer',
        label: 'Switch to Lecturer Portal',
        subtitle: 'Dr. Adewale Ogunleye · Projector & Review Queue',
        category: 'Portals',
        icon: <Shield className="w-4 h-4 text-[#3B82F6]" />,
        onSelect: () => {
          onSwitchRole('lecturer');
          onClose();
        },
      },
      {
        id: 'role-admin',
        label: 'Switch to Admin Console',
        subtitle: 'Geofence rooms, users, flagged log & settings',
        category: 'Portals',
        icon: <Command className="w-4 h-4 text-[#818CF8]" />,
        onSelect: () => {
          onSwitchRole('admin');
          onClose();
        },
      },
      ...courses.map((c) => ({
        id: `course-${c.id}`,
        label: `${c.code} — ${c.title}`,
        subtitle: `${c.lecturerName} · ${c.attendedSessions}/${c.totalSessions} sessions`,
        category: 'Courses' as const,
        icon: <BookOpen className="w-4 h-4 text-[#6366F1]" />,
        onSelect: () => {
          onSelectCourse(c.id);
          onClose();
        },
      })),
      ...rooms.map((r) => ({
        id: `room-${r.id}`,
        label: r.name,
        subtitle: `${r.building} · ${r.radiusMeters}m geofence`,
        category: 'Rooms' as const,
        icon: <MapPin className="w-4 h-4 text-[#6366F1]" />,
        onSelect: () => go('admin', 'rooms'),
      })),
    ];
    return list;
  }, [
    courses,
    rooms,
    darkMode,
    onClose,
    onOpenMarkFlow,
    onToggleDarkMode,
    onOpenComponentKit,
    onSwitchRole,
    onNavigateSection,
    onSelectCourse,
  ]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (i) =>
        i.label.toLowerCase().includes(q) ||
        i.subtitle.toLowerCase().includes(q) ||
        i.category.toLowerCase().includes(q)
    );
  }, [items, query]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.14 }}
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-start justify-center pt-[10vh] px-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
        >
          <motion.div
            initial={{ opacity: 0, y: -12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
            className="w-full max-w-lg rounded-[20px] bg-[#FFFFFF] dark:bg-[#111827] border border-[#E5E7EB] dark:border-[#1F2937] shadow-2xl overflow-hidden"
          >
            <div className="flex items-center gap-3 px-4 py-3.5 border-b border-[#E5E7EB] dark:border-[#1F2937]">
              <Search className="w-4 h-4 text-[#6B7280] shrink-0" />
              <input
                autoFocus
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Jump to courses, rooms, portals, or actions..."
                className="flex-1 bg-transparent text-sm text-[#111827] dark:text-white placeholder:text-[#9CA3AF] focus:outline-none"
              />
              <button
                onClick={onClose}
                className="p-1.5 rounded-lg text-[#6B7280] hover:bg-[#F3F4F6] dark:hover:bg-[#1F2937] cursor-pointer"
                aria-label="Close command palette"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="max-h-[55vh] overflow-y-auto p-2 space-y-1">
              {filtered.length === 0 ? (
                <p className="py-8 text-center text-xs text-[#6B7280] dark:text-[#9CA3AF]">
                  No matching commands or records.
                </p>
              ) : (
                filtered.map((item) => (
                  <button
                    key={item.id}
                    onClick={item.onSelect}
                    className="w-full text-left px-3.5 py-2.5 rounded-xl flex items-center justify-between gap-3 hover:bg-[#F3F4F6] dark:hover:bg-[#1F2937]/70 transition-colors cursor-pointer"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-8 h-8 rounded-lg bg-[#F9FAFB] dark:bg-[#030712] border border-[#E5E7EB] dark:border-[#1F2937] flex items-center justify-center shrink-0">
                        {item.icon}
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-[#111827] dark:text-white truncate">
                          {item.label}
                        </p>
                        <p className="text-xs text-[#6B7280] dark:text-[#9CA3AF] truncate">
                          {item.subtitle}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="text-[10px] font-semibold text-[#6B7280] dark:text-[#9CA3AF]">
                        {item.category}
                      </span>
                      <ArrowRight className="w-3.5 h-3.5 text-[#9CA3AF]" />
                    </div>
                  </button>
                ))
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function ComponentLibrarySheet({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  return (
    <BottomSheet
      open={open}
      onClose={onClose}
      title="ChrisTrack UI Component Kit"
      subtitle="Reusable design tokens, buttons, status pills, rings & QR primitives"
    >
      <div className="space-y-6">
        {/* Palette Swatches */}
        <div>
          <p className="text-xs font-semibold text-[#6B7280] dark:text-[#9CA3AF] mb-2.5">
            Brand & Semantic Palette
          </p>
          <div className="grid grid-cols-5 gap-2 text-[10px] font-mono text-center">
            {[
              { name: 'Indigo', hex: '#6366F1' },
              { name: 'Hover', hex: '#4F46E5' },
              { name: 'Verified', hex: '#22C55E' },
              { name: 'Review', hex: '#FACC15' },
              { name: 'Absent', hex: '#EF4444' },
            ].map((c) => (
              <div key={c.name} className="space-y-1">
                <div
                  className="h-9 rounded-xl border border-black/10"
                  style={{ backgroundColor: c.hex }}
                />
                <p className="font-semibold text-[#111827] dark:text-white">{c.name}</p>
                <p className="text-[#6B7280] dark:text-[#9CA3AF]">{c.hex}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Status Badges */}
        <div>
          <p className="text-xs font-semibold text-[#6B7280] dark:text-[#9CA3AF] mb-2.5">
            Status Badges
          </p>
          <div className="flex flex-wrap gap-2">
            <StatusBadge status="verified" />
            <StatusBadge status="live" />
            <StatusBadge status="needs_review" />
            <StatusBadge status="rejected" />
            <StatusBadge status="upcoming" />
          </div>
        </div>

        {/* Buttons */}
        <div>
          <p className="text-xs font-semibold text-[#6B7280] dark:text-[#9CA3AF] mb-2.5">
            Buttons (48px+ Tap Targets)
          </p>
          <div className="flex flex-wrap gap-2.5">
            <Button variant="gradient" size="sm">
              Gradient CTA
            </Button>
            <Button variant="primary" size="sm">
              Primary
            </Button>
            <Button variant="secondary" size="sm">
              Secondary
            </Button>
            <Button variant="success" size="sm">
              Approve
            </Button>
            <Button variant="danger" size="sm">
              Reject
            </Button>
          </div>
        </div>

        {/* Rings & Dynamic QR */}
        <div className="flex items-center justify-around gap-4 pt-2 border-t border-[#E5E7EB] dark:border-[#1F2937]">
          <ProgressRing percentage={86} size={96} strokeWidth={9} sublabel="Standing" />
          <DynamicQRCode token="CT-KIT-DEMO" size={110} />
        </div>
      </div>
    </BottomSheet>
  );
}
