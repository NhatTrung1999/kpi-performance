import { toast } from "sonner";
import i18n from "@/i18n";
import { describeLoginFailure, type LoginFailure } from "./auth-errors";

/**
 * Lỗi đăng nhập từ server không gắn với ô nhập nào (mất mạng, 429, chưa được cấp quyền, lỗi lạ) → toast.
 * Lỗi từng ô và "sai mã tài khoản hoặc mật khẩu" hiện dưới ô trong form (toast chỉ cảnh báo khi sắp bị khóa);
 * trạng thái khóa có banner đếm ngược trong form.
 * id cố định cho từng loại → bấm liên tục chỉ cập nhật một toast, không xếp chồng.
 */
type ToastFailure = Exclude<LoginFailure, { kind: "locked" | "invalid" }>;

const ID: Record<ToastFailure["kind"] | "warning", string> = {
  warning: "login-warning",
  "rate-limited": "login-rate-limited",
  "no-access": "login-no-access",
  unavailable: "login-unavailable",
  unknown: "login-unknown",
};

const DURATION = 5000;
/** Tắt các toast khác, giữ lại `keep`: tắt rồi tạo lại cùng id trong một nhịp sẽ làm toast mới biến mất. */
const dismissExcept = (...keep: string[]) =>
  Object.values(ID).forEach((id) => !keep.includes(id) && toast.dismiss(id));

export const loginToasts = {
  failure(failure: LoginFailure, onRetry: () => void) {
    if (failure.kind === "locked") return; // khóa tài khoản có banner riêng trong form
    if (failure.kind === "invalid") {
      dismissExcept(ID.warning);
      if (failure.attemptsLeft !== undefined && failure.attemptsLeft <= 2) {
        toast.warning(i18n.t("errors:lastAttempts", { count: failure.attemptsLeft }), {
          id: ID.warning,
          description: i18n.t("errors:lastAttemptsHint"),
          duration: DURATION,
        });
      } else {
        toast.dismiss(ID.warning);
      }
      return;
    }
    dismissExcept(ID[failure.kind]);
    const { title, description, tone, retry } = describeLoginFailure(failure);
    const show = tone === "warning" ? toast.warning : toast.error;
    show(title, {
      id: ID[failure.kind],
      description,
      duration: DURATION,
      action: retry
        ? {
            label: i18n.t("errors:retry"),
            onClick: () => {
              toast.dismiss(ID[failure.kind]);
              onRetry();
            },
          }
        : undefined,
    });
  },

  /** Đăng nhập thành công: đóng mọi toast lỗi còn sót, không hiện thông báo thành công. */
  clear() {
    dismissExcept();
  },
};
