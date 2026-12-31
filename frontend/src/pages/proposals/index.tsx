import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Dialog as Sheet } from '@base-ui/react/dialog';
import { ChevronDown, Info, Layers, Search, TriangleAlert } from 'lucide-react';
import { AbcChip } from '@/components/ui/abc-chip';
import { Button } from '@/components/ui/button';
import { ConfirmDialog } from '@/components/ui/dialog';
import { FormAlert } from '@/components/ui/form-alert';
import { Input } from '@/components/ui/input';
import { PageShell, TableSkeleton } from '@/components/ui/table-page';
import { toast } from '@/components/ui/toast';
import { ABC_RULES, canEdit, isEditor, type EditableField } from '@/config/kpi-proposal';
import { useMediaQuery } from '@/hooks/use-media-query';
import { formatMoney } from '@/lib/format';
import { useCurrentUser } from '@/lib/session';
import { useUnsavedChanges } from '@/lib/unsaved-changes';
import type { ProposalEdit } from '@/services/kpiProposal';
import { ChoiceMenu } from './choice-menu';
import { FilterMenu } from './filter-menu';
import { NO_FILTER, selectRows, validateRow, type NameSort, type RowIssue } from './logic';
import { ProposalDetail } from './proposal-detail';
import { ProposalHero } from './proposal-hero';
import { ProposalList } from './proposal-list';
import {
  useApproveKpiProposal,
  useKpiProposal,
  useReturnKpiProposal,
  useSaveKpiProposalDraft,
  useSubmitKpiProposal,
} from './use-kpi-proposal';
import './proposals.css';

type ConfirmMode = 'submit' | 'approve' | 'return';

/** Dưới cỡ này khung chi tiết không đứng cạnh bảng mà trượt ra khi bấm một người (cùng mốc với proposals.css). */
const SHEET_QUERY = '(max-width: 1199px)';

/** Trang Đề xuất KPI: danh sách nhân viên bên trái, khung "Chi tiết đề xuất" bên phải (theo thiết kế trên Claude Design). */
const Proposals = () => {
  const { t } = useTranslation(['proposal', 'common']);
  const user = useCurrentUser();
  const { data, isPending, isError, refetch } = useKpiProposal();
  const save = useSaveKpiProposalDraft();
  const actions = { submit: useSubmitKpiProposal(), approve: useApproveKpiProposal(), return: useReturnKpiProposal() };

  /** Bản nháp cục bộ: chỉ các ô đã sửa, gửi lên khi lưu / gửi / duyệt / trả lại. */
  const [edits, setEdits] = useState<Record<string, ProposalEdit>>({});
  const [unit, setUnit] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState(NO_FILTER);
  const [sort, setSort] = useState<NameSort>('none');
  /** Người đã bấm chọn; `null` = chưa bấm ai (máy tính tự mở người đầu danh sách). */
  const [picked, setPicked] = useState<string | null>(null);
  /** Người vừa sửa: ở lại trong danh sách tới khi đổi người hoặc đổi bộ lọc (xem selectRows). */
  const [keep, setKeep] = useState<string | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [confirm, setConfirm] = useState<ConfirmMode | null>(null);
  const [justSaved, setJustSaved] = useState(false);
  const isSheet = useMediaQuery(SHEET_QUERY);

  // "Đã lưu" hiện trên nút 2 giây rồi về nhãn cũ.
  useEffect(() => {
    if (!justSaved) return;
    const timer = setTimeout(() => setJustSaved(false), 2000);
    return () => clearTimeout(timer);
  }, [justSaved]);

  const status = data?.status ?? 'draft';
  // Quyền theo cột lấy từ cấu hình (ROLE_EDIT), không đặt điều kiện vai trò rải rác trong trang.
  const can = (field: EditableField) => !!data && canEdit(user.role, status, field);
  const editor = !!data && isEditor(user.role, status);
  const checksAbc = can('next') || can('result');
  const dirty = Object.keys(edits).length > 0;
  useUnsavedChanges(dirty && editor);

  const rows = useMemo(() => (data?.rows ?? []).map((r) => ({ ...r, ...edits[r.psk] })), [data, edits]);
  const issues = useMemo(() => {
    const m = new Map<string, RowIssue>();
    if (checksAbc) for (const r of rows) {
      const issue = validateRow(r);
      if (issue) m.set(r.psk, issue);
    }
    return m;
  }, [rows, checksAbc]);

  const visible = useMemo(() => selectRows(rows, { unit, query, filter, sort, issues, keep }), [rows, unit, query, filter, sort, issues, keep]);
  // Người đang xem bị lọc mất thì chuyển sang người đầu danh sách.
  const index = Math.max(0, visible.findIndex((r) => r.psk === picked));
  const current = visible[index];

  const pick = (psk: string) => {
    setPicked(psk);
    setKeep(null);
    setJustSaved(false);
  };
  const open = (psk: string) => {
    pick(psk);
    if (isSheet) setSheetOpen(true);
  };
  /** Đổi điều kiện lọc: người vừa sửa không còn được giữ lại. */
  const refilter = <T,>(set: (value: T) => void) => (value: T) => {
    setKeep(null);
    set(value);
  };
  const edit = (psk: string, patch: ProposalEdit) => {
    setPicked(psk);
    setKeep(psk);
    setJustSaved(false);
    setEdits((e) => ({ ...e, [psk]: { ...e[psk], ...patch } }));
  };

  /** Bỏ khỏi bản nháp các dòng vừa gửi đi — giữ lại những gì người dùng sửa tiếp trong lúc chờ. */
  const clearSent = (sent: Record<string, ProposalEdit>) =>
    setEdits((cur) => Object.fromEntries(Object.entries(cur).filter(([k, v]) => sent[k] !== v)));

  const saveDraft = () => {
    if (!dirty) return;
    save.mutate(edits, {
      onSuccess: (_, sent) => {
        clearSent(sent);
        setJustSaved(true);
      },
      onError: () => toast.error(t('saveError')),
    });
  };

  const runConfirm = () => {
    if (!confirm) return;
    const mode = confirm;
    setConfirm(null);
    actions[mode].mutate(edits, {
      onSuccess: (_, sent) => {
        clearSent(sent);
        toast.success(t(`done.${mode}`));
      },
      onError: () => toast.error(t('actionError')),
    });
  };

  const noScope = !!data && data.units.length === 0;
  const busy = save.isPending || Object.values(actions).some((a) => a.isPending);
  const units = data?.units.join(', ') ?? '';
  const maxIncrease = formatMoney(ABC_RULES.maxIncrease);
  const progress = {
    label: t(user.role === 'BLD' ? 'badge.decided' : 'badge.filled'),
    done: rows.filter((r) => (user.role === 'BLD' ? r.boardDecision : r.duties.trim())).length,
    total: rows.length,
  };
  const empty = noScope ? (
    <>
      <strong>{t('noScopeTitle')}</strong>
      {t('noScopeHint')}
    </>
  ) : (
    t('noMatch')
  );

  const detail = data && current && (
    <ProposalDetail
      row={current}
      period={data.period}
      index={index}
      total={visible.length}
      onStep={(step) => pick(visible[index + step].psk)}
      onClose={isSheet ? () => setSheetOpen(false) : undefined}
      can={can}
      issue={issues.get(current.psk)}
      onEdit={(patch) => edit(current.psk, patch)}
      save={
        editor
          ? {
              label: t(status === 'draft' ? 'detail.save' : 'saveDraft'),
              disabled: (!dirty && !justSaved) || busy,
              saving: save.isPending,
              done: justSaved && !dirty,
              savedAt: dirty ? null : data.savedAt,
              onSave: saveDraft,
            }
          : undefined
      }
    />
  );

  return (
    <PageShell className="kp">
      <div className="kp-main">
        <ProposalHero period={data?.period} status={status} progress={progress} />

        {isError ? (
          <FormAlert tone="error" className="flex-none">
            <span className="flex-1">{t('loadError')}</span>
            <Button variant="outline" size="sm" onClick={() => void refetch()}>
              {t('common:retry')}
            </Button>
          </FormAlert>
        ) : (
          <section className="af-panel" aria-label={t('list')}>
            <div className="af-toolbar">
              <h2>
                {t('list')}
                {data && <span className="af-count tabular-nums">{visible.length}</span>}
              </h2>
              <div className="af-search">
                <Input
                  type="search"
                  value={query}
                  onChange={(e) => refilter(setQuery)(e.target.value)}
                  placeholder={t('searchPlaceholder')}
                  aria-label={t('search')}
                  startIcon={<Search />}
                />
              </div>
              <ChoiceMenu
                label={t('unitFilter')}
                value={unit}
                onChange={refilter(setUnit)}
                disabled={!data || noScope}
                options={[null, ...(data?.units ?? [])].map((u) => ({ value: u, label: u ?? t('allUnits'), count: u ? rows.filter((r) => r.unit === u).length : rows.length }))}
                className="af-select"
              >
                <Layers aria-hidden="true" />
                <span>{unit ?? t('allUnits')}</span>
                <ChevronDown aria-hidden="true" />
              </ChoiceMenu>
              <FilterMenu rows={rows} value={filter} onChange={refilter(setFilter)} issueCount={checksAbc ? issues.size : null} />
            </div>
            {isPending || !data ? (
              <TableSkeleton rows={8} label={t('common:loading')} />
            ) : (
              <ProposalList
                rows={visible}
                period={data.period}
                issues={issues}
                // Màn hình hẹp: chỉ tô dòng người dùng đã bấm, không tự tô người đầu danh sách.
                selected={isSheet ? picked : (current?.psk ?? null)}
                onOpen={open}
                onMove={isSheet ? undefined : pick}
                sort={sort}
                onSort={setSort}
                empty={empty}
              />
            )}
          </section>
        )}

        <footer className="af-foot">
          <div className="af-rules">
            {issues.size > 0 ? (
              <span className="af-rules-warn" role="status">
                <TriangleAlert aria-hidden="true" />
                {t('issues', { count: issues.size })}
              </span>
            ) : (
              <span>
                <Info aria-hidden="true" />
                {t('rules.body')}
              </span>
            )}
            <span>
              <AbcChip count={ABC_RULES.mustReduceAt} grade="C" tone="danger" />
              {t('rules.c3')}
            </span>
            <span className="tabular-nums">
              <AbcChip count={ABC_RULES.capAt} grade="C" tone="warning" />
              {t('rules.c2', { max: maxIncrease })}
            </span>
            <span>
              <AbcChip count={1} grade="C" tone="neutral" />
              {t('rules.c1')}
            </span>
          </div>
          {editor && (
            <div className="af-actions">
              {status === 'draft' ? (
                <Button size="xl" onClick={() => setConfirm('submit')} disabled={noScope || issues.size > 0 || busy}>
                  {t('submit')}
                </Button>
              ) : (
                <>
                  <Button variant="outline" size="xl" onClick={() => setConfirm('return')} disabled={busy}>
                    {t('return')}
                  </Button>
                  <Button size="xl" onClick={() => setConfirm('approve')} disabled={busy}>
                    {t('approve')}
                  </Button>
                </>
              )}
            </div>
          )}
        </footer>
      </div>

      {isSheet ? (
        <Sheet.Root open={sheetOpen && !!detail} onOpenChange={setSheetOpen}>
          <Sheet.Portal>
            <Sheet.Backdrop className="af-backdrop" />
            <Sheet.Popup aria-label={t('detail.title')} className="af-side af-sheet kp-detail">
              {detail}
            </Sheet.Popup>
          </Sheet.Portal>
        </Sheet.Root>
      ) : (
        <aside className="af-side kp-detail" aria-label={t('detail.title')}>
          {detail || (isPending ? <TableSkeleton rows={6} label={t('common:loading')} className="-mx-4" /> : <p className="kp-empty">{isError ? t('loadError') : empty}</p>)}
        </aside>
      )}

      <ConfirmDialog
        open={confirm !== null}
        onOpenChange={(o) => !o && setConfirm(null)}
        title={confirm ? t(`confirm.${confirm}.title`, { units }) : ''}
        description={confirm ? t(`confirm.${confirm}.description`) : undefined}
        confirmLabel={confirm ? t(`confirm.${confirm}.confirm`) : undefined}
        cancelLabel={t('confirm.cancel')}
        tone={confirm === 'return' ? 'danger' : 'default'}
        onConfirm={runConfirm}
      />
    </PageShell>
  );
};

export default Proposals;
