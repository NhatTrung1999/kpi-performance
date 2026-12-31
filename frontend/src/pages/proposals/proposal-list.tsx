import type { KeyboardEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { ArrowDown, ArrowDownUp, ArrowUp, ChevronRight, TriangleAlert } from 'lucide-react';
import { AbcChip } from '@/components/ui/abc-chip';
import { Tooltip } from '@/components/ui/tooltip';
import { ABC_RULES } from '@/config/kpi-proposal';
import { parseAbcRatings } from '@/lib/abc';
import { formatAccounting, formatMoney, formatMonthRange, formatSlashDate } from '@/lib/format';
import { cn } from '@/lib/utils';
import type { ProposalPeriod, ProposalRow } from '@/services/kpiProposal';
import { abcChipTone, quarterOf, summarize, type NameSort, type RowIssue } from './logic';
import { RESULT_STYLE } from './result-style';

/** Các chip bình bầu của một người, vd. "1A" "2C"; màu theo quy tắc ABC. */
export function AbcChips({ abc }: { abc: string }) {
  return (
    <span className="kp-abc">
      {parseAbcRatings(abc).map((a, i) => (
        <AbcChip key={i} count={a.count} grade={a.grade} tone={abcChipTone(a)} />
      ))}
    </span>
  );
}

const NEXT_SORT: Record<NameSort, NameSort> = { none: 'ascending', ascending: 'descending', descending: 'none' };
const SORT_ICON = { none: ArrowDownUp, ascending: ArrowUp, descending: ArrowDown };

type ProposalListProps = {
  rows: ProposalRow[];
  period: ProposalPeriod;
  issues: ReadonlyMap<string, RowIssue>;
  /** Người đang mở ở khung chi tiết. */
  selected: string | null;
  /** Bấm một dòng (hoặc Enter/Space): mở khung chi tiết của người đó. */
  onOpen: (psk: string) => void;
  /** Phím ↑/↓ trên máy tính: chuyển người ngay; bỏ trống = chỉ dời tiêu điểm (khung chi tiết đang ẩn). */
  onMove?: (psk: string) => void;
  sort: NameSort;
  onSort: (sort: NameSort) => void;
  empty: React.ReactNode;
};

/** Bảng nhân viên; dưới 960px mỗi dòng tự xếp lại thành một thẻ trong danh sách (chỉ đổi CSS, xem proposals.css). */
export function ProposalList({ rows, period, issues, selected, onOpen, onMove, sort, onSort, empty }: ProposalListProps) {
  const { t } = useTranslation('proposal');
  const total = summarize(rows);
  const prevQuarter = quarterOf(period.prev.from);
  const SortIcon = SORT_ICON[sort];
  // Một điểm dừng Tab cho cả bảng: dòng đang chọn, chưa chọn thì dòng đầu.
  const tabStop = rows.some((r) => r.psk === selected) ? selected : rows[0]?.psk;

  const onKeyDown = (e: KeyboardEvent<HTMLElement>, r: ProposalRow) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onOpen(r.psk);
      return;
    }
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
    e.preventDefault();
    const i = rows.indexOf(r) + (e.key === 'ArrowDown' ? 1 : -1);
    const el = rows[i] && (e.key === 'ArrowDown' ? e.currentTarget.nextElementSibling : e.currentTarget.previousElementSibling);
    if (!(el instanceof HTMLElement)) return;
    el.focus();
    onMove?.(rows[i].psk);
  };

  return (
    <div className="kp-scroll" role="grid" aria-label={t('list')} aria-readonly="true">
      <div className="kp-row kp-head" role="row">
        <div role="columnheader" className="kp-c-name" aria-sort={sort}>
          <button type="button" onClick={() => onSort(NEXT_SORT[sort])}>
            {t('columns.employee')}
            <SortIcon aria-hidden="true" />
          </button>
          <small>{t('columns.cardNo')}</small>
        </div>
        <div role="columnheader" className="kp-c-unit">
          <span>{t('columns.unit')}</span>
          <small>{t('columns.position')}</small>
        </div>
        <div role="columnheader" className="kp-c-join">
          <span>{t('columns.joinDate')}</span>
          <small>{t('columns.seniority')}</small>
        </div>
        <div role="columnheader" className="kp-c-abc">
          <span>{t('columns.abc')}</span>
          <small>{t('columns.abcPeriod')}</small>
        </div>
        <div role="columnheader" className="kp-c-status">
          <span>{t('columns.hrStatus')}</span>
        </div>
        <div role="columnheader" className="kp-c-result">
          <span>{t('columns.result')}</span>
        </div>
        <div role="columnheader" className="kp-c-prev tabular-nums">
          <span>{t('columns.prev', { quarter: prevQuarter })}</span>
          <small>{formatMonthRange(period.prev.from, period.prev.to)}</small>
        </div>
        <div role="columnheader" className="kp-c-next tabular-nums">
          <span>{t('columns.next')}</span>
          <small>{formatMonthRange(period.next.from, period.next.to)}</small>
        </div>
        <div role="columnheader" className="kp-c-go" />
      </div>

      {rows.map((r) => {
        const { icon: ResultIcon, tone } = RESULT_STYLE[r.result];
        const issue = issues.get(r.psk);
        const issueText = issue && t(`issue.${issue}`, { max: formatMoney(ABC_RULES.maxIncrease) });
        return (
          <div
            key={r.psk}
            role="row"
            className="kp-row kp-person"
            tabIndex={r.psk === tabStop ? 0 : -1}
            aria-selected={r.psk === selected}
            onClick={() => onOpen(r.psk)}
            onKeyDown={(e) => onKeyDown(e, r)}
          >
            <div role="gridcell" className="kp-c-name">
              <b>{r.name}</b>
              <small className="tabular-nums">{r.cardNo}</small>
            </div>
            <div role="gridcell" className="kp-c-unit">
              <span>{r.unit}</span>
              <small>{r.position}</small>
            </div>
            <div role="gridcell" className="kp-c-join tabular-nums">
              <span>{formatSlashDate(r.joinDate)}</span>
              <small>{t('years', { value: formatAccounting(r.seniority, 1) })}</small>
            </div>
            <div role="gridcell" className={cn('kp-c-abc', !r.abc && 'kp-none')}>
              {r.abc ? <AbcChips abc={r.abc} /> : <span>{t('none')}</span>}
            </div>
            <div role="gridcell" className={cn('kp-c-status', r.status === 'active' && 'kp-none')}>
              <span>{r.status === 'active' ? t('none') : t(`status.${r.status}`)}</span>
              {r.leave && <small className="tabular-nums">{t('leaveRange', { from: formatSlashDate(r.leave.from), to: formatSlashDate(r.leave.to) })}</small>}
              {r.resignDate && <small className="tabular-nums">{t('resignFrom', { date: formatSlashDate(r.resignDate) })}</small>}
            </div>
            <div role="gridcell" className="kp-c-result">
              <span className="kp-result" data-tone={tone}>
                <ResultIcon aria-hidden="true" />
                {t(`results.${r.result}.short`)}
              </span>
            </div>
            <div role="gridcell" className="kp-c-prev tabular-nums">
              <span className="kp-money">
                <span className="kp-list-only">{t('columns.prevShort', { quarter: prevQuarter })} </span>
                {formatMoney(r.prev)}
              </span>
            </div>
            <div role="gridcell" className="kp-c-next tabular-nums">
              <span className="kp-money kp-money-next">
                {issueText && (
                  <Tooltip content={issueText} side="top" sideOffset={6}>
                    <span role="img" aria-label={issueText} className="kp-warn">
                      <TriangleAlert aria-hidden="true" />
                    </span>
                  </Tooltip>
                )}
                {r.next === null ? t('none') : formatMoney(r.next)}
              </span>
            </div>
            <div role="gridcell" className="kp-c-go">
              <ChevronRight aria-hidden="true" />
            </div>
          </div>
        );
      })}

      {rows.length === 0 && (
        <div role="row">
          <div role="gridcell" className="kp-empty">
            <span role="status">{empty}</span>
          </div>
        </div>
      )}

      <div className="kp-row kp-total tabular-nums" role="row">
        <div role="gridcell" className="kp-c-name">
          <b>{t('total')}</b>
          <i className="af-dot" aria-hidden="true" />
          <span className="af-soft">{t('employeeCount', { count: total.count })}</span>
        </div>
        <div role="gridcell" className="kp-diff">
          <span className="af-soft">{t('columns.diff')}</span>
          <b data-sign={Math.sign(total.diff)}>{formatMoney(total.diff)}</b>
        </div>
        <div role="gridcell" className="kp-c-prev">
          <span className="kp-money">
            <span className="kp-list-only">{t('columns.prevShort', { quarter: prevQuarter })} </span>
            {formatMoney(total.prev)}
          </span>
        </div>
        <div role="gridcell" className="kp-c-next">
          <span className="kp-money">{formatMoney(total.next)}</span>
        </div>
      </div>
    </div>
  );
}
