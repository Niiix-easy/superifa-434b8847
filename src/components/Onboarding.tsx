import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";

export function Onboarding() {
  const [step, setStep] = useState(0);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    async function checkStatus() {
      const hasSeenOnboarding = localStorage.getItem("has_seen_onboarding");
      if (hasSeenOnboarding) return;

      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const { data } = await supabase
          .from("profiles")
          .select("onboarding_completed")
          .eq("user_id", user.id)
          .maybeSingle();
        
        if ((data as any)?.onboarding_completed) {
          localStorage.setItem("has_seen_onboarding", "true");
          return;
        }
      }
      setOpen(true);
    }
    checkStatus();
  }, []);

  const steps = [
    {
      title: "Bem-vindo à SuperIfa! 🚀",
      description: "A plataforma mais segura e transparente para rifas online. Vamos te mostrar como começar.",
    },
    {
      title: "Escolha sua Campanha 🎯",
      description: "Navegue pelas campanhas ativas, escolha seus números da sorte e participe de sorteios incríveis.",
    },
    {
      title: "Pagamento Instantâneo 💳",
      description: "Use o PIX para pagamentos rápidos e seguros. Seus números são liberados na hora!",
    },
    {
      title: "Tudo Pronto! 🏆",
      description: "Agora você já pode participar. Boa sorte nos sorteios!",
    },
  ];

  const handleNext = async () => {
    if (step < steps.length - 1) {
      setStep(step + 1);
    } else {
      localStorage.setItem("has_seen_onboarding", "true");
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        await supabase
          .from("profiles")
          .update({ onboarding_completed: true } as any)
          .eq("user_id", user.id);
      }
      setOpen(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle className="font-['Syne'] font-extrabold text-2xl">
            {steps[step].title}
          </DialogTitle>
          <DialogDescription className="pt-4 text-muted-foreground">
            {steps[step].description}
          </DialogDescription>
        </DialogHeader>
        <DialogFooter className="mt-6">
          <Button onClick={handleNext} className="w-full">
            {step === steps.length - 1 ? "Começar Agora" : "Próximo"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
