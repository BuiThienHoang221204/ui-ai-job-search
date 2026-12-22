export interface AuthUser {
  id: string;
  email: string;
  name: string;
  role: "USER" | "ADMIN";
  /** Sai với tài khoản chỉ đăng nhập bằng Google — chưa từng có mật khẩu để đổi. */
  hasPassword: boolean;
}
