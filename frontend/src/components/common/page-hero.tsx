import type { ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';
import laptop from '@/assets/proposal-laptop.webp';

type PageHeroProps = {
  /** Tên trang (h1); phần trong <b> có màu xanh. */
  title: ReactNode;
  /** Nhãn kỳ cạnh tên trang, vd. "Quý 4/2026", "Đợt 10/2026". */
  tag?: string;
  /** Trạng thái hiện tại, vd. "Đang mở", "Chờ duyệt". */
  state?: { label: string; tone: 'success' | 'warning' | 'danger' | 'neutral' };
  /** Các thông tin ngắn trên một dòng. */
  facts?: { icon: LucideIcon; text: string }[];
  /** Đang tải: hiện khung chờ thay cho dòng thông tin và `children`, giữ nguyên chiều cao. */
  loading?: boolean;
  /** Dòng cuối: tiến độ (`.af-progress`) hoặc các huy hiệu bấm được (`.af-chips`). */
  children?: ReactNode;
};

/** Đầu trang chung của mọi trang bên trong: tên trang, kỳ, trạng thái, thông tin và hình minh họa (theo thiết kế trang Đề xuất KPI). */
export function PageHero({ title, tag, state, facts = [], loading = false, children }: PageHeroProps) {
  return (
    <section className="af-hero">
      <div className="af-hero-title">
        <h1>{title}</h1>
        {!loading && tag && <span className="af-tag tabular-nums">{tag}</span>}
        {!loading && state && (
          <span className="af-state" data-tone={state.tone}>
            {state.label}
          </span>
        )}
      </div>
      {loading ? (
        <div aria-hidden="true" className="af-hero-wait">
          <span />
          <span />
        </div>
      ) : (
        <>
          <p className="af-facts tabular-nums">
            {facts.map(({ icon: Icon, text }) => (
              <span key={text}>
                <Icon aria-hidden="true" />
                {text}
              </span>
            ))}
          </p>
          {children}
        </>
      )}
      <div className="af-art" aria-hidden="true">
        <svg viewBox="950 118 840 218">
          <defs>
            <filter id="af-blur" x="-20%" y="-60%" width="140%" height="240%">
              <feGaussianBlur stdDeviation="16" />
            </filter>
          </defs>
          <g style={{ fill: 'var(--af-arrow)' }}>
            <path d="M971 214Q975 210 979 214L1001 239Q1003 243 999 243H990V336H959V243H951Q947 243 949 239Z" />
            <path d="M1056 141Q1061 136 1066 141L1108 189Q1111 194 1106 194H1081V336H1041V194H1016Q1011 194 1014 189Z" />
            <path d="M1569 131Q1575 126 1581 131L1627 184Q1630 190 1624 190H1598V336H1552V190H1526Q1520 190 1523 184Z" />
            <path d="M1655 198Q1660 193 1665 198L1693 230Q1696 235 1691 235H1677V336H1645V235H1630Q1625 235 1628 230Z" />
            <path d="M1752 166Q1756 162 1760 166L1779 188Q1781 192 1777 192H1768V300H1745V192H1735Q1731 192 1733 188Z" />
          </g>
          <g transform="translate(1007 117) scale(.2766)" style={{ fill: 'var(--af-shade)' }} filter="url(#af-blur)">
            <path d="M560 640H700L760 700H520Z" opacity=".5" />
            <path d="M700 650L1110 735L1360 620L1380 660L1130 760L690 690Z" opacity=".55" />
            <path d="M1350 660L1560 730L1780 610L1800 650L1570 752L1350 700Z" opacity=".5" />
          </g>
        </svg>
        <img src={laptop} width={676} height={337} alt="" />
      </div>
    </section>
  );
}
