import { useMemo } from "react";
import { Progress } from "@/components/ui/progress";

interface PasswordStrengthProps {
  password: string;
}

export default function PasswordStrength({ password }: PasswordStrengthProps) {
  const { score, label, color } = useMemo(() => {
    if (!password) return { score: 0, label: "", color: "" };
    let s = 0;
    if (password.length >= 6) s++;
    if (password.length >= 10) s++;
    if (/[A-Z]/.test(password)) s++;
    if (/[0-9]/.test(password)) s++;
    if (/[^A-Za-z0-9]/.test(password)) s++;

    if (s <= 1) return { score: 20, label: "Muito fraca", color: "bg-destructive" };
    if (s === 2) return { score: 40, label: "Fraca", color: "bg-orange-500" };
    if (s === 3) return { score: 60, label: "Média", color: "bg-yellow-500" };
    if (s === 4) return { score: 80, label: "Forte", color: "bg-emerald-400" };
    return { score: 100, label: "Muito forte", color: "bg-emerald-600" };
  }, [password]);

  if (!password) return null;

  return (
    <div className="space-y-1">
      <div className="h-2 w-full rounded-full bg-muted overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-300 ${color}`}
          style={{ width: `${score}%` }}
        />
      </div>
      <p className="text-xs text-muted-foreground">Força: <span className="font-medium">{label}</span></p>
    </div>
  );
}
