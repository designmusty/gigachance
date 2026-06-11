"use client";

import { useState, useTransition } from "react";
import { redeemCoupon } from "@/app/admin/kazananlar/actions";

export function RedeemCouponForm() {
  const [pending, startTransition] = useTransition();
  const [result, setResult] = useState<"ok" | "err" | null>(null);
  const [message, setMessage] = useState("");

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    setResult(null);
    startTransition(async () => {
      try {
        await redeemCoupon(formData);
        setResult("ok");
        setMessage("Coupon encaissé avec succès.");
        (e.target as HTMLFormElement).reset();
      } catch (err) {
        setResult("err");
        setMessage((err as Error).message);
      }
    });
  }

  return (
    <form onSubmit={handleSubmit} className="flex items-end gap-3 max-w-sm">
      <div className="flex-1">
        <label className="label-xs">Code coupon</label>
        <input
          name="code"
          required
          className="input font-mono uppercase"
          placeholder="GC-XXXXXXXX"
        />
      </div>
      <button
        type="submit"
        disabled={pending}
        className="rounded-lg bg-giga-ink px-4 py-2 text-sm font-semibold text-white transition hover:bg-giga-ink/80 disabled:opacity-50 mb-0"
      >
        {pending ? "…" : "Encaisser"}
      </button>
      {result && (
        <p
          className={`absolute mt-1 text-xs ${
            result === "ok" ? "text-green-600" : "text-red-600"
          }`}
        >
          {message}
        </p>
      )}
    </form>
  );
}
