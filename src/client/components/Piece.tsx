import { LEVELS } from '../../shared/engine';
import { hexPoints } from './hex';

/** A honey piece, drawn around 0,0. Use inside an <svg>. */
export const Piece = ({ level, size = 20 }: { level: number; size?: number }) => {
  const l = LEVELS[level];
  if (!l) return null;
  return (
    <>
      <polygon points={hexPoints(size)} fill={l.fill} stroke={l.edge} strokeWidth={2.5} />
      <polygon points={hexPoints(size * 0.55)} fill="none" stroke={l.edge} strokeWidth={1.5} opacity={0.55} />
      <text y={size * 0.3} textAnchor="middle" fontSize={size * 0.8} fontWeight={700} fill={l.edge}>
        {level + 1}
      </text>
    </>
  );
};

/** Small standalone icon (tray, ladder). A negative level draws an empty slot. */
export const PieceIcon = ({ level, className }: { level: number; className?: string }) => (
  <svg viewBox="-24 -24 48 48" className={className} role="img" aria-label={LEVELS[level]?.name ?? 'Empty'}>
    {level >= 0 ? (
      <Piece level={level} />
    ) : (
      <polygon points={hexPoints(20)} fill="none" stroke="#5a4428" strokeDasharray="4 3" strokeWidth={2} />
    )}
  </svg>
);
