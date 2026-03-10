import { useState, useRef } from "react";

interface MediaGridProps {
  coverUrl: string;
  onChange: (val: string) => void;
}

export default function MediaGrid({ coverUrl, onChange }: MediaGridProps) {
  const [dragIdx, setDragIdx] = useState<number | null>(null);
  const [overIdx, setOverIdx] = useState<number | null>(null);
  const dragRef = useRef<number | null>(null);

  const urls = coverUrl ? coverUrl.split(",").map(u => u.trim()).filter(Boolean) : [];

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

  if (urls.length === 0) {
    return (
      <div className="text-xs text-muted-foreground py-3 text-center border border-dashed border-border rounded-xl">
        Nenhuma mídia adicionada
      </div>
    );
  }

  return (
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
  );
}
