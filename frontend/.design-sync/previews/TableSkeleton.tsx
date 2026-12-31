import { TableCard, TableCardBar, TableCardBody, TableSkeleton } from 'frontend';

/** Stands in for the grid while rows load, at about the height of the real table, so the page does not jump. */
export const InTableCard = () => (
  <TableCard>
    <TableCardBar className="border-b border-border px-5" style={{ minHeight: 56 }}>
      <h2 style={{ fontSize: 15, fontWeight: 600 }}>Team members</h2>
    </TableCardBar>
    <TableCardBody>
      <TableSkeleton rows={5} label="Loading employees" />
    </TableCardBody>
  </TableCard>
);

/** Match `rows` to the number of rows you expect. */
export const ShortList = () => (
  <TableCard>
    <TableCardBody>
      <TableSkeleton rows={2} label="Loading departments" />
    </TableCardBody>
  </TableCard>
);
