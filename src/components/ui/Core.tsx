import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlertTriangle,
  CheckCircle2,
  ChrislandCrestSvg,
  Clock,
  Info,
  Loader2,
  Radio,
  X,
  XCircle,
} from './ChrisIcons';
import type { AttendanceStatus } from '../../types';

export function ChrislandLogo({
  size = 'md',
  showWordmark = true,
}: {
  size?: 'sm' | 'md' | 'lg';
  showWordmark?: boolean;
}) {
  const iconSize = size === 'lg' ? 42 : size === 'sm' ? 30 : 36;
  return (
    <div className="inline-flex items-center gap-2.5 shrink-0 select-none">
      <div
        className="flex items-center justify-center rounded-xl chris-gradient shadow-sm ring-1 ring-[#4F46E5]/15 dark:ring-white/15"
        style={{ width: iconSize, height: iconSize }}
      >
        <ChrislandCrestSvg
          className={
            size === 'lg' ? 'w-7 h-7' : size === 'sm' ? 'w-5 h-5' : 'w-6 h-6'
          }
        />
      </div>
      {showWordmark && (
        <span
          className={`font-display font-bold tracking-tight text-[#111827] dark:text-white whitespace-nowrap ${
            size === 'lg' ? 'text-2xl' : size === 'sm' ? 'text-base' : 'text-lg'
          }`}
        >
          ChrisTrack
        </span>
      )}
    </div>
  );
}

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'gradient' | 'secondary' | 'ghost' | 'danger' | 'success';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  icon?: React.ReactNode;
}

export function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  icon,
  children,
  className = '',
  disabled,
  ...props
}: ButtonProps) {
  const base =
    'inline-flex items-center justify-center gap-2 font-medium transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6366F1] focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#030712] active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none whitespace-nowrap shrink-0 cursor-pointer';

  const sizes = {
    sm: 'min-h-[40px] px-3.5 py-2 text-xs rounded-xl',
    md: 'min-h-[48px] px-5 py-2.5 text-sm rounded-[14px]',
    lg: 'min-h-[52px] px-6 py-3 text-base font-semibold rounded-2xl',
  };

  const variants = {
    primary:
      'bg-[#6366F1] hover:bg-[#4F46E5] text-white shadow-[0_4px_14px_-4px_rgba(99,102,241,0.45)]',
    gradient:
      'chris-gradient-cta text-white shadow-[0_8px_22px_-6px_rgba(99,102,241,0.55)]',
    secondary:
      'bg-[#FFFFFF] dark:bg-[#111827] text-[#111827] dark:text-[#F9FAFB] border border-[#E5E7EB] dark:border-[#1F2937] hover:bg-[#F9FAFB] dark:hover:bg-[#1F2937]/70 hover:border-[#D1D5DB] dark:hover:border-[#374151]',
    ghost:
      'bg-transparent text-[#6B7280] dark:text-[#9CA3AF] hover:bg-[#E0E7FF]/60 dark:hover:bg-[#1F2937] hover:text-[#111827] dark:hover:text-white',
    danger: 'bg-[#EF4444] hover:bg-red-600 text-white shadow-sm shadow-red-500/20',
    success: 'bg-[#22C55E] hover:bg-emerald-600 text-white shadow-sm shadow-emerald-500/20',
  };

  return (
    <button
      disabled={disabled || loading}
      className={`${base} ${sizes[size]} ${variants[variant]} ${className}`}
      {...props}
    >
      {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : icon}
      {children}
    </button>
  );
}

export function Card({
  children,
  className = '',
  onClick,
  padding = 'p-5',
}: {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
  padding?: string;
}) {
  const interactive = onClick
    ? 'cursor-pointer hover:border-[#818CF8] dark:hover:border-[#6366F1]/70 hover:-translate-y-0.5 transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6366F1]/50'
    : '';
  return (
    <div
      onClick={onClick}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={
        onClick
          ? (e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onClick();
              }
            }
          : undefined
      }
      className={`bg-[#FFFFFF] dark:bg-[#111827] border border-[#E5E7EB] dark:border-[#1F2937] rounded-[20px] chris-card-shadow ${padding} ${interactive} ${className}`}
    >
      {children}
    </div>
  );
}

export function StatusBadge({
  status,
  label,
}: {
  status: AttendanceStatus | 'info' | 'present' | 'missed';
  label?: string;
}) {
  const configs: Record<
    string,
    { text: string; classes: string; Icon: React.ComponentType<{ className?: string }> }
  > = {
    verified: {
      text: label || 'Verified',
      classes:
        'bg-[#F0FDF4] text-[#15803D] border-[#BBF7D0] dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800/60',
      Icon: CheckCircle2,
    },
    present: {
      text: label || 'Present',
      classes:
        'bg-[#F0FDF4] text-[#15803D] border-[#BBF7D0] dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800/60',
      Icon: CheckCircle2,
    },
    needs_review: {
      text: label || 'Needs Review',
      classes:
        'bg-[#FEF9C3] text-[#854D0E] border-[#FDE047] dark:bg-amber-950/50 dark:text-[#FACC15] dark:border-amber-700/60',
      Icon: AlertTriangle,
    },
    rejected: {
      text: label || 'Rejected',
      classes:
        'bg-[#FEF2F2] text-[#B91C1C] border-[#FECACA] dark:bg-red-950/50 dark:text-red-300 dark:border-red-800/60',
      Icon: XCircle,
    },
    absent: {
      text: label || 'Absent',
      classes:
        'bg-[#FEF2F2] text-[#B91C1C] border-[#FECACA] dark:bg-red-950/50 dark:text-red-300 dark:border-red-800/60',
      Icon: XCircle,
    },
    missed: {
      text: label || 'Missed',
      classes:
        'bg-[#FEF2F2] text-[#B91C1C] border-[#FECACA] dark:bg-red-950/50 dark:text-red-300 dark:border-red-800/60',
      Icon: XCircle,
    },
    live: {
      text: label || 'Live Now',
      classes:
        'bg-[#EFF6FF] text-[#1D4ED8] border-[#BFDBFE] dark:bg-blue-950/50 dark:text-blue-300 dark:border-blue-800/60',
      Icon: Radio,
    },
    info: {
      text: label || 'Info',
      classes:
        'bg-[#EFF6FF] text-[#1D4ED8] border-[#BFDBFE] dark:bg-blue-950/50 dark:text-blue-300 dark:border-blue-800/60',
      Icon: Info,
    },
    upcoming: {
      text: label || 'Upcoming',
      classes:
        'bg-[#F3F4F6] text-[#4B5563] border-[#E5E7EB] dark:bg-[#1F2937] dark:text-[#9CA3AF] dark:border-[#374151]',
      Icon: Clock,
    },
  };

  const cfg = configs[status] || configs.upcoming;
  const Icon = cfg.Icon;

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border whitespace-nowrap shrink-0 ${cfg.classes}`}
    >
      <Icon className="w-3.5 h-3.5 shrink-0" />
      <span>{cfg.text}</span>
    </span>
  );
}

export function ProgressRing({
  percentage,
  size = 112,
  strokeWidth = 10,
  label,
  sublabel,
  useWarningColor = false,
}: {
  percentage: number;
  size?: number;
  strokeWidth?: number;
  label?: string;
  sublabel?: string;
  useWarningColor?: boolean;
}) {
  const clamped = Math.max(0, Math.min(100, percentage));
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (clamped / 100) * circumference;
  const gradId = React.useId();

  return (
    <div
      className="relative inline-flex items-center justify-center shrink-0"
      style={{ width: size, height: size }}
    >
      <svg width={size} height={size} className="-rotate-90" aria-hidden="true">
        <defs>
          <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={useWarningColor ? '#EF4444' : '#6366F1'} />
            <stop offset="100%" stopColor={useWarningColor ? '#FACC15' : '#8D8FF8'} />
          </linearGradient>
        </defs>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth={strokeWidth}
          className="text-[#E5E7EB] dark:text-[#1F2937]"
        />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={`url(#${gradId})`}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
          strokeLinecap="round"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span
          className={`font-display font-bold text-[#111827] dark:text-white tabular-nums leading-none ${
            size < 80 ? 'text-lg' : 'text-2xl'
          }`}
        >
          {label ?? `${clamped}%`}
        </span>
        {sublabel && (
          <span className="text-[11px] font-medium text-[#6B7280] dark:text-[#9CA3AF] mt-1">
            {sublabel}
          </span>
        )}
      </div>
    </div>
  );
}

export function Avatar({
  src,
  name,
  size = 'md',
  className = '',
}: {
  src?: string;
  name: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}) {
  const [failed, setFailed] = useState(false);
  const dims = {
    sm: 'w-9 h-9 text-xs',
    md: 'w-11 h-11 text-sm',
    lg: 'w-14 h-14 text-base',
    xl: 'w-20 h-20 text-xl',
  };
  const initials = name
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  if (!src || failed) {
    return (
      <div
        className={`${dims[size]} rounded-full bg-[#E0E7FF] dark:bg-[#6366F1]/25 text-[#4F46E5] dark:text-[#818CF8] font-semibold flex items-center justify-center shrink-0 ${className}`}
      >
        {initials}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={name}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`${dims[size]} rounded-full object-cover border border-[#E5E7EB] dark:border-[#1F2937] shrink-0 ${className}`}
    />
  );
}

export function BottomSheet({
  open,
  onClose,
  title,
  subtitle,
  children,
  footer,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-sm p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
        >
          <motion.div
            initial={{ y: 36, opacity: 0, scale: 0.98 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 24, opacity: 0, scale: 0.98 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="w-full sm:max-w-lg bg-[#FFFFFF] dark:bg-[#111827] border-t sm:border border-[#E5E7EB] dark:border-[#1F2937] rounded-t-[24px] sm:rounded-[22px] shadow-2xl max-h-[90vh] flex flex-col overflow-hidden"
          >
            <div className="sm:hidden pt-3 pb-1 flex justify-center">
              <div className="w-10 h-1.5 rounded-full bg-[#E5E7EB] dark:bg-[#374151]" />
            </div>
            <div className="flex items-start justify-between gap-4 px-5 py-4 border-b border-[#E5E7EB] dark:border-[#1F2937]">
              <div className="min-w-0">
                <h3 className="font-display font-bold text-lg text-[#111827] dark:text-white truncate">
                  {title}
                </h3>
                {subtitle && (
                  <p className="text-xs text-[#6B7280] dark:text-[#9CA3AF] mt-0.5 truncate">
                    {subtitle}
                  </p>
                )}
              </div>
              <button
                onClick={onClose}
                aria-label="Close sheet"
                className="min-h-[44px] min-w-[44px] -mr-2 -mt-1 flex items-center justify-center rounded-xl text-[#6B7280] dark:text-[#9CA3AF] hover:bg-[#F3F4F6] dark:hover:bg-[#1F2937] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-5 overflow-y-auto flex-1">{children}</div>
            {footer && (
              <div className="px-5 py-4 border-t border-[#E5E7EB] dark:border-[#1F2937] bg-[#F9FAFB] dark:bg-[#030712]/60">
                {footer}
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function SkeletonCard() {
  return (
    <div className="bg-[#FFFFFF] dark:bg-[#111827] border border-[#E5E7EB] dark:border-[#1F2937] rounded-[20px] p-5 animate-pulse space-y-3">
      <div className="flex items-center justify-between">
        <div className="h-4 w-24 rounded-md bg-[#E5E7EB] dark:bg-[#1F2937]" />
        <div className="h-6 w-20 rounded-full bg-[#E5E7EB] dark:bg-[#1F2937]" />
      </div>
      <div className="h-5 w-3/4 rounded-md bg-[#E5E7EB] dark:bg-[#1F2937]" />
      <div className="h-3.5 w-1/2 rounded-md bg-[#E5E7EB] dark:bg-[#1F2937]" />
    </div>
  );
}

export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="bg-[#FFFFFF] dark:bg-[#111827] border border-dashed border-[#E5E7EB] dark:border-[#1F2937] rounded-[20px] p-8 text-center flex flex-col items-center justify-center">
      <div className="w-14 h-14 rounded-2xl bg-[#E0E7FF] dark:bg-[#6366F1]/20 text-[#6366F1] dark:text-[#818CF8] flex items-center justify-center mb-4">
        {icon}
      </div>
      <h4 className="font-display font-bold text-base text-[#111827] dark:text-white">{title}</h4>
      <p className="text-sm text-[#6B7280] dark:text-[#9CA3AF] mt-1.5 max-w-sm">{description}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function ToggleSwitch({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: () => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={onChange}
      className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-full border transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6366F1] focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#111827] ${
        checked
          ? 'bg-[#6366F1] border-[#6366F1]'
          : 'bg-[#E5E7EB] dark:bg-[#1F2937] border-[#D1D5DB] dark:border-[#374151]'
      }`}
    >
      <motion.span
        layout
        transition={{ type: 'spring', stiffness: 500, damping: 32 }}
        className={`inline-block h-5 w-5 rounded-full bg-white shadow-sm ${
          checked ? 'translate-x-6' : 'translate-x-1'
        }`}
      />
    </button>
  );
}

export interface ToastMessage {
  id: string;
  title: string;
  type: 'success' | 'info' | 'warning' | 'error';
}

export function ToastContainer({
  toasts,
  onDismiss,
}: {
  toasts: ToastMessage[];
  onDismiss: (id: string) => void;
}) {
  return (
    <div className="fixed top-4 right-4 z-[60] flex flex-col gap-2 max-w-sm w-[calc(100%-2rem)] pointer-events-none">
      <AnimatePresence>
        {toasts.map((t) => {
          const iconMap = {
            success: <CheckCircle2 className="w-4 h-4 text-[#22C55E] shrink-0" />,
            info: <Info className="w-4 h-4 text-[#3B82F6] shrink-0" />,
            warning: <AlertTriangle className="w-4 h-4 text-[#FACC15] shrink-0" />,
            error: <XCircle className="w-4 h-4 text-[#EF4444] shrink-0" />,
          };
          return (
            <motion.div
              key={t.id}
              initial={{ opacity: 0, y: -12, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.96 }}
              transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
              className="pointer-events-auto flex items-center justify-between gap-3 chris-glass border border-[#E5E7EB] dark:border-[#1F2937] rounded-2xl px-4 py-3 shadow-lg"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                {iconMap[t.type]}
                <span className="text-sm font-medium text-[#111827] dark:text-[#F9FAFB] truncate">
                  {t.title}
                </span>
              </div>
              <button
                onClick={() => onDismiss(t.id)}
                className="p-1 text-[#6B7280] hover:text-[#111827] dark:hover:text-white cursor-pointer"
                aria-label="Dismiss notification"
              >
                <X className="w-4 h-4" />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
