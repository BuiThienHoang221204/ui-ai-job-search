"use client";

import { cn } from "@/lib/cn";

export const CODE_LENGTH = 6;

/** Ô nhập mã 6 số: một input trong suốt phủ lên 6 ô trang trí, nên dán được cả mã và trình đọc màn hình chỉ thấy MỘT trường thay vì sáu. */
export function CodeBoxes({
  code,
  onChange,
  error,
  disabled,
  label,
}: {
  code: string;
  onChange: (code: string) => void;
  error: string;
  disabled: boolean;
  label: string;
}) {
  return (
    <label className="group relative mx-auto block w-fit cursor-text">
      <span className="sr-only">{label}</span>
      <input
        value={code}
        onChange={(event) =>
          onChange(event.target.value.replace(/\D/g, "").slice(0, CODE_LENGTH))
        }
        inputMode="numeric"
        autoComplete="one-time-code"
        autoFocus
        disabled={disabled}
        maxLength={CODE_LENGTH}
        className="absolute inset-0 h-full w-full opacity-0"
      />
      <span className="flex gap-2" aria-hidden>
        {Array.from({ length: CODE_LENGTH }, (_, i) => (
          <span
            key={i}
            className={cn(
              "grid h-14 w-12 place-items-center rounded-xl border-[1.5px] text-[22px] font-semibold text-slate-900",
              error ? "border-red-300 bg-red-50" : "border-slate-200",
              i === Math.min(code.length, CODE_LENGTH - 1) &&
                !error &&
                "group-focus-within:border-primary-600 group-focus-within:ring-primary-50 group-focus-within:ring-4",
            )}
          >
            {code[i] ?? ""}
          </span>
        ))}
      </span>
    </label>
  );
}
