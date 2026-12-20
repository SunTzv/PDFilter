import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';

const SIZES = {
  sm: { height: 34, fontSize: '0.78rem', paddingX: 10 },
  md: { height: 40, fontSize: '0.82rem', paddingX: 12 },
  lg: { height: 46, fontSize: '0.9rem', paddingX: 14 },
};

const RubberSegment = ({
  items = [],
  value: controlledValue,
  defaultValue,
  onChange,
  trackColor = '#1c1c1e',
  thumbColor = '#fafafa',
  textColor = '#fafafa',
  activeTextColor = '#18181b',
  size = 'md',
  radius = 13,
  inset = 4,
  equalSlots = true,
  stretch = 100,
  squash = 3,
  speed = 1,
  glide = 75,
  draggable = true,
}) => {
  const isControlled = controlledValue !== undefined;
  const initialIndex = (() => {
    const target = isControlled ? controlledValue : defaultValue;
    if (target === undefined || target === null) return -1;
    return items.indexOf(target);
  })();

  const [internalIndex, setInternalIndex] = useState(initialIndex);
  const activeIndex = isControlled ? items.indexOf(controlledValue) : internalIndex;

  const trackRef = useRef(null);
  const btnRefs = useRef([]);
  const [thumbStyle, setThumbStyle] = useState({ left: inset, width: 0, visible: false });
  const [stretchPx, setStretchPx] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  const sizeCfg = SIZES[size] || SIZES.md;
  const durationMs = Math.max(120, Math.round((glide / 100) * 320 / Math.max(0.25, speed)));

  const measureSlot = (idx) => {
    const track = trackRef.current;
    const btn = btnRefs.current[idx];
    if (!track || !btn) return null;
    const tr = track.getBoundingClientRect();
    const br = btn.getBoundingClientRect();
    return { left: br.left - tr.left, width: br.width };
  };

  useLayoutEffect(() => {
    if (activeIndex < 0) {
      setThumbStyle((prev) => ({ ...prev, visible: false }));
      return;
    }
    const m = measureSlot(activeIndex);
    if (m) {
      setThumbStyle({ left: m.left, width: m.width, visible: true });
    }
  }, [activeIndex, items.length]);

  useEffect(() => {
    const onResize = () => {
      if (activeIndex < 0) return;
      const m = measureSlot(activeIndex);
      if (m) setThumbStyle({ left: m.left, width: m.width, visible: true });
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [activeIndex]);

  const selectIndex = (idx) => {
    const prevIdx = activeIndex;
    if (idx !== prevIdx && prevIdx >= 0 && idx >= 0) {
      const dist = Math.abs(idx - prevIdx);
      const boost = Math.min(18, (stretch / 100) * 6 * dist);
      setStretchPx(boost);
      window.setTimeout(() => setStretchPx(0), Math.round(durationMs * 0.55));
    }
    if (!isControlled) setInternalIndex(idx);
    if (onChange) onChange(items[idx], idx);
  };

  const findNearestIndex = (clientX) => {
    let bestIdx = 0;
    let bestDist = Infinity;
    btnRefs.current.forEach((btn, idx) => {
      if (!btn) return;
      const r = btn.getBoundingClientRect();
      const center = r.left + r.width / 2;
      const d = Math.abs(clientX - center);
      if (d < bestDist) {
        bestDist = d;
        bestIdx = idx;
      }
    });
    return bestIdx;
  };

  const handlePointerDown = (e) => {
    if (!draggable) return;
    setIsDragging(true);
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };

  const handlePointerMove = (e) => {
    if (!draggable || !isDragging) return;
    const idx = findNearestIndex(e.clientX);
    if (idx !== activeIndex) {
      selectIndex(idx);
    }
  };

  const handlePointerUp = () => {
    if (isDragging) setIsDragging(false);
  };

  const scaleY = stretchPx > 0 ? Math.max(0.86, 1 - (squash / 100) * 1.4) : 1;

  return (
    <div
      ref={trackRef}
      className="rubber-segment-track"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      style={{
        backgroundColor: trackColor,
        borderRadius: `${radius}px`,
        padding: `${inset}px`,
        height: `${sizeCfg.height}px`,
        gridTemplateColumns: equalSlots ? `repeat(${items.length}, 1fr)` : undefined,
        display: equalSlots ? 'grid' : 'inline-flex',
      }}
    >
      {thumbStyle.visible && (
        <div
          className="rubber-segment-thumb"
          style={{
            backgroundColor: thumbColor,
            borderRadius: `${Math.max(0, radius - inset)}px`,
            top: `${inset}px`,
            bottom: `${inset}px`,
            left: `${thumbStyle.left - stretchPx / 2}px`,
            width: `${thumbStyle.width + stretchPx}px`,
            transform: `scaleY(${scaleY})`,
            transition: `left ${durationMs}ms cubic-bezier(0.22, 1, 0.36, 1), width ${durationMs}ms cubic-bezier(0.22, 1, 0.36, 1), transform ${Math.round(durationMs * 0.6)}ms ease`,
          }}
        />
      )}
      {items.map((item, idx) => {
        const isActive = idx === activeIndex;
        return (
          <button
            key={item}
            ref={(el) => (btnRefs.current[idx] = el)}
            type="button"
            className="rubber-segment-btn"
            onClick={() => selectIndex(idx)}
            style={{
              color: isActive ? activeTextColor : textColor,
              fontSize: sizeCfg.fontSize,
              padding: `0 ${sizeCfg.paddingX}px`,
              opacity: isActive ? 1 : 0.72,
              transition: `color ${durationMs}ms ease, opacity ${durationMs}ms ease`,
            }}
          >
            {item}
          </button>
        );
      })}
    </div>
  );
};

export default RubberSegment;
