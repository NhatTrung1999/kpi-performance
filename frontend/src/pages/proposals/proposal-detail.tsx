import { useId, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Check, ChevronDown, ChevronLeft, ChevronRight, Equal, Info, Save, TrendingDown, TrendingUp, X } from 'lucide-react';
import { PersonBadge } from '@/components/common/person-badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ABC_RULES, PROPOSAL_RESULTS, type EditableField } from '@/config/kpi-proposal';
import { countGrade, parseAbcRatings } from '@/lib/abc';
import { formatAccounting, formatMoney, formatSlashDate, formatTime } from '@/lib/format';
import type { ProposalEdit, ProposalPeriod, ProposalRow } from '@/services/kpiProposal';
import { ChoiceMenu } from './choice-menu';
import { abcRuleOf, diffOf, nextOf, quarterOf, type RowIssue } from './logic';
import { AbcChips } from './proposal-list';
import { RESULT_STYLE } from './result-style';

type ProposalDetailProps = {
  row: ProposalRow;
  period: ProposalPeriod;
  /** Thứ tự trong danh sách đang hiển thị (bắt đầu từ 0). */
  index: number;
  total: number;
  onStep: (step: 1 | -1) => void;
  /** Có thì hiện nút X (khung trượt trên máy tính bảng, điện thoại). */
  onClose?: () => void;
  can: (field: EditableField) => boolean;
  issue?: RowIssue;
  onEdit: (patch: ProposalEdit) => void;
  /** Phần lưu; bỏ trống khi vai trò chỉ được xem. */
  save?: { label: string; disabled: boolean; saving: boolean; done: boolean; savedAt: string | null; onSave: () => void };
};

/** Khung "Chi tiết đề xuất" của một nhân viên. Ô nào sửa được do `can` (config/kpi-proposal.ts) quyết định, còn lại chỉ đọc. */
export function ProposalDetail({ row, period, index, total, onStep, onClose, can, issue, onEdit, save }: ProposalDetailProps) {
  const { t } = useTranslation('proposal');
  const id = useId();
  const next = nextOf(row);
  const diff = diffOf(row);
  const widest = Math.max(row.prev, next, 1);
  const DiffIcon = diff > 0 ? TrendingUp : diff < 0 ? TrendingDown : Equal;
  const rule = abcRuleOf(row);
  const max = formatMoney(ABC_RULES.maxIncrease);
  const { icon: ResultIcon, tone } = RESULT_STYLE[row.result];
  const reason = t(`results.${row.result}.reason`) || (row.status !== 'active' ? t(`status.${row.status}`) : '');
  const issueText = issue && t(`fieldIssue.${issue}`, { max, times: countGrade(parseAbcRatings(row.abc), 'C') });
  const errorId = `${id}-error`;

  /** Ô nhiều dòng: nhập được thì là textarea, không thì là chữ. */
  const textField = (field: 'duties' | 'note' | 'boardDecision', label: string, placeholder: string, className?: string): ReactNode => (
    <div className={className}>
      {can(field) ? (
        <>
          <label htmlFor={`${id}-${field}`}>{label}</label>
          <textarea id={`${id}-${field}`} rows={1} value={row[field] ?? ''} placeholder={placeholder} onChange={(e) => onEdit(field === 'boardDecision' ? { boardDecision: e.target.value || null } : { [field]: e.target.value })} />
        </>
      ) : (
        <>
          <span className="kp-label">{label}</span>
          <p className="kp-read" data-empty={row[field] ? undefined : ''}>
            {row[field] || t('none')}
          </p>
        </>
      )}
    </div>
  );

  return (
    <>
      <div className="af-side-head">
        <h2>{t('detail.title')}</h2>
        <span className="tabular-nums">{t('detail.position', { index: index + 1, total })}</span>
        <button type="button" aria-label={t('detail.previous')} title={t('detail.previous')} disabled={index <= 0} onClick={() => onStep(-1)}>
          <ChevronLeft aria-hidden="true" />
        </button>
        <button type="button" aria-label={t('detail.following')} title={t('detail.following')} disabled={index >= total - 1} onClick={() => onStep(1)}>
          <ChevronRight aria-hidden="true" />
        </button>
        {onClose && (
          <button type="button" aria-label={t('detail.close')} title={t('detail.close')} onClick={onClose}>
            <X aria-hidden="true" />
          </button>
        )}
      </div>

      {/* key: đổi người thì phần thân cuộn về đầu. */}
      <div key={row.psk} className="kp-detail-body">
        <PersonBadge name={row.name} code={row.cardNo}>
          <p>
            <span>{row.unit}</span>
            <i className="af-dot" aria-hidden="true" />
            <span>{row.position}</span>
          </p>
          {/* Danh sách trên màn hẹp không còn cột ngày vào làm / thâm niên nên hiện ở đây. */}
          <p className="kp-list-only tabular-nums">
            {t('columns.joinDate')} {formatSlashDate(row.joinDate)} · {t('years', { value: formatAccounting(row.seniority, 1) })}
          </p>
        </PersonBadge>

        <section className="kp-compare tabular-nums">
          <div className="kp-line">
            <h3>{t('detail.compare')}</h3>
            <span className="kp-change" data-sign={Math.sign(diff)}>
              <DiffIcon aria-hidden="true" />
              {diff === 0 ? t('detail.same') : formatMoney(diff)}
            </span>
          </div>
          <div className="kp-meter">
            <div className="kp-line">
              <span>{t('detail.prevQuarter', { quarter: quarterOf(period.prev.from) })}</span>
              <b>{formatMoney(row.prev)}</b>
            </div>
            <div>
              <div style={{ width: `${(row.prev / widest) * 100}%` }} />
            </div>
          </div>
          <div className="kp-meter">
            <div className="kp-line">
              <span>{t('detail.nextQuarter', { quarter: period.quarter })}</span>
              <b>{row.next === null ? t('none') : formatMoney(row.next)}</b>
            </div>
            <div>
              <div style={{ width: `${(next / widest) * 100}%` }} />
            </div>
          </div>
        </section>

        <div className="kp-line kp-item">
          <span>{t('detail.abc')}</span>
          {row.abc ? <AbcChips abc={row.abc} /> : <span className="af-soft">{t('none')}</span>}
        </div>
        {rule && (
          <p className="kp-note" data-rule={rule}>
            <Info aria-hidden="true" />
            <span>{t(`issue.${rule}`, { max })}</span>
          </p>
        )}

        <div className="kp-line kp-item">
          <span>{t('columns.result')}</span>
          {can('result') ? (
            <ChoiceMenu
              label={t('columns.result')}
              value={row.result}
              onChange={(result) => onEdit({ result })}
              options={PROPOSAL_RESULTS.map((k) => ({ value: k, label: t(`results.${k}.label`), hint: t(`results.${k}.hint`) || undefined }))}
              className="kp-pick"
              contentClassName="min-w-75"
              align="end"
              tone={tone}
              invalid={issue === 'mustReduce'}
            >
              <ResultIcon aria-hidden="true" />
              <span>{t(`results.${row.result}.short`)}</span>
              <ChevronDown aria-hidden="true" />
            </ChoiceMenu>
          ) : (
            <span className="kp-pick" data-tone={tone}>
              <ResultIcon aria-hidden="true" />
              <span>{t(`results.${row.result}.short`)}</span>
            </span>
          )}
        </div>
        {issue === 'mustReduce' ? (
          <p className="kp-error" role="alert">
            {issueText}
          </p>
        ) : (
          <p className="kp-reason">{reason}</p>
        )}

        {textField('duties', t('detail.duties'), t('detail.dutiesPlaceholder'), can('duties') ? 'kp-field kp-field-grow' : 'kp-field')}

        <div className="kp-pair">
          <div className="kp-field">
            {can('next') ? (
              <>
                <label htmlFor={`${id}-next`}>{t('detail.amount')}</label>
                <Input
                  id={`${id}-next`}
                  inputMode="numeric"
                  autoComplete="off"
                  className="kp-amount tabular-nums"
                  value={row.next === null ? '' : formatMoney(row.next)}
                  aria-invalid={issue === 'capIncrease' || undefined}
                  aria-describedby={issue === 'capIncrease' ? errorId : undefined}
                  onChange={(e) => {
                    const digits = e.target.value.replace(/\D/g, '');
                    onEdit({ next: digits === '' ? null : Number(digits) });
                  }}
                />
                {issue === 'capIncrease' && (
                  <p id={errorId} className="kp-error" role="alert">
                    {issueText}
                  </p>
                )}
              </>
            ) : (
              <>
                <span className="kp-label">{t('detail.amount')}</span>
                <p className="kp-read kp-read-amount tabular-nums">{row.next === null ? t('none') : formatMoney(row.next)}</p>
              </>
            )}
          </div>
          {textField('note', t('detail.note'), t('placeholder'), 'kp-field')}
        </div>

        {can('boardDecision') ? (
          textField('boardDecision', t('detail.board'), t('placeholder'), 'kp-field')
        ) : (
          <div className="kp-line kp-item kp-board" title={t('boardOnly')}>
            <span>{t('detail.board')}</span>
            <span className={row.boardDecision ? undefined : 'af-soft'}>{row.boardDecision || t('boardPending')}</span>
          </div>
        )}
      </div>

      {save && (
        <div className="kp-detail-foot">
          <Button size="xl" loading={save.saving} disabled={save.disabled} onClick={save.onSave}>
            {!save.saving && (save.done ? <Check aria-hidden="true" /> : <Save aria-hidden="true" />)}
            <span aria-live="polite">{save.saving ? t('saving') : save.done ? t('detail.saved') : save.label}</span>
          </Button>
          {save.savedAt && <p className="tabular-nums">{t('savedAt', { time: formatTime(save.savedAt) })}</p>}
        </div>
      )}
    </>
  );
}
