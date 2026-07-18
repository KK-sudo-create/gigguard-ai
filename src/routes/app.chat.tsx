import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import { useUser } from "@/lib/user-store";
import { useVoice, speak, stopSpeaking } from "@/lib/voice";
import { Send, Sparkles, ShieldCheck, Loader2, Mic, MicOff, Volume2, VolumeX } from "lucide-react";

export const Route = createFileRoute("/app/chat")({ component: ChatPage });

type Msg = { role: "user" | "assistant"; content: string };

const SUGGESTIONS = [
  "I met with an accident on-duty",
  "How do I enrol in PMSBY?",
  "What benefits does my platform give me?",
  "I was hospitalised — what should I do?",
];

function ChatPage() {
  const user = useUser();
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [voiceReply, setVoiceReply] = useState(true);
  const [speakingNow, setSpeakingNow] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  const { listening, interim, supported, start, stop } = useVoice({
    lang: user?.language,
    onFinal: (text) => send(text),
  });

  useEffect(
    () => endRef.current?.scrollIntoView({ behavior: "smooth" }),
    [messages, loading, interim],
  );

  useEffect(() => () => stopSpeaking(), []);

  async function send(text: string) {
    if (!text.trim() || loading) return;
    stopSpeaking();
    const next = [...messages, { role: "user" as const, content: text }];
    setMessages(next);
    setInput("");
    setLoading(true);
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ messages: next, profile: user }),
      });
      const data = (await res.json()) as { reply?: string; error?: string };
      if (data.reply) {
        setMessages((m) => [...m, { role: "assistant", content: data.reply as string }]);
        if (voiceReply) {
          setSpeakingNow(true);
          speak(data.reply, user?.language);
          const check = setInterval(() => {
            if (!window.speechSynthesis?.speaking) {
              setSpeakingNow(false);
              clearInterval(check);
            }
          }, 300);
        }
      } else {
        setMessages((m) => [
          ...m,
          { role: "assistant", content: `Sorry, something went wrong. ${data.error ?? ""}` },
        ]);
      }
    } catch {
      setMessages((m) => [
        ...m,
        { role: "assistant", content: "Network error. Please try again in a moment." },
      ]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="h-[calc(100vh-9rem)] flex flex-col">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-semibold">Ask GigGuard AI</h1>
          <p className="text-muted-foreground">
            Grounded on verified benefits, schemes and claim procedures.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              if (speakingNow) {
                stopSpeaking();
                setSpeakingNow(false);
              }
              setVoiceReply((v) => !v);
            }}
            className={`inline-flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-medium ${voiceReply ? "bg-primary/10 text-primary border-primary/30" : "bg-card"}`}
          >
            {voiceReply ? <Volume2 className="size-4" /> : <VolumeX className="size-4" />}
            Voice {voiceReply ? "on" : "off"}
          </button>
        </div>
      </div>

      <div className="flex-1 mt-6 rounded-3xl bg-card border shadow-soft flex flex-col overflow-hidden">
        <div className="flex-1 overflow-y-auto px-4 md:px-6 py-6 space-y-6">
          {messages.length === 0 && (
            <div className="text-center max-w-lg mx-auto py-10">
              <div className="mx-auto size-14 rounded-2xl gradient-primary grid place-items-center shadow-glow">
                <ShieldCheck className="size-7 text-primary-foreground" />
              </div>
              <h2 className="mt-4 font-display text-2xl font-semibold">
                How can I protect you today?
              </h2>
              <p className="mt-2 text-sm text-muted-foreground">
                I answer only from verified benefits, schemes and claim procedures — no guessing.
              </p>
              {supported && (
                <p className="mt-3 text-xs text-primary font-medium">
                  🎤 Tap the mic and speak in {user?.language ?? "English"}.
                </p>
              )}
              <div className="mt-6 grid sm:grid-cols-2 gap-2">
                {SUGGESTIONS.map((s) => (
                  <button
                    key={s}
                    onClick={() => send(s)}
                    className="text-left text-sm rounded-xl border bg-background hover:bg-muted px-4 py-3 flex items-start gap-2"
                  >
                    <Sparkles className="size-4 text-primary mt-0.5 shrink-0" /> {s}
                  </button>
                ))}
              </div>
            </div>
          )}

          {messages.map((m, i) => (
            <div key={i} className={`flex gap-3 ${m.role === "user" ? "flex-row-reverse" : ""}`}>
              <div
                className={`size-8 shrink-0 rounded-xl grid place-items-center ${m.role === "user" ? "bg-primary text-primary-foreground" : "gradient-primary text-primary-foreground shadow-glow"}`}
              >
                {m.role === "user" ? (
                  (user?.name || "U").slice(0, 1).toUpperCase()
                ) : (
                  <ShieldCheck className="size-4" />
                )}
              </div>
              <div
                className={`max-w-2xl rounded-2xl px-4 py-3 text-sm leading-relaxed ${m.role === "user" ? "bg-primary text-primary-foreground" : "bg-secondary text-secondary-foreground"}`}
              >
                {m.role === "assistant" ? (
                  <div className="prose prose-sm max-w-none prose-headings:font-display prose-headings:mt-3 prose-headings:mb-1 prose-p:my-2 prose-ul:my-2">
                    <ReactMarkdown>{m.content}</ReactMarkdown>
                  </div>
                ) : (
                  m.content
                )}
              </div>
            </div>
          ))}

          {loading && (
            <div className="flex gap-3">
              <div className="size-8 shrink-0 rounded-xl gradient-primary grid place-items-center text-primary-foreground shadow-glow">
                <ShieldCheck className="size-4" />
              </div>
              <div className="rounded-2xl bg-secondary text-secondary-foreground px-4 py-3 text-sm flex items-center gap-2">
                <Loader2 className="size-4 animate-spin" /> Thinking…
              </div>
            </div>
          )}

          {interim && (
            <div className="flex gap-3 flex-row-reverse">
              <div className="size-8 shrink-0 rounded-xl bg-primary/60 text-primary-foreground grid place-items-center">
                <Mic className="size-4" />
              </div>
              <div className="max-w-2xl rounded-2xl px-4 py-3 text-sm bg-primary/10 text-foreground italic">
                {interim}…
              </div>
            </div>
          )}
          <div ref={endRef} />
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            send(input);
          }}
          className="border-t p-3 flex items-end gap-2 bg-card"
        >
          {supported && (
            <button
              type="button"
              onClick={() => (listening ? stop() : start())}
              className={`size-11 shrink-0 rounded-xl grid place-items-center ${listening ? "gradient-primary text-primary-foreground shadow-glow mic-pulse" : "bg-muted text-foreground hover:bg-secondary"}`}
              aria-label={listening ? "Stop listening" : "Start listening"}
            >
              {listening ? <MicOff className="size-5" /> : <Mic className="size-5" />}
            </button>
          )}
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                send(input);
              }
            }}
            rows={1}
            placeholder={listening ? "Listening…" : "Type or tap the mic to speak…"}
            className="flex-1 resize-none rounded-xl border bg-background px-3 py-3 text-sm outline-none focus:ring-2 focus:ring-ring max-h-40"
          />
          <button
            disabled={loading || !input.trim()}
            className="size-11 shrink-0 rounded-xl gradient-primary text-primary-foreground grid place-items-center shadow-glow disabled:opacity-50"
          >
            <Send className="size-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
