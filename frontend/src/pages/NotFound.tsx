import { Compass } from 'lucide-react';
import { Link } from 'react-router';
import { useTranslation } from 'react-i18next';
import { KpiLogo } from '@/components/common/kpi-logo';
import { PageScene } from '@/components/common/page-scene';
import { Button } from '@/components/ui/button';
import { useAppFrame } from '@/layouts/use-app-frame';

/**
 * Trang 404 (ngoài khung ứng dụng): cùng nền tranh, logo và kiểu thẻ của các trang bên trong (theo sáng/tối). "Về trang chủ" dẫn về `/` — HomeRedirect tự đưa tới trang
 * theo vai trò, chưa đăng nhập thì về trang đăng nhập.
 */
const NotFound = () => {
  const { t } = useTranslation();
  useAppFrame();
  return (
    <div className="relative isolate flex min-h-dvh flex-col font-login text-foreground">
      <PageScene />
      <header className="af-brand px-6 py-5">
        <KpiLogo className="af-logo" />
        <span>{t('appName')}</span>
      </header>
      <main className="flex flex-1 items-center justify-center p-6">
        <div role="alert" className="af-panel flex w-full max-w-md flex-col items-center gap-3 p-8 text-center">
          <div className="flex size-16 items-center justify-center rounded-2xl bg-accent text-accent-foreground">
            <Compass className="size-7" aria-hidden="true" />
          </div>
          <p className="bg-brand-gradient bg-clip-text text-6xl font-bold tracking-tight text-transparent tabular-nums">404</p>
          <h1 className="text-xl font-bold">{t('notFound')}</h1>
          <p className="text-muted-foreground">{t('notFoundDescription')}</p>
          <Button size="lg" render={<Link to="/" />} nativeButton={false} className="mt-2 h-10 px-4">
            {t('forbidden.back')}
          </Button>
        </div>
      </main>
    </div>
  );
};

export default NotFound;
