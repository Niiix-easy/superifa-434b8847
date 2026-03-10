export interface Raffle {
  id: string;
  title: string;
  description: string;
  image: string;
  pricePerNumber: number;
  totalNumbers: number;
  soldNumbers: number[];
  drawDate: string;
  prize: string;
  prizeValue: number;
  status: 'active' | 'completed' | 'coming_soon';
  winner?: number;
  category: string;
}

export const raffles: Raffle[] = [
  {
    id: "1",
    title: "iPhone 16 Pro Max 256GB",
    description: "Concorra a um iPhone 16 Pro Max novinho! Cor Titânio Natural, 256GB de armazenamento. Produto lacrado com nota fiscal.",
    image: "https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=600&h=400&fit=crop",
    pricePerNumber: 2.50,
    totalNumbers: 1000,
    soldNumbers: [1, 5, 12, 23, 45, 67, 89, 100, 123, 234, 345, 456, 567, 678, 789, 890, 901, 150, 250, 350, 450, 550, 650, 750, 850, 950, 33, 44, 55, 66, 77, 88, 99, 111, 222, 333, 444, 555, 666, 777, 888, 999],
    drawDate: "2026-04-15",
    prize: "iPhone 16 Pro Max",
    prizeValue: 10499,
    status: "active",
    category: "Eletrônicos",
  },
  {
    id: "2",
    title: "PlayStation 5 + 2 Jogos",
    description: "PS5 com disco, acompanha 2 jogos à escolha do ganhador. Console novo, lacrado, com garantia Sony Brasil.",
    image: "https://images.unsplash.com/photo-1606144042614-b2417e99c4e3?w=600&h=400&fit=crop",
    pricePerNumber: 1.00,
    totalNumbers: 500,
    soldNumbers: [2, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100, 110, 120, 130, 140, 160, 170, 180, 190, 200, 210, 220, 230, 240, 260, 270, 280, 290, 300],
    drawDate: "2026-04-10",
    prize: "PlayStation 5",
    prizeValue: 4299,
    status: "active",
    category: "Games",
  },
  {
    id: "3",
    title: "PIX de R$ 5.000",
    description: "Ganhe R$ 5.000 direto no seu PIX! Sem burocracia, receba na hora do sorteio.",
    image: "https://images.unsplash.com/photo-1554672408-730436b60dde?w=600&h=400&fit=crop",
    pricePerNumber: 5.00,
    totalNumbers: 200,
    soldNumbers: [1, 3, 7, 15, 22, 38, 41, 55, 63, 78, 82, 91, 105, 112, 130, 145, 160, 175, 188, 195],
    drawDate: "2026-03-30",
    prize: "PIX R$ 5.000",
    prizeValue: 5000,
    status: "active",
    category: "Dinheiro",
  },
  {
    id: "4",
    title: "MacBook Air M3 15\"",
    description: "MacBook Air com chip M3, tela de 15 polegadas, 8GB RAM, 256GB SSD. Cor Meia-noite.",
    image: "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=600&h=400&fit=crop",
    pricePerNumber: 3.00,
    totalNumbers: 800,
    soldNumbers: [4, 8, 16, 32, 64, 128, 256, 512, 11, 22, 33, 44, 55, 66, 77, 88],
    drawDate: "2026-04-20",
    prize: "MacBook Air M3",
    prizeValue: 12999,
    status: "active",
    category: "Eletrônicos",
  },
  {
    id: "5",
    title: "Smart TV Samsung 65\" 4K",
    description: "TV Samsung Crystal UHD 65 polegadas, 4K, Smart TV com Tizen. Produto lacrado.",
    image: "https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?w=600&h=400&fit=crop",
    pricePerNumber: 1.50,
    totalNumbers: 600,
    soldNumbers: Array.from({ length: 600 }, (_, i) => i + 1),
    drawDate: "2026-03-05",
    prize: "Smart TV 65\"",
    prizeValue: 3799,
    status: "completed",
    winner: 342,
    category: "Eletrônicos",
  },
];

export function getRaffleById(id: string): Raffle | undefined {
  return raffles.find((r) => r.id === id);
}

export function getActiveRaffles(): Raffle[] {
  return raffles.filter((r) => r.status === "active");
}

export function formatCurrency(value: number): string {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(value);
}

export function getProgress(raffle: Raffle): number {
  return Math.round((raffle.soldNumbers.length / raffle.totalNumbers) * 100);
}
