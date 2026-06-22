import type { Target } from "@mbti/client";
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ReportPanel } from "../../domains/report/report-panel";
import { api } from "../../foundation/api/client";

/** Placeholder detail — the report (slice 4) and chat entry (slice 5) land here. */
export function TargetDetailPage() {
  const { id = "" } = useParams();
  const [target, setTarget] = useState<Target | null>(null);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    let active = true;
    api.targets
      .get(id)
      .then((t) => active && setTarget(t))
      .catch(() => active && setNotFound(true));
    return () => {
      active = false;
    };
  }, [id]);

  if (notFound) {
    return (
      <p className="text-neutral-500 text-sm">
        对象不存在。
        <Link to="/" className="text-violet-600">
          返回
        </Link>
      </p>
    );
  }
  if (!target) return <p className="text-neutral-500 text-sm">加载中…</p>;

  return (
    <div>
      <Link to="/" className="text-sm text-violet-600">
        ← 返回
      </Link>
      <h1 className="mt-2 font-semibold text-lg">{target.nickname}</h1>
      <p className="text-neutral-500 text-sm">{target.mbti}</p>

      <section className="mt-6">
        <h2 className="mb-2 font-medium">兼容报告</h2>
        <ReportPanel targetId={target.id} />
      </section>

      <p className="mt-6 text-neutral-400 text-sm">(陪伴聊天 — slice 5)</p>
    </div>
  );
}
