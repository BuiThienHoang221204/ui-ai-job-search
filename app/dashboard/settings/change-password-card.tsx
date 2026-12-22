"use client";

import { useState } from "react";
import { Key } from "@phosphor-icons/react/ssr";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/form";
import { SectionCard } from "@/components/ui/section-card";
import { apiErrorMessage } from "@/lib/axios";
import { useSession } from "@/hooks/use-session";
import { authService } from "@/services";

const MIN_LENGTH = 8;

/** Đổi mật khẩu. Backend tăng `tokenVersion` nên mọi thiết bị khác bị đăng xuất; thiết bị này nhận cookie mới trong cùng response. */
export function ChangePasswordCard() {
  const { user } = useSession();
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  const tooShort = next.length > 0 && next.length < MIN_LENGTH;
  const mismatch = confirm.length > 0 && next !== confirm;
  const ready =
    current.length > 0 && next.length >= MIN_LENGTH && next === confirm;

  async function handleSubmit() {
    setSaving(true);
    setError(null);
    setDone(false);
    try {
      await authService.changePassword(current, next);
      setCurrent("");
      setNext("");
      setConfirm("");
      setDone(true);
    } catch (err) {
      setError(apiErrorMessage(err, "Chưa đổi được mật khẩu. Thử lại sau."));
    } finally {
      setSaving(false);
    }
  }

  if (user?.hasPassword === false) {
    return (
      <SectionCard icon={Key} title="Mật khẩu">
        <p className="max-w-2xl text-sm text-slate-600">
          Bạn đang đăng nhập bằng Google nên tài khoản chưa có mật khẩu. Cứ
          tiếp tục đăng nhập bằng Google như hiện nay. Nếu muốn có thêm mật
          khẩu để đăng nhập, hãy đăng xuất rồi chọn{" "}
          <span className="font-semibold text-slate-900">Quên mật khẩu?</span>{" "}
          ở màn hình đăng nhập.
        </p>
      </SectionCard>
    );
  }

  return (
    <SectionCard icon={Key} title="Đổi mật khẩu">
      <p className="max-w-2xl text-sm text-slate-600">
        Đổi xong, các thiết bị khác đang đăng nhập sẽ bị đăng xuất. Thiết bị này
        vẫn giữ phiên.
      </p>

      <form
        className="mt-4 grid gap-4 sm:max-w-md"
        onSubmit={(event) => {
          event.preventDefault();
          void handleSubmit();
        }}
      >
        <div className="space-y-1.5">
          <Label htmlFor="current-password">Mật khẩu hiện tại</Label>
          <Input
            id="current-password"
            type="password"
            autoComplete="current-password"
            value={current}
            onChange={(event) => setCurrent(event.target.value)}
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="new-password">Mật khẩu mới</Label>
          <Input
            id="new-password"
            type="password"
            autoComplete="new-password"
            value={next}
            onChange={(event) => setNext(event.target.value)}
          />
          {tooShort && (
            <p className="text-xs text-rose-600">
              Mật khẩu tối thiểu {MIN_LENGTH} ký tự.
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="confirm-password">Nhập lại mật khẩu mới</Label>
          <Input
            id="confirm-password"
            type="password"
            autoComplete="new-password"
            value={confirm}
            onChange={(event) => setConfirm(event.target.value)}
          />
          {mismatch && (
            <p className="text-xs text-rose-600">
              Hai lần nhập chưa khớp nhau.
            </p>
          )}
        </div>

        {error && (
          <p role="alert" className="text-sm text-rose-600">
            {error}
          </p>
        )}
        {done && (
          <p role="status" className="text-sm text-emerald-700">
            Đã đổi mật khẩu. Lần đăng nhập sau hãy dùng mật khẩu mới.
          </p>
        )}

        <div>
          <Button type="submit" loading={saving} disabled={!ready}>
            Đổi mật khẩu
          </Button>
        </div>
      </form>
    </SectionCard>
  );
}
