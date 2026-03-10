export default function SupportPage() {
  return (
    <div className="fade-in">
      <h1 className="font-['Syne'] font-extrabold text-xl mb-5">💬 Suporte</h1>
      <div className="bg-card border border-border rounded-2xl p-5">
        <p className="text-muted-foreground leading-relaxed mb-4">Entre em contato conosco pelos canais abaixo:</p>
        <div className="grid gap-3">
          {[
            { title: "WhatsApp", desc: "Atendimento rápido via WhatsApp", icon: "💬" },
            { title: "E-mail", desc: "neersoftwarebr@gmail.com", icon: "📧" },
            { title: "Telegram", desc: "@SuperIfa", icon: "✈️" },
          ].map(c => (
            <div key={c.title} className="bg-secondary border border-border rounded-xl p-3.5 flex gap-3 items-center">
              <span className="text-2xl">{c.icon}</span>
              <div>
                <div className="font-bold text-sm">{c.title}</div>
                <div className="text-muted-foreground text-xs">{c.desc}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
