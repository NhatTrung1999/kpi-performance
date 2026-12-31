import { ABC_RULES, type ProposalResult } from '@/config/kpi-proposal';
import { countGrade, parseAbcRatings, type AbcRating } from '@/lib/abc';
import { foldText } from '@/lib/fold-text';
import type { EmployeeStatus, ProposalRow } from '@/services/kpiProposal';

/** Lỗi quy tắc bình bầu A-B-C của một dòng (xem ABC_RULES). */
export type RowIssue = 'mustReduce' | 'capIncrease';

/** Số tiền kỳ này (chưa nhập = 0). */
export const nextOf = (row: Pick<ProposalRow, 'next'>) => row.next ?? 0;

/** Chênh lệch = số kỳ này − số kỳ trước. */
export const diffOf = (row: Pick<ProposalRow, 'next' | 'prev'>) => nextOf(row) - row.prev;

/** Dòng tổng: cộng TẤT CẢ các dòng truyền vào (kể cả dòng bằng 0, dòng chưa nhập kỳ này). */
export function summarize(rows: readonly Pick<ProposalRow, 'prev' | 'next'>[]) {
  const prev = rows.reduce((s, r) => s + r.prev, 0);
  const next = rows.reduce((s, r) => s + nextOf(r), 0);
  return { count: rows.length, prev, next, diff: next - prev };
}

export function validateRow(row: Pick<ProposalRow, 'abc' | 'result' | 'prev' | 'next'>): RowIssue | null {
  const rule = abcRuleOf(row);
  if (rule === 'mustReduce' && !ABC_RULES.reduceResults.includes(row.result)) return 'mustReduce';
  if (rule === 'capIncrease' && diffOf(row) > ABC_RULES.maxIncrease) return 'capIncrease';
  return null;
}

/** Quy tắc bình bầu áp cho một dòng (dù đã vi phạm hay chưa), để nhắc trước trong khung chi tiết; `null` = không ràng buộc. */
export function abcRuleOf(row: Pick<ProposalRow, 'abc'>): RowIssue | null {
  const c = countGrade(parseAbcRatings(row.abc), 'C');
  return c >= ABC_RULES.mustReduceAt ? 'mustReduce' : c === ABC_RULES.capAt ? 'capIncrease' : null;
}

/** Màu chip bình bầu theo quy tắc ABC (không theo màu của dòng). */
export const abcChipTone = (r: AbcRating) =>
  r.grade !== 'C' ? 'neutral' : r.count >= ABC_RULES.mustReduceAt ? 'danger' : r.count === ABC_RULES.capAt ? 'warning' : 'neutral';

/** Quý của một tháng `YYYY-MM`, vd. "2026-07" → 3. */
export const quarterOf = (month: string) => Math.ceil(Number(month.slice(5, 7)) / 3);

/** Bộ lọc của danh sách; mảng rỗng = không lọc theo mục đó. */
export type ProposalFilter = { results: ProposalResult[]; statuses: EmployeeStatus[]; issuesOnly: boolean };
export const NO_FILTER: ProposalFilter = { results: [], statuses: [], issuesOnly: false };
/** Số điều kiện đang bật (hiện trên nút Bộ lọc). */
export const countFilters = (f: ProposalFilter) => f.results.length + f.statuses.length + (f.issuesOnly ? 1 : 0);

export type NameSort = 'none' | 'ascending' | 'descending';

type View = {
  unit: string | null;
  /** Từ khóa: họ tên hoặc số thẻ, không cần gõ dấu. */
  query: string;
  filter: ProposalFilter;
  sort: NameSort;
  issues: ReadonlyMap<string, RowIssue>;
  /** Người đang được sửa: giữ lại trong danh sách dù phần vừa sửa làm người đó không còn khớp bộ lọc. */
  keep?: string | null;
};

/** Các dòng đang hiển thị: lọc theo đơn vị, từ khóa, bộ lọc rồi sắp theo tên (nếu có). Không đổi mảng gốc. */
export function selectRows(rows: readonly ProposalRow[], { unit, query, filter, sort, issues, keep }: View) {
  const q = foldText(query.trim());
  const found = rows.filter(
    (r) =>
      r.psk === keep ||
      ((!unit || r.unit === unit) &&
        (!q || foldText(r.name).includes(q) || foldText(r.cardNo).includes(q)) &&
        (filter.results.length === 0 || filter.results.includes(r.result)) &&
        (filter.statuses.length === 0 || filter.statuses.includes(r.status)) &&
        (!filter.issuesOnly || issues.has(r.psk)))
  );
  if (sort === 'none') return found;
  const dir = sort === 'ascending' ? 1 : -1;
  return found.sort((a, b) => a.name.localeCompare(b.name, 'vi') * dir);
}
