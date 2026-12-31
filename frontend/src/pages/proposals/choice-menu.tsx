import { useState, type ReactNode } from 'react';
import { Check } from 'lucide-react';
import { Popover, PopoverContent, PopoverTrigger, onListKeyDown } from '@/components/ui/popover';
import { cn } from '@/lib/utils';

type Choice<T> = { value: T; label: string; hint?: string; count?: number };

type ChoiceMenuProps<T> = {
  /** Nhãn cho trình đọc màn hình (nút và danh sách). */
  label: string;
  value: T;
  options: Choice<T>[];
  onChange: (value: T) => void;
  /** Nội dung nút mở danh sách. */
  children: ReactNode;
  className?: string;
  contentClassName?: string;
  align?: 'start' | 'end';
  disabled?: boolean;
  invalid?: boolean;
  tone?: string;
};

/** Ô chọn một giá trị (đơn vị, kết quả đánh giá): nút + danh sách Popover, dùng được bằng bàn phím. */
export function ChoiceMenu<T extends string | null>({ label, value, options, onChange, children, className, contentClassName, align, disabled, invalid, tone }: ChoiceMenuProps<T>) {
  const [open, setOpen] = useState(false);
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger aria-label={label} aria-invalid={invalid || undefined} disabled={disabled} data-tone={tone} className={className}>
        {children}
      </PopoverTrigger>
      <PopoverContent align={align} className={cn('min-w-43 p-1', contentClassName)} onKeyDown={onListKeyDown}>
        <div role="listbox" aria-label={label} className="flex flex-col gap-0.5 overflow-y-auto">
          {options.map((o) => {
            const selected = o.value === value;
            const pick = () => {
              onChange(o.value);
              setOpen(false);
            };
            return (
              <div
                key={o.value ?? ''}
                role="option"
                aria-selected={selected}
                tabIndex={-1}
                onClick={pick}
                onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), pick())}
                className={cn(
                  'flex min-h-9 cursor-pointer items-center justify-between gap-3 rounded-lg px-2.5 py-1.5 text-[13px] outline-none hover:bg-muted focus-visible:bg-muted focus-visible:ring-2 focus-visible:ring-brand/50',
                  selected && 'bg-accent text-accent-foreground'
                )}
              >
                <span className="flex flex-col gap-px">
                  <span className="font-medium">{o.label}</span>
                  {o.hint && <span className="text-[11px] text-muted-foreground">{o.hint}</span>}
                </span>
                {o.count !== undefined ? (
                  <span className="text-[11px] text-muted-foreground tabular-nums">{o.count}</span>
                ) : (
                  selected && <Check aria-hidden="true" className="size-3.5 flex-none text-brand-text" />
                )}
              </div>
            );
          })}
        </div>
      </PopoverContent>
    </Popover>
  );
}
