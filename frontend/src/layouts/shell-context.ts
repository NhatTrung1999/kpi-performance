import { createContext, useContext } from 'react';

/** Hành động của khung trang trong mà thanh trên / trang con cần gọi. */
export type ShellContextValue = {
  /** Đăng xuất; có thay đổi chưa lưu thì hỏi xác nhận trước. */
  requestLogout: () => void;
};

export const ShellContext = createContext<ShellContextValue | null>(null);

export const useShell = () => useContext(ShellContext);
