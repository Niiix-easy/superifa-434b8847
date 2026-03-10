export interface Campaign {
  id: string;
  slug: string;
  title: string;
  description: string;
  status: "active" | "draft" | "closed";
  price_per_ticket: number;
  meta_numeros: number;
  whatsapp_group_url: string | null;
  whatsapp_buy_phone: string | null;
  whatsapp_buy_message_template: string | null;
  telegram_url: string | null;
  close_mode: "MANUAL" | "AUTO";
  closes_at: string | null;
  apuracao_final: boolean;
  cover_url: string | null;
}

export interface PixAccount {
  id: string;
  campaign_id: string;
  label: string;
  bank_name: string;
  bank_code: string;
  agency: string | null;
  account_number: string | null;
  account_type: string;
  holder_name: string;
  holder_document: string;
  pix_key: string;
  pix_key_type: string;
  webhook_secret: string;
  is_default: boolean;
  is_active: boolean;
}

export interface QuickPack {
  id: string;
  title: string;
  quantity: number;
  is_active: boolean;
  sort_order: number;
}

export interface WheelPackage {
  id: string;
  title: string;
  quantity: number;
  price: number;
  spins_awarded: number;
  is_active: boolean;
}

export interface Prize {
  id: string;
  type: "PIX" | "NONE";
  title: string;
  pix_amount: number | null;
  stock_total: number | null;
  stock_won: number;
  weight: number;
  active: boolean;
}

export interface Announcement {
  id: string;
  slug: string;
  title: string;
  is_pinned: boolean;
  created_at: string;
  body: string;
}

export interface Winner {
  name: string;
  prize: string;
  campaign: string;
  date: string;
}

export interface Order {
  id: string;
  status: "paid" | "pending" | "expired";
  purchase_type: string;
  quantity_paid: number;
  bonus_tickets_total: number;
  total: number;
  subtotal: number;
  discount_total: number;
  coupon_code: string | null;
  affiliate_code: string | null;
  affiliate_percent: number | null;
  campaign_id: string;
  reserved_until: string | null;
  created_at: string;
}

export interface AppUser {
  id: string;
  name: string;
  email: string;
  role: string;
}

export const MOCK_CAMPAIGNS: Campaign[] = [
  {
    id: "c1", slug: "rifa-premium-2025", title: "Rifa Premium 2025 🏆",
    description: "Concorra a prêmios incríveis! R$1 por número. Sorteio ao vivo no Instagram.",
    status: "active", price_per_ticket: 1.00, meta_numeros: 10000,
    whatsapp_group_url: "https://wa.me/group/xxx",
    whatsapp_buy_phone: "5511999990001",
    whatsapp_buy_message_template: "Olá, quero comprar {quantity} títulos na campanha {campaignTitle}!",
    telegram_url: "https://t.me/channel",
    close_mode: "MANUAL", closes_at: null, apuracao_final: true, cover_url: null,
  },
  {
    id: "c2", slug: "mega-sorteio-carro", title: "Mega Sorteio — Carro 0KM 🚗",
    description: "Participe e concorra a um carro 0KM! Apenas R$2 por número.",
    status: "active", price_per_ticket: 2.00, meta_numeros: 50000,
    whatsapp_group_url: null, whatsapp_buy_phone: null,
    whatsapp_buy_message_template: null, telegram_url: null,
    close_mode: "AUTO", closes_at: "2025-12-31T23:59:00Z", apuracao_final: true, cover_url: null,
  },
  {
    id: "c3", slug: "rifa-viagem-paris", title: "Viagem a Paris ✈️",
    description: "Ganhe uma viagem completa para Paris com acompanhante.",
    status: "active", price_per_ticket: 5.00, meta_numeros: 20000,
    whatsapp_group_url: "https://wa.me/group/yyy",
    whatsapp_buy_phone: "5511999990002",
    whatsapp_buy_message_template: "Olá! Quero participar da {campaignTitle} com {quantity} números.",
    telegram_url: null,
    close_mode: "MANUAL", closes_at: null, apuracao_final: false, cover_url: null,
  },
];

export const MOCK_PIX_ACCOUNTS: PixAccount[] = [
  { id: "pa1", campaign_id: "c1", label: "Conta Principal", bank_name: "Nubank", bank_code: "260", agency: null, account_number: null, account_type: "PAYMENT", holder_name: "Empresa LTDA", holder_document: "12.345.678/0001-90", pix_key: "contato@empresa.com.br", pix_key_type: "EMAIL", webhook_secret: "", is_default: true, is_active: true },
  { id: "pa2", campaign_id: "c1", label: "Conta Secundária", bank_name: "Banco Inter", bank_code: "077", agency: "0001", account_number: "123456-7", account_type: "CHECKING", holder_name: "Empresa LTDA", holder_document: "12.345.678/0001-90", pix_key: "12.345.678/0001-90", pix_key_type: "CNPJ", webhook_secret: "", is_default: false, is_active: true },
];

export const MOCK_QUICK_PACKS: QuickPack[] = [
  { id: "qp1", title: "25 números", quantity: 25, is_active: true, sort_order: 0 },
  { id: "qp2", title: "50 números", quantity: 50, is_active: true, sort_order: 1 },
  { id: "qp3", title: "75 números", quantity: 75, is_active: true, sort_order: 2 },
  { id: "qp4", title: "100 números", quantity: 100, is_active: true, sort_order: 3 },
];

export const MOCK_WHEEL_PACKAGES: WheelPackage[] = [
  { id: "wp1", title: "Starter Pack", quantity: 50, price: 25.00, spins_awarded: 1, is_active: true },
  { id: "wp2", title: "Pro Pack", quantity: 100, price: 45.00, spins_awarded: 3, is_active: true },
  { id: "wp3", title: "VIP Pack", quantity: 250, price: 99.00, spins_awarded: 8, is_active: true },
];

export const MOCK_PRIZES: Prize[] = [
  { id: "pr1", type: "PIX", title: "R$ 500,00 no PIX 💰", pix_amount: 500, stock_total: 2, stock_won: 0, weight: 5, active: true },
  { id: "pr2", type: "PIX", title: "R$ 200,00 no PIX 💵", pix_amount: 200, stock_total: 5, stock_won: 1, weight: 15, active: true },
  { id: "pr3", type: "PIX", title: "R$ 50,00 no PIX 💸", pix_amount: 50, stock_total: 20, stock_won: 3, weight: 30, active: true },
  { id: "pr4", type: "NONE", title: "Tente de novo 😅", pix_amount: null, stock_total: null, stock_won: 0, weight: 50, active: true },
];

export const MOCK_ANNOUNCEMENTS: Announcement[] = [
  { id: "a1", slug: "sorteio-especial-junho", title: "🎉 Sorteio especial de junho confirmado!", is_pinned: true, created_at: "2025-06-10T10:00:00Z", body: "Temos o prazer de anunciar um sorteio especial em junho com prêmios dobrados para todos os participantes. Não perca esta oportunidade única!" },
  { id: "a2", slug: "novos-premios-adicionados", title: "Novos prêmios adicionados à roleta", is_pinned: false, created_at: "2025-06-08T14:00:00Z", body: "Adicionamos novos prêmios em dinheiro via PIX à roleta da sorte. Compre seu pacote e gire a roleta para ganhar!" },
  { id: "a3", slug: "sistema-atualizado", title: "Sistema atualizado — v6.0", is_pinned: false, created_at: "2025-06-05T09:00:00Z", body: "Lançamos a versão 6.0 da plataforma com checkout completo, polling de pagamento em tempo real e muito mais melhorias." },
];

export const MOCK_WINNERS: Winner[] = [
  { name: "João S.", prize: "R$ 500 PIX", campaign: "Rifa Premium 2025", date: "02/06/2025" },
  { name: "Maria L.", prize: "Carro 0KM", campaign: "Mega Sorteio — Carro 0KM", date: "28/05/2025" },
  { name: "Carlos A.", prize: "Viagem Paris", campaign: "Viagem a Paris", date: "20/05/2025" },
  { name: "Ana R.", prize: "R$ 200 PIX", campaign: "Rifa Premium 2025", date: "15/05/2025" },
];

export const MOCK_ORDERS: Order[] = [
  { id: "ord001", status: "paid", purchase_type: "CUSTOM_QTY", quantity_paid: 100, bonus_tickets_total: 5, total: 95.00, subtotal: 100.00, discount_total: 5.00, coupon_code: "GANHE5", affiliate_code: null, affiliate_percent: null, campaign_id: "c1", reserved_until: null, created_at: "2025-06-10T14:00:00Z" },
  { id: "ord002", status: "paid", purchase_type: "WHEEL_PACKAGE", quantity_paid: 50, bonus_tickets_total: 0, total: 25.00, subtotal: 25.00, discount_total: 0, coupon_code: null, affiliate_code: "JOAO10", affiliate_percent: 10, campaign_id: "c2", reserved_until: null, created_at: "2025-06-08T10:30:00Z" },
  { id: "ord003", status: "pending", purchase_type: "CUSTOM_QTY", quantity_paid: 25, bonus_tickets_total: 0, total: 25.00, subtotal: 25.00, discount_total: 0, coupon_code: null, affiliate_code: null, affiliate_percent: null, campaign_id: "c1", reserved_until: new Date(Date.now() + 4 * 60000).toISOString(), created_at: "2025-06-11T09:00:00Z" },
];

export function formatCurrency(v: number): string {
  return `R$ ${Number(v || 0).toLocaleString("pt-BR", { minimumFractionDigits: 2 })}`;
}

export function formatDate(d: string): string {
  return new Date(d).toLocaleDateString("pt-BR", { day: "2-digit", month: "short", year: "numeric" });
}

export function uid(): string {
  return Math.random().toString(36).slice(2, 10);
}

export function getCampaignBySlug(slug: string): Campaign | undefined {
  return MOCK_CAMPAIGNS.find(c => c.slug === slug);
}
