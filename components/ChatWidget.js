"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { MessageCircle, Send, X, Sparkles } from "lucide-react";
import { api } from "@/lib/api";
import { money } from "@/lib/format";
import { Spinner } from "./ui";

const HELLO = {
  role: "assistant",
  text: "Hi, I am Bechedaw Assistant. Tell me what you want to buy, for example a used phone under 30,000 BDT in Dhaka. You can also ask how payments, reviews or selling work.",
};
const IDEAS = ["Used phone under 30000 BDT in Dhaka", "How does payment work?", "How do I become a seller?"];

export default function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([HELLO]);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const end = useRef(null);

  useEffect(() => { end.current?.scrollIntoView({ behavior: "smooth", block: "end" }); }, [messages, busy, open]);

  async function send(content) {
    const message = content.trim();
    if (!message || busy) return;
    const next = [...messages, { role: "user", text: message }];
    setMessages(next);
    setText("");
    setBusy(true);
    try {
      const history = next.slice(1).slice(-8).map(({ role, text }) => ({ role, text }));
      const { data } = await api("/ai/chat", { method: "POST", body: { messages: history }, auth: false });
      setMessages([...next, { role: "assistant", text: data.reply, listings: data.listings }]);
    } catch (error) {
      setMessages([...next, { role: "assistant", error: true, text: error.message }]);
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      {!open && (
        <button onClick={() => setOpen(true)} className="btn btn-accent fixed bottom-5 right-5 z-50 !min-h-14 !rounded-full !px-5" aria-label="Open Bechedaw Assistant">
          <MessageCircle size={20} /> <span className="hidden sm:inline">Ask Assistant</span>
        </button>
      )}
      {open && (
        <section className="fixed inset-x-3 bottom-3 z-50 flex h-[34rem] max-h-[calc(100vh-1.5rem)] flex-col overflow-hidden rounded-2xl border-2 border-nil-950 bg-white shadow-[6px_6px_0_#11173a] sm:inset-x-auto sm:right-5 sm:w-[24rem]" aria-label="Bechedaw Assistant">
          <header className="flex items-center justify-between bg-nil-900 px-4 py-3 text-white">
            <p className="flex items-center gap-2 font-bold"><Sparkles size={18} className="text-genda-500" /> Bechedaw Assistant</p>
            <button onClick={() => setOpen(false)} aria-label="Close assistant" className="rounded p-1 hover:bg-nil-700"><X size={18} /></button>
          </header>
          <div className="flex-1 space-y-4 overflow-y-auto bg-paper p-4" aria-live="polite">
            {messages.map((m, i) => (
              <div key={i} className={m.role === "user" ? "text-right" : ""}>
                <p className={`inline-block max-w-[88%] whitespace-pre-wrap rounded-2xl px-3.5 py-2.5 text-left text-sm ${m.role === "user" ? "bg-nil-900 text-white" : m.error ? "bg-lal-100 text-lal-600" : "border border-line bg-white"}`}>
                  {m.text}
                </p>
                {m.listings?.length > 0 && (
                  <div className="mt-2 grid gap-2">
                    {m.listings.map((l) => (
                      <Link key={l._id} href={`/listings/${l._id}`} onClick={() => setOpen(false)} className="flex items-center gap-3 rounded-xl border border-line bg-white p-2 text-left hover:border-nil-700">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={l.image} alt="" className="size-14 rounded-lg object-cover" />
                        <span className="min-w-0">
                          <span className="line-clamp-1 text-sm font-bold">{l.title}</span>
                          <span className="block text-xs text-mute">{l.location}</span>
                          <span className="text-sm font-extrabold">{money(l.price)}</span>
                        </span>
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            ))}
            {busy && <p className="inline-flex items-center gap-2 rounded-2xl border border-line bg-white px-3.5 py-2.5 text-sm text-mute"><Spinner className="size-4" /> Looking through listings</p>}
            {messages.length === 1 && (
              <div className="flex flex-wrap gap-2">
                {IDEAS.map((idea) => <button key={idea} onClick={() => send(idea)} className="rounded-full border border-nil-700 px-3 py-1.5 text-xs font-semibold text-nil-800 hover:bg-nil-100">{idea}</button>)}
              </div>
            )}
            <div ref={end} />
          </div>
          <form onSubmit={(e) => { e.preventDefault(); send(text); }} className="flex gap-2 border-t border-line bg-white p-3">
            <input value={text} onChange={(e) => setText(e.target.value)} maxLength={500} placeholder="What are you looking for?" className="input" aria-label="Message" />
            <button className="btn btn-primary !px-3.5" disabled={busy || !text.trim()} aria-label="Send"><Send size={18} /></button>
          </form>
        </section>
      )}
    </>
  );
}
