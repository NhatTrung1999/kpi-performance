import { AbcChip } from 'frontend';

/** Tone follows the rating by default: 3C and up is danger, 2C is warning, everything else is neutral. */
export const DefaultTones = () => (
  <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
    <AbcChip count={8} grade="A" />
    <AbcChip count={3} grade="B" />
    <AbcChip count={1} grade="C" />
    <AbcChip count={2} grade="C" />
    <AbcChip count={4} grade="C" />
  </div>
);

/** Pass `tone` when the app has its own rule, e.g. 2C already blocks a raise. */
export const CustomTone = () => (
  <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
    <AbcChip count={10} grade="A" tone="neutral" />
    <AbcChip count={2} grade="C" tone="danger" />
  </div>
);

/** Typical use: a 12-month rating summary inside a table row. */
export const InRow = () => (
  <div className="bg-card border-border" style={{ width: 300, border: '1px solid var(--border)', borderRadius: 10 }}>
    {[
      { name: 'Nguyen Van An', ratings: [[9, 'A'], [3, 'B']] },
      { name: 'Tran Thi Binh', ratings: [[7, 'A'], [3, 'B'], [2, 'C']] },
      { name: 'Ly Van Cuong', ratings: [[5, 'A'], [3, 'B'], [4, 'C']] },
    ].map((r, i) => (
      <div key={r.name} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: 40, padding: '0 12px', borderTop: i ? '1px solid var(--border)' : undefined }}>
        <span style={{ fontSize: 13, fontWeight: 600 }}>{r.name}</span>
        <span style={{ display: 'flex', gap: 4 }}>
          {r.ratings.map(([count, grade]) => (
            <AbcChip key={grade} count={Number(count)} grade={String(grade)} />
          ))}
        </span>
      </div>
    ))}
  </div>
);
