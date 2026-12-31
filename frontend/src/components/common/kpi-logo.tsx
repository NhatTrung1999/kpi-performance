/** Logo KPI (cột biểu đồ + mũi tên đi lên, theo thiết kế). Cỡ và nền do class của nơi dùng quyết định (login.css, app-frame.css). */
export function KpiLogo({ className }: { className?: string }) {
  return (
    <span className={className} aria-hidden="true">
      <svg viewBox="0 0 40 40" fill="#fff">
        <rect x="5" y="24" width="7.6" height="11" rx="1.8" />
        <rect x="15.6" y="17" width="7.6" height="18" rx="1.8" />
        <path d="M26.2 14.8V33.2Q26.2 35 28 35H32Q33.8 35 33.8 33.2V11.6L35.6 13.3Q36.4 13.9 36.4 12.9V5.6Q36.4 4.6 35.4 4.6H28.2Q27.2 4.7 27.9 5.4L29.6 7.1L22.9 13.2Q22 14.4 23.6 14.2Z" />
      </svg>
    </span>
  );
}
