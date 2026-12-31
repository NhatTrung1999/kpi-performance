import type { CSSProperties } from 'react';

/** Màu lấy từ biến `--af-*` (layouts/app-frame.css) nên giao diện tối chỉ cần đổi biến. */
const stop = (color: string): CSSProperties => ({ stopColor: `var(--af-${color})` });

/** Nền tranh của mọi trang bên trong (từ thiết kế trang Đề xuất KPI): quầng sáng, vòng tròn và sóng. Chỉ để trang trí, phủ cả sau thanh menu. */
export function PageScene() {
  return (
    <svg className="af-scene" viewBox="0 0 1920 1080" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <linearGradient id="af-bg" x1="0" y1="0" x2=".3" y2="1">
          <stop offset="0" style={stop('bg-0')} />
          <stop offset="1" style={stop('bg-1')} />
        </linearGradient>
        <radialGradient id="af-glow" gradientUnits="userSpaceOnUse" cx="960" cy="-20" r="760">
          <stop offset="0" style={stop('glow')} stopOpacity=".95" />
          <stop offset=".5" style={stop('glow')} stopOpacity=".42" />
          <stop offset="1" style={stop('glow')} stopOpacity="0" />
        </radialGradient>
        <linearGradient id="af-ring-a" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" style={stop('ring-1')} stopOpacity=".75" />
          <stop offset="1" style={stop('ring-1')} stopOpacity=".08" />
        </linearGradient>
        <linearGradient id="af-ring-b" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" style={stop('ring-2')} stopOpacity=".6" />
          <stop offset="1" style={stop('ring-2')} stopOpacity=".05" />
        </linearGradient>
        <linearGradient id="af-wave-a" x1="0" y1="0" x2="1" y2=".6">
          <stop offset="0" style={stop('wave-1')} stopOpacity=".95" />
          <stop offset="1" style={stop('wave-1')} stopOpacity=".4" />
        </linearGradient>
        <linearGradient id="af-wave-b" x1="0" y1="0" x2="1" y2=".4">
          <stop offset="0" style={stop('wave-2')} stopOpacity=".95" />
          <stop offset="1" style={stop('wave-2')} stopOpacity=".35" />
        </linearGradient>
        <linearGradient id="af-wave-c" x1="0" y1="0" x2=".8" y2="1">
          <stop offset="0" style={stop('wave-1')} stopOpacity=".15" />
          <stop offset="1" style={stop('wave-1')} stopOpacity=".85" />
        </linearGradient>
        <linearGradient id="af-wave-d" x1="0" y1="0" x2=".8" y2="1">
          <stop offset="0" style={stop('wave-2')} stopOpacity=".1" />
          <stop offset="1" style={stop('wave-2')} stopOpacity=".75" />
        </linearGradient>
        <linearGradient id="af-sheen" x1="0" y1="0" x2=".4" y2="1">
          <stop offset="0" style={stop('light')} stopOpacity=".36" />
          <stop offset="1" style={stop('light')} stopOpacity=".02" />
        </linearGradient>
        {/* Mờ dần hai đầu dải sáng: trên các trang có kính mờ phía trước, hai cạnh đứng của hình sẽ lộ ra. */}
        <linearGradient id="af-fade">
          <stop offset="0" stopColor="#fff" stopOpacity="0" />
          <stop offset=".22" stopColor="#fff" />
          <stop offset=".78" stopColor="#fff" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <mask id="af-sheen-mask" maskContentUnits="objectBoundingBox">
          <rect width="1" height="1" fill="url(#af-fade)" />
        </mask>
      </defs>
      <rect width="1920" height="1080" fill="url(#af-bg)" />
      <rect width="1920" height="1080" fill="url(#af-glow)" />
      <circle cx="1010" cy="-190" r="507" fill="url(#af-ring-a)" />
      <circle cx="1060" cy="-210" r="384" fill="url(#af-ring-b)" />
      <path d="M430 270C640 130 900 116 1130 186C1260 226 1400 240 1560 190V420H430Z" fill="url(#af-sheen)" mask="url(#af-sheen-mask)" />
      <path d="M360 262C610 110 860 104 1100 170M1060 212C1190 262 1330 254 1470 196C1580 150 1660 108 1760 96" fill="none" style={{ stroke: 'var(--af-scene-line)' }} strokeWidth="1.3" />
      <path d="M0 786C160 742 330 800 500 922C640 1018 800 1050 980 1080H0Z" fill="url(#af-wave-a)" />
      <path d="M0 944C130 886 300 922 470 990C620 1046 730 1066 850 1080H0Z" fill="url(#af-wave-b)" />
      <path d="M1200 1080C1500 1050 1740 960 1920 830V1080Z" fill="url(#af-wave-c)" />
      <path d="M1570 1080C1720 1010 1840 940 1920 880V1080Z" fill="url(#af-wave-d)" />
    </svg>
  );
}
