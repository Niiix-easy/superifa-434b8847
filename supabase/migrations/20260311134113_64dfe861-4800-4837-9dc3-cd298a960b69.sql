
-- Fix SECURITY DEFINER view by using SECURITY INVOKER
DROP VIEW IF EXISTS public.spin_results_public;
CREATE VIEW public.spin_results_public
WITH (security_invoker = true) AS
SELECT id, prize_id, prize_label, prize_type, user_id, created_at
FROM public.spin_results
WHERE prize_type != 'none';

GRANT SELECT ON public.spin_results_public TO anon, authenticated;

-- We need a SELECT policy on spin_results for anon/public to read via view
-- Add a policy that allows anyone to see non-"none" results (public winners)
CREATE POLICY "Anyone can view winning results"
  ON public.spin_results FOR SELECT
  TO anon
  USING (prize_type != 'none');
