import { useSEO } from "@/hooks/useSEO";

export default function PrivacyPage() {
  useSEO({
    title: "Política de Privacidade | LGPD",
    description: "Política de privacidade e proteção de dados pessoais da SuperIfa, em conformidade com a Lei Geral de Proteção de Dados (LGPD).",
    canonical: "https://superifa.lovable.app/privacidade",
  });

  return (
    <div className="fade-in max-w-[800px] mx-auto">
      <h1 className="font-['Syne'] font-extrabold text-xl mb-5">🔒 Política de Privacidade & LGPD</h1>

      <div className="space-y-6">
        {/* Intro */}
        <section className="bg-card border border-border rounded-2xl p-5">
          <p className="text-muted-foreground leading-relaxed text-sm">
            A <strong className="text-foreground">SuperIfa</strong> valoriza a privacidade dos seus usuários e está comprometida
            com a proteção dos dados pessoais em conformidade com a{" "}
            <strong className="text-foreground">Lei Geral de Proteção de Dados (Lei nº 13.709/2018 — LGPD)</strong>.
            Esta política descreve como coletamos, utilizamos, armazenamos e protegemos suas informações.
          </p>
        </section>

        {/* 1. Dados Coletados */}
        <section className="bg-card border border-border rounded-2xl p-5">
          <h2 className="font-['Syne'] font-bold text-sm mb-3">1. Dados Pessoais Coletados</h2>
          <ul className="text-muted-foreground text-sm leading-relaxed space-y-1.5 list-disc list-inside">
            <li><strong className="text-foreground">Dados de cadastro:</strong> nome, e-mail e senha (criptografada)</li>
            <li><strong className="text-foreground">Dados de perfil:</strong> foto de perfil (opcional)</li>
            <li><strong className="text-foreground">Dados de transação:</strong> pedidos, números adquiridos, histórico de compras</li>
            <li><strong className="text-foreground">Dados de afiliados:</strong> chave PIX (quando aplicável)</li>
            <li><strong className="text-foreground">Dados técnicos:</strong> endereço IP, navegador, dispositivo e logs de acesso</li>
          </ul>
        </section>

        {/* 2. Finalidade */}
        <section className="bg-card border border-border rounded-2xl p-5">
          <h2 className="font-['Syne'] font-bold text-sm mb-3">2. Finalidade do Tratamento</h2>
          <ul className="text-muted-foreground text-sm leading-relaxed space-y-1.5 list-disc list-inside">
            <li>Gerenciar sua conta e autenticação na plataforma</li>
            <li>Processar pedidos, pagamentos e entrega de prêmios</li>
            <li>Operar o programa de afiliados e comissões</li>
            <li>Enviar notificações sobre pedidos, campanhas e resultados</li>
            <li>Garantir a segurança e prevenir fraudes (monitoramento anti-abuso)</li>
            <li>Cumprir obrigações legais e regulatórias</li>
          </ul>
        </section>

        {/* 3. Base Legal */}
        <section className="bg-card border border-border rounded-2xl p-5">
          <h2 className="font-['Syne'] font-bold text-sm mb-3">3. Base Legal (Art. 7º da LGPD)</h2>
          <ul className="text-muted-foreground text-sm leading-relaxed space-y-1.5 list-disc list-inside">
            <li><strong className="text-foreground">Consentimento:</strong> ao criar sua conta, você consente com o tratamento dos dados informados</li>
            <li><strong className="text-foreground">Execução de contrato:</strong> para processar compras e entregar prêmios</li>
            <li><strong className="text-foreground">Legítimo interesse:</strong> para segurança da plataforma e prevenção de fraudes</li>
            <li><strong className="text-foreground">Obrigação legal:</strong> para cumprimento de exigências fiscais e regulatórias</li>
          </ul>
        </section>

        {/* 4. Compartilhamento */}
        <section className="bg-card border border-border rounded-2xl p-5">
          <h2 className="font-['Syne'] font-bold text-sm mb-3">4. Compartilhamento de Dados</h2>
          <p className="text-muted-foreground text-sm leading-relaxed">
            Seus dados pessoais <strong className="text-foreground">não são vendidos</strong> a terceiros. Podemos compartilhar
            dados apenas com:
          </p>
          <ul className="text-muted-foreground text-sm leading-relaxed space-y-1.5 list-disc list-inside mt-2">
            <li>Processadores de pagamento (para transações PIX)</li>
            <li>Provedores de infraestrutura (hospedagem e banco de dados)</li>
            <li>Autoridades competentes, quando exigido por lei</li>
          </ul>
        </section>

        {/* 5. Segurança */}
        <section className="bg-card border border-border rounded-2xl p-5">
          <h2 className="font-['Syne'] font-bold text-sm mb-3">5. Segurança dos Dados</h2>
          <ul className="text-muted-foreground text-sm leading-relaxed space-y-1.5 list-disc list-inside">
            <li>Senhas armazenadas com hash criptográfico (nunca em texto puro)</li>
            <li>Proteção contra senhas vazadas (HIBP Check)</li>
            <li>Comunicações criptografadas via HTTPS/TLS</li>
            <li>Políticas de segurança em nível de linha (RLS) no banco de dados</li>
            <li>Rate limiting e bloqueio automático contra abusos</li>
            <li>Monitoramento em tempo real de atividades suspeitas</li>
          </ul>
        </section>

        {/* 6. Direitos do Titular */}
        <section className="bg-card border border-border rounded-2xl p-5">
          <h2 className="font-['Syne'] font-bold text-sm mb-3">6. Seus Direitos (Art. 18 da LGPD)</h2>
          <p className="text-muted-foreground text-sm leading-relaxed mb-2">
            Como titular dos dados, você tem direito a:
          </p>
          <ul className="text-muted-foreground text-sm leading-relaxed space-y-1.5 list-disc list-inside">
            <li>Confirmar a existência de tratamento de dados</li>
            <li>Acessar seus dados pessoais</li>
            <li>Corrigir dados incompletos, inexatos ou desatualizados</li>
            <li>Solicitar a anonimização, bloqueio ou eliminação de dados desnecessários</li>
            <li>Revogar o consentimento a qualquer momento</li>
            <li>Solicitar a portabilidade dos dados</li>
            <li>Ser informado sobre o compartilhamento de dados</li>
          </ul>
          <p className="text-muted-foreground text-sm leading-relaxed mt-3">
            Para exercer seus direitos, entre em contato através da página de{" "}
            <a href="/suporte" className="text-primary underline hover:no-underline">Suporte</a>.
          </p>
        </section>

        {/* 7. Cookies */}
        <section className="bg-card border border-border rounded-2xl p-5">
          <h2 className="font-['Syne'] font-bold text-sm mb-3">7. Cookies e Tecnologias</h2>
          <p className="text-muted-foreground text-sm leading-relaxed">
            Utilizamos cookies essenciais para manter sua sessão autenticada e garantir o funcionamento
            da plataforma. Não utilizamos cookies de rastreamento publicitário de terceiros.
          </p>
        </section>

        {/* 8. Retenção */}
        <section className="bg-card border border-border rounded-2xl p-5">
          <h2 className="font-['Syne'] font-bold text-sm mb-3">8. Retenção de Dados</h2>
          <p className="text-muted-foreground text-sm leading-relaxed">
            Seus dados são mantidos pelo tempo necessário para cumprir as finalidades descritas nesta
            política ou conforme exigido por lei. Dados de transações financeiras são mantidos pelo
            prazo legal mínimo de 5 anos para fins fiscais.
          </p>
        </section>

        {/* 9. Alterações */}
        <section className="bg-card border border-border rounded-2xl p-5">
          <h2 className="font-['Syne'] font-bold text-sm mb-3">9. Alterações nesta Política</h2>
          <p className="text-muted-foreground text-sm leading-relaxed">
            Esta política pode ser atualizada periodicamente. Alterações significativas serão comunicadas
            por meio de notificação na plataforma. A data da última atualização será sempre indicada abaixo.
          </p>
          <p className="text-xs text-muted-foreground mt-3 italic">
            Última atualização: 11 de março de 2026.
          </p>
        </section>
      </div>
    </div>
  );
}
