import React from 'react';
import { MapPin } from './ChrisIcons';

interface GeoCampusMapProps {
  roomName: string;
  roomX: number;
  roomY: number;
  roomRadiusMeters: number;
  studentX?: number;
  studentY?: number;
  gpsAccuracyMeters?: number;
  distanceMeters?: number;
  isWithinFence?: boolean;
  interactivePinDrop?: boolean;
  onPinDrop?: (x: number, y: number) => void;
  heightClass?: string;
}

export function GeoCampusMap({
  roomName,
  roomX,
  roomY,
  roomRadiusMeters,
  studentX,
  studentY,
  gpsAccuracyMeters = 8,
  distanceMeters,
  isWithinFence = true,
  interactivePinDrop = false,
  onPinDrop,
  heightClass = 'h-64',
}: GeoCampusMapProps) {
  const roomRadiusUnits = Math.max(7, Math.min(26, roomRadiusMeters * 0.42));
  const accuracyUnits = Math.max(3, Math.min(28, gpsAccuracyMeters * 0.42));
  const filterId = React.useId();

  const handleSvgClick = (e: React.MouseEvent<SVGSVGElement>) => {
    if (!interactivePinDrop || !onPinDrop) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.round(((e.clientX - rect.left) / rect.width) * 100);
    const y = Math.round(((e.clientY - rect.top) / rect.height) * 100);
    onPinDrop(Math.max(8, Math.min(92, x)), Math.max(10, Math.min(90, y)));
  };

  return (
    <div
      className={`relative w-full ${heightClass} rounded-2xl overflow-hidden border border-[#E5E7EB] dark:border-[#1F2937] bg-[#EEF2F6] dark:bg-[#0B1220] select-none`}
    >
      <svg
        viewBox="0 0 100 100"
        preserveAspectRatio="xMidYMid slice"
        onClick={handleSvgClick}
        className={`w-full h-full ${interactivePinDrop ? 'cursor-crosshair' : ''}`}
        role="img"
        aria-label={`Chrisland University campus map centered near ${roomName}`}
      >
        <defs>
          <filter id={filterId} x="-15%" y="-15%" width="130%" height="130%">
            <feDropShadow dx="0" dy="0.8" stdDeviation="0.9" floodOpacity="0.14" />
          </filter>
          <pattern id="campusMicroGrid" width="8" height="8" patternUnits="userSpaceOnUse">
            <path
              d="M 8 0 L 0 0 0 8"
              fill="none"
              stroke="currentColor"
              strokeWidth="0.18"
              className="text-slate-300/60 dark:text-slate-700/35"
            />
          </pattern>
        </defs>

        <rect width="100" height="100" fill="url(#campusMicroGrid)" />

        {/* Campus Green Quads & Lawns */}
        <g className="fill-emerald-500/10 dark:fill-emerald-400/10">
          <rect x="6" y="10" width="88" height="80" rx="8" />
          <ellipse cx="48" cy="46" rx="14" ry="8" />
          <circle cx="14" cy="24" r="5" />
          <circle cx="84" cy="40" r="6" />
        </g>

        {/* Campus Tree Canopies */}
        <g className="fill-emerald-600/15 dark:fill-emerald-400/15">
          <circle cx="18" cy="44" r="2.2" />
          <circle cx="21" cy="47" r="1.8" />
          <circle cx="79" cy="24" r="2.5" />
          <circle cx="83" cy="27" r="1.9" />
          <circle cx="38" cy="80" r="2.4" />
          <circle cx="60" cy="82" r="2.1" />
        </g>

        {/* Road Network (Outer Ring & Central Boulevard) */}
        <g fill="none" strokeLinecap="round">
          <path
            d="M 10 15 Q 50 11 90 15 L 90 85 Q 50 89 10 85 Z"
            stroke="currentColor"
            strokeWidth="2.8"
            className="text-white dark:text-slate-800/90"
          />
          <path
            d="M 0 50 Q 48 47 100 51"
            stroke="currentColor"
            strokeWidth="3.6"
            className="text-white dark:text-slate-800"
          />
          <path
            d="M 48 0 Q 49 50 47 100"
            stroke="currentColor"
            strokeWidth="3.2"
            className="text-white dark:text-slate-800"
          />
          <path
            d="M 0 50 Q 48 47 100 51"
            stroke="currentColor"
            strokeWidth="0.35"
            strokeDasharray="2 2"
            className="text-slate-300 dark:text-slate-700"
          />
        </g>

        {/* Architectural Building Footprints */}
        <g filter={`url(#${filterId})`}>
          {/* CONAS Complex */}
          <path
            d="M 23 25 H 42 V 39 H 35 V 34 H 29 V 39 H 23 Z"
            className="fill-white dark:fill-slate-800 stroke-slate-200 dark:stroke-slate-700"
            strokeWidth="0.4"
          />
          {/* ICT Innovation Annex */}
          <rect
            x="55"
            y="22"
            width="17"
            height="14"
            rx="2"
            className="fill-white dark:fill-slate-800 stroke-slate-200 dark:stroke-slate-700"
            strokeWidth="0.4"
          />
          {/* Senate Building */}
          <rect
            x="38"
            y="57"
            width="21"
            height="14"
            rx="2.5"
            className="fill-white dark:fill-slate-800 stroke-slate-200 dark:stroke-slate-700"
            strokeWidth="0.4"
          />
          {/* Central Library & CBT */}
          <rect
            x="66"
            y="59"
            width="18"
            height="15"
            rx="2"
            className="fill-white dark:fill-slate-800 stroke-slate-200 dark:stroke-slate-700"
            strokeWidth="0.4"
          />
          {/* CAMASS */}
          <rect
            x="14"
            y="59"
            width="16"
            height="15"
            rx="2"
            className="fill-white dark:fill-slate-800 stroke-slate-200 dark:stroke-slate-700"
            strokeWidth="0.4"
          />
        </g>

        {/* Building Labels */}
        <g className="fill-slate-500 dark:fill-slate-400 text-[2.6px] font-bold tracking-wider">
          <text x="32.5" y="31.5" textAnchor="middle">CONAS</text>
          <text x="63.5" y="30" textAnchor="middle">ICT LABS</text>
          <text x="48.5" y="65" textAnchor="middle">SENATE</text>
          <text x="75" y="67.5" textAnchor="middle">CBT HALL</text>
          <text x="22" y="67.5" textAnchor="middle">CAMASS</text>
        </g>

        {/* Street Name Labels */}
        <g className="fill-slate-400 dark:fill-slate-500 text-[2.1px] font-medium">
          <text x="74" y="48.5" textAnchor="middle">CONAS Walk</text>
          <text x="45.5" y="20" textAnchor="middle" transform="rotate(-90 45.5 20)">
            Senate Ave
          </text>
        </g>

        {/* Room Geofence Radius Circle */}
        <circle
          cx={roomX}
          cy={roomY}
          r={roomRadiusUnits}
          fill={isWithinFence ? 'rgba(99, 102, 241, 0.14)' : 'rgba(239, 68, 68, 0.12)'}
          stroke={isWithinFence ? '#6366F1' : '#EF4444'}
          strokeWidth="0.75"
          strokeDasharray="2 1.4"
        />

        {/* Distance connector line */}
        {studentX !== undefined && studentY !== undefined && (
          <line
            x1={roomX}
            y1={roomY}
            x2={studentX}
            y2={studentY}
            stroke={isWithinFence ? '#22C55E' : '#EF4444'}
            strokeWidth="0.65"
            strokeDasharray="1.4 1.2"
          />
        )}

        {/* Room Geo-Tag Pin */}
        <g transform={`translate(${roomX}, ${roomY})`}>
          <circle r="3.8" fill="#6366F1" fillOpacity="0.22" />
          <circle r="2" fill="#6366F1" stroke="#FFFFFF" strokeWidth="0.7" />
        </g>

        {/* Student Pulsing Blue Dot & GPS Accuracy Halo */}
        {studentX !== undefined && studentY !== undefined && (
          <g transform={`translate(${studentX}, ${studentY})`}>
            <circle
              r={accuracyUnits}
              fill="rgba(59, 130, 246, 0.15)"
              stroke="#3B82F6"
              strokeWidth="0.45"
              strokeOpacity="0.6"
            />
            <circle
              r="4.2"
              fill="rgba(59, 130, 246, 0.35)"
              className="animate-gps-pulse"
              style={{ transformOrigin: '0px 0px' }}
            />
            <circle r="2.2" fill="#3B82F6" stroke="#FFFFFF" strokeWidth="0.8" />
          </g>
        )}
      </svg>

      {/* Top Left Overlay Label */}
      <div className="absolute top-3 left-3 flex items-center gap-1.5 px-3 py-1.5 rounded-xl chris-glass border border-[#E5E7EB] dark:border-[#1F2937] text-xs font-semibold text-[#111827] dark:text-white shadow-sm">
        <MapPin className="w-3.5 h-3.5 text-[#6366F1] shrink-0" />
        <span className="truncate max-w-[155px]">{roomName}</span>
        <span className="text-[#6B7280] dark:text-[#9CA3AF] font-normal tabular-nums">
          · {roomRadiusMeters}m
        </span>
      </div>

      {/* Top Right Compass Badge */}
      <div
        aria-hidden="true"
        className="absolute top-3 right-3 w-7 h-7 rounded-lg chris-glass border border-[#E5E7EB] dark:border-[#1F2937] flex items-center justify-center text-[10px] font-bold text-[#6B7280] dark:text-[#9CA3AF] shadow-sm"
      >
        N
      </div>

      {/* Bottom Left Scale Indicator */}
      <div className="absolute bottom-3 left-3 hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-lg chris-glass border border-[#E5E7EB]/80 dark:border-[#1F2937] text-[10px] font-mono text-[#6B7280] dark:text-[#9CA3AF]">
        <span className="w-6 h-0.5 bg-current rounded-full" />
        <span>30m</span>
      </div>

      {/* Bottom Right Interactive Hint or Distance Readout */}
      {interactivePinDrop ? (
        <div className="absolute bottom-3 right-3 px-3 py-1.5 rounded-xl bg-[#111827]/85 text-white text-[11px] font-medium backdrop-blur-sm shadow-sm">
          Click map to place room pin
        </div>
      ) : (
        distanceMeters !== undefined && (
          <div
            className={`absolute bottom-3 right-3 px-3 py-1.5 rounded-xl backdrop-blur-md border text-xs font-semibold tabular-nums shadow-sm ${
              isWithinFence
                ? 'bg-[#F0FDF4]/95 text-[#15803D] border-[#BBF7D0] dark:bg-emerald-950/90 dark:text-emerald-300 dark:border-emerald-800'
                : 'bg-[#FEF2F2]/95 text-[#B91C1C] border-[#FECACA] dark:bg-red-950/90 dark:text-red-300 dark:border-red-800'
            }`}
          >
            {distanceMeters}m away · GPS ±{gpsAccuracyMeters}m
          </div>
        )
      )}
    </div>
  );
}
