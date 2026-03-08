import { motion } from "framer-motion";
import { Zap, Shield, BarChart3, Globe, Layers, Clock } from "lucide-react";

const features = [
  { icon: Zap, title: "Ultra Rápido", description: "Performance otimizada para entregar resultados em milissegundos." },
  { icon: Shield, title: "Segurança Total", description: "Criptografia de ponta e proteção avançada para seus dados." },
  { icon: BarChart3, title: "Analytics Poderoso", description: "Dashboards inteligentes com insights em tempo real." },
  { icon: Globe, title: "Escala Global", description: "Infraestrutura distribuída em +50 regiões ao redor do mundo." },
  { icon: Layers, title: "Integrações", description: "Conecte com suas ferramentas favoritas em poucos cliques." },
  { icon: Clock, title: "Disponível 24/7", description: "Suporte dedicado e monitoramento contínuo sempre ativo." },
];

const FeaturesSection = () => {
  return (
    <section className="py-32 px-4">
      <div className="max-w-6xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-20"
        >
          <span className="text-primary font-medium text-sm uppercase tracking-widest">Recursos</span>
          <h2 className="text-4xl md:text-5xl font-bold mt-4 mb-6">
            Tudo que você precisa
          </h2>
          <p className="text-muted-foreground text-lg max-w-xl mx-auto">
            Ferramentas pensadas para acelerar seu crescimento e simplificar seu dia a dia.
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
