import { useLayoutEffect } from 'react';
import './app-frame.css';
import './app-page.css';

/**
 * Bật bảng màu của các trang bên trong khi thành phần gọi nó còn trên màn hình: gắn lớp `af` vào <html> để cả menu bật lên,
 * hộp thoại, thông báo (gắn vào body) cũng theo màu này. Trang đăng nhập không dùng nên giữ màu riêng.
 */
export function useAppFrame() {
  useLayoutEffect(() => {
    document.documentElement.classList.add('af');
    return () => document.documentElement.classList.remove('af');
  }, []);
}
