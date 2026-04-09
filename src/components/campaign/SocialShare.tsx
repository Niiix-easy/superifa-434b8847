import { Share2, Copy, Check } from "lucide-react";
import { useState } from "react";

interface SocialShareProps {
  campaignTitle: string;
  campaignSlug: string;
}

export default function SocialShare({ campaignTitle, campaignSlug }: SocialShareProps) {
  const [copied, setCopied] = useState(false);
  const url = `https://superifa.lovable.app/campanha/${campaignSlug}`;
  const text = `🎯 Confira a campanha "${campaignTitle}" no SuperIfa! Participe agora:`;

  const shareWhatsApp = () => {
    window.open(`https://wa.me/?text=${encodeURIComponent(text + " " + url)}`, "_blank");
  };

  const shareTelegram = () => {
    window.open(`https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text)}`, "_blank");
  };

  const shareTwitter = () => {
    window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`, "_blank");
  };

  const shareInstagram = () => {
    navigator.clipboard.writeText(url).catch(() => {});
    window.open("https://www.instagram.com/", "_blank");
  };

  const copyLink = () => {
    navigator.clipboard.writeText(url).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }).catch(() => {});
  };

  return (
    <div className="bg-card border border-border rounded-2xl p-4 mt-4">
      <h3 className="font-['Syne'] font-bold text-sm mb-3 flex items-center gap-2">
        <Share2 className="w-4 h-4" /> Compartilhar
      </h3>
      <div className="grid grid-cols-2 gap-2">
        <button
          onClick={shareWhatsApp}
          className="flex items-center justify-center gap-2 py-2.5 rounded-xl bg-[hsla(142,70%,40%,0.12)] border border-[hsla(142,70%,40%,0.2)] text-[hsl(142,70%,40%)] text-sm font-semibold hover:bg-[hsla(142,70%,40%,0.2)] transition-colors"
        >
          💬 WhatsApp
        </button>
        <button
          onClick={shareTelegram}
          className="flex items-center justify-center gap-2 py-2.5 rounded-xl bg-[hsla(200,70%,50%,0.12)] border border-[hsla(200,70%,50%,0.2)] text-[hsl(200,70%,50%)] text-sm font-semibold hover:bg-[hsla(200,70%,50%,0.2)] transition-colors"
        >
          ✈️ Telegram
        </button>
        <button
          onClick={shareTwitter}
          className="flex items-center justify-center gap-2 py-2.5 rounded-xl bg-[hsla(210,10%,15%,0.12)] border border-[hsla(210,10%,15%,0.2)] text-[hsl(210,10%,30%)] dark:text-[hsl(210,10%,80%)] text-sm font-semibold hover:bg-[hsla(210,10%,15%,0.2)] transition-colors"
        >
          𝕏 Twitter
        </button>
        <button
          onClick={shareInstagram}
          className="flex items-center justify-center gap-2 py-2.5 rounded-xl bg-[hsla(330,70%,50%,0.12)] border border-[hsla(330,70%,50%,0.2)] text-[hsl(330,70%,50%)] text-sm font-semibold hover:bg-[hsla(330,70%,50%,0.2)] transition-colors"
        >
          📸 Instagram
        </button>
        <button
          onClick={copyLink}
          className="col-span-2 flex items-center justify-center gap-2 py-2.5 rounded-xl bg-secondary border border-border text-foreground text-sm font-semibold hover:bg-secondary/80 transition-colors"
        >
          {copied ? <><Check className="w-3.5 h-3.5" /> Copiado!</> : <><Copy className="w-3.5 h-3.5" /> Copiar Link</>}
        </button>
      </div>
    </div>
  );
}
