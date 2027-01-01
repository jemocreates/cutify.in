import React, { useRef, useState } from 'react';
import { QuadPoints } from '../types';
import { clamp01, lerpPoint } from '../utils/geometry';

interface InteractiveCropOverlayProps {
  imageUrl: string;
  corners: QuadPoints;
  showSpine: boolean;
  spineX: number;
  onChangeCorners: (corners: QuadPoints) => void;
  onChangeSpineX: (spineX: number) => void;
}

export const InteractiveCropOverlay: React.FC<InteractiveCropOverlayProps> = ({
  imageUrl,
  corners,
  showSpine,
  spineX,
  onChangeCorners,
  onChangeSpineX,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [dragging, setDragging] = useState<'spine' | number | null>(null);

  const getNormalizedCoords = (e: React.PointerEvent) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0 || rect.height === 0) return null;
    return {
      x: clamp01((e.clientX - rect.left) / rect.width),
      y: clamp01((e.clientY - rect.top) / rect.height),
    };
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (dragging === null) return;
    const pt = getNormalizedCoords(e);
    if (!pt) return;

    if (dragging === 'spine') {
      // Map X relative to top/bottom quad edge span
      const topLeftX = corners[0].x;
      const topRightX = corners[1].x;
      const span = Math.max(0.1, topRightX - topLeftX);
      const ratio = Math.max(0.2, Math.min(0.8, (pt.x - topLeftX) / span));
      onChangeSpineX(Number(ratio.toFixed(3)));
      return;
    }

    const next = corners.map((c, idx) => (idx === dragging ? pt : c)) as QuadPoints;
    onChangeCorners(next);
  };

  const handlePointerUp = () => setDragging(null);

  const polyPoints = corners.map((c) => `${c.x * 100},${c.y * 100}`).join(' ');
  const spineTop = lerpPoint(corners[0], corners[1], spineX);
  const spineBot = lerpPoint(corners[3], corners[2], spineX);

  return (
    <div className="flex w-full justify-center rounded-2xl bg-[#0A0A0A]">
      <div
        ref={containerRef}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onPointerLeave={handlePointerUp}
        className="relative inline-block max-w-full select-none overflow-hidden touch-none"
      >
        <img
          src={imageUrl}
          alt="Original scan crop preview"
          draggable={false}
          className="block max-h-[540px] w-auto max-w-full"
        />

        {/* SVG polygon mask & edges */}
        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-0 h-full w-full"
        >
          <defs>
            <mask id="crop-hole-mask">
              <rect x="0" y="0" width="100" height="100" fill="white" />
              <polygon points={polyPoints} fill="black" />
            </mask>
          </defs>
          <rect
            x="0"
            y="0"
            width="100"
            height="100"
            fill="rgba(0,0,0,0.48)"
            mask="url(#crop-hole-mask)"
          />
          <polygon
            points={polyPoints}
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="0.65"
            vectorEffect="non-scaling-stroke"
          />
          {showSpine && (
            <line
              x1={spineTop.x * 100}
              y1={spineTop.y * 100}
              x2={spineBot.x * 100}
              y2={spineBot.y * 100}
              stroke="#D4D4D4"
              strokeWidth="0.7"
              strokeDasharray="2,1.5"
              vectorEffect="non-scaling-stroke"
            />
          )}
        </svg>

        {/* Corner Drag Handles */}
        {corners.map((c, idx) => (
          <button
            key={idx}
            type="button"
            aria-label={`Crop corner ${idx + 1}`}
            onPointerDown={(e) => {
              e.preventDefault();
              (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
              setDragging(idx);
            }}
            style={{ left: `${c.x * 100}%`, top: `${c.y * 100}%` }}
            className="absolute z-10 h-7 w-7 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-theme-accent shadow-md transition-transform hover:scale-110 active:scale-125"
          />
        ))}

        {/* Spine Split Drag Handle */}
        {showSpine && (
          <button
            type="button"
            aria-label="Book spine split line"
            onPointerDown={(e) => {
              e.preventDefault();
              (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
              setDragging('spine');
            }}
            style={{
              left: `${((spineTop.x + spineBot.x) / 2) * 100}%`,
              top: `${((spineTop.y + spineBot.y) / 2) * 100}%`,
            }}
            className="absolute z-10 flex h-8 w-8 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-[#0A0A0A] bg-white text-[10px] font-bold text-[#0A0A0A] shadow-md"
          >
            ||
          </button>
        )}
      </div>
    </div>
  );
};
