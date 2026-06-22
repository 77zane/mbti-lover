import { type FormEvent, useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";
import { ChatMessage } from "../../domains/chat/chat-message";
import { useChat } from "../../domains/chat/use-chat";

export function ChatPage() {
  const { id = "" } = useParams();
  const chat = useChat(id);
  const [input, setInput] = useState("");
  const endRef = useRef<HTMLDivElement>(null);

  // A stream error (not a manual stop) refills the input so the user can resend.
  useEffect(() => {
    if (chat.failed) {
      setInput(chat.failed);
      chat.clearFailed();
    }
  }, [chat.failed, chat.clearFailed]);

  // Keep the latest message in view.
  // biome-ignore lint/correctness/useExhaustiveDependencies: scroll on any new content
  useEffect(() => {
    endRef.current?.scrollIntoView?.({ behavior: "smooth" });
  }, [chat.items, chat.text, chat.reasoning]);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const content = input.trim();
    if (!content || chat.streaming) return;
    setInput("");
    void chat.send(content);
  };

  return (
    <div className="flex h-[70dvh] flex-col">
      <Link to={`/targets/${id}`} className="text-sm text-violet-600">
        ← 返回
      </Link>

      <div className="mt-2 flex-1 space-y-3 overflow-y-auto bg-neutral-50 pb-4">
        {chat.loading && <p className="text-neutral-500 text-sm">加载中…</p>}
        {chat.loadError && (
          <p className="text-red-600 text-sm">
            加载失败。
            <button type="button" className="underline" onClick={chat.reload}>
              重试
            </button>
          </p>
        )}
        {chat.items.map((item) => (
          <ChatMessage key={item.id} item={item} />
        ))}

        {chat.streaming && (
          <div className="flex justify-start">
            <div className="max-w-[85%] rounded-2xl bg-white px-4 py-2 ring-1 ring-neutral-200">
              {chat.reasoning && (
                <details open className="mb-1">
                  <summary className="cursor-pointer text-neutral-400 text-xs">💭 思考中</summary>
                  <div className="mt-1 whitespace-pre-wrap text-neutral-400 text-xs">
                    {chat.reasoning}
                  </div>
                </details>
              )}
              <div className="whitespace-pre-wrap">{chat.text || (!chat.reasoning && "…")}</div>
            </div>
          </div>
        )}
        <div ref={endRef} />
      </div>

      <form onSubmit={submit} className="flex gap-2 border-neutral-200 border-t pt-3">
        <Input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="说点什么…"
          disabled={chat.streaming}
        />
        {chat.streaming ? (
          <Button type="button" variant="destructive" onClick={chat.stop}>
            停止
          </Button>
        ) : (
          <Button type="submit" disabled={!input.trim()}>
            发送
          </Button>
        )}
      </form>
    </div>
  );
}
