import type { ReactNode } from 'react';
import { Avatar } from '@/components/ui/account-menu';
import { initialsOf } from '@/lib/session';

/** Hai chữ trong ảnh đại diện: chữ cái đầu của hai từ cuối; tên một từ thì lấy hai chữ đầu. */
const initials = (name: string) => (/\s/.test(name.trim()) ? initialsOf(name) : name.trim().slice(0, 2).toUpperCase());

/** Ảnh đại diện chữ + họ tên + mã thẻ ở đầu khung chi tiết; `children` là các dòng phụ (thẻ `p`). */
export function PersonBadge({ name, code, children }: { name: string; code?: string; children?: ReactNode }) {
  return (
    <div className="af-who">
      <Avatar initials={initials(name)} size="lg" className="af-avatar" />
      <div>
        <p>
          <b>{name}</b>
          {code && <span className="tabular-nums">{code}</span>}
        </p>
        {children}
      </div>
    </div>
  );
}
