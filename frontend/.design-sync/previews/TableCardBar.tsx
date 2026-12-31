import { Button, Input, Pill, TableCard, TableCardBar } from 'frontend';

const Search = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM21 21l-4.3-4.3" />
  </svg>
);
const Chevron = ({ d }: { d: string }) => (
  <svg viewBox="0 0 24 24" width={16} height={16} fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={d} />
  </svg>
);

/** Top bar: title on the left, count or actions on the right, hairline below. */
export const TitleBar = () => (
  <TableCard>
    <TableCardBar className="justify-between border-b border-border px-5" style={{ minHeight: 56 }}>
      <h2 style={{ fontSize: 15, fontWeight: 600 }}>Team members</h2>
      <Pill>128 employees</Pill>
    </TableCardBar>
  </TableCard>
);

/** Toolbar: search plus the page's one primary action. */
export const Toolbar = () => (
  <TableCard>
    <TableCardBar className="justify-between border-b border-border px-4 py-3">
      <div style={{ width: 280 }}>
        <Input type="search" placeholder="Search name / employee ID" aria-label="Search employees" startIcon={<Search />} />
      </div>
      <div style={{ display: 'flex', gap: 8 }}>
        <Button variant="outline" size="lg">Save draft</Button>
        <Button size="lg">Submit</Button>
      </div>
    </TableCardBar>
  </TableCard>
);

/** Bottom bar: range on the left, pager on the right, hairline above. */
export const Pagination = () => (
  <TableCard>
    <TableCardBar className="justify-between border-t border-border px-5" style={{ height: 56 }}>
      <span className="text-muted-foreground" style={{ fontSize: 13 }}>
        Showing <b className="text-foreground tabular-nums" style={{ fontWeight: 600 }}>21–40</b> of 128 employees
      </span>
      <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
        <Button variant="outline" size="icon" aria-label="Previous page"><Chevron d="m15 18-6-6 6-6" /></Button>
        <span className="text-muted-foreground tabular-nums" style={{ minWidth: 64, textAlign: 'center', fontSize: 13 }}>2 / 7</span>
        <Button variant="outline" size="icon" aria-label="Next page"><Chevron d="m9 18 6-6-6-6" /></Button>
      </div>
    </TableCardBar>
  </TableCard>
);
