import type { Language } from '@/i18n';

/**
 * Thông báo công khai trên trang đăng nhập (thanh giờ ở góc dưới).
 * Tạm thời khai báo ở đây; sau này chuyển sang API do admin quản lý — giữ nguyên kiểu dưới đây làm hợp đồng dữ liệu.
 * Trang hiển thị TRƯỚC khi đăng nhập: chỉ đưa thông tin công khai, KHÔNG có tên người hay số liệu nội bộ.
 */
export interface LoginAnnouncement {
  /** Một câu ngắn hiện trên thanh, đủ 3 ngôn ngữ. */
  title: Record<Language, string>;
  /** Nội dung chi tiết, mở bằng nút mũi tên; bỏ trống thì không có nút. */
  description?: Record<Language, string>;
}

/** `null` = chưa có thông báo thật: thanh chỉ hiện giờ và ngày. Không điền nội dung mẫu vào đây. */
export const LOGIN_ANNOUNCEMENT: LoginAnnouncement | null = null;
