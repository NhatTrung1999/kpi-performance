import { useCallback, useEffect, useMemo, useState } from 'react';
import { Outlet, useNavigate } from 'react-router';
import { useTranslation } from 'react-i18next';
import Header from '@/components/common/Header';
import { PageScene } from '@/components/common/page-scene';
import { AppShell } from '@/components/ui/app-shell';
import { ConfirmDialog, Dialog } from '@/components/ui/dialog';
import { Kbd } from '@/components/ui/kbd';
import { useMe } from '@/hooks/use-me';
import { logout } from '@/lib/auth';
import { hasUnsavedChanges } from '@/lib/unsaved-changes';
import { ShellContext, type ShellContextValue } from './shell-context';
import { useAppFrame } from './use-app-frame';

/** Đang gõ trong ô nhập thì không bắt phím tắt một ký tự (vd. "?"). */
const isTyping = (target: EventTarget | null) =>
  target instanceof HTMLElement && (target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName));

/** Khung của mọi trang sau đăng nhập: thanh menu trên đầu (Header) + nội dung trang. */
const MainLayout = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [shortcutsOpen, setShortcutsOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  // Xác nhận phiên với server + cập nhật họ tên/vai trò mới nhất khi vào khu vực đã đăng nhập.
  useMe();
  useAppFrame();

  const signOut = useCallback(async () => {
    setConfirmOpen(false);
    await logout();
    // Đăng xuất xong về thẳng trang login, không hiện thông báo.
    navigate('/login', { replace: true });
  }, [navigate]);

  const requestLogout = useCallback(() => {
    if (hasUnsavedChanges()) setConfirmOpen(true);
    else void signOut();
  }, [signOut]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === '?' && !e.ctrlKey && !e.metaKey && !e.altKey && !isTyping(e.target)) {
        e.preventDefault();
        setShortcutsOpen(true);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const shell = useMemo<ShellContextValue>(() => ({ requestLogout }), [requestLogout]);

  const shortcuts = [
    { label: t('shortcuts.showShortcuts'), keys: t('shortcuts.keys.showShortcuts') },
    { label: t('shortcuts.closeDialog'), keys: t('shortcuts.keys.close') },
  ];

  return (
    <ShellContext.Provider value={shell}>
      {/* isolate: nền tranh (z-index âm) nằm trên nền trang, dưới nội dung. */}
      <AppShell className="isolate" band={false} header={<Header />}>
        <PageScene />
        <Outlet />
      </AppShell>

      <Dialog open={shortcutsOpen} onOpenChange={setShortcutsOpen} title={t('shortcuts.title')} description={t('shortcuts.description')} closeLabel={t('shell.close')}>
        <ul className="flex flex-col">
          {shortcuts.map((s) => (
            <li key={s.keys} className="flex items-center justify-between gap-4 border-t border-border py-2.5 text-sm first:border-t-0">
              <span>{s.label}</span>
              <Kbd>{s.keys}</Kbd>
            </li>
          ))}
        </ul>
      </Dialog>

      <ConfirmDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        title={t('shell.unsavedTitle')}
        description={t('shell.unsavedDescription')}
        cancelLabel={t('shell.cancel')}
        confirmLabel={t('shell.logout')}
        tone="danger"
        onConfirm={() => void signOut()}
      />
    </ShellContext.Provider>
  );
};

export default MainLayout;
