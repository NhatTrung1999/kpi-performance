import { Equal, Pause, Plus, TrendingDown, TrendingUp, X, type LucideIcon } from 'lucide-react';
import type { ProposalResult } from '@/config/kpi-proposal';

/** Biểu tượng và màu nhãn của từng kết quả đánh giá (theo thiết kế); màu khai báo ở proposals.css (`[data-tone]`). */
export const RESULT_STYLE: Record<ProposalResult, { icon: LucideIcon; tone: 'up' | 'down' | 'pause' | 'same' }> = {
  suspend: { icon: Pause, tone: 'pause' },
  sick: { icon: TrendingDown, tone: 'down' },
  cancel: { icon: X, tone: 'down' },
  maintain: { icon: Equal, tone: 'same' },
  increase: { icon: TrendingUp, tone: 'up' },
  reduce: { icon: TrendingDown, tone: 'down' },
  add: { icon: Plus, tone: 'up' },
};
