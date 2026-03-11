
-- Prizes configuration (admin manages)
CREATE TABLE public.spin_prizes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  label text NOT NULL,
  type text NOT NULL DEFAULT 'bonus_numbers', -- bonus_numbers, coupon, pix
  value jsonb NOT NULL DEFAULT '{}',
  weight integer NOT NULL DEFAULT 1,
  color text NOT NULL DEFAULT '#7c3aed',
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- User spin credits
CREATE TABLE public.spin_credits (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  campaign_id uuid REFERENCES public.campaigns(id) ON DELETE CASCADE,
  credits integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(user_id, campaign_id)
);

-- Spin results history
CREATE TABLE public.spin_results (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  prize_id uuid REFERENCES public.spin_prizes(id),
  prize_label text NOT NULL,
  prize_type text NOT NULL,
  prize_value jsonb NOT NULL DEFAULT '{}',
  campaign_id uuid REFERENCES public.campaigns(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- RLS
ALTER TABLE public.spin_prizes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.spin_credits ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.spin_results ENABLE ROW LEVEL SECURITY;

-- spin_prizes: everyone can view active, admins manage
CREATE POLICY "Anyone can view active prizes" ON public.spin_prizes FOR SELECT TO public USING (is_active = true);
CREATE POLICY "Admins manage prizes" ON public.spin_prizes FOR ALL TO authenticated USING (has_role(auth.uid(), 'admin'));

-- spin_credits: users see own, admins see all
CREATE POLICY "Users view own credits" ON public.spin_credits FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Users update own credits" ON public.spin_credits FOR UPDATE TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Admins manage credits" ON public.spin_credits FOR ALL TO authenticated USING (has_role(auth.uid(), 'admin'));
CREATE POLICY "System can insert credits" ON public.spin_credits FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

-- spin_results: users see own, admins see all
CREATE POLICY "Users view own results" ON public.spin_results FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Users insert own results" ON public.spin_results FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Admins manage results" ON public.spin_results FOR ALL TO authenticated USING (has_role(auth.uid(), 'admin'));
