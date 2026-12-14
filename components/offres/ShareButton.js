"use client";

import { useState } from "react";
import { Check, Share2 } from "lucide-react";

// Bouton "Partager" :
// - sur téléphone, il ouvre le menu de partage du système (WhatsApp, Messenger...)
// - sinon, il copie le lien de l'annonce.
export default function ShareButton({ title, text, label, copiedLabel }) {
  const [copied, setCopied] = useState(false);

  async function handleShare() {
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({ title, text, url });
      } catch {
        // L'utilisateur a fermé le menu de partage : rien à faire.
      }
      return;
    }
    await navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <button
      type="button"
      onClick={handleShare}
      className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-[15px] font-bold text-slate-700 hover:bg-slate-50"
    >
      {copied ? <Check className="size-4 text-emerald-600" aria-hidden="true" /> : <Share2 className="size-4" aria-hidden="true" />}
      <span aria-live="polite">{copied ? copiedLabel : label}</span>
    </button>
  );
}
