import React, { useMemo } from 'react';

function hashString(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function DynamicQRCode({
  token,
  size = 220,
}: {
  token: string;
  size?: number;
}) {
  const gridSize = 21;

  const matrix = useMemo(() => {
    const cells: boolean[][] = Array.from({ length: gridSize }, () =>
      Array(gridSize).fill(false)
    );

    const drawFinder = (startR: number, startC: number) => {
      for (let r = 0; r < 7; r++) {
        for (let c = 0; c < 7; c++) {
          const isBorder = r === 0 || r === 6 || c === 0 || c === 6;
          const isInner = r >= 2 && r <= 4 && c >= 2 && c <= 4;
          cells[startR + r][startC + c] = isBorder || isInner;
        }
      }
    };

    drawFinder(0, 0);
    drawFinder(0, gridSize - 7);
    drawFinder(gridSize - 7, 0);

    // Timing patterns
    for (let i = 8; i < gridSize - 8; i++) {
      cells[6][i] = i % 2 === 0;
      cells[i][6] = i % 2 === 0;
    }

    // Deterministic data payload from token
    let seed = hashString(token);
    for (let r = 0; r < gridSize; r++) {
      for (let c = 0; c < gridSize; c++) {
        const inTopLeft = r < 8 && c < 8;
        const inTopRight = r < 8 && c >= gridSize - 8;
        const inBottomLeft = r >= gridSize - 8 && c < 8;
        const isTiming = r === 6 || c === 6;
        if (inTopLeft || inTopRight || inBottomLeft || isTiming) continue;

        seed = (seed * 1664525 + 1013904223) >>> 0;
        cells[r][c] = (seed & 1) === 1;
      }
    }

    return cells;
  }, [token]);

  const isFinderCenter = (r: number, c: number) =>
    (r >= 2 && r <= 4 && c >= 2 && c <= 4) ||
    (r >= 2 && r <= 4 && c >= gridSize - 5 && c <= gridSize - 3) ||
    (r >= gridSize - 5 && r <= gridSize - 3 && c >= 2 && c <= 4);

  return (
    <div
      className="relative inline-flex items-center justify-center p-4 bg-white rounded-3xl border border-[#E5E7EB] shadow-[0_14px_34px_-16px_rgba(99,102,241,0.35)] ring-1 ring-black/5"
      style={{ width: size, height: size }}
    >
      <svg
        viewBox={`0 0 ${gridSize} ${gridSize}`}
        className="w-full h-full"
        shapeRendering="geometricPrecision"
        role="img"
        aria-label={`Dynamic attendance QR code ${token}`}
      >
        <rect width={gridSize} height={gridSize} fill="#FFFFFF" />
        {matrix.map((row, r) =>
          row.map((filled, c) =>
            filled ? (
              <rect
                key={`${r}-${c}`}
                x={c + 0.06}
                y={r + 0.06}
                width={0.88}
                height={0.88}
                rx={0.22}
                fill={isFinderCenter(r, c) ? '#6366F1' : '#111827'}
              />
            ) : null
          )
        )}
      </svg>
    </div>
  );
}
