import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { useTranslation } from "react-i18next";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowBigUp, ArrowRight, Eye, EyeOff, Lock, LockKeyhole, UserRound } from "lucide-react";

import { KpiLogo } from "@/components/common/kpi-logo";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { FormAlert } from "@/components/ui/form-alert";
import { Input } from "@/components/ui/input";
import { login } from "@/lib/auth";
import { invalidCredentialsMessage } from "@/lib/auth-errors";
import { loginToasts } from "@/lib/login-toasts";
import { createLoginSchema, type LoginValues } from "@/lib/validations/login";

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} role="alert" className="lp-error">
      {message}
    </p>
  );
}

function formatClock(s: number) {
  return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
}

export function LoginForm({ onSuccess }: { onSuccess?: (values: LoginValues) => void }) {
  const { t } = useTranslation(["auth", "common"]);
  const loginSchema = useMemo(() => createLoginSchema(t), [t]);
  const [showPassword, setShowPassword] = useState(false);
  const [lockLeft, setLockLeft] = useState(0);
  const [capsOn, setCapsOn] = useState(false);
  const [locked, setLocked] = useState(false);
  const inFlight = useRef(false);
  // Server báo sai thông tin: hiện dưới ô mật khẩu đến khi gõ lại hoặc gửi lại.
  const [rejected, setRejected] = useState<{ attemptsLeft?: number } | null>(null);
  const clearRejected = useCallback(() => setRejected(null), []);

  const {
    register,
    control,
    handleSubmit,
    resetField,
    setFocus,
    trigger,
    getFieldState,
    formState: { errors, isSubmitting },
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { identifier: "", password: "", remember: false },
    shouldFocusError: true,
  });

  // Đếm ngược khi server trả về thời gian khóa; nếu không có thì khóa đến khi tải lại trang.
  useEffect(() => {
    if (!locked || lockLeft <= 0) return;
    const id = window.setInterval(() => {
      setLockLeft((s) => {
        if (s <= 1) setLocked(false);
        return Math.max(0, s - 1);
      });
    }, 1000);
    return () => clearInterval(id);
  }, [locked, lockLeft]);

  // Đổi ngôn ngữ khi đang báo lỗi ô trống: kiểm tra lại để câu báo theo ngôn ngữ mới.
  useEffect(() => {
    const failed = (["identifier", "password"] as const).filter((name) => getFieldState(name).invalid);
    if (failed.length > 0) void trigger(failed);
  }, [loginSchema, getFieldState, trigger]);

  const passwordField = register("password", { onChange: clearRejected });
  // Cảnh báo Caps Lock khi gõ mật khẩu.
  const updateCaps = (e: KeyboardEvent<HTMLInputElement>) => setCapsOn(e.getModifierState("CapsLock"));

  const onSubmit = async (values: LoginValues) => {
    setRejected(null);
    try {
      const result = await login(values); // không ném lỗi — mọi lỗi đã được chuẩn hoá
      if (result.ok) {
        // Thành công thì chuyển trang ngay, không hiện thông báo.
        loginToasts.clear();
        onSuccess?.(values);
        return;
      }
      const { failure } = result;
      if (failure.kind === "locked") {
        resetField("password");
        setLockLeft(failure.retryAfter ?? 0);
        setLocked(true);
        return;
      }
      if (failure.kind === "invalid") {
        setRejected({ attemptsLeft: failure.attemptsLeft });
        setFocus("password");
      }
      loginToasts.failure(failure, () => void handleSubmit(onSubmit)());
    } finally {
      inFlight.current = false;
    }
  };

  // Chống bấm liên tục / Enter lặp trong lúc đang gọi API.
  const submit = (event: FormEvent<HTMLFormElement>) => {
    if (inFlight.current) {
      event.preventDefault();
      return;
    }
    inFlight.current = true;
    // Validate lỗi thì onSubmit không chạy → phải nhả khóa ở onInvalid.
    return handleSubmit(onSubmit, () => {
      inFlight.current = false;
    })(event);
  };

  // Sai mã tài khoản hoặc mật khẩu (server): cả hai ô viền đỏ, câu báo nằm dưới ô mật khẩu.
  const identifierError = errors.identifier?.message;
  const passwordError = errors.password?.message ?? (rejected ? invalidCredentialsMessage(rejected.attemptsLeft) : undefined);

  return (
    <form noValidate onSubmit={submit} aria-label={t("formLabel")} className="lp-card">
      <KpiLogo className="lp-logo" />
      <h1>
        {t("welcome")} <span aria-hidden="true">👋</span>
      </h1>
      <p className="lp-sub">{t("subtitle")}</p>

      {locked && (
        <FormAlert tone="error" title={t("lockedTitle")} icon={<Lock aria-hidden="true" />} className="mb-5 animate-slide-down">
          {lockLeft > 0 ? (
            <>
              {t("lockedBefore")}{" "}
              <strong className="tabular-nums text-foreground dark:text-white">{formatClock(lockLeft)}</strong>{" "}
              {t("lockedAfter")}
            </>
          ) : (
            t("lockedNoTimer")
          )}
        </FormAlert>
      )}

      <fieldset disabled={locked} className="contents">
        <div className="lp-group">
          <div className="lp-field">
            <span className="lp-icon">
              <UserRound aria-hidden="true" size={22} strokeWidth={2.2} />
            </span>
            <Input
              id="identifier"
              type="text"
              size="lg"
              autoComplete="username"
              placeholder={t("identifier")}
              aria-label={t("identifier")}
              aria-invalid={!!identifierError || !!rejected}
              aria-describedby={identifierError ? "identifier-error" : rejected ? "password-error" : undefined}
              {...register("identifier", { onChange: clearRejected })}
            />
          </div>
          <FieldError id="identifier-error" message={identifierError} />
        </div>

        <div className="lp-group">
          <div className="lp-field">
            <span className="lp-icon">
              <LockKeyhole aria-hidden="true" size={22} strokeWidth={2.2} />
            </span>
            <Input
              id="password"
              type={showPassword ? "text" : "password"}
              size="lg"
              autoComplete="current-password"
              placeholder={t("password")}
              aria-label={t("password")}
              aria-invalid={!!passwordError}
              aria-describedby={passwordError ? "password-error" : undefined}
              {...passwordField}
              onKeyDown={updateCaps}
              onKeyUp={updateCaps}
              onBlur={(e) => {
                setCapsOn(false);
                void passwordField.onBlur(e);
              }}
            />
            <button
              type="button"
              className="lp-eye"
              onClick={() => setShowPassword((v) => !v)}
              aria-label={showPassword ? t("hidePassword") : t("showPassword")}
              aria-pressed={showPassword}
              aria-controls="password"
            >
              {showPassword ? <EyeOff aria-hidden="true" size={22} strokeWidth={2.1} /> : <Eye aria-hidden="true" size={22} strokeWidth={2.1} />}
            </button>
          </div>
          <FieldError id="password-error" message={passwordError} />
          {capsOn && (
            <p role="status" className="lp-caps">
              <ArrowBigUp aria-hidden="true" className="size-4" />
              {t("capsLock")}
            </p>
          )}
        </div>

        <div className="lp-remember">
          <Controller
            control={control}
            name="remember"
            render={({ field }) => <Checkbox id="remember" checked={field.value} onCheckedChange={(v) => field.onChange(v)} />}
          />
          <label htmlFor="remember">{t("remember")}</label>
        </div>

        <Button type="submit" size="xl" loading={isSubmitting} disabled={locked} className="lp-submit">
          {isSubmitting ? t("submitting") : t("submit")}
          {!isSubmitting && (
            <span aria-hidden="true" className="lp-arrow">
              <ArrowRight size={20} strokeWidth={2.3} className="size-5" />
            </span>
          )}
        </Button>
      </fieldset>

      <p className="lp-note">
        {/* Khiên xanh lá + dấu tick trắng (theo thiết kế). */}
        <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
          <path d="M12 2L20.5 5V11.5C20.5 16.8 17 20.6 12 22.3C7 20.6 3.5 16.8 3.5 11.5V5Z" fill="#0f9d78" />
          <path d="M8.2 12L11 14.7L15.9 9.5" fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <span>{t("internalOnly")}</span>
      </p>
    </form>
  );
}
