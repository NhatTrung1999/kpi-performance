import type { CSSProperties } from "react";
import laptop from "@/assets/login-laptop.webp";

/** Màu lấy từ biến `--lp-*` (login.css) nên giao diện tối chỉ cần đổi biến. */
const stop = (color: string): CSSProperties => ({ stopColor: `var(--lp-${color})` });

/** Nền trang đăng nhập (từ thiết kế): quầng sáng, vòng tròn, cột, mũi tên, mặt bàn, sóng và hình laptop. Chỉ để trang trí. */
export function LoginScene() {
  return (
    <div className="lp-scene" aria-hidden="true">
      <svg viewBox="0 0 1672 941" preserveAspectRatio="none">
        <defs>
          <linearGradient id="lp-bg" x1="0" y1="0" x2=".55" y2="1">
            <stop offset="0" style={stop("bg-0")} />
            <stop offset="1" style={stop("bg-1")} />
          </linearGradient>
          <radialGradient id="lp-glow" gradientUnits="userSpaceOnUse" cx="830" cy="190" r="560">
            <stop offset="0" style={stop("glow")} stopOpacity=".72" />
            <stop offset=".45" style={stop("glow")} stopOpacity=".42" />
            <stop offset="1" style={stop("glow")} stopOpacity="0" />
          </radialGradient>
          <linearGradient id="lp-ring-a" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" style={stop("ring-1")} stopOpacity=".95" />
            <stop offset="1" style={stop("ring-1")} stopOpacity=".12" />
          </linearGradient>
          <linearGradient id="lp-ring-b" x1=".3" y1="0" x2=".6" y2="1">
            <stop offset="0" style={stop("ring-2")} stopOpacity=".95" />
            <stop offset="1" style={stop("ring-2")} stopOpacity=".16" />
          </linearGradient>
          <linearGradient id="lp-ring-c" x1="0" y1="0" x2=".9" y2=".6">
            <stop offset="0" style={stop("light")} stopOpacity=".34" />
            <stop offset="1" style={stop("ring-3")} stopOpacity=".1" />
          </linearGradient>
          <linearGradient id="lp-arrow" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" style={stop("light")} stopOpacity=".72" />
            <stop offset=".5" style={stop("light")} stopOpacity=".34" />
            <stop offset="1" style={stop("light")} stopOpacity="0" />
          </linearGradient>
          <linearGradient id="lp-desk" gradientUnits="userSpaceOnUse" x1="700" y1="495" x2="760" y2="860">
            <stop offset="0" style={stop("desk-1")} />
            <stop offset="1" style={stop("desk-2")} />
          </linearGradient>
          <linearGradient id="lp-wave-a" x1="0" y1="0" x2="1" y2=".35">
            <stop offset="0" style={stop("wave-1")} />
            <stop offset=".6" style={stop("wave-1")} stopOpacity=".75" />
            <stop offset="1" style={stop("wave-1")} stopOpacity="0" />
          </linearGradient>
          <linearGradient id="lp-wave-b" x1="0" y1="0" x2=".85" y2=".75">
            <stop offset="0" style={stop("wave-2")} />
            <stop offset=".45" style={stop("wave-2")} stopOpacity=".9" />
            <stop offset="1" style={stop("wave-2")} stopOpacity="0" />
          </linearGradient>
          <linearGradient id="lp-fade" x1="0" y1="0" x2="0" y2="1">
            <stop offset=".25" style={stop("bg-1")} stopOpacity="0" />
            <stop offset="1" style={stop("bg-1")} stopOpacity=".62" />
          </linearGradient>
          <linearGradient id="lp-column" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" style={stop("column")} stopOpacity=".5" />
            <stop offset="1" style={stop("column")} stopOpacity=".12" />
          </linearGradient>
          <filter id="lp-blur-a" x="-30%" y="-60%" width="160%" height="220%">
            <feGaussianBlur stdDeviation="16" />
          </filter>
          <filter id="lp-blur-b" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="11" />
          </filter>
        </defs>
        <rect width="1672" height="941" fill="url(#lp-bg)" />
        <rect width="1672" height="941" fill="url(#lp-glow)" />
        <path d="M686 0C634 74 628 178 690 262C756 330 872 300 960 240C1080 204 1190 128 1240 0Z" fill="url(#lp-ring-a)" />
        <path d="M756 0C724 112 770 202 880 220C1010 226 1096 128 1123 0Z" fill="url(#lp-ring-b)" />
        <path d="M508 560C452 470 446 346 516 268C566 214 640 192 712 214L760 560Z" fill="url(#lp-ring-c)" />
        <path d="M520 560C492 480 512 382 588 326C652 284 740 288 790 330L800 560Z" fill="url(#lp-ring-c)" />
        <g fill="url(#lp-column)">
          <path d="M1021 337L1090 346V560H1021Z" />
          <path d="M955 412L1006 421V540H955Z" />
          <path d="M658 424H700V540H658Z" />
          <path d="M1100 392H1160V570H1100Z" />
        </g>
        <path d="M878 107Q882 103 886 107L946 180Q950 187 942 187H918V430H848V187H823Q815 187 819 180Z" fill="url(#lp-arrow)" />
        <path d="M768 208Q771 204 774 208L801 239Q804 244 798 244H788V420H754V244H744Q738 244 741 239Z" fill="url(#lp-arrow)" opacity=".8" />
        <path d="M212 662L700 492L960 520L1672 640V941H0V760Z" fill="url(#lp-desk)" />
        {/* Bóng đổ của hình laptop: ẩn cùng hình ở màn hình hẹp. */}
        <g className="lp-shade">
          <path d="M606 602L792 648L945 598L1010 640L800 690L600 640Z" opacity=".3" filter="url(#lp-blur-a)" />
          <path d="M532 628H606L668 652L560 664Z" opacity=".38" filter="url(#lp-blur-b)" />
          <path d="M826 672L926 702L1036 654L1070 676L934 726L836 700Z" opacity=".34" filter="url(#lp-blur-a)" />
          <path d="M596 268L716 288L704 420L586 398Z" opacity=".2" filter="url(#lp-blur-b)" />
          <path d="M888 262L990 276L980 384L878 366Z" opacity=".22" filter="url(#lp-blur-b)" />
        </g>
        <path d="M0 697C70 662 140 653 212 655C300 660 356 692 430 712C520 740 610 760 720 786V941H0Z" fill="url(#lp-wave-a)" />
        <path d="M0 780C82 728 172 673 270 672C352 672 424 706 502 738C560 760 620 786 700 830V941H0Z" fill="url(#lp-wave-b)" />
        {/* Thiết kế dừng lớp mờ này ở x=760 nên giao diện tối lộ một vệt đứng; kéo hết chiều ngang cho liền. */}
        <rect y="655" width="1672" height="286" fill="url(#lp-fade)" />
        <path d="M1306 941C1424 904 1562 850 1672 804V941Z" style={{ fill: "var(--lp-wave-1)" }} opacity=".55" />
        <path d="M1530 941C1562 890 1612 860 1672 843V941Z" style={{ fill: "var(--lp-wave-2)" }} opacity=".5" />
      </svg>
      <img src={laptop} width={1214} height={1110} alt="" />
    </div>
  );
}
