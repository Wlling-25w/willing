import type { ReactElement } from 'react';

export interface NeonLogoProps {
  /** 图片地址；设置后替代文字作为霓虹形状来源 */
  src?: string;
  text?: string;
  fontFamily?: string;
  fontWeight?: number;
  scale?: number;
  baseColor?: string;
  colors?: string[];
  heat?: number;
  radius?: number;
  softness?: number;
  swell?: number;
  idle?: 'drift' | 'lit' | 'none';
  speed?: number;
  igniteOnClick?: boolean;
  interactive?: boolean;
  intro?: boolean;
  opacity?: number;
  dpr?: number;
  className?: string;
}

declare function NeonLogo(props: NeonLogoProps): ReactElement;

export default NeonLogo;
