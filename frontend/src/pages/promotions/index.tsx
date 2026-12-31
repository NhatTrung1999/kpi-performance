import { useCallback, useDeferredValue, useMemo, useRef, useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';
import { CalendarDays, Check, ChevronDown, Clock, FileText, Info, Lock, Search, TriangleAlert } from 'lucide-react';
import { PageHero } from '@/components/common/page-hero';
import { Button } from '@/components/ui/button';
import { DataGrid } from '@/components/ui/data-grid';
import { ConfirmDialog } from '@/components/ui/dialog';
import { FormAlert } from '@/components/ui/form-alert';
import { Input } from '@/components/ui/input';
import { Pill } from '@/components/ui/metric-card';
import { Popover, PopoverContent, PopoverTrigger, onListKeyDown } from '@/components/ui/popover';
import { PageShell, TableCard, TableCardBody, TableSkeleton } from '@/components/ui/table-page';
import { toast } from '@/components/ui/toast';
import { Tooltip } from '@/components/ui/tooltip';
import { actsAsBoard, isEditor, type ColumnGroup, type GroupStatus } from '@/config/promotion-proposal';
import { formatPercent, formatSlashDate, formatSlashMonth, formatTime } from '@/lib/format';
import { useCurrentUser } from '@/lib/session';
import { useUnsavedChanges } from '@/lib/unsaved-changes';
import { cn } from '@/lib/utils';
import { applyEdit, type PromotionEdit, type PromotionRow } from '@/services/promotionProposal';
import { fieldClass } from './cells';
import { buildColumns } from './columns';
import { GuideStrip } from './guide-strip';
import { boardIssue, boardTypeOf, headcountUsage, managerIssue, totalUsage, type RowIssue } from './logic';
import { OrgChartButton } from './org-charts';
import { useApprovePromotion, usePromotionProposal, useReturnPromotion, useSavePromotionDraft, useSubmitPromotion } from './use-promotion-proposal';

const NO_COLLAPSE: ReadonlySet<ColumnGroup> = new Set();

const optionClass =
  'flex min-h-9 cursor-pointer items-center justify-between gap-3 rounded-lg px-2.5 py-1.5 text-xs outline-none hover:bg-muted focus-visible:bg-muted focus-visible:ring-2 focus-visible:ring-brand/50';

const STATUS_TONE: Record<GroupStatus, 'neutral' | 'warning' | 'success' | 'danger'> = { draft: 'neutral', submitted: 'warning', approved: 'success', returned: 'danger' };

type ConfirmMode = 'submit' | 'approve' | 'return';

const Promotions = () => {
  const { t } = useTranslation(['promotion', 'common']);
  const user = useCurrentUser();
  const [groupId, setGroupId] = useState<string | null>(null);
  const { data, isPending, isError, refetch } = usePromotionProposal(groupId);
  const save = useSavePromotionDraft();
  const actions = { submit: useSubmitPromotion(), approve: useApprovePromotion(), return: useReturnPromotion() };

  /** Bản nháp cục bộ theo nhóm: chỉ các ô đã sửa, gửi lên khi lưu / gửi / duyệt / trả lại. */
  const [drafts, setDrafts] = useState<Record<string, Record<string, PromotionEdit>>>({});
  const [unit, setUnit] = useState<string | null>(null);
  const [menu, setMenu] = useState<'group' | 'unit' | null>(null);
  const [query, setQuery] = useState('');
  const [confirm, setConfirm] = useState<ConfirmMode | null>(null);
  const [returnReason, setReturnReason] = useState('');
  /** Bấm "Trả lại CQ" khi chưa có lý do → báo lỗi dưới ô (nút không bị khóa, như layout 7b). */
  const [returnError, setReturnError] = useState(false);
  const searchRef = useRef<HTMLInputElement>(null);

  const group = data?.group ?? null;
  const status = group?.status ?? 'draft';
  const edits = useMemo(() => (group ? (drafts[group.id] ?? {}) : {}), [drafts, group]);
  const editor = !!group && isEditor(user.role, status);
  const isManager = user.role === 'CQ';
  const dirty = Object.values(drafts).some((d) => Object.keys(d).length > 0);
  useUnsavedChanges(dirty && editor);

  const rows = useMemo(() => (data?.rows ?? []).map((r) => applyEdit(r, edits[r.psk])), [data, edits]);
  // Lỗi chặn gửi/duyệt: CQ kiểm tra quy tắc 4C, BLĐ kiểm tra lý do từ chối.
  const issues = useMemo(() => {
    const m = new Map<string, RowIssue>();
    if (!editor) return m;
    for (const r of rows) {
      const issue = user.role === 'CQ' ? managerIssue(r) : actsAsBoard(user.role) ? boardIssue(r) : null;
      if (issue) m.set(r.psk, issue);
    }
    return m;
  }, [rows, editor, user.role]);

  // Ổn định (useCallback theo id nhóm) để cột bảng không bị dựng lại mỗi lần trang vẽ lại (vd. mở/đóng menu chọn nhóm).
  const currentGroupId = group?.id ?? null;
  const edit = useCallback(
    (row: PromotionRow, patch: PromotionEdit) => {
      const id = currentGroupId;
      if (id) setDrafts((d) => ({ ...d, [id]: { ...d[id], [row.psk]: { ...d[id]?.[row.psk], ...patch } } }));
    },
    [currentGroupId]
  );

  /** Bỏ khỏi bản nháp các dòng vừa gửi đi — giữ lại những gì người dùng sửa tiếp trong lúc chờ. */
  const clearSent = (id: string, sent: Record<string, PromotionEdit>) =>
    setDrafts((d) => ({ ...d, [id]: Object.fromEntries(Object.entries(d[id] ?? {}).filter(([k, v]) => sent[k] !== v)) }));

  const q = query.trim().toLowerCase();
  const visible = useMemo(
    () => rows.filter((r) => (!unit || r.unit === unit) && (!q || r.name.toLowerCase().includes(q) || r.cardNo.toLowerCase().includes(q))),
    [rows, unit, q]
  );
  // Bảng không có hàng nhóm cột (như trang Đề xuất KPI) nên không thu gọn nhóm.
  const { columns } = useMemo(
    () => buildColumns({ t, role: user.role, status, issues, edit, collapsed: NO_COLLAPSE, toggle: () => {} }),
    [t, user.role, status, issues, edit]
  );
  // Bảng 40 cột vẽ lại mất ~100ms: chỉ dựng lại khi dữ liệu/cột đổi, không phải khi mở menu, gõ ô khác, hiện hộp thoại…
  const hasGroup = !!group;
  // Lần đầu vào trang: dựng bảng ở chế độ nền (null → hiện khung chờ) để thanh trên, băng tiêu đề và hiệu ứng vào trang
  // vẽ trước, không bị khung hình 150–200ms của bảng 40 cột chặn lại.
  const shownRows = useDeferredValue<PromotionRow[] | null>(visible, null);
  const grid = useMemo(
    () => shownRows && (
      <DataGrid
        aria-label={t('grid')}
        columns={columns}
        rows={shownRows}
        rowKey={(r) => r.psk}
        wrapHeaders
        centerHeaders
        centerCells
        rowAccent={(r) => (boardTypeOf(r) === 'reject' && r.board ? 'bg-danger-text' : r.type !== 'none' ? 'bg-brand' : undefined)}
        rowClassName={(r) => (r.board && boardTypeOf(r) === 'reject' ? 'bg-grid-row-danger text-danger-text' : undefined)}
        empty={
          !hasGroup ? (
            <span className="flex flex-col gap-1">
              <strong className="font-semibold text-foreground">{t('noScopeTitle')}</strong>
              {t('noScopeHint')}
            </span>
          ) : (
            t('noMatch')
          )
        }
      />
    ),
    [t, columns, shownRows, hasGroup]
  );
  const meters = group ? headcountUsage(rows, group, user.role === 'CQ' ? 'manager' : 'board') : [];
  const orgReady = !!group?.orgCharts.before && !!group?.orgCharts.after;
  const busy = save.isPending || Object.values(actions).some((a) => a.isPending);

  const saveDraft = () => {
    if (!group) return;
    const id = group.id;
    setGroupId(id); // giữ nguyên nhóm đang xem sau khi tải lại
    save.mutate({ groupId: id, edits }, { onSuccess: (_, v) => (clearSent(id, v.edits), toast.success(t('done.save'))), onError: () => toast.error(t('saveError')) });
  };

  const runConfirm = () => {
    if (!confirm || !group) return;
    const mode = confirm;
    if (mode === 'return' && !returnReason.trim()) return setReturnError(true);
    const id = group.id;
    setGroupId(id);
    const done = { onSuccess: () => (clearSent(id, edits), toast.success(t(`done.${mode}`))), onError: () => toast.error(t('actionError')) };
    setConfirm(null);
    if (mode === 'return') {
      actions.return.mutate({ groupId: id, edits, reason: returnReason }, done);
      setReturnReason('');
    } else actions[mode].mutate({ groupId: id, edits }, done);
  };

  const proposed = rows.filter((r) => r.type !== 'none').length;
  const month = data ? formatSlashMonth(data.period.month) : '';
  const approvedGroups = data?.groups.filter((g) => g.status === 'approved').length ?? 0;
  const showGroupPicker = !!data && (!isManager || data.groups.length > 1);
  // Tổng toàn TTKT như dòng Grand Total của sheet SUM — chỉ vai trò thấy mọi nhóm (BLĐ, HR, KT, Admin).
  const total = data && !isManager ? totalUsage(data.groups) : null;
  // BLĐ: chi tiết từng loại lỗi trong tooltip của nhãn "Còn N dòng cần xử lý" (thanh công cụ phải gọn 2 dòng ở 1366px).
  const issueDetail = (() => {
    if (!actsAsBoard(user.role)) return null;
    const of = (k: RowIssue) => [...issues.values()].filter((i) => i === k).length;
    const rejects = of('rejectReason');
    const granted = of('grantedRequired');
    return [rejects && t('rejectIssues', { count: rejects }), granted && t('grantedIssues', { count: granted })].filter(Boolean).join(' · ');
  })();
  const issueText = t('issues', { count: issues.size });

  const submitButton = (
    <Button size="xl" onClick={() => setConfirm('submit')} disabled={!orgReady || issues.size > 0 || busy}>
      {!orgReady && <Lock aria-hidden="true" />}
      {t('submit')}
    </Button>
  );

  return (
    <PageShell className="af-page">
      <PageHero
        title={<Trans t={t} i18nKey="title" components={{ b: <b /> }} />}
        loading={!data}
        tag={month ? t('common:roundLabel', { month }) : undefined}
        state={group ? { label: t(`status.${status}`), tone: STATUS_TONE[status] } : undefined}
        facts={
          data && [
            { icon: FileText, text: t('hero.name') },
            { icon: CalendarDays, text: t('hero.effective', { date: formatSlashDate(data.period.effectiveDate) }) },
            ...(status === 'draft' && isManager ? [{ icon: Clock, text: t('hero.deadline', { date: formatSlashDate(data.period.deadline) }) }] : []),
          ]
        }
      >
        {group && (
          <div className="af-progress">
            <span>{group.name}</span>
            <div>
              <span>{t('hero.proposed')}</span>
              <b className="tabular-nums">{t('hero.proposedValue', { count: proposed, total: group.headcount })}</b>
            </div>
          </div>
        )}
      </PageHero>

      <GuideStrip />

      {isManager && status === 'returned' && group?.returnReason && (
        <FormAlert tone="warning" className="flex-none">
          {t('returnedAlert', { reason: group.returnReason })}
        </FormAlert>
      )}

      {isError ? (
        <FormAlert tone="error" className="flex-none">
          <span className="flex-1">{t('loadError')}</span>
          <Button variant="outline" size="sm" onClick={() => void refetch()}>
            {t('common:retry')}
          </Button>
        </FormAlert>
      ) : (
        // Bảng cao vừa đủ số dòng, tối đa bằng phần còn lại của màn hình; chỉ bảng cuộn (trang không cuộn).
        <TableCard fit minRows={4}>
          <div className={cn('af-toolbar', showGroupPicker && isManager && 'af-toolbar-long')}>
            <div className="af-heading">
              <h2>
                {t('list')}
                {data && <span className="af-count tabular-nums">{visible.length}</span>}
              </h2>
              {showGroupPicker && (
                <small>
                  {t('groupPicker.label')} · {t('groupPicker.sub')}
                </small>
              )}
            </div>
            <div className="af-search">
              <Input ref={searchRef} type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t('searchPlaceholder')} aria-label={t('search')} startIcon={<Search />} />
            </div>
            {showGroupPicker && (
              <Popover open={menu === 'group'} onOpenChange={(o) => setMenu(o ? 'group' : null)}>
                <PopoverTrigger aria-label={t('groupPicker.label')} className="af-select pr-group">
                  <span>{group?.name}</span>
                  {group && <Pill tone={STATUS_TONE[status]}>{t(`status.${status}`)}</Pill>}
                  <ChevronDown aria-hidden="true" />
                </PopoverTrigger>
                <PopoverContent className="min-w-72 p-1" onKeyDown={onListKeyDown}>
                  {/* Số nhóm đã duyệt nằm trong menu (thanh công cụ phải gọn 2 dòng ở 1366px). */}
                  {!isManager && <p className="m-0 px-2.5 pt-1.5 pb-1 text-[11px] font-medium text-muted-foreground tabular-nums">{t('groupPicker.approvedCount', { approved: approvedGroups, total: data.groups.length })}</p>}
                  <div role="listbox" aria-label={t('groupPicker.label')} className="flex flex-col gap-0.5 overflow-y-auto">
                    {data.groups.map((g) => {
                      const sel = g.id === group?.id;
                      const pick = () => {
                        setGroupId(g.id);
                        setUnit(null);
                        setMenu(null);
                      };
                      return (
                        <div key={g.id} role="option" aria-selected={sel} tabIndex={-1} onClick={pick} onKeyDown={(e) => e.key === 'Enter' && pick()} className={cn(optionClass, sel && 'bg-accent text-accent-foreground')}>
                          <span className="flex flex-col gap-px">
                            <span className="font-medium">{g.name}</span>
                            <span className="text-[11px] text-muted-foreground tabular-nums">{t('groupPicker.option', { headcount: g.headcount, proposed: g.proposed })}</span>
                          </span>
                          <span className="flex items-center gap-1.5">
                            <Pill tone={STATUS_TONE[g.status]}>{t(`status.${g.status}`)}</Pill>
                            <Check aria-hidden="true" className={cn('size-3.5 flex-none text-brand-text', !sel && 'invisible')} />
                          </span>
                        </div>
                      );
                    })}
                  </div>
                  {total && (
                    <div className="mt-0.5 flex items-start justify-between gap-3 border-t border-border px-2.5 pt-2 pb-1.5 text-xs">
                      <span className="flex flex-col gap-px">
                        <span className="font-semibold">{t('groupPicker.total.label')}</span>
                        <span className="text-[11px] text-muted-foreground">{t('groupPicker.total.sub')}</span>
                      </span>
                      <span className="flex flex-col items-end gap-px whitespace-nowrap text-text-secondary tabular-nums">
                        <span>{t('groupPicker.total.promotion', { count: total.promotions, base: total.headcount, percent: formatPercent(total.promotionPercent, 1) })}</span>
                        <span>{t('groupPicker.total.raise', { count: total.raises, base: total.headcount, percent: formatPercent(total.raisePercent, 1) })}</span>
                      </span>
                    </div>
                  )}
                </PopoverContent>
              </Popover>
            )}
            {isManager && (
              <Popover open={menu === 'unit'} onOpenChange={(o) => setMenu(o ? 'unit' : null)}>
                <PopoverTrigger aria-label={t('unitFilter')} disabled={!data?.units.length} className="af-select">
                  <span>
                    {t('unitLabel')} {unit ?? t('allUnits')}
                  </span>
                  <ChevronDown aria-hidden="true" />
                </PopoverTrigger>
                <PopoverContent className="min-w-43 p-1" onKeyDown={onListKeyDown}>
                  <div role="listbox" aria-label={t('unitFilter')} className="flex flex-col gap-0.5 overflow-y-auto">
                    {[null, ...(data?.units ?? [])].map((u) => {
                      const sel = u === unit;
                      const pick = () => {
                        setUnit(u);
                        setMenu(null);
                      };
                      return (
                        <div key={u ?? 'all'} role="option" aria-selected={sel} tabIndex={-1} onClick={pick} onKeyDown={(e) => e.key === 'Enter' && pick()} className={cn(optionClass, sel && 'bg-accent text-accent-foreground')}>
                          <span>{u ?? t('allUnits')}</span>
                          <span className="text-[11px] text-muted-foreground tabular-nums">{u ? rows.filter((r) => r.unit === u).length : rows.length}</span>
                        </div>
                      );
                    })}
                  </div>
                </PopoverContent>
              </Popover>
            )}
            {group && <OrgChartButton group={group} editable={isManager && editor} />}
          </div>
          <TableCardBody className="flex flex-col border-t border-border">
            {isPending || !grid ? <TableSkeleton label={t('common:loading')} /> : grid}
          </TableCardBody>
          {/* CQ chỉ thấy cột 1–19: chú thích phần còn lại do bộ phận khác xử lý. */}
          {isManager && !isPending && (
            <p className="flex flex-none items-center gap-1.5 border-t border-border px-(--af-edge) py-2 text-xs text-muted-foreground">
              <Lock aria-hidden="true" className="size-3" />
              {t('cqFootnote')}
            </p>
          )}
        </TableCard>
      )}

      {/* Thanh dưới bảng: việc cần xử lý + hạn mức bên trái, nút lưu / gửi / duyệt bên phải. */}
      <footer className="af-foot">
        <div className="af-rules">
          {issues.size > 0 ? (
            issueDetail ? (
              <Tooltip content={issueDetail} side="top" sideOffset={6}>
                <span tabIndex={0} aria-label={`${issueText}: ${issueDetail}`} className="af-rules-warn">
                  <TriangleAlert aria-hidden="true" />
                  {issueText}
                </span>
              </Tooltip>
            ) : (
              <span className="af-rules-warn">
                <TriangleAlert aria-hidden="true" />
                {issueText}
              </span>
            )
          ) : (
            <span>
              <Info aria-hidden="true" />
              {t('meters.budget.title')}
            </span>
          )}
          {/* Hạn mức theo nhóm, cập nhật mỗi lần chọn; vượt thì cảnh báo màu cam, không chặn gửi (HEADCOUNT_RULES.mode). */}
          {/* Tooltip: "Headcount budget" nguyên văn file; vượt hạn mức thêm dòng cảnh báo. */}
          {meters.map((m) => {
            const limit = formatPercent(m.limit);
            const value = t('meters.value', { count: m.count, base: m.base, percent: formatPercent(m.percent, 1) });
            const budget = t(m.key === 'promotion' ? 'meters.budget.promotion' : 'meters.budget.raise');
            const over = m.over ? t('meters.over', { limit }) : '';
            return (
              <Tooltip
                key={m.key}
                side="top"
                sideOffset={6}
                content={
                  <span className="flex max-w-75 flex-col gap-0.5 text-left whitespace-normal">
                    <span className="font-semibold">{t('meters.budget.title')}</span>
                    <span>{budget}</span>
                    {over && <span className="mt-1">{over}</span>}
                  </span>
                }
              >
                <span
                  tabIndex={0}
                  aria-label={[`${t(`meters.${m.key}`)} ${value} ${t('meters.limit', { limit })}`, t('meters.budget.title'), budget, over].filter(Boolean).join('. ')}
                  className={cn('tabular-nums', m.over && 'af-over')}
                >
                  {m.over && <TriangleAlert aria-hidden="true" className="size-4" />}
                  <span aria-hidden="true">
                    {t(`meters.${m.key}`)} <b>{value}</b> {t('meters.limit', { limit })}
                  </span>
                </span>
              </Tooltip>
            );
          })}
        </div>
        {editor && (
          <div className="af-actions">
            {group?.savedAt && !Object.keys(edits).length && <span className="af-soft">{t('savedAt', { time: formatTime(group.savedAt) })}</span>}
            <Button variant="outline" size="xl" onClick={saveDraft} disabled={!Object.keys(edits).length || busy}>
              {save.isPending ? t('saving') : isManager ? t('saveDraft') : t('save')}
            </Button>
            {isManager &&
              (orgReady ? (
                submitButton
              ) : (
                <Tooltip content={t('submitBlocked')} side="top" sideOffset={6}>
                  <span tabIndex={0} className="af-locked">
                    {submitButton}
                  </span>
                </Tooltip>
              ))}
            {actsAsBoard(user.role) && status === 'submitted' && (
              <>
                <Button variant="outline" size="xl" onClick={() => setConfirm('return')} disabled={busy}>
                  {t('return')}
                </Button>
                <Button size="xl" onClick={() => setConfirm('approve')} disabled={issues.size > 0 || busy}>
                  {t('approve')}
                </Button>
              </>
            )}
          </div>
        )}
      </footer>

      <ConfirmDialog
        open={confirm !== null}
        onOpenChange={(o) => {
          if (o) return;
          setConfirm(null);
          setReturnError(false);
        }}
        title={confirm && group ? t(`confirm.${confirm}.title`, { group: group.name }) : ''}
        description={confirm ? t(`confirm.${confirm}.description`) : undefined}
        confirmLabel={confirm ? t(`confirm.${confirm}.confirm`) : undefined}
        cancelLabel={t('confirm.cancel')}
        tone={confirm === 'return' ? 'danger' : 'default'}
        onConfirm={runConfirm}
      >
        {confirm === 'return' && (
          <label className="flex flex-col gap-1.5 text-[13px] font-medium">
            <span>
              {t('confirm.return.reasonLabel')} <span className="text-danger-text">*</span>
            </span>
            <textarea
              rows={3}
              autoFocus
              value={returnReason}
              onChange={(e) => {
                setReturnReason(e.target.value);
                setReturnError(false);
              }}
              placeholder={t('confirm.return.reasonPlaceholder')}
              aria-invalid={returnError || undefined}
              aria-describedby={returnError ? 'return-reason-error' : undefined}
              className={cn(fieldClass, 'resize-y px-2.5 py-2 text-[13px] font-normal leading-normal', returnError ? 'border-danger-text' : 'border-border')}
            />
            {returnError && (
              <span id="return-reason-error" role="alert" className="text-xs font-normal text-danger-text">
                {t('confirm.return.reasonRequired')}
              </span>
            )}
          </label>
        )}
      </ConfirmDialog>
    </PageShell>
  );
};

export default Promotions;
