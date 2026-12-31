import { ChevronDown, LogOut } from "lucide-react";
import { useTranslation } from "react-i18next";
import { NavLink } from "react-router";
import { KpiLogo } from "@/components/common/kpi-logo";
import { LanguageSwitch } from "@/components/language-switch";
import { ThemeToggle } from "@/components/theme-toggle";
import { AccountMenu } from "@/components/ui/account-menu";
import { useShell } from "@/layouts/shell-context";
import { initialsOf, portalOf, useCurrentUser } from "@/lib/session";
import { navItemsOf, ROLE_GATING } from "@/routes/config";

/**
 * Thanh trên chung của trang trong: logo, menu chính (các trang vai trò được vào), sáng/tối, ngôn ngữ, tài khoản.
 * Kiểu dáng ở layouts/app-frame.css.
 */
const Header = () => {
  const { t } = useTranslation(["common", "nav"]);
  const shell = useShell();
  const user = useCurrentUser();

  return (
    <header className="af-bar">
      <div className="af-brand">
        <KpiLogo className="af-logo" />
        <span>{t("appName")}</span>
      </div>
      <span aria-hidden="true" className="af-split" />
      <nav aria-label={t("mainNav")} className="af-nav">
        {navItemsOf(user.role).map(({ to, title: key, icon: Icon }) => (
          <NavLink key={to} to={to} title={t(`nav:${key}`)}>
            <Icon aria-hidden="true" strokeWidth={1.9} />
            <span>{t(`nav:${key}`)}</span>
          </NavLink>
        ))}
      </nav>
      <div className="af-tools">
        <ThemeToggle className="af-theme" />
        <LanguageSwitch className="af-lang" />
        <div className="af-account">
          <AccountMenu
            name={user.name}
            initials={initialsOf(user.name)}
            title={user.title || (ROLE_GATING ? (user.roleKnown ? portalOf(user.role) : t("unknownRole")) : undefined)}
            email={user.email || undefined}
            triggerLabel={t("shell.accountMenu")}
            items={[
              { key: "logout", label: t("shell.logout"), icon: <LogOut strokeWidth={1.8} />, tone: "danger", onSelect: () => shell?.requestLogout() },
            ]}
          />
          <ChevronDown aria-hidden="true" />
        </div>
      </div>
    </header>
  );
};

export default Header;
