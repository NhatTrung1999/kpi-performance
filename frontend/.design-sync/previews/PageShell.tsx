import { AccountMenu, AppShell, Button, DataGrid, Input, PageBanner, PageShell, Pill, TableCard, TableCardBody, type DataGridColumn } from 'frontend';

const Icon = ({ d }: { d: string }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={d} />
  </svg>
);
const CHART = 'M3 3v16a2 2 0 0 0 2 2h16M7 14l4-4 3 3 6-7';
const FILE = 'M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zM14 2v6h6M8 13h8M8 17h6';
const SEARCH = 'M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM21 21l-4.3-4.3';

type Row = { id: string; unit: string; name: string; result: 'Increase' | 'Keep' | 'Reduce'; previous: number; current: number };
const ROWS: Row[] = [
  { id: '1', unit: 'BHTC', name: 'Nguyen Van An', result: 'Increase', previous: 1_500_000, current: 2_000_000 },
  { id: '2', unit: 'PLDM', name: 'Tran Thi Binh', result: 'Keep', previous: 1_000_000, current: 1_000_000 },
  { id: '3', unit: 'XYZ', name: 'Ly Van Cuong', result: 'Reduce', previous: 2_000_000, current: 1_000_000 },
  { id: '4', unit: 'BHTC', name: 'Pham Thi Dung', result: 'Increase', previous: 800_000, current: 1_200_000 },
  { id: '5', unit: 'PLDM', name: 'Vo Minh Giang', result: 'Keep', previous: 1_200_000, current: 1_200_000 },
];
const money = (n: number) => (n < 0 ? `(${Math.abs(n).toLocaleString('en-US')})` : n.toLocaleString('en-US'));
const sum = (f: (r: Row) => number) => money(ROWS.reduce((s, r) => s + f(r), 0));
const TONE = { Increase: 'success', Keep: 'neutral', Reduce: 'danger' } as const;

const columns: DataGridColumn<Row>[] = [
  { key: 'unit', header: 'Unit', width: 88, pinned: true, cell: (r) => r.unit },
  { key: 'name', header: 'Full name', width: 180, pinned: true, cell: (r) => <span style={{ fontWeight: 600 }}>{r.name}</span> },
  { key: 'result', header: 'Evaluation result', width: 'minmax(160px,1fr)', cell: (r) => <Pill tone={TONE[r.result]}>{r.result}</Pill> },
  { key: 'previous', header: '2026 07-09', width: 140, align: 'end', cell: (r) => money(r.previous), footer: sum((r) => r.previous) },
  { key: 'current', header: '2026 10-12', width: 140, align: 'end', tone: 'input', cell: (r) => money(r.current), footer: sum((r) => r.current) },
  { key: 'diff', header: 'Difference', width: 140, align: 'end', cellClassName: (r) => (r.current < r.previous ? 'text-danger-text' : undefined), cell: (r) => money(r.current - r.previous), footer: sum((r) => r.current - r.previous) },
];

/** A full table page: PageShell is the `<main>` inside AppShell and stacks PageBanner, toolbar and TableCard. */
export const TablePage = () => (
  <AppShell
    header={
      <header style={{ position: 'relative', zIndex: 20, display: 'flex', alignItems: 'center', gap: 10, height: 64, marginTop: 12, padding: '0 28px 0 36px' }}>
        <div className="app-logo" style={{ width: 32, height: 32, borderRadius: 10, display: 'grid', placeItems: 'center' }}>
          <span style={{ width: 17, height: 17 }}><Icon d={CHART} /></span>
        </div>
        <span style={{ flex: 1, fontSize: 15, fontWeight: 700 }}>KPI Performance</span>
        <Pill tone="brand">Round 10/2026</Pill>
        <AccountMenu name="Linh Tran" initials="LT" title="Manager" items={[{ key: 'logout', label: 'Log out', tone: 'danger', onSelect: () => {} }]} />
      </header>
    }
  >
    <PageShell>
      <PageBanner
        compact
        icon={<Icon d={FILE} />}
        title="KPI proposal, round 10/2026"
        subtitle="Applies to October – December 2026"
        badges={[
          { label: 'Open', value: 'until 2026/10/25', dot: true },
          { label: 'Filled in', value: '3/5' },
        ]}
      />
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
        <div style={{ width: 260 }}>
          <Input type="search" placeholder="Search name / employee ID" aria-label="Search employees" startIcon={<Icon d={SEARCH} />} />
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <Button variant="outline" size="lg">Save draft</Button>
          <Button size="lg">Submit</Button>
        </div>
      </div>
      <TableCard fit>
        <TableCardBody className="flex flex-col">
          <DataGrid aria-label="KPI proposals" columns={columns} rows={ROWS} rowKey={(r) => r.id} striped footerLabel="Total" />
        </TableCardBody>
      </TableCard>
    </PageShell>
  </AppShell>
);
