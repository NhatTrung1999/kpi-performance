import { Button, DataGrid, TableCard, TableCardBar, TableCardBody, type DataGridColumn } from 'frontend';

type Row = { id: string; unit: string; members: number; manager: string; completion: string };
const ROWS: Row[] = [
  { id: '1', unit: 'Transfer team', members: 32, manager: 'Nguyen Van An', completion: '92%' },
  { id: '2', unit: 'IT Hardware', members: 18, manager: 'Tran Thi Binh', completion: '88%' },
  { id: '3', unit: 'Costing', members: 24, manager: 'Ly Van Cuong', completion: '76%' },
  { id: '4', unit: 'Purchasing', members: 15, manager: 'Pham Thi Dung', completion: '81%' },
  { id: '5', unit: 'Sample room', members: 41, manager: 'Vo Minh Giang', completion: '58%' },
  { id: '6', unit: 'Warehouse', members: 27, manager: 'Dang Thu Ha', completion: '95%' },
];
const columns: DataGridColumn<Row>[] = [
  { key: 'unit', header: 'Department', width: 'minmax(0,24fr)', cell: (r) => <span style={{ fontWeight: 600 }}>{r.unit}</span> },
  { key: 'manager', header: 'Manager', width: 'minmax(0,22fr)', cell: (r) => r.manager },
  { key: 'members', header: 'Members', width: 'minmax(0,12fr)', align: 'end', cell: (r) => <span className="tabular-nums">{r.members}</span> },
  { key: 'completion', header: 'Completion', width: 'minmax(0,12fr)', align: 'end', cell: (r) => <span className="tabular-nums">{r.completion}</span> },
];

/** The only scroller of the card: the header row sticks while the rows scroll. DataGrid must be its direct child. */
export const ScrollingGrid = () => (
  <TableCard style={{ height: 240 }}>
    <TableCardBody className="flex flex-col">
      <DataGrid aria-label="Departments" columns={columns} rows={ROWS} rowKey={(r) => r.id} striped />
    </TableCardBody>
  </TableCard>
);

/** Empty or failed state: centre a short message in the body and say what to do next. */
export const EmptyState = () => (
  <TableCard style={{ height: 240 }}>
    <TableCardBar className="border-b border-border px-5" style={{ minHeight: 56 }}>
      <h2 style={{ fontSize: 15, fontWeight: 600 }}>Team members</h2>
    </TableCardBar>
    <TableCardBody className="flex flex-1 flex-col items-center justify-center gap-2 text-center">
      <span className="text-sm font-semibold">Couldn't load employees</span>
      <span className="text-sm text-muted-foreground">Check your connection, then try again.</span>
      <Button variant="outline" size="sm">Retry</Button>
    </TableCardBody>
  </TableCard>
);
