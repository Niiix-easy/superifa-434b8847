import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { ArrowRight, Ticket } from "lucide-react";

const CTASection = () => {
  return (
    <section className="py-24 px-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        whileInView={{ opacity: 1, scale: 1 }}
        viewport={{ once: true }}
        className="max-w-4xl mx-auto relative rounded-3xl overflow-hidden p-12 md:p-16 text-center"
        style={{ backgroundImage: "var(--gradient-dark)" }}
      >
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_50%,rgba(34,197,94,0.15),transparent)]" />
        <div className="relative z-10">
          <Ticket className="w-12 h-12 text-primary mx-auto mb-6" />
          <h2 className="text-4xl md:text-5xl font-bold text-primary-foreground mb-6">
            Não perca essa chance!
          </h2>
          <p className="text-primary-foreground/70 text-lg max-w-xl mx-auto mb-10">
            Rifas com prêmios incríveis estão ativas agora. Garanta seus números antes que acabem!
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button size="lg" className="text-base px-8 py-6 rounded-xl">
              Ver rifas ativas
              <ArrowRight className="w-5 h-5 ml-2" />
            </Button>
          </div>
        </div>
      </motion.div>
    </section>
  );
};

export default CTASection;
