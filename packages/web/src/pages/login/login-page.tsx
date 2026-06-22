import { Button } from "../../components/ui/button";

/** Placeholder — the real auth form lands in the auth slice (slice 1). */
export function LoginPage() {
  return (
    <div className="flex min-h-dvh items-center justify-center bg-neutral-50 px-4">
      <div className="w-full max-w-sm rounded-xl border border-neutral-200 bg-white p-6 text-center">
        <h1 className="font-semibold text-lg">登录</h1>
        <p className="mt-2 text-neutral-500 text-sm">(登录表单待实现 — slice 1)</p>
        <Button className="mt-4 w-full" disabled>
          登录
        </Button>
      </div>
    </div>
  );
}
