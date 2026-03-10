import { motion } from "framer-motion";
import RaffleCard from "./RaffleCard";
import { raffles } from "@/lib/raffleData";

const RaffleListSection = () => {
  const activeRaffles = raffles.filter((r) => r.status === "active");

  return (
    <section className="py-24 px-4" id="rifas">
      <div className="max-w-6xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <span className="text-primary font-semibold text-sm uppercase tracking-widest">🎟️ Rifas</span>
          <h2 className="text-4xl md:text-5xl font-bold mt-4 mb-4">
            Rifas disponíveis
          </h2>
          <p className="text-muted-foreground text-lg max-w-xl mx-auto">
            Escolha sua rifa, selecione seus números da sorte e boa sorte!
          </p>
        </motion.div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {activeRaffles.map((raffle, i) => (
            <RaffleCard key={raffle.id} raffle={raffle} index={i} />
          ))}
        </div>
      </div>
    </section>
  );
};

export default RaffleListSection;
