import React from 'react';

interface GaugeCardProps {
  title: string;
  valuePercent: number;
  color: string;
  centerText: string;
  subText?: React.ReactNode;
}

export function GaugeCard({ title, valuePercent, color, centerText, subText }: GaugeCardProps) {
  const dashArray = `${Math.max(0, Math.min(100, valuePercent)) * 3.267} 326.7`;

  return (
    <div className="card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12, padding: 20 }}>
      <div style={{ position: 'relative', width: 112, height: 112 }}>
        <svg viewBox="0 0 120 120" style={{ transform: 'rotate(-90deg)' }}>
          <circle cx="60" cy="60" r="52" fill="none" stroke="var(--bg-tertiary)" strokeWidth="7" />
          <circle
            cx="60"
            cy="60"
            r="52"
            fill="none"
            stroke={color}
            strokeWidth="7"
            strokeDasharray={dashArray}
            strokeLinecap="round"
            style={{ transition: 'stroke-dasharray 0.4s ease' }}
          />
        </svg>
        <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', textAlign: 'center' }}>
          <div style={{ fontSize: 22, fontWeight: 600, fontFamily: 'var(--font-mono)', fontVariantNumeric: 'tabular-nums', color: 'var(--text-primary)' }}>
            {centerText}
          </div>
        </div>
      </div>
      <div style={{ fontSize: 13, fontWeight: 500, color: 'var(--text-primary)' }}>{title}</div>
      {subText && (
        <div style={{ fontSize: 12, fontFamily: 'var(--font-mono)', fontVariantNumeric: 'tabular-nums', color: 'var(--text-secondary)' }}>
          {subText}
        </div>
      )}
    </div>
  );
}
