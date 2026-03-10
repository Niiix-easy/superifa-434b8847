import { useState, useRef } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

interface MediaGridProps {
  coverUrl: string;
  onChange: (val: string) => void;
  allowUpload?: boolean;
}

export default function MediaGrid({ coverUrl, onChange, allowUpload = true }: MediaGridProps) {
  const [dragIdx, setDragIdx] = useState<number | null>(null);
  const [overIdx, setOverIdx] = useState<number | null>(null);
  const [uploading, setUploading] = useState(false);
  const dragRef = useRef<number | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const urls = coverUrl ? coverUrl.split(",").map(u => u.trim()).filter(Boolean) : [];

  function addUrl(url: string) {
    const next = [...urls, url];
    onChange(next.join(", "));
  }

  function removeAt(idx: number) {
    const next = [...urls];
    next.splice(idx, 1);
    onChange(next.join(", "));
  }

  function handleDragStart(idx: number) {
    dragRef.current = idx;
    setDragIdx(idx);
  }

  function handleDragOver(e: React.DragEvent, idx: number) {
    e.preventDefault();
    setOverIdx(idx);
  }

  function handleDrop(idx: number) {
    const from = dragRef.current;
    if (from === null || from === idx) {
      setDragIdx(null);
      setOverIdx(null);
      return;
    }
    const next = [...urls];
    const [moved] = next.splice(from, 1);
    next.splice(idx, 0, moved);
    onChange(next.join(", "));
    setDragIdx(null);
    setOverIdx(null);
    dragRef.current = null;
  }

  function handleDragEnd() {
    setDragIdx(null);
    setOverIdx(null);
    dragRef.current = null;
  }

  async function handleFileUpload(files: FileList | null) {
    if (!files || files.length === 0) return;
    setUploading(true);
    const newUrls: string[] = [];

    for (const file of Array.from(files)) {
      const ext = file.name.split(".").pop()?.toLowerCase() || "jpg";
      const path = `${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;

      const { error } = await supabase.storage
        .from("campaign-media")
        .upload(path, file, { cacheControl: "3600", upsert: false });

      if (error) {
        toast({ title: "Erro no upload", description: error.message, variant: "destructive" });
        continue;
      }

      const { data: urlData } = supabase.storage
        .from("campaign-media")
        .getPublicUrl(path);

      if (urlData?.publicUrl) {
        newUrls.push(urlData.publicUrl);
      }
    }

    if (newUrls.length > 0) {
      const all = [...urls, ...newUrls];
      onChange(all.join(", "));
      toast({ title: "Upload concluído", description: `${newUrls.length} arquivo(s) enviado(s)` });
    }
    setUploading(false);
    if (fileRef.current) fileRef.current.value = "";
  }

  return (
    <div>
      {allowUpload && (
        <div className="mb-2">
          <input
            ref={fileRef}
            type="file"
            accept="image/*,video/*"
            multiple
            className="hidden"
            onChange={(e) => handleFileUpload(e.target.files)}
          />
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            disabled={uploading}
            className="w-full py-3 border-2 border-dashed border-border rounded-xl text-sm text-muted-foreground hover:border-primary hover:text-primary transition-all disabled:opacity-50"
          >
            {uploading ? "⏳ Enviando..." : "📁 Clique para enviar imagens ou vídeos"}
          </button>
        </div>
      )}

      {urls.length === 0 ? (
        <div className="text-xs text-muted-foreground py-3 text-center border border-dashed border-border rounded-xl">
          Nenhuma mídia adicionada
        </div>
      ) : (
        <div className="grid grid-cols-3 gap-2">
          {urls.map((url, idx) => {
            const isYoutube = url.includes("youtube.com") || url.includes("youtu.be");
            const isDragging = dragIdx === idx;
            const isOver = overIdx === idx && dragIdx !== idx;

            return (
              <div
                key={idx}
                draggable
                onDragStart={() => handleDragStart(idx)}
                onDragOver={(e) => handleDragOver(e, idx)}
                onDrop={() => handleDrop(idx)}
                onDragEnd={handleDragEnd}
                className={`relative group rounded-xl overflow-hidden border bg-secondary aspect-video cursor-grab active:cursor-grabbing transition-all duration-150 ${
                  isDragging ? "opacity-40 scale-95 border-primary" : isOver ? "border-primary ring-2 ring-primary/30" : "border-border"
                }`}
              >
                {isYoutube ? (
                  <div className="w-full h-full flex items-center justify-center bg-card">
                    <span className="text-2xl">▶️</span>
                    <span className="absolute bottom-1 left-1 text-[9px] text-muted-foreground truncate max-w-[90%]">YouTube</span>
                  </div>
                ) : (
                  <img src={url} alt={`Mídia ${idx + 1}`} className="w-full h-full object-cover pointer-events-none" onError={e => { (e.target as HTMLImageElement).alt = "❌"; }} />
                )}
                <button
                  type="button"
                  onClick={() => removeAt(idx)}
                  className="absolute top-1 right-1 w-5 h-5 rounded-full bg-destructive text-destructive-foreground text-[10px] flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                >✕</button>
                <span className="absolute bottom-1 right-1 text-[9px] bg-background/70 px-1 rounded text-foreground">{idx + 1}</span>
                <span className="absolute top-1 left-1 text-[9px] bg-background/70 px-1 rounded text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity">⠿</span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
