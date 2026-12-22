import { api } from "@/lib/axios";
import type { AuthResult, AuthUser, VerificationRequired } from "@/types";

export const authService = {
  login: (email: string, password: string) =>
    api
      .post<AuthResult | VerificationRequired>("/auth/login", {
        email,
        password,
      })
      .then((r) => r.data),

  register: (email: string, password: string, name: string, ref?: string) =>
    api
      .post<VerificationRequired>("/auth/register", {
        email,
        password,
        name,
        ref,
        acceptTerms: true,
      })
      .then((r) => r.data),

  googleLogin: (idToken: string, ref?: string) =>
    api
      .post<AuthResult>("/auth/google", { idToken, ref, acceptTerms: true })
      .then((r) => r.data),

  logout: () => api.post<{ ok: true }>("/auth/logout").then((r) => r.data),

  /** Đổi mật khẩu. Backend thu hồi mọi phiên khác và đặt lại cookie cho thiết bị này. */
  changePassword: (currentPassword: string, newPassword: string) =>
    api
      .post<AuthResult>("/auth/change-password", {
        currentPassword,
        newPassword,
      })
      .then((r) => r.data),

  deleteAccount: () =>
    api.delete<{ ok: true }>("/auth/account").then((r) => r.data),

  verifyCode: (email: string, code: string) =>
    api
      .post<AuthResult>("/auth/verify-code", { email, code })
      .then((r) => r.data),

  resendCode: (email: string) =>
    api.post<{ ok: true }>("/auth/resend-code", { email }).then((r) => r.data),

  /** Xin mã đặt lại mật khẩu. Luôn thành công, kể cả email chưa có tài khoản — không để lộ email nào đã đăng ký. */
  forgotPassword: (email: string) =>
    api
      .post<{ message: string }>("/auth/forgot-password", { email })
      .then((r) => r.data),

  /** Đặt lại mật khẩu bằng mã 6 số. Backend thu hồi mọi phiên cũ rồi đăng nhập luôn thiết bị này. */
  resetPassword: (email: string, code: string, newPassword: string) =>
    api
      .post<AuthResult>("/auth/reset-password", { email, code, newPassword })
      .then((r) => r.data),

  /** Lấy thông tin người dùng hiện tại, vai trò đọc tươi từ database. */
  me: () => api.get<AuthUser>("/auth/me").then((r) => r.data),
};
