import { useTranslation } from 'react-i18next';
import { SlidersHorizontal } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { PROPOSAL_RESULTS } from '@/config/kpi-proposal';
import type { EmployeeStatus, ProposalRow } from '@/services/kpiProposal';
import { countFilters, NO_FILTER, type ProposalFilter } from './logic';

/** Thứ tự các tình trạng trong bộ lọc (người đã thôi việc không bao giờ có trong danh sách). */
const STATUSES: EmployeeStatus[] = ['active', 'maternity', 'sickLeave', 'contractSuspended', 'resigning'];

const toggle = <T,>(list: T[], item: T) => (list.includes(item) ? list.filter((x) => x !== item) : [...list, item]);

type FilterMenuProps = {
  rows: ProposalRow[];
  value: ProposalFilter;
  onChange: (value: ProposalFilter) => void;
  /** Số người đang có cảnh báo ABC; `null` = vai trò này không kiểm tra quy tắc ABC nên không có mục lọc đó. */
  issueCount: number | null;
};

/** Nút "Bộ lọc": lọc ngay trên dữ liệu đã tải theo kết quả đánh giá, tình trạng nhân sự và cảnh báo ABC. */
export function FilterMenu({ rows, value, onChange, issueCount }: FilterMenuProps) {
  const { t } = useTranslation('proposal');
  const active = countFilters(value);
  // Chỉ liệt kê mục có người (hoặc đang chọn), để danh sách ngắn.
  const results = PROPOSAL_RESULTS.map((k) => ({ k, n: rows.filter((r) => r.result === k).length })).filter(({ k, n }) => n > 0 || value.results.includes(k));
  const statuses = STATUSES.map((k) => ({ k, n: rows.filter((r) => r.status === k).length })).filter(({ k, n }) => n > 0 || value.statuses.includes(k));

  const option = (key: string, label: string, count: number, checked: boolean, change: () => void) => (
    <label key={key} className="flex min-h-9 cursor-pointer items-center gap-2.5 rounded-lg px-2.5 text-[13px] hover:bg-muted">
      <Checkbox checked={checked} onCheckedChange={change} />
      <span className="flex-1 font-medium">{label}</span>
      <span className="text-[11px] text-muted-foreground tabular-nums">{count}</span>
    </label>
  );
  const title = (text: string) => <span className="px-2.5 pt-2 pb-1 text-xs font-semibold text-muted-foreground">{text}</span>;

  return (
    <Popover>
      <PopoverTrigger className="af-filter" disabled={rows.length === 0}>
        <SlidersHorizontal aria-hidden="true" />
        {t('filter.button')}
        {active > 0 && <span className="af-filter-count tabular-nums">{active}</span>}
      </PopoverTrigger>
      <PopoverContent align="end" className="max-h-[min(41rem,var(--available-height))] w-80 p-1.5">
        <div className="flex flex-col overflow-y-auto">
          <div role="group" aria-label={t('filter.result')} className="flex flex-col">
            {title(t('filter.result'))}
            {results.map(({ k, n }) => option(k, t(`results.${k}.label`), n, value.results.includes(k), () => onChange({ ...value, results: toggle(value.results, k) })))}
          </div>
          <div role="group" aria-label={t('filter.hrStatus')} className="mt-1 flex flex-col border-t border-border">
            {title(t('filter.hrStatus'))}
            {statuses.map(({ k, n }) => option(k, k === 'active' ? t('filter.working') : t(`status.${k}`), n, value.statuses.includes(k), () => onChange({ ...value, statuses: toggle(value.statuses, k) })))}
          </div>
          {issueCount !== null && (
            <div className="mt-1 border-t border-border pt-1">
              {option('issues', t('filter.issuesOnly'), issueCount, value.issuesOnly, () => onChange({ ...value, issuesOnly: !value.issuesOnly }))}
            </div>
          )}
        </div>
        <div className="mt-1 flex flex-none justify-end border-t border-border pt-1.5">
          <Button variant="ghost" size="lg" className="px-3 text-brand-text" disabled={active === 0} onClick={() => onChange(NO_FILTER)}>
            {t('filter.clear')}
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  );
}
