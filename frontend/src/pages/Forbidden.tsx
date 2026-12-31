import { ShieldAlert } from 'lucide-react';
import { Link } from 'react-router';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { useCurrentUser } from '@/lib/session';
import { homeOf } from '@/routes/config';

const Forbidden = () => {
  const { t } = useTranslation();
  const { role } = useCurrentUser();
  return (
    <main className="flex flex-1 items-center justify-center p-6">
      <div role="alert" className="af-panel flex w-full max-w-md flex-col items-center gap-3 p-8 text-center">
        <div className="flex size-16 items-center justify-center rounded-2xl bg-accent text-accent-foreground">
          <ShieldAlert className="size-7" aria-hidden="true" />
        </div>
        <h1 className="text-xl font-bold">{t('forbidden.heading')}</h1>
        <p className="text-muted-foreground">{t('forbidden.description')}</p>
        <Button size="lg" render={<Link to={homeOf(role)} />} nativeButton={false} className="mt-2 h-10 px-4">
          {t('forbidden.back')}
        </Button>
      </div>
    </main>
  );
};

export default Forbidden;
