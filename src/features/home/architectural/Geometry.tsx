import { Geometry as BaseGeometry } from '@/components/brand/Geometry';

/** Homepage variant: positioned by home.css (`.nh-geometry`). */
export function Geometry({ className = '' }: { className?: string }) {
  return <BaseGeometry className={`nh-geometry ${className}`} />;
}
