import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Clock, Ticket } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Raffle, formatCurrency, getProgress } from "@/lib/raffleData";

interface RaffleCardProps {
  raffle: Raffle;
  index: number;
}

const RaffleCard = ({ raffle, index }: RaffleCardProps) => {
  const progress = getProgress(raffle);
  const daysLeft = Math.max(0, Math.ceil((new Date(raffle.drawDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24)));

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay: index * 0.1 }}
    >
      <Link to={`/rifa/${raffle.id}`} className="block group">
        <div className="rounded-2xl border border-border bg-card overflow-hidden hover:border-primary/30 hover:shadow-xl hover:shadow-primary/5 transition-all duration-300">
          <div className="relative h-48 overflow-hidden">
            <img
              src={raffle.image}
              alt={raffle.title}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            />
            <div className="absolute top-3 left-3">
              <Badge variant={raffle.status === "active" ? "default" : "secondary"} className="rounded-lg text-xs">
                {raffle.status === "active" ? "🔥 Ativa" : raffle.status === "completed" ? "✅ Finalizada" : "🔜 Em breve"}
              </Badge>
            </div>
            {raffle.status === "active" && daysLeft <= 7 && (
              <div className="absolute top-3 right-3">
                <Badge className="rounded-lg text-xs bg-accent text-accent-foreground">
                  <Clock className="w-3 h-3 mr-1" />
                  {daysLeft}d restantes
                </Badge>
              </div>
            )}
          </div>

          <div className="p-5">
            <p className="text-xs text-muted-foreground font-medium uppercase tracking-wider mb-1">{raffle.category}</p>
            <h3 className="text-lg font-bold mb-2 group-hover:text-primary transition-colors">{raffle.title}</h3>

            <div className="flex items-center justify-between text-sm mb-3">
              <span className="text-muted-foreground">Progresso</span>
              <span className="font-semibold text-primary">{progress}%</span>
            </div>
            <Progress value={progress} className="h-2 mb-4" />

            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">A partir de</p>
                <p className="text-xl font-bold text-primary">{formatCurrency(raffle.pricePerNumber)}</p>
              </div>
              <Button size="sm" className="rounded-xl" disabled={raffle.status !== "active"}>
                <Ticket className="w-4 h-4 mr-1" />
                {raffle.status === "active" ? "Participar" : "Encerrada"}
              </Button>
            </div>
          </div>
        </div>
      </Link>
    </motion.div>
  );
};

export default RaffleCard;
