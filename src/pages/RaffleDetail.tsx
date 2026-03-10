import { useState, useMemo } from "react";
import { useParams, Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft, Calendar, Clock, Ticket, Shuffle, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { getRaffleById, formatCurrency, getProgress } from "@/lib/raffleData";
import { toast } from "@/hooks/use-toast";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

const RaffleDetail = () => {
  const { id } = useParams<{ id: string }>();
  const raffle = getRaffleById(id || "");
  const [selectedNumbers, setSelectedNumbers] = useState<number[]>([]);

  const progress = raffle ? getProgress(raffle) : 0;
  const daysLeft = raffle ? Math.max(0, Math.ceil((new Date(raffle.drawDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24))) : 0;

  const total = useMemo(() => {
    if (!raffle) return 0;
    return selectedNumbers.length * raffle.pricePerNumber;
  }, [selectedNumbers, raffle]);

  if (!raffle) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">Rifa não encontrada</h1>
          <Link to="/">
            <Button><ArrowLeft className="w-4 h-4 mr-2" /> Voltar</Button>
          </Link>
        </div>
      </div>
    );
  }

  const toggleNumber = (num: number) => {
    if (raffle.soldNumbers.includes(num)) return;
    setSelectedNumbers((prev) =>
      prev.includes(num) ? prev.filter((n) => n !== num) : [...prev, num]
    );
  };

  const selectRandom = (count: number) => {
    const available = Array.from({ length: raffle.totalNumbers }, (_, i) => i + 1)
      .filter((n) => !raffle.soldNumbers.includes(n) && !selectedNumbers.includes(n));
    const shuffled = available.sort(() => Math.random() - 0.5);
    const picked = shuffled.slice(0, count);
    setSelectedNumbers((prev) => [...prev, ...picked]);
  };

  const handleCheckout = () => {
    if (selectedNumbers.length === 0) {
      toast({ title: "Selecione pelo menos um número!", variant: "destructive" });
      return;
    }
    toast({
      title: "🎉 Pedido criado!",
      description: `${selectedNumbers.length} número(s) selecionado(s). Total: ${formatCurrency(total)}. Aguarde o QR Code do PIX.`,
    });
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="pt-20 pb-16 px-4">
        <div className="max-w-6xl mx-auto">
          <Link to="/" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors mb-6">
            <ArrowLeft className="w-4 h-4" /> Voltar às rifas
          </Link>

          <div className="grid lg:grid-cols-5 gap-8">
            {/* Left: Info */}
            <div className="lg:col-span-3">
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
                <div className="rounded-2xl overflow-hidden mb-6">
                  <img src={raffle.image} alt={raffle.title} className="w-full h-64 md:h-80 object-cover" />
                </div>

                <div className="flex flex-wrap gap-2 mb-4">
                  <Badge className="rounded-lg">{raffle.category}</Badge>
                  <Badge variant={raffle.status === "active" ? "default" : "secondary"} className="rounded-lg">
                    {raffle.status === "active" ? "🔥 Ativa" : "✅ Finalizada"}
                  </Badge>
                </div>

                <h1 className="text-3xl md:text-4xl font-bold mb-4">{raffle.title}</h1>
                <p className="text-muted-foreground leading-relaxed mb-6">{raffle.description}</p>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                  <div className="p-4 rounded-xl bg-muted/50 text-center">
                    <p className="text-xs text-muted-foreground mb-1">Prêmio</p>
                    <p className="font-bold text-primary">{formatCurrency(raffle.prizeValue)}</p>
                  </div>
                  <div className="p-4 rounded-xl bg-muted/50 text-center">
                    <p className="text-xs text-muted-foreground mb-1">Por número</p>
                    <p className="font-bold">{formatCurrency(raffle.pricePerNumber)}</p>
                  </div>
                  <div className="p-4 rounded-xl bg-muted/50 text-center flex flex-col items-center">
                    <p className="text-xs text-muted-foreground mb-1"><Calendar className="w-3 h-3 inline mr-1" />Sorteio</p>
                    <p className="font-bold text-sm">{new Date(raffle.drawDate).toLocaleDateString("pt-BR")}</p>
                  </div>
                  <div className="p-4 rounded-xl bg-muted/50 text-center flex flex-col items-center">
                    <p className="text-xs text-muted-foreground mb-1"><Clock className="w-3 h-3 inline mr-1" />Restam</p>
                    <p className="font-bold">{daysLeft} dias</p>
                  </div>
                </div>

                <div className="mb-2 flex justify-between text-sm">
                  <span className="text-muted-foreground">{raffle.soldNumbers.length} / {raffle.totalNumbers} vendidos</span>
                  <span className="font-semibold text-primary">{progress}%</span>
                </div>
                <Progress value={progress} className="h-3 mb-8" />

                {/* Number grid */}
                {raffle.status === "active" && (
                  <>
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-lg font-bold">Escolha seus números</h3>
                      <div className="flex gap-2">
                        <Button variant="outline" size="sm" onClick={() => selectRandom(5)} className="rounded-lg text-xs">
                          <Shuffle className="w-3 h-3 mr-1" /> +5
                        </Button>
                        <Button variant="outline" size="sm" onClick={() => selectRandom(10)} className="rounded-lg text-xs">
                          <Shuffle className="w-3 h-3 mr-1" /> +10
                        </Button>
                        <Button variant="outline" size="sm" onClick={() => selectRandom(25)} className="rounded-lg text-xs">
                          <Shuffle className="w-3 h-3 mr-1" /> +25
                        </Button>
                      </div>
                    </div>

                    <div className="flex gap-3 text-xs mb-4">
                      <span className="flex items-center gap-1"><span className="w-4 h-4 rounded bg-muted border border-border inline-block" /> Disponível</span>
                      <span className="flex items-center gap-1"><span className="w-4 h-4 rounded bg-primary inline-block" /> Selecionado</span>
                      <span className="flex items-center gap-1"><span className="w-4 h-4 rounded bg-muted-foreground/30 inline-block" /> Vendido</span>
                    </div>

                    <div className="grid grid-cols-10 gap-1.5 max-h-[400px] overflow-y-auto p-1">
                      {Array.from({ length: raffle.totalNumbers }, (_, i) => i + 1).map((num) => {
                        const isSold = raffle.soldNumbers.includes(num);
                        const isSelected = selectedNumbers.includes(num);
                        return (
                          <button
                            key={num}
                            onClick={() => toggleNumber(num)}
                            disabled={isSold}
                            className={`aspect-square rounded-lg text-xs font-medium transition-all duration-150 ${
                              isSold
                                ? "bg-muted-foreground/20 text-muted-foreground/50 cursor-not-allowed"
                                : isSelected
                                ? "bg-primary text-primary-foreground shadow-md scale-105"
                                : "bg-card border border-border hover:border-primary/50 hover:bg-primary/5 text-foreground"
                            }`}
                          >
                            {num}
                          </button>
                        );
                      })}
                    </div>
                  </>
                )}
              </motion.div>
            </div>

            {/* Right: Checkout sidebar */}
            <div className="lg:col-span-2">
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.2 }}
                className="sticky top-24"
              >
                <div className="rounded-2xl border border-border bg-card p-6">
                  <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
                    <Ticket className="w-5 h-5 text-primary" />
                    Seus números
                  </h3>

                  {selectedNumbers.length === 0 ? (
                    <p className="text-sm text-muted-foreground py-8 text-center">
                      Nenhum número selecionado ainda. Clique nos números ao lado para escolher!
                    </p>
                  ) : (
                    <>
                      <div className="flex flex-wrap gap-2 mb-6 max-h-48 overflow-y-auto">
                        {selectedNumbers.sort((a, b) => a - b).map((num) => (
                          <button
                            key={num}
                            onClick={() => toggleNumber(num)}
                            className="w-10 h-10 rounded-lg bg-primary/10 text-primary text-sm font-semibold hover:bg-destructive/10 hover:text-destructive transition-colors flex items-center justify-center"
                          >
                            {num}
                          </button>
                        ))}
                      </div>

                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-destructive mb-4 w-full"
                        onClick={() => setSelectedNumbers([])}
                      >
                        <Trash2 className="w-4 h-4 mr-1" /> Limpar tudo
                      </Button>
                    </>
                  )}

                  <div className="border-t border-border pt-4 space-y-3">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Números</span>
                      <span className="font-medium">{selectedNumbers.length}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Valor unitário</span>
                      <span className="font-medium">{formatCurrency(raffle.pricePerNumber)}</span>
                    </div>
                    <div className="flex justify-between text-lg font-bold border-t border-border pt-3">
                      <span>Total</span>
                      <span className="text-primary">{formatCurrency(total)}</span>
                    </div>
                  </div>

                  <Button
                    className="w-full mt-6 py-6 rounded-xl text-base"
                    onClick={handleCheckout}
                    disabled={selectedNumbers.length === 0}
                  >
                    Pagar com PIX
                  </Button>
                  <p className="text-xs text-muted-foreground text-center mt-3">
                    Pagamento seguro e instantâneo
                  </p>
                </div>
              </motion.div>
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default RaffleDetail;
