import type { SVGProps } from 'react';

export type BrandIconName =
  | 'i-check'
  | 'i-cross'
  | 'i-warn'
  | 'i-info'
  | 'i-search'
  | 'i-x'
  | 'i-tick'
  | 'i-chevron'
  | 'i-arrow-up'
  | 'i-copy'
  | 'i-down'
  | 'i-upload'
  | 'i-retry'
  | 'i-play'
  | 'i-stop'
  | 'i-sliders'
  | 'i-layers'
  | 'i-lock'
  | 'i-thumb-up'
  | 'i-eye'
  | 'i-trash'
  | 'i-plus'
  | 'i-spark'
  | 'i-cube'
  | 'i-camera'
  | 'i-gizmo'
  | 'i-wireframe'
  | 'i-glaze'
  | 'i-keyframe'
  | 'i-sun-light'
  | 'i-viewport'
  | 'i-code';

export interface IconProps extends SVGProps<SVGSVGElement> {
  name: BrandIconName;
  size?: number;
}

export function Icon({ name, size = 20, className, ...rest }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      aria-hidden="true"
      className={className}
      {...rest}
    >
      <use href={`#${name}`} />
    </svg>
  );
}
