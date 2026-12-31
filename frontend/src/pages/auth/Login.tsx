import { useEffect } from "react";
import { useNavigate } from "react-router";
import { useTranslation } from "react-i18next";
import { ArrowRight, Clock, Megaphone, Moon, Sun } from "lucide-react";

import laptop from "@/assets/login-laptop.webp";
import { LoginForm } from "@/components/auth/login-form";
import { KpiLogo } from "@/components/common/kpi-logo";
import { LanguageSwitch } from "@/components/language-switch";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { LOGIN_ANNOUNCEMENT } from "@/config/announcements";
import { useNow } from "@/hooks/use-now";
import { formatClockParts, formatLongDate } from "@/lib/format";
import { useLanguage } from "@/lib/language";
import { measureFps } from "@/lib/perf";
import { getCurrentUser } from "@/lib/session";
import { useTheme } from "@/lib/theme";
import { homeOf } from "@/routes/config";
import { LoginScene } from "./login-scene";
import "./login.css";

const TIME_ZONE = "Asia/Ho_Chi_Minh";

// Trang công khai (trước đăng nhập): chỉ hiện giờ và thông báo công khai từ config — không có dữ liệu cá nhân/KPI.

const Login = () => {
  const { t } = useTranslation(["auth", "common"]);
  const navigate = useNavigate();
  const lang = useLanguage();
  // Máy yếu → chế độ nhẹ cho các trang trong (lib/perf.ts).
  useEffect(() => measureFps(), []);

  return (
    <div className="lp">
      <LoginScene />
      <div className="lp-brand">
        <KpiLogo className="lp-logo" />
        <span>{t("common:appName")}</span>
      </div>
      <div className="lp-corner">
        <ThemeButton />
        <LanguageSwitch />
      </div>
      <p className="lp-headline" lang={lang === "zh" ? "zh-Hant-TW" : lang}>
        <span className="lp-line-1">{t("headline.line1")}</span>
        <span className="lp-line-2">{t("headline.line2")}</span>
        <span className="lp-line-3">{t("headline.line3")}</span>
        <span className="lp-underline" />
      </p>
      <img className="lp-phone-art" src={laptop} width={1214} height={1110} alt="" />
      <main className="lp-main">
        <LoginForm onSuccess={() => navigate(homeOf(getCurrentUser().role), { replace: true })} />
      </main>
      <StatusBar />
    </div>
  );
};

/** Nút sáng/tối của trang đăng nhập: icon là chế độ đang dùng (theo thiết kế). */
function ThemeButton() {
  const { t } = useTranslation();
  const { theme, toggle } = useTheme();
  const label = theme === "dark" ? t("theme.toLight") : t("theme.toDark");
  const Icon = theme === "dark" ? Moon : Sun;
  return (
    <button type="button" className="lp-theme" aria-label={label} title={label} onClick={toggle}>
      <Icon aria-hidden="true" size={21} strokeWidth={2.1} />
    </button>
  );
}

/** Thanh giờ (TP. Hồ Chí Minh) + thông báo; chưa có thông báo thật thì chỉ có giờ và ngày. */
function StatusBar() {
  const { t } = useTranslation("auth");
  const lang = useLanguage();
  const now = useNow();
  const clock = formatClockParts(now, TIME_ZONE);
  const news = LOGIN_ANNOUNCEMENT;
  return (
    <section className="lp-status" data-news={news ? "" : undefined} aria-label={news ? t("status.timeAndNews") : t("status.time")}>
      <span className="lp-clock-icon">
        <Clock aria-hidden="true" size={23} strokeWidth={2.2} />
      </span>
      <div className="tabular-nums">
        <div className="lp-time">
          {clock.hours}:{clock.minutes} <small>{clock.period}</small>
        </div>
        <div className="lp-date">{formatLongDate(now, TIME_ZONE)}</div>
      </div>
      {news && (
        <>
          <span className="lp-divider" />
          <Megaphone aria-hidden="true" className="lp-horn" size={26} strokeWidth={2.1} />
          <span className="lp-news">{news.title[lang]}</span>
          {news.description && (
            <Popover>
              <PopoverTrigger className="lp-more" aria-label={t("status.viewNews")}>
                <ArrowRight aria-hidden="true" size={20} strokeWidth={2.3} />
              </PopoverTrigger>
              <PopoverContent side="top" align="end" sideOffset={22} className="w-80 gap-1 p-4">
                <strong className="text-sm font-semibold">{news.title[lang]}</strong>
                <p className="text-sm leading-relaxed text-text-secondary">{news.description[lang]}</p>
              </PopoverContent>
            </Popover>
          )}
        </>
      )}
    </section>
  );
}

export default Login;
