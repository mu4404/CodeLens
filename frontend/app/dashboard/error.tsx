"use client";

import { useEffect } from "react";

export default function DashboardError({
  error,
  reset,
}: Readonly<{
  error: Error & { digest?: string };
  reset: () => void;
}>) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="max-w-[1080px] mx-auto px-8 py-24 text-center">
      {error.digest && (
        <p className="font-mono text-xs text-muted-2 mb-3">{error.digest}</p>
      )}
      <h2 className="text-[22px] font-bold tracking-tight mb-2">
        데이터를 불러올 수 없습니다
      </h2>
      <p className="text-sm text-muted mb-8">
        잠시 후 다시 시도하거나 서버 상태를 확인해주세요.
      </p>
      <button
        onClick={reset}
        className="px-5 py-2 rounded-xl bg-foreground text-background text-sm font-semibold hover:opacity-80 active:scale-[0.97] transition-all duration-100"
      >
        다시 시도
      </button>
    </div>
  );
}
