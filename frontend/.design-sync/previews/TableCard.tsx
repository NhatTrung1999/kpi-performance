import { Button, DataGrid, Pill, TableCard, TableCardBar, TableCardBody, type DataGridColumn } from 'frontend';

type Person = { id: string; name: string; unit: string; join: string; result: 'On track' | 'At risk' | 'Behind' };
const PEOPLE: Person[] = [
  { id: '20815', name: 'Nguyen Van An', unit: 'Transfer team', join: '2015/01/15', result: 'On track' },
  { id: '21307', name: 'Tran Thi Binh', unit: 'Transfer team', join: '2017/06/02', result: 'On track' },
  { id: '22940', name: 'Ly Van Cuong', unit: 'IT Hardware', join: '2019/03/18', result: 'At risk' },
  { id: '23118', name: 'Pham Thi Dung', unit: 'IT Hardware', join: '2020/11/09', result: 'Behind' },
  { id: '23561', name: 'Vo Minh Giang', unit: 'Costing', join: '2021/08/23', result: 'On track' },
];
const TONE = { 'On track': 'success', 'At risk': 'warning', Behind: 'danger' } as const;

const columns: DataGridColumn<Person>[] = [
  { key: 'id', header: 'Employee ID', width: 'minmax(0,12fr)', cell: (r) => <span className="tabular-nums">{r.id}</span> },
  { key: 'name', header: 'Full name', width: 'minmax(0,24fr)', cell: (r) => <span style={{ fontWeight: 600 }}>{r.name}</span> },
  { key: 'unit', header: 'Department', width: 'minmax(0,20fr)', cell: (r) => r.unit },
  { key: 'join', header: 'Join date', width: 'minmax(0,14fr)', cell: (r) => <span className="tabular-nums">{r.join}</span> },
  { key: 'result', header: 'Result', width: 'minmax(0,12fr)', cell: (r) => <Pill tone={TONE[r.result]}>{r.result}</Pill> },
];

/** Title bar, scrolling body, footer bar. Only TableCardBody scrolls; both bars stay put. */
export const TitleBodyFooter = () => (
  <TableCard style={{ height: 444 }}>
    <TableCardBar className="justify-between border-b border-border px-5" style={{ minHeight: 56 }}>
      <h2 style={{ fontSize: 15, fontWeight: 600 }}>Team members</h2>
      <Pill>128 employees</Pill>
    </TableCardBar>
    <TableCardBody className="flex flex-col">
      <DataGrid aria-label="Team members" columns={columns} rows={PEOPLE} rowKey={(r) => r.id} density="comfortable" striped hoverRows />
    </TableCardBody>
    <TableCardBar className="justify-between border-t border-border px-5" style={{ height: 56 }}>
      <span className="text-muted-foreground" style={{ fontSize: 13 }}>
        Showing <b className="text-foreground tabular-nums" style={{ fontWeight: 600 }}>1–5</b> of 128
      </span>
      <div style={{ display: 'flex', gap: 8 }}>
        <Button variant="outline" disabled>Previous</Button>
        <Button variant="outline">Next</Button>
      </div>
    </TableCardBar>
  </TableCard>
);

/** `fit`: the card is only as tall as its rows, so a short list leaves no empty space inside the card. */
export const FitToRows = () => (
  <TableCard fit>
    <TableCardBody className="flex flex-col">
      <DataGrid aria-label="IT Hardware" columns={columns} rows={PEOPLE.filter((p) => p.unit === 'IT Hardware')} rowKey={(r) => r.id} striped />
    </TableCardBody>
  </TableCard>
);
