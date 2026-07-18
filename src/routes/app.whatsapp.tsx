// WhatsApp handoff — deep-link to wa.me with a pre-filled message.
import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useUser } from "@/lib/user-store";
import { MessageCircle, Send, Sparkles, ShieldCheck } from "lucide-react";

export const Route = createFileRoute("/app/whatsapp")({ component: WhatsAppPage });

// Public GigGuard support line — replace with your own verified WA Business number.
const SUPPORT_NUMBER = "919999999999";

const templates = [
  {
    id: "accident",
    label: "I met with an on-duty accident",
    body: "Hi GigGuard AI — I met with an accident during work today. Please help me start a claim.",
  },
  {
    id: "pmsby",
    label: "Help me enrol in PMSBY",
    body: "Hi GigGuard AI — I want to enrol in PMSBY (₹20/year accident cover). What do I do?",
  },
  {
    id: "hospital",
    label: "I was hospitalised",
    body: "Hi GigGuard AI — I was hospitalised recently. Which benefits can I claim from my platform and government schemes?",
  },
  {
    id: "general",
    label: "General question",
    body: "Hi GigGuard AI — I have a question about my protection.",
  },
];

function WhatsAppPage() {
  const user = useUser();
  const [message, setMessage] = useState(templates[0].body);

  function open(body: string) {
    const prefix = user?.name
      ? `Name: ${user.name}\nPlatform: ${user.platform}\nCity: ${user.city}\n\n`
      : "";
    const text = encodeURIComponent(prefix + body);
    window.open(`https://wa.me/${SUPPORT_NUMBER}?text=${text}`, "_blank", "noopener,noreferrer");
  }

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="font-display text-3xl md:text-4xl font-semibold">Chat on WhatsApp</h1>
        <p className="text-muted-foreground mt-1">
          Prefer WhatsApp? Continue the conversation there — your profile is attached automatically.
        </p>
      </div>

      <div
        className="rounded-3xl overflow-hidden shadow-glow"
        style={{ background: "linear-gradient(135deg, #25D366, #128C7E)" }}
      >
        <div className="p-6 md:p-8 text-white">
          <div className="flex items-center gap-3">
            <div className="size-12 rounded-2xl bg-white/20 backdrop-blur grid place-items-center">
              <MessageCircle className="size-6" />
            </div>
            <div>
              <div className="font-display text-2xl font-semibold">GigGuard AI Support</div>
              <div className="text-sm opacity-90 flex items-center gap-1.5">
                <span className="size-2 rounded-full bg-white" /> Usually replies in a few minutes
              </div>
            </div>
          </div>
          <div className="mt-6 rounded-2xl bg-white text-foreground p-4">
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              rows={4}
              className="w-full resize-none bg-transparent outline-none text-sm"
              placeholder="Type your message…"
            />
            <div className="flex justify-end">
              <button
                onClick={() => open(message)}
                className="inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-white shadow-glow"
                style={{ background: "#25D366" }}
              >
                <Send className="size-4" /> Send on WhatsApp
              </button>
            </div>
          </div>
        </div>
      </div>

      <div>
        <div className="text-xs uppercase tracking-wider text-muted-foreground font-semibold flex items-center gap-2">
          <Sparkles className="size-3" /> Quick templates
        </div>
        <div className="mt-3 grid sm:grid-cols-2 gap-3">
          {templates.map((t) => (
            <button
              key={t.id}
              onClick={() => {
                setMessage(t.body);
              }}
              className="text-left rounded-2xl border bg-card p-4 hover:shadow-glow transition-shadow"
            >
              <div className="font-semibold text-sm">{t.label}</div>
              <div className="mt-1 text-xs text-muted-foreground line-clamp-2">{t.body}</div>
            </button>
          ))}
        </div>
      </div>

      <div className="rounded-2xl bg-muted/40 p-4 text-xs text-muted-foreground flex gap-3">
        <ShieldCheck className="size-4 text-primary shrink-0 mt-0.5" />
        Your Aadhaar, bank details or OTP will never be requested over WhatsApp. If anyone asks,
        hang up and message us here.
      </div>
    </div>
  );
}
