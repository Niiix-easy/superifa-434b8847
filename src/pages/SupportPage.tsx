export default function SupportPage() {
  return (
    <div className="fade-in">
      <h1 className="font-['Syne'] font-extrabold text-xl mb-5">💬 Suporte</h1>
      <div className="bg-card border border-border rounded-2xl p-5">
        <p className="text-muted-foreground leading-relaxed mb-4">Entre em contato conosco pelos canais abaixo:</p>
        <div className="bg-secondary border border-border rounded-xl p-4 flex gap-3 items-center">
          <span className="text-2xl">📧</span>
          <div>
            <div className="font-bold text-sm">E-mail</div>
            <a href="mailto:neersoftwarebr@gmail.com" className="text-primary text-sm hover:underline">neersoftwarebr@gmail.com</a>
          </div>
        </div>
      </div>
    </div>
  );
}
