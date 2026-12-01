import React from 'react';

export interface ChrisIconProps extends React.SVGProps<SVGSVGElement> {
  className?: string;
}

const baseProps = (className = 'w-4 h-4', rest?: React.SVGProps<SVGSVGElement>) => ({
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.85,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  className,
  'aria-hidden': true as const,
  ...rest,
});

export function ChrislandCrestSvg({ className = 'w-6 h-6' }: { className?: string }) {
  return (
    <svg viewBox="0 0 28 28" fill="none" className={className} aria-hidden="true">
      {/* Academic Shield Silhouette */}
      <path
        d="M14 2.75L23 6.25V13.4C23 19.05 19.1 23.65 14 25.25C8.9 23.65 5 19.05 5 13.4V6.25L14 2.75Z"
        fill="#1E1B4B"
        fillOpacity="0.92"
      />
      {/* Subtle architectural chevron & geo-verified core */}
      <path
        d="M9.5 11.2L14 8.5L18.5 11.2"
        stroke="#C7D2FE"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="14" cy="14.2" r="3.4" fill="#818CF8" fillOpacity="0.35" stroke="#FFFFFF" strokeWidth="1.5" />
      <path
        d="M12.5 14.3L13.6 15.4L15.8 13.1"
        stroke="#FFFFFF"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function Home({ className, ...rest }: ChrisIconProps) {
  return (
    <svg {...baseProps(className, rest)}>
      <path
        d="M4.5 10.7L12 4.2L19.5 10.7V19.2C19.5 20.05 18.8 20.75 17.95 20.75H6.05C5.2 20.75 4.5 20.05 4.5 19.2V10.7Z"
        fill="currentColor"
        fillOpacity="0.14"
      />
      <path d="M9.75 20.75V14.5C9.75 13.8 10.3 13.25 11 13.25H13C13.7 13.25 14.25 13.8 14.25 14.5V20.75" />
    </svg>
  );
}

export function QrCode({ className, ...rest }: ChrisIconProps) {
  return (
    <svg {...baseProps(className, rest)}>
      <rect x="3.5" y="3.5" width="7" height="7" rx="1.8" fill="currentColor" fillOpacity="0.15" />
      <rect x="13.5" y="3.5" width="7" height="7" rx="1.8" fill="currentColor" fillOpacity="0.15" />
      <rect x="3.5" y="13.5" width="7" height="7" rx="1.8" fill="currentColor" fillOpacity="0.15" />
      <rect x="6" y="6" width="2" height="2" rx="0.5" fill="currentColor" stroke="none" />
      <rect x="16" y="6" width="2" height="2" rx="0.5" fill="currentColor" stroke="none" />
      <rect x="6" y="16" width="2" height="2" rx="0.5" fill="currentColor" stroke="none" />
      <path d="M14 14H16.5V16.5M20.5 14V16.5H18M14 20.5H17.5V18.5M20.5 20.5H20.51" />
    </svg>
  );
}

export function Clock({ className, ...rest }: ChrisIconProps) {
  return (
    <svg {...baseProps(className, rest)}>
      <circle cx="12" cy="12" r="8.75" fill="currentColor" fillOpacity="0.12" />
      <path d="M12 7.5V12.2L15.2 14.1" />
    </svg>
  );
}

export function BookOpen({ className, ...rest }: ChrisIconProps) {
  return (
    <svg {...baseProps(className, rest)}>
      <path
        d="M12 6.2C10.2 4.9 7.3 4.5 4.2 5.1C3.8 5.2 3.5 5.6 3.5 6V18.2C3.5 18.8 4 19.2 4.6 19.1C7.4 18.6 10.2 19 12 20.2C13.8 19 16.6 18.6 19.4 19.1C20 19.2 20.5 18.8 20.5 18.2V6C20.5 5.6 20.2 5.2 19.8 5.1C16.7 4.5 13.8 4.9 12 6.2Z"
        fill="currentColor"
        fillOpacity="0.13"
      />
      <path d="M12 6.2V20.1" />
    </svg>
  );
}

export function Bell({ className, ...rest }: ChrisIconProps) {
  return (
    <svg {...baseProps(className, rest)}>
      <path
        d="M6.4 10.2C6.4 7.1 8.9 4.5 12 4.5C15.1 4.5 17.6 7.1 17.6 10.2V14.3L19.4 16.7C19.7 17.1 19.4 17.7 18.9 17.7H5.1C4.6 17.7 4.3 17.1 4.6 16.7L6.4 14.3V10.2Z"
        fill="currentColor"
        fillOpacity="0.14"
      />
      <path d="M12 3.2V4.5M9.8 18.2C10.2 19.3 11 20 12 20C13 20 13.8 19.3 14.2 18.2" />
    </svg>
  );
}

export function User({ className, ...rest }: ChrisIconProps) {
  return (
    <svg {...baseProps(className, rest)}>
      <circle cx="12" cy="8.2" r="3.6" fill="currentColor" fillOpacity="0.16" />
      <path
        d="M5.2 19.6C6.1 16.4 8.8 14.6 12 14.6C15.2 14.6 17.9 16.4 18.8 19.6"
        fill="currentColor"
        fillOpacity="0.1"
      />
    </svg>
  );
}

export function UserCheck({ className, ...rest }: ChrisIconProps) {
  return (
    <svg {...baseProps(className, rest)}>
      <circle cx="9.8" cy="8.2" r="3.4" fill="currentColor" fillOpacity="0.16" />
      <path d="M4 19.5C4.8 16.5 7.1 14.8 9.8 14.8C12 14.8 13.9 15.9 15 17.8" />
      <path d="M16.2 12.2L17.8 13.8L21 10.4" />
    </svg>
  );
}

export function UserPlus({ className, ...rest }: ChrisIconProps) {
  return (
    <svg {...baseProps(className, rest)}>
      <circle cx="9.5" cy="8.2" r="3.4" fill="currentColor" fillOpacity="0.16" />
      <path d="M3.8 19.5C4.6 16.5 6.9 14.8 9.5 14.8C11.9 14.8 13.9 16.1 14.9 18.4" />
      <path d="M18.5 9V14.5M15.75 11.75H21.25" />
    </svg>
  );
}

export function Users({ className, ...rest }: ChrisIconProps) {
  return (
    <svg {...baseProps(className, rest)}>
      <circle cx="9" cy="8.5" r="3.2" fill="currentColor" fillOpacity="0.16" />
      <path d="M3.5 19.5C4.3 16.5 6.4 15 9 15C11.6 15 13.7 16.5 14.5 19.5" />
      <path d="M15.4 6C16.9 6.3 18 7.5 18 9.1C18 10.6 17 11.8 15.6 12.1M17.2 15.3C19 15.9 20.2 17.3 20.7 19.5" />
    </svg>
  );
}

export function MapPin({ className, ...rest }: ChrisIconProps) {
  return (
    <svg {...baseProps(className, rest)}>
      <path
        d="M12 21C12 21 18.2 15.2 18.2 10.2C18.2 6.75 15.42 4 12 4C8.58 4 5.8 6.75 5.8 10.2C5.8 15.2 12 21 12 21Z"
        fill="currentColor"
        fillOpacity="0.15"
      />
      <circle cx="12" cy="10.2" r="2.3" fill="currentColor" fillOpacity="0.25" />
    </svg>
  );
}

export function LocateOff({ className, ...rest }: ChrisIconProps) {
  return (
    <svg {...baseProps(className, rest)}>
      <circle cx="12" cy="12" r="6.2" fill="currentColor" fillOpacity="0.1" />
      <path d="M12 3V5.5M12 18.5V21M3 12H5.5M18.5 12H21" />
      <path d="M4.2 4.2L19.8 19.8" />
    </svg>
  );
}

export function Camera({ className, ...rest }: ChrisIconProps) {
  return (
    <svg {...baseProps(className, rest)}>
      <path
        d="M4.5 8.5C4.5 7.65 5.2 7 6.05 7H8.2L9.6 5.1C9.85 4.75 10.25 4.55 10.7 4.55H13.3C13.75 4.55 14.15 4.75 14.4 5.1L15.8 7H17.95C18.8 7 19.5 7.65 19.5 8.5V17.4C19.5 18.25 18.8 18.95 17.95 18.95H6.05C5.2 18.95 4.5 18.25 4.5 17.4V8.5Z"
        fill="currentColor"
        fillOpacity="0.14"
      />
      <circle cx="12" cy="12.8" r="3.2" fill="currentColor" fillOpacity="0.18" />
    </svg>
  );
}

export function CameraOff({ className, ...rest }: ChrisIconProps) {
  return (
    <svg {...baseProps(className, rest)}>
      <path d="M8.8 7H6.05C5.2 7 4.5 7.65 4.5 8.5V17.4C4.5 18.25 5.2 18.95 6.05 18.95H16.5M19.5 15.2V8.5C19.5 7.65 18.8 7 17.95 7H15.8L14.4 5.1C14.15 4.75 13.75 4.55 13.3 4.55H10.9" />
      <path d="M3.8 3.8L20.2 20.2" />
    </svg>
  );
}

export function Check({ className, ...rest }: ChrisIconProps) {
  return (
    <svg {...baseProps(className, rest)}>
      <path d="M5.2 12.6L9.7 17.1L18.8 7.5" />
    </svg>
  );
}

export function CheckCheck({ className, ...rest }: ChrisIconProps) {
  return (
    <svg {...baseProps(className, rest)}>
      <path d="M3.5 12.8L7.3 16.6L15 8.5" />
      <path d="M9.6 16.6L11.2 18.2L20.5 8.5" />
    </svg>
  );
}

export function CheckCircle2({ className, ...rest }: ChrisIconProps) {
  return (
    <svg {...baseProps(className, rest)}>
      <circle cx="12" cy="12" r="9" fill="currentColor" fillOpacity="0.15" />
      <path d="M8.6 12.3L11 14.7L15.8 9.6" />
    </svg>
  );
}

export function X({ className, ...rest }: ChrisIconProps) {
  return (
    <svg {...baseProps(className, rest)}>
      <path d="M6.5 6.5L17.5 17.5M17.5 6.5L6.5 17.5" />
    </svg>
  );
}

export function XCircle({ className, ...rest }: ChrisIconProps) {
  return (
    <svg {...baseProps(className, rest)}>
      <circle cx="12" cy="12" r="9" fill="currentColor" fillOpacity="0.14" />
      <path d="M9.2 9.2L14.8 14.8M14.8 9.2L9.2 14.8" />
    </svg>
  );
}

export function AlertTriangle({ className, ...rest }: ChrisIconProps) {
  return (
    <svg {...baseProps(className, rest)}>
      <path
        d="M10.55 4.45C11.2 3.3 12.8 3.3 13.45 4.45L20.35 16.65C21 17.8 20.15 19.2 18.85 19.2H5.15C3.85 19.2 3 17.8 3.65 16.65L10.55 4.45Z"
        fill="currentColor"
        fillOpacity="0.16"
      />
      <path d="M12 9.2V13.2M12 16.1H12.01" />
    </svg>
  );
}

export function Info({ className, ...rest }: ChrisIconProps) {
  return (
    <svg {...baseProps(className, rest)}>
      <circle cx="12" cy="12" r="9" fill="currentColor" fillOpacity="0.14" />
      <path d="M12 11.2V16M12 8.2H12.01" />
    </svg>
  );
}

export function Radio({ className, ...rest }: ChrisIconProps) {
  return (
    <svg {...baseProps(className, rest)}>
      <circle cx="12" cy="12" r="2.3" fill="currentColor" fillOpacity="0.35" />
      <path d="M8.3 8.3C6.3 10.3 6.3 13.7 8.3 15.7M15.7 8.3C17.7 10.3 17.7 13.7 15.7 15.7" />
      <path d="M5.5 5.5C2 9 2 15 5.5 18.5M18.5 5.5C22 9 22 15 18.5 18.5" />
    </svg>
  );
}

export function Shield({ className, ...rest }: ChrisIconProps) {
  return (
    <svg {...baseProps(className, rest)}>
      <path
        d="M12 3.2L19.5 6.2V12.2C19.5 16.8 16.3 20.5 12 21.8C7.7 20.5 4.5 16.8 4.5 12.2V6.2L12 3.2Z"
        fill="currentColor"
        fillOpacity="0.14"
      />
    </svg>
  );
}

export function ShieldCheck({ className, ...rest }: ChrisIconProps) {
  return (
    <svg {...baseProps(className, rest)}>
      <path
        d="M12 3.2L19.5 6.2V12.2C19.5 16.8 16.3 20.5 12 21.8C7.7 20.5 4.5 16.8 4.5 12.2V6.2L12 3.2Z"
        fill="currentColor"
        fillOpacity="0.15"
      />
      <path d="M9.1 12.3L11.2 14.4L15.4 10" />
    </svg>
  );
}

export function ShieldAlert({ className, ...rest }: ChrisIconProps) {
  return (
    <svg {...baseProps(className, rest)}>
      <path
        d="M12 3.2L19.5 6.2V12.2C19.5 16.8 16.3 20.5 12 21.8C7.7 20.5 4.5 16.8 4.5 12.2V6.2L12 3.2Z"
        fill="currentColor"
        fillOpacity="0.16"
      />
      <path d="M12 8.7V12.7M12 15.7H12.01" />
    </svg>
  );
}

export function Search({ className, ...rest }: ChrisIconProps) {
  return (
    <svg {...baseProps(className, rest)}>
      <circle cx="10.8" cy="10.8" r="6.3" fill="currentColor" fillOpacity="0.1" />
      <path d="M15.6 15.6L20 20" />
    </svg>
  );
}

export function Sun({ className, ...rest }: ChrisIconProps) {
  return (
    <svg {...baseProps(className, rest)}>
      <circle cx="12" cy="12" r="4.1" fill="currentColor" fillOpacity="0.22" />
      <path d="M12 3.2V5M12 19V20.8M3.2 12H5M19 12H20.8M5.8 5.8L7.1 7.1M16.9 16.9L18.2 18.2M18.2 5.8L16.9 7.1M7.1 16.9L5.8 18.2" />
    </svg>
  );
}

export function Moon({ className, ...rest }: ChrisIconProps) {
  return (
    <svg {...baseProps(className, rest)}>
      <path
        d="M19.5 14.3C18.3 14.8 17 15.1 15.6 15.1C10.9 15.1 7.1 11.3 7.1 6.6C7.1 5.4 7.35 4.25 7.8 3.2C4.7 4.4 2.5 7.45 2.5 11.05C2.5 15.75 6.3 19.55 11 19.55C14.75 19.55 17.95 17.15 19.5 14.3Z"
        fill="currentColor"
        fillOpacity="0.18"
      />
    </svg>
  );
}

export function ArrowLeft({ className, ...rest }: ChrisIconProps) {
  return (
    <svg {...baseProps(className, rest)}>
      <path d="M18.5 12H5.5M5.5 12L10.8 6.8M5.5 12L10.8 17.2" />
    </svg>
  );
}

export function ArrowRight({ className, ...rest }: ChrisIconProps) {
  return (
    <svg {...baseProps(className, rest)}>
      <path d="M5.5 12H18.5M18.5 12L13.2 6.8M18.5 12L13.2 17.2" />
    </svg>
  );
}

export function ArrowUpRight({ className, ...rest }: ChrisIconProps) {
  return (
    <svg {...baseProps(className, rest)}>
      <path d="M7 17L17 7M17 7H8.8M17 7V15.2" />
    </svg>
  );
}

export function ChevronRight({ className, ...rest }: ChrisIconProps) {
  return (
    <svg {...baseProps(className, rest)}>
      <path d="M9.2 6.5L14.8 12L9.2 17.5" />
    </svg>
  );
}

export function ChevronDown({ className, ...rest }: ChrisIconProps) {
  return (
    <svg {...baseProps(className, rest)}>
      <path d="M6.5 9.2L12 14.8L17.5 9.2" />
    </svg>
  );
}

export function Plus({ className, ...rest }: ChrisIconProps) {
  return (
    <svg {...baseProps(className, rest)}>
      <path d="M12 5.2V18.8M5.2 12H18.8" />
    </svg>
  );
}

export function Calendar({ className, ...rest }: ChrisIconProps) {
  return (
    <svg {...baseProps(className, rest)}>
      <rect x="4" y="5.5" width="16" height="14.5" rx="2.8" fill="currentColor" fillOpacity="0.12" />
      <path d="M4 10H20M8.5 3.5V6.5M15.5 3.5V6.5" />
      <circle cx="8.5" cy="14" r="0.9" fill="currentColor" stroke="none" />
      <circle cx="12" cy="14" r="0.9" fill="currentColor" stroke="none" />
      <circle cx="15.5" cy="14" r="0.9" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function List({ className, ...rest }: ChrisIconProps) {
  return (
    <svg {...baseProps(className, rest)}>
      <path d="M8.5 7H19.5M8.5 12H19.5M8.5 17H19.5" />
      <circle cx="4.8" cy="7" r="1.1" fill="currentColor" stroke="none" />
      <circle cx="4.8" cy="12" r="1.1" fill="currentColor" stroke="none" />
      <circle cx="4.8" cy="17" r="1.1" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function BarChart3({ className, ...rest }: ChrisIconProps) {
  return (
    <svg {...baseProps(className, rest)}>
      <rect x="4" y="12.5" width="3.8" height="7.5" rx="1.2" fill="currentColor" fillOpacity="0.16" />
      <rect x="10.1" y="7.5" width="3.8" height="12.5" rx="1.2" fill="currentColor" fillOpacity="0.24" />
      <rect x="16.2" y="4.5" width="3.8" height="15.5" rx="1.2" fill="currentColor" fillOpacity="0.16" />
    </svg>
  );
}

export function Building2({ className, ...rest }: ChrisIconProps) {
  return (
    <svg {...baseProps(className, rest)}>
      <path
        d="M5 20V5.5C5 4.7 5.7 4 6.5 4H13.5C14.3 4 15 4.7 15 5.5V20"
        fill="currentColor"
        fillOpacity="0.14"
      />
      <path d="M15 10.5H18.5C19.3 10.5 20 11.2 20 12V20M3 20H21M8.5 8.2H11.5M8.5 11.8H11.5M8.5 15.4H11.5" />
    </svg>
  );
}

export function ClipboardList({ className, ...rest }: ChrisIconProps) {
  return (
    <svg {...baseProps(className, rest)}>
      <rect x="5" y="4.8" width="14" height="15.7" rx="2.5" fill="currentColor" fillOpacity="0.12" />
      <rect x="9" y="3" width="6" height="3.2" rx="1.2" fill="currentColor" fillOpacity="0.22" />
      <path d="M9 11H15M9 14.8H13.5" />
    </svg>
  );
}

export function CloudOff({ className, ...rest }: ChrisIconProps) {
  return (
    <svg {...baseProps(className, rest)}>
      <path
        d="M7.5 17.5H17.2C19.1 17.5 20.6 16 20.6 14.1C20.6 12.3 19.3 10.9 17.5 10.7C17 7.9 14.6 5.9 11.8 6C10.9 6 10.1 6.2 9.4 6.6M5.4 9.7C4.1 10.4 3.3 11.8 3.3 13.4C3.3 15.7 5.1 17.5 7.5 17.5"
        fill="currentColor"
        fillOpacity="0.1"
      />
      <path d="M4 4L20 20" />
    </svg>
  );
}

export function Command({ className, ...rest }: ChrisIconProps) {
  return (
    <svg {...baseProps(className, rest)}>
      <path d="M7.2 9.5H16.8V14.5H7.2V9.5Z" fill="currentColor" fillOpacity="0.14" />
      <path d="M7.2 9.5V6.75C7.2 5.23 5.97 4 4.45 4C2.93 4 1.7 5.23 1.7 6.75C1.7 8.27 2.93 9.5 4.45 9.5H7.2ZM16.8 9.5V6.75C16.8 5.23 18.03 4 19.55 4C21.07 4 22.3 5.23 22.3 6.75C22.3 8.27 21.07 9.5 19.55 9.5H16.8ZM7.2 14.5V17.25C7.2 18.77 5.97 20 4.45 20C2.93 20 1.7 18.77 1.7 17.25C1.7 15.73 2.93 14.5 4.45 14.5H7.2ZM16.8 14.5V17.25C16.8 18.77 18.03 20 19.55 20C21.07 20 22.3 18.77 22.3 17.25C22.3 15.73 21.07 14.5 19.55 14.5H16.8Z" />
    </svg>
  );
}

export function Download({ className, ...rest }: ChrisIconProps) {
  return (
    <svg {...baseProps(className, rest)}>
      <path d="M12 4.5V14.8M12 14.8L8.2 11M12 14.8L15.8 11" />
      <path d="M4.8 16.8V18.2C4.8 19.05 5.5 19.75 6.35 19.75H17.65C18.5 19.75 19.2 19.05 19.2 18.2V16.8" />
    </svg>
  );
}

export function Eye({ className, ...rest }: ChrisIconProps) {
  return (
    <svg {...baseProps(className, rest)}>
      <path
        d="M2.8 12C4.7 8.1 8.1 6 12 6C15.9 6 19.3 8.1 21.2 12C19.3 15.9 15.9 18 12 18C8.1 18 4.7 15.9 2.8 12Z"
        fill="currentColor"
        fillOpacity="0.12"
      />
      <circle cx="12" cy="12" r="2.7" fill="currentColor" fillOpacity="0.22" />
    </svg>
  );
}

export function EyeOff({ className, ...rest }: ChrisIconProps) {
  return (
    <svg {...baseProps(className, rest)}>
      <path d="M10.3 6.2C10.85 6.07 11.42 6 12 6C15.9 6 19.3 8.1 21.2 12C20.5 13.45 19.5 14.7 18.3 15.7M6.3 8.2C4.9 9.2 3.7 10.5 2.8 12C4.7 15.9 8.1 18 12 18C13.3 18 14.6 17.75 15.7 17.3" />
      <path d="M3.8 3.8L20.2 20.2" />
    </svg>
  );
}

export function FileText({ className, ...rest }: ChrisIconProps) {
  return (
    <svg {...baseProps(className, rest)}>
      <path
        d="M6.2 3.5H14L18.5 8V19.2C18.5 19.9 17.9 20.5 17.2 20.5H6.2C5.5 20.5 4.9 19.9 4.9 19.2V4.8C4.9 4.1 5.5 3.5 6.2 3.5Z"
        fill="currentColor"
        fillOpacity="0.12"
      />
      <path d="M13.5 3.5V8.5H18.5M8.5 12.5H15M8.5 15.8H13" />
    </svg>
  );
}

export function Layers({ className, ...rest }: ChrisIconProps) {
  return (
    <svg {...baseProps(className, rest)}>
      <path d="M12 3.8L20 8L12 12.2L4 8L12 3.8Z" fill="currentColor" fillOpacity="0.18" />
      <path d="M4 12L12 16.2L20 12M4 16L12 20.2L20 16" />
    </svg>
  );
}

export function Link2({ className, ...rest }: ChrisIconProps) {
  return (
    <svg {...baseProps(className, rest)}>
      <path d="M9.5 15.5H7.2C5.1 15.5 3.5 13.9 3.5 11.8C3.5 9.7 5.1 8.1 7.2 8.1H9.5M14.5 8.1H16.8C18.9 8.1 20.5 9.7 20.5 11.8C20.5 13.9 18.9 15.5 16.8 15.5H14.5M8.5 11.8H15.5" />
    </svg>
  );
}

export function Loader2({ className, ...rest }: ChrisIconProps) {
  return (
    <svg {...baseProps(className, rest)}>
      <circle cx="12" cy="12" r="8.5" strokeOpacity="0.22" />
      <path d="M12 3.5C16.69 3.5 20.5 7.31 20.5 12" />
    </svg>
  );
}

export function Lock({ className, ...rest }: ChrisIconProps) {
  return (
    <svg {...baseProps(className, rest)}>
      <rect x="4.8" y="10.2" width="14.4" height="10" rx="2.6" fill="currentColor" fillOpacity="0.15" />
      <path d="M7.8 10.2V7.6C7.8 5.25 9.68 3.4 12 3.4C14.32 3.4 16.2 5.25 16.2 7.6V10.2" />
      <circle cx="12" cy="15.2" r="1.2" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function LogOut({ className, ...rest }: ChrisIconProps) {
  return (
    <svg {...baseProps(className, rest)}>
      <path d="M10.5 4.2H6.5C5.4 4.2 4.5 5.1 4.5 6.2V17.8C4.5 18.9 5.4 19.8 6.5 19.8H10.5" />
      <path d="M15.2 8.2L19.5 12L15.2 15.8M19.5 12H9.2" />
    </svg>
  );
}

export function Maximize2({ className, ...rest }: ChrisIconProps) {
  return (
    <svg {...baseProps(className, rest)}>
      <path d="M14.5 4.5H19.5V9.5M9.5 19.5H4.5V14.5M19.5 4.5L13.8 10.2M4.5 19.5L10.2 13.8" />
    </svg>
  );
}

export function Minimize2({ className, ...rest }: ChrisIconProps) {
  return (
    <svg {...baseProps(className, rest)}>
      <path d="M14.2 9.8H19.2M14.2 9.8V4.8M19.2 4.8L14.2 9.8M9.8 14.2H4.8M9.8 14.2V19.2M4.8 19.2L9.8 14.2" />
    </svg>
  );
}

export function Printer({ className, ...rest }: ChrisIconProps) {
  return (
    <svg {...baseProps(className, rest)}>
      <path d="M7.2 8.5V4.2H16.8V8.5" />
      <rect x="3.8" y="8.5" width="16.4" height="8" rx="2" fill="currentColor" fillOpacity="0.14" />
      <rect x="7.2" y="13.8" width="9.6" height="6" rx="1" fill="currentColor" fillOpacity="0.18" />
    </svg>
  );
}

export function RefreshCw({ className, ...rest }: ChrisIconProps) {
  return (
    <svg {...baseProps(className, rest)}>
      <path d="M19.5 9.2C18.4 6 15.4 3.8 12 3.8C7.6 3.8 4 7.4 4 11.8M4.5 14.8C5.6 18 8.6 20.2 12 20.2C16.4 20.2 20 16.6 20 12.2" />
      <path d="M19.8 4.8V9.4H15.2M4.2 19.2V14.6H8.8" />
    </svg>
  );
}

export function RotateCcw({ className, ...rest }: ChrisIconProps) {
  return (
    <svg {...baseProps(className, rest)}>
      <path d="M4.5 9.8C5.6 6.3 8.8 3.9 12.5 4C17 4.1 20.5 7.9 20.4 12.4C20.3 16.8 16.7 20.2 12.3 20.2C9 20.2 6.1 18.2 4.9 15.3" />
      <path d="M4.2 5V10H9.2" />
    </svg>
  );
}

export function Save({ className, ...rest }: ChrisIconProps) {
  return (
    <svg {...baseProps(className, rest)}>
      <path
        d="M5.2 4H16.2L19.8 7.6V18.6C19.8 19.4 19.1 20.1 18.3 20.1H5.7C4.9 20.1 4.2 19.4 4.2 18.6V5.5C4.2 4.7 4.9 4 5.2 4Z"
        fill="currentColor"
        fillOpacity="0.13"
      />
      <path d="M8 4V9H14.8V4M8 20.1V13.8H16V20.1" />
    </svg>
  );
}

export function Settings({ className, ...rest }: ChrisIconProps) {
  return (
    <svg {...baseProps(className, rest)}>
      <circle cx="12" cy="12" r="3" fill="currentColor" fillOpacity="0.2" />
      <path d="M12 3.4V5.2M12 18.8V20.6M3.4 12H5.2M18.8 12H20.6M5.9 5.9L7.2 7.2M16.8 16.8L18.1 18.1M18.1 5.9L16.8 7.2M7.2 16.8L5.9 18.1" />
      <circle cx="12" cy="12" r="6.8" strokeDasharray="3 2.5" />
    </svg>
  );
}

export function SlidersHorizontal({ className, ...rest }: ChrisIconProps) {
  return (
    <svg {...baseProps(className, rest)}>
      <path d="M4 7.5H20M4 16.5H20" />
      <circle cx="9" cy="7.5" r="2.3" fill="currentColor" fillOpacity="0.22" />
      <circle cx="15.5" cy="16.5" r="2.3" fill="currentColor" fillOpacity="0.22" />
    </svg>
  );
}

export function Smartphone({ className, ...rest }: ChrisIconProps) {
  return (
    <svg {...baseProps(className, rest)}>
      <rect x="6.5" y="3" width="11" height="18" rx="2.4" fill="currentColor" fillOpacity="0.13" />
      <path d="M10.5 17.8H13.5" />
    </svg>
  );
}

export function Wifi({ className, ...rest }: ChrisIconProps) {
  return (
    <svg {...baseProps(className, rest)}>
      <path d="M3.5 9.2C8.3 5.1 15.7 5.1 20.5 9.2M6.8 12.8C9.8 10.2 14.2 10.2 17.2 12.8M10 16.2C11.2 15.2 12.8 15.2 14 16.2" />
      <circle cx="12" cy="19.2" r="1.1" fill="currentColor" stroke="none" />
    </svg>
  );
}
