import { useState, useRef, useCallback } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";

interface Prize {
  id: string;
  label: string;
  type: string;
  color: string;
  weight: number;
}

interface RouletteWheelProps {
  prizes: Prize[];
  credits: number;
  onSpin: (prize: Prize) => Promise<void>;
  disabled?: boolean;
}

const WHEEL_COLORS = [
  "hsl(255, 58%, 65%)",
  "hsl(280, 60%, 55%)",
  "hsl(38, 92%, 50%)",
  "hsl(160, 74%, 41%)",
  "hsl(0, 72%, 51%)",
  "hsl(200, 70%, 50%)",
  "hsl(320, 60%, 55%)",
  "hsl(50, 85%, 50%)",
];

function weightedRandom(prizes: Prize[]): Prize {
  const totalWeight = prizes.reduce((s, p) => s + p.weight, 0);
  let random = Math.random() * totalWeight;
  for (const prize of prizes) {
    random -= prize.weight;
    if (random <= 0) return prize;
  }
  return prizes[prizes.length - 1];
}

export default function RouletteWheel({ prizes, credits, onSpin, disabled }: RouletteWheelProps) {
  const [spinning, setSpinning] = useState(false);
  const [rotation, setRotation] = useState(0);
  const [result, setResult] = useState<Prize | null>(null);
  const [showResult, setShowResult] = useState(false);
  const prevRotation = useRef(0);

  const segmentAngle = 360 / prizes.length;

  const handleSpin = useCallback(async () => {
    if (spinning || credits <= 0 || disabled || prizes.length === 0) return;

    setSpinning(true);
    setShowResult(false);
    setResult(null);

    const winner = weightedRandom(prizes);
    const winnerIndex = prizes.findIndex(p => p.id === winner.id);

    // Calculate target: land on the winner segment center
    // The wheel rotates clockwise, pointer is at top (0°)
    // Segment 0 starts at -segmentAngle/2 from top
    const targetSegmentCenter = winnerIndex * segmentAngle;
    const extraSpins = 5 + Math.floor(Math.random() * 3); // 5-7 full rotations
    const newRotation = prevRotation.current + (extraSpins * 360) + (360 - targetSegmentCenter);

    setRotation(newRotation);
    prevRotation.current = newRotation;

    // Wait for animation to finish
    setTimeout(async () => {
      setResult(winner);
      setShowResult(true);
      setSpinning(false);
      await onSpin(winner);
    }, 4200);
  }, [spinning, credits, disabled, prizes, onSpin, segmentAngle]);

  if (prizes.length === 0) {
    return (
      <div className="text-center py-12 text-muted-foreground">
        <div className="text-4xl mb-3">🎡</div>
        <p className="text-sm">Nenhum prêmio configurado na roleta ainda.</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center gap-6">
      {/* Credits display */}
      <div className="flex items-center gap-3 bg-card border border-border rounded-2xl px-5 py-3">
        <span className="text-2xl">🎟️</span>
        <div>
          <div className="text-[11px] text-muted-foreground uppercase tracking-wider font-medium">Seus giros</div>
          <div className="font-['Syne'] font-extrabold text-xl text-primary">{credits}</div>
        </div>
      </div>

      {/* Wheel container */}
      <div className="relative w-[300px] h-[300px] sm:w-[340px] sm:h-[340px]">
        {/* Pointer (top center) */}
        <div className="absolute top-[-12px] left-1/2 -translate-x-1/2 z-20">
          <div className="w-0 h-0 border-l-[14px] border-r-[14px] border-t-[24px] border-l-transparent border-r-transparent border-t-primary drop-shadow-lg" />
        </div>

        {/* Outer glow ring */}
        <div className="absolute inset-[-8px] rounded-full border-4 border-primary/30 shadow-[0_0_40px_hsla(255,58%,65%,0.3)]" />

        {/* Wheel */}
        <motion.div
          className="w-full h-full rounded-full overflow-hidden border-4 border-border shadow-2xl"
          animate={{ rotate: rotation }}
          transition={{ duration: 4, ease: [0.17, 0.67, 0.12, 0.99] }}
          style={{ transformOrigin: "center center" }}
        >
          <svg viewBox="0 0 300 300" className="w-full h-full">
            {prizes.map((prize, i) => {
              const startAngle = i * segmentAngle - 90;
              const endAngle = startAngle + segmentAngle;
              const startRad = (startAngle * Math.PI) / 180;
              const endRad = (endAngle * Math.PI) / 180;
              const midRad = ((startAngle + endAngle) / 2 * Math.PI) / 180;
              const largeArc = segmentAngle > 180 ? 1 : 0;

              const x1 = 150 + 150 * Math.cos(startRad);
              const y1 = 150 + 150 * Math.sin(startRad);
              const x2 = 150 + 150 * Math.cos(endRad);
              const y2 = 150 + 150 * Math.sin(endRad);

              const labelR = 100;
              const labelX = 150 + labelR * Math.cos(midRad);
              const labelY = 150 + labelR * Math.sin(midRad);
              const labelAngle = (startAngle + endAngle) / 2 + 90;

              const color = prize.color || WHEEL_COLORS[i % WHEEL_COLORS.length];

              return (
                <g key={prize.id}>
                  <path
                    d={`M150,150 L${x1},${y1} A150,150 0 ${largeArc},1 ${x2},${y2} Z`}
                    fill={color}
                    stroke="hsl(230, 22%, 7%)"
                    strokeWidth="1.5"
                  />
                  <text
                    x={labelX}
                    y={labelY}
                    fill="white"
                    fontSize={prizes.length > 6 ? "9" : "11"}
                    fontWeight="bold"
                    textAnchor="middle"
                    dominantBaseline="middle"
                    transform={`rotate(${labelAngle}, ${labelX}, ${labelY})`}
                    style={{ textShadow: "0 1px 3px rgba(0,0,0,0.5)" }}
                  >
                    {prize.label.length > 16 ? prize.label.slice(0, 14) + "…" : prize.label}
                  </text>
                </g>
              );
            })}
            {/* Center circle */}
            <circle cx="150" cy="150" r="22" fill="hsl(230, 22%, 7%)" stroke="hsl(230, 15%, 15%)" strokeWidth="2" />
            <text x="150" y="150" fill="hsl(255, 58%, 65%)" fontSize="16" textAnchor="middle" dominantBaseline="middle">🎡</text>
          </svg>
        </motion.div>
      </div>

      {/* Spin button */}
      <Button
        onClick={handleSpin}
        disabled={spinning || credits <= 0 || disabled}
        size="lg"
        className="gap-2 text-base font-bold px-8 bg-gradient-to-r from-primary to-[hsl(280,60%,55%)] hover:scale-105 transition-all duration-200 shadow-lg shadow-primary/30"
      >
        {spinning ? (
          <>⟳ Girando...</>
        ) : credits <= 0 ? (
          <>🎟️ Sem giros</>
        ) : (
          <>🎰 Girar a Roleta!</>
        )}
      </Button>

      {/* Result popup */}
      {showResult && result && (
        <motion.div
          initial={{ scale: 0.5, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="bg-card border-2 border-primary/40 rounded-2xl p-6 text-center shadow-2xl shadow-primary/20 max-w-[320px]"
        >
          <div className="text-4xl mb-3">
            {result.type === "pix" ? "💰" : result.type === "bonus_numbers" ? "🎟️" : result.type === "coupon" ? "🏷️" : "🎉"}
          </div>
          <h3 className="font-['Syne'] font-extrabold text-lg mb-1">
            {result.type === "none" ? "Quase lá!" : "Parabéns! 🎊"}
          </h3>
          <p className="text-sm text-muted-foreground">{result.label}</p>
        </motion.div>
      )}
    </div>
  );
}
