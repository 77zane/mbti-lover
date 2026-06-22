import { ApiError } from "@mbti/client";
import { type FormEvent, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";
import { Label } from "../../components/ui/label";
import { api } from "../../foundation/api/client";
import { useAsyncAction } from "../../foundation/lib/use-async-action";
import { useSession } from "../../foundation/session/session";
import { ResendVerification } from "./resend-verification";

export function LoginForm() {
  const navigate = useNavigate();
  const { refresh } = useSession();
  const { pending, error, run } = useAsyncAction();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [unverified, setUnverified] = useState(false);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    setUnverified(false);
    run(
      async () => {
        await api.auth.signIn({ email, password });
        await refresh();
        navigate("/");
      },
      (err) => {
        if (err instanceof ApiError && err.status === 403) {
          setUnverified(true);
          return "邮箱还没验证,请先完成邮箱验证";
        }
        return "邮箱或密码不对";
      },
    );
  };

  return (
    <form onSubmit={submit} className="space-y-3">
      <div className="space-y-1">
        <Label htmlFor="email">邮箱</Label>
        <Input
          id="email"
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
      </div>
      <div className="space-y-1">
        <Label htmlFor="password">密码</Label>
        <Input
          id="password"
          type="password"
          autoComplete="current-password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
      </div>
      {error && <p className="text-red-600 text-sm">{error}</p>}
      {unverified && <ResendVerification email={email} />}
      <Button type="submit" className="w-full" disabled={pending}>
        {pending ? "登录中…" : "登录"}
      </Button>
    </form>
  );
}
