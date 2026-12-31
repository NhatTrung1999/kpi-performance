import { Trans, useTranslation } from 'react-i18next';
import { Building2, CalendarDays, Clock } from 'lucide-react';
import { PageHero } from '@/components/common/page-hero';
import type { ProposalStatus } from '@/config/kpi-proposal';
import { formatSlashDate, formatSlashMonth } from '@/lib/format';
import type { ProposalPeriod } from '@/services/kpiProposal';

const STATE = { draft: { key: 'open', tone: 'success' }, submitted: { key: 'submitted', tone: 'warning' }, approved: { key: 'approved', tone: 'success' } } as const;

type ProposalHeroProps = {
  /** `undefined` = đang tải. */
  period?: ProposalPeriod;
  status: ProposalStatus;
  progress: { label: string; done: number; total: number };
};

/** Đầu trang Đề xuất KPI: quý, trạng thái, thông tin đợt và tiến độ. */
export function ProposalHero({ period, status, progress }: ProposalHeroProps) {
  const { t } = useTranslation('proposal');
  return (
    <PageHero
      title={<Trans t={t} i18nKey="title" components={{ b: <b /> }} />}
      loading={!period}
      // API mới có kỳ hiện tại nên chỉ là nhãn; có danh sách kỳ thì đổi thành ô chọn.
      tag={period && t('hero.quarter', { quarter: period.quarter, year: period.year })}
      state={{ label: t(`badge.${STATE[status].key}`), tone: STATE[status].tone }}
      facts={
        period && [
          { icon: Building2, text: t('hero.round', { round: period.round }) },
          { icon: CalendarDays, text: t('hero.range', { from: formatSlashMonth(period.next.from), to: formatSlashMonth(period.next.to) }) },
          { icon: Clock, text: t('hero.deadline', { date: formatSlashDate(period.deadline) }) },
        ]
      }
    >
      <div className="af-progress">
        <span>{t(`pill.${status}`)}</span>
        <div>
          <span>{progress.label}</span>
          <b className="tabular-nums">{t('badge.filledValue', { filled: progress.done, total: progress.total })}</b>
          <div className="af-track" role="progressbar" aria-label={progress.label} aria-valuemin={0} aria-valuemax={progress.total} aria-valuenow={progress.done}>
            <div style={{ width: `${progress.total ? (progress.done / progress.total) * 100 : 0}%` }} />
          </div>
        </div>
      </div>
    </PageHero>
  );
}
