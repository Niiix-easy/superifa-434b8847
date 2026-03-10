import { motion } from "framer-motion";
import { Search, MousePointerClick, CreditCard, Trophy } from "lucide-react";

const steps = [
  { icon: Search, title: "Escolha a rifa", description: "Navegue pelas rifas ativas e encontre o prêmio dos seus sonhos." },
  { icon: MousePointerClick, title: "Selecione os números", description: "Escolha manualmente ou deixe o sistema selecionar números aleatórios." },
  { icon: CreditCard, title: "Pague via PIX", description: "Pagamento instantâneo e seguro. Seus números são confirmados na hora." },
  { icon: Trophy, title: "Concorra ao prêmio", description: "Aguarde o sorteio e torça para ser o grande ganhador!" },
];

const HowItWorks = () => {
  return (
    <section className="py-24 px-4 bg-muted/50" id="como-funciona">
      <div className="max-w-6xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <span className="text-primary font-semibold text-sm uppercase tracking-widest">Passo a passo</span>
          <h2 className="text-4xl md:text-5xl font-bold mt-4 mb-4">
            Como funciona?
          </h2>
          <p className="text-muted-foreground text-lg max-w-xl mx-auto">
            Participar é simples, rápido e seguro.
          </p>
        </motion.div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
          {steps.map((step, i) => (
            <motion.div
              key={step.title}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.15 }}
              className="text-center"
            >
              <div className="relative mx-auto mb-6">
                <div className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto" style={{ backgroundImage: "var(--gradient-primary)" }}>
                  <step.icon className="w-7 h-7 text-primary-foreground" />
                </div>
                <div className="absolute -top-2 -right-2 w-7 h-7 rounded-full bg-accent text-accent-foreground text-xs font-bold flex items-center justify-center">
                  {i + 1}
                </div>
              </div>
              <h3 className="text-lg font-bold mb-2">{step.title}</h3>
              <p className="text-muted-foreground text-sm leading-relaxed">{step.description}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default HowItWorks;
