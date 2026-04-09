import { Share2, Copy, Check, Smartphone } from "lucide-react";
import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/context/AuthContext";

interface SocialShareProps {
  campaignTitle: string;
  campaignSlug: string;
  campaignId: string;
}

export default function SocialShare({ campaignTitle, campaignSlug, campaignId }: SocialShareProps) {
  const [copied, setCopied] = useState(false);
  const [shareCount, setShareCount] = useState(0);
  const [canNativeShare, setCanNativeShare] = useState(false);
  const { user } = useAuth();
  const url = `https://superifa.lovable.app/campanha/${campaignSlug}`;
  const text = `🎯 Confira a campanha "${campaignTitle}" no SuperIfa! Participe agora:`;

  useEffect(() => {
    setCanNativeShare(typeof navigator.share === "function");
  }, []);

  // Load share count
  useEffect(() => {
    const loadCount = async () => {
      const { count } = await supabase
        .from("campaign_shares")
        .select("*", { count: "exact", head: true })
        .eq("campaign_id", campaignId);
      setShareCount(count || 0);
    };
    loadCount();

    const channel = supabase
      .channel(`shares-${campaignId}`)
      .on("postgres_changes", {
        event: "INSERT",
        schema: "public",
        table: "campaign_shares",
        filter: `campaign_id=eq.${campaignId}`,
      }, () => {
        setShareCount(prev => prev + 1);
      })
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [campaignId]);

  const trackShare = useCallback(async (platform: string) => {
    await supabase.from("campaign_shares").insert({
      campaign_id: campaignId,
      platform,
      user_id: user?.id || null,
    });
  }, [campaignId, user]);

  const nativeShare = async () => {
    try {
      await navigator.share({ title: campaignTitle, text, url });
      trackShare("native");
    } catch {}
  };

  const shareWhatsApp = () => {
    trackShare("whatsapp");
    window.open(`https://wa.me/?text=${encodeURIComponent(text + " " + url)}`, "_blank");
  };

  const shareTelegram = () => {
    trackShare("telegram");
    window.open(`https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text)}`, "_blank");
  };

  const shareTwitter = () => {
    trackShare("twitter");
    window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`, "_blank");
  };

  const shareInstagram = () => {
    trackShare("instagram");
    navigator.clipboard.writeText(url).catch(() => {});
    window.open("https://www.instagram.com/", "_blank");
  };

  const copyLink = () => {
    trackShare("copy_link");
    navigator.clipboard.writeText(url).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }).catch(() => {});
  };

  return (
    <div className="bg-card border border-border rounded-2xl p-4 mt-4">
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-['Syne'] font-bold text-sm flex items-center gap-2">
          <Share2 className="w-4 h-4" /> Compartilhar
        </h3>
        {shareCount > 0 && (
          <span className="text-xs text-muted-foreground bg-secondary px-2 py-0.5 rounded-full">
            {shareCount} {shareCount === 1 ? "compartilhamento" : "compartilhamentos"}
          </span>
        )}
      </div>

      {/* Native Share button for mobile */}
      {canNativeShare && (
        <button
          onClick={nativeShare}
          className="w-full flex items-center justify-center gap-2 py-2.5 mb-2 rounded-xl bg-primary/10 border border-primary/20 text-primary text-sm font-semibold hover:bg-primary/20 transition-colors"
        >
          <Smartphone className="w-4 h-4" /> Compartilhar via dispositivo
        </button>
      )}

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
