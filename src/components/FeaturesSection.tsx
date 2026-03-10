import { motion } from "framer-motion";
import { Shield, Zap, Eye, Smartphone, CreditCard, HeadphonesIcon } from "lucide-react";

const features = [
  { icon: Shield, title: "100% Seguro", description: "Seus dados protegidos com criptografia de ponta a ponta." },
  { icon: Zap, title: "PIX Instantâneo", description: "Pagamento rápido e confirmação automática dos seus números." },
  { icon: Eye, title: "Sorteio Transparente", description: "Todos os sorteios são transmitidos ao vivo e auditáveis." },
  { icon: Smartphone, title: "Mobile First", description: "Experiência perfeita em qualquer dispositivo." },
  { icon: CreditCard, title: "Sem Taxas Ocultas", description: "Preço justo e transparente, sem surpresas." },
  { icon: HeadphonesIcon, title: "Suporte 24h", description: "Atendimento via WhatsApp sempre que precisar." },
];

const FeaturesSection = () => {
  return (
    <section className="py-24 px-4">
      <div className="max-w-6xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <span className="text-primary font-semibold text-sm uppercase tracking-widest">Por que a SuperIfa?</span>
          <h2 className="text-4xl md:text-5xl font-bold mt-4 mb-4">
            Confiança em primeiro lugar
          </h2>
          <p className="text-muted-foreground text-lg max-w-xl mx-auto">
            Tudo pensado para você participar com segurança e tranquilidade.
          </p>
        </motion.div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature, i) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="group relative p-8 rounded-2xl border border-border bg-card hover:border-primary/30 hover:shadow-lg hover:shadow-primary/5 transition-all duration-300"
            >
              <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-5 group-hover:bg-primary/20 transition-colors">
                <feature.icon className="w-6 h-6 text-primary" />
              </div>
              <h3 className="text-xl font-semibold mb-3">{feature.title}</h3>
              <p className="text-muted-foreground leading-relaxed">{feature.description}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default FeaturesSection;
