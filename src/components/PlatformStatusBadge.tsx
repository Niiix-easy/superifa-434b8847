import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useState, useEffect } from "react";

export default function PlatformStatusBadge() {
  const { data: settings } = useQuery({
    queryKey: ["platform_settings"],
    queryFn: async () => {
      const { data } = await supabase
        .from("platform_settings" as any)
        .select("*") as { data: any[] | null };
      const map: Record<string, any> = {};
      (data || []).forEach((s: any) => { map[s.key] = s.value; });
      return map;
    },
    staleTime: 30000,
  });

  const opStart = Number(settings?.operating_hours_start ?? 0);
  const opEnd = Number(settings?.operating_hours_end ?? 24);
  const hasCustomHours = !(opStart === 0 && opEnd === 24);

  const [isOpen, setIsOpen] = useState(true);

  useEffect(() => {
    if (!hasCustomHours) { setIsOpen(true); return; }
    const check = () => {
      const now = new Date();
      const h = now.getHours() + now.getMinutes() / 60;
      setIsOpen(
        opStart < opEnd
          ? h >= opStart && h < opEnd
          : h >= opStart || h < opEnd
      );
    };
    check();
    const id = setInterval(check, 30_000);
    return () => clearInterval(id);
  }, [opStart, opEnd, hasCustomHours]);

  if (!hasCustomHours) return null;

  return (
    <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold border ${
      isOpen
        ? "bg-[hsla(160,74%,41%,0.1)] text-[hsl(160,74%,41%)] border-[hsla(160,74%,41%,0.25)]"
        : "bg-destructive/10 text-destructive border-destructive/25"
    }`}>
      <span className={`w-1.5 h-1.5 rounded-full ${isOpen ? "bg-[hsl(160,74%,41%)] animate-pulse" : "bg-destructive"}`} />
      {isOpen ? "Aberta" : "Fechada"}
    </div>
  );
}
