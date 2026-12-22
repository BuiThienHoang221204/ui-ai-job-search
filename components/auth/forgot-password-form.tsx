"use client";

import { useEffect, useState } from "react";
import {
  ArrowLeft,
  EnvelopeSimple,
  WarningCircle,
} from "@phosphor-icons/react/ssr";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/form";
import { CODE_LENGTH, CodeBoxes } from "./code-boxes";
import { apiErrorMessage, apiErrorReason } from "@/lib/axios";
import { cn } from "@/lib/cn";
import { authService } from "@/services";

const RESEND_SECONDS = 60;

/** Bước 1 của luồng quên mật khẩu: xin mã về email. Backend luôn trả thành công nên bước 2 hiện ra kể cả khi email chưa có tài khoản. */
export function ForgotPasswordForm({
  onSuccess,
  onBackToLogin,
}: {
  onSuccess: () => void;
  onBackToLogin: () => void;
}) {
  const [email, setEmail] = useState("");
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await authService.forgotPassword(email);
      setSentTo(email);
    } catch (err) {
      setError(apiErrorMessage(err, "Chưa gửi được mã, thử lại sau ít phút."));
    } finally {
      setLoading(false);
    }
  }

  if (sentTo) {
    return (
      <ResetStep
        email={sentTo}
        onSuccess={onSuccess}
        onEditEmail={() => setSentTo(null)}
        onBackToLogin={onBackToLogin}
      />
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-1.5">
        <Label htmlFor="forgot-email">Email</Label>
        <Input
          id="forgot-email"
          type="email"
          autoComplete="email"
          required
          autoFocus
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="ban@example.com"
        />
      </div>

      {error && (
        <p
          role="alert"
          className="flex items-start gap-2 rounded-lg bg-red-50 p-3 text-xs text-red-700"
        >
          <WarningCircle className="mt-px size-4.5 shrink-0" />
          {error}
        </p>
      )}

      <Button type="submit" className="w-full" loading={loading}>
        {!loading && <EnvelopeSimple className="size-4.5" />}
        Gửi mã
      </Button>

      <p className="text-center text-xs text-slate-500">
        Nhớ ra mật khẩu rồi?{" "}
        <button
          type="button"
          onClick={onBackToLogin}
          className="font-semibold text-slate-900 underline underline-offset-2"
        >
          Quay lại đăng nhập
        </button>
      </p>
    </form>
  );
}

/** Bước 2: nhập mã 6 số và mật khẩu mới. Khác màn xác minh lúc đăng ký ở chỗ KHÔNG tự gửi khi đủ 6 số, vì còn ô mật khẩu bên dưới. */
function ResetStep({
  email,
  onSuccess,
  onEditEmail,
  onBackToLogin,
}: {
  email: string;
  onSuccess: () => void;
  onEditEmail: () => void;
  onBackToLogin: () => void;
}) {
  const [code, setCode] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [expired, setExpired] = useState(false);
  const [loading, setLoading] = useState(false);
  const [wait, setWait] = useState(RESEND_SECONDS);

  useEffect(() => {
    if (wait <= 0) return;
    const timer = setTimeout(() => setWait(wait - 1), 1000);
    return () => clearTimeout(timer);
  }, [wait]);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError("");
    setLoading(true);
    try {
      await authService.resetPassword(email, code, password);
      onSuccess();
    } catch (err) {
      if (apiErrorReason(err) === "CODE_EXPIRED") setExpired(true);
      setError(apiErrorMessage(err, "Chưa đặt lại được, thử lại sau ít phút."));
      setCode("");
    } finally {
      setLoading(false);
    }
  }

  const resend = async () => {
    setError("");
    setLoading(true);
    try {
      await authService.forgotPassword(email);
      setExpired(false);
      setCode("");
      setWait(RESEND_SECONDS);
    } catch (err) {
      setError(apiErrorMessage(err, "Chưa gửi lại được, thử lại sau ít phút."));
    } finally {
      setLoading(false);
    }
  };

  if (expired) {
    return (
      <div className="space-y-4">
        <p className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs leading-relaxed text-amber-800">
          {error}
        </p>
        <Button
          type="button"
          variant="secondary"
          className="w-full"
          loading={loading}
          onClick={() => void resend()}
        >
          Gửi mã mới
        </Button>
        <p className="text-center text-xs text-slate-500">
          <button
            type="button"
            onClick={onBackToLogin}
            className="font-semibold text-slate-900 underline underline-offset-2"
          >
            Quay lại đăng nhập
          </button>
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <p className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs text-slate-600">
        <span className="min-w-0">
          Gửi tới{" "}
          <span className="font-semibold break-all text-slate-900">
            {email}
          </span>
        </span>
        <button
          type="button"
          onClick={onEditEmail}
          className="text-primary-600 shrink-0 font-semibold"
        >
          Đổi email
        </button>
      </p>

      <div>
        <CodeBoxes
          code={code}
          onChange={(value) => {
            setCode(value);
            setError("");
          }}
          error={error}
          disabled={loading}
          label="Mã đặt lại gồm 6 số"
        />
        <p
          role={error ? "alert" : undefined}
          className={cn(
            "mt-2 min-h-5 text-center text-xs",
            error ? "text-red-600" : "text-slate-500",
          )}
        >
          {error || "Mã có hiệu lực 10 phút."}
        </p>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="reset-password">Mật khẩu mới</Label>
        <Input
          id="reset-password"
          type="password"
          autoComplete="new-password"
          required
          minLength={8}
          maxLength={72}
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          placeholder="Ít nhất 8 ký tự"
        />
      </div>

      <Button
        type="submit"
        className="w-full"
        loading={loading}
        disabled={code.length < CODE_LENGTH}
      >
        Đặt lại mật khẩu
      </Button>

      <p className="text-center text-xs text-slate-500">
        Chưa nhận được mã? Xem cả mục Spam, hoặc{" "}
        <button
          type="button"
          onClick={() => void resend()}
          disabled={wait > 0 || loading}
          className="text-primary-600 font-semibold disabled:cursor-not-allowed disabled:text-slate-400"
        >
          Gửi lại mã{wait > 0 && ` (${wait}s)`}
        </button>
      </p>

      <p className="text-center text-xs text-slate-500">
        <button
          type="button"
          onClick={onBackToLogin}
          className="inline-flex items-center gap-1 font-semibold text-slate-900 underline underline-offset-2"
        >
          <ArrowLeft className="size-3.5" />
          Quay lại đăng nhập
        </button>
      </p>
    </form>
  );
}
