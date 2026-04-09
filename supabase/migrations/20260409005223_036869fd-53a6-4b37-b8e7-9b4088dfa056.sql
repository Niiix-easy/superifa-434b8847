
CREATE OR REPLACE FUNCTION public.validate_order_insert()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_op_start numeric;
  v_op_end numeric;
  v_max_tickets integer;
  v_min_purchase integer;
  v_current_hour numeric;
  v_is_admin boolean;
BEGIN
  -- Admins bypass validation
  v_is_admin := has_role(NEW.user_id, 'admin');
  IF v_is_admin THEN
    RETURN NEW;
  END IF;

  -- Get operating hours
  SELECT (value)::numeric INTO v_op_start
  FROM platform_settings WHERE key = 'operating_hours_start';
  v_op_start := COALESCE(v_op_start, 0);

  SELECT (value)::numeric INTO v_op_end
  FROM platform_settings WHERE key = 'operating_hours_end';
  v_op_end := COALESCE(v_op_end, 24);

  -- Check operating hours (using server time in UTC-3 / America/Sao_Paulo)
  v_current_hour := EXTRACT(HOUR FROM now() AT TIME ZONE 'America/Sao_Paulo')
                   + EXTRACT(MINUTE FROM now() AT TIME ZONE 'America/Sao_Paulo') / 60.0;

  IF v_op_start != 0 OR v_op_end != 24 THEN
    IF v_op_start < v_op_end THEN
      IF v_current_hour < v_op_start OR v_current_hour >= v_op_end THEN
        RAISE EXCEPTION 'Compras disponíveis apenas entre %:00 e %:00.', 
          LPAD(v_op_start::int::text, 2, '0'), LPAD(v_op_end::int::text, 2, '0');
      END IF;
    ELSE
      -- Overnight range (e.g., 22-06)
      IF v_current_hour < v_op_start AND v_current_hour >= v_op_end THEN
        RAISE EXCEPTION 'Compras disponíveis apenas entre %:00 e %:00.', 
          LPAD(v_op_start::int::text, 2, '0'), LPAD(v_op_end::int::text, 2, '0');
      END IF;
    END IF;
  END IF;

  -- Check max tickets per user (0 = unlimited)
  SELECT (value)::integer INTO v_max_tickets
  FROM platform_settings WHERE key = 'max_tickets_per_user';
  v_max_tickets := COALESCE(v_max_tickets, 0);

  IF v_max_tickets > 0 AND NEW.quantity_paid > v_max_tickets THEN
    RAISE EXCEPTION 'Limite máximo de % títulos por pedido.', v_max_tickets;
  END IF;

  -- Check min purchase quantity
  SELECT (value)::integer INTO v_min_purchase
  FROM platform_settings WHERE key = 'min_purchase_quantity';
  v_min_purchase := COALESCE(v_min_purchase, 1);

  IF NEW.quantity_paid < v_min_purchase THEN
    RAISE EXCEPTION 'Quantidade mínima de compra: % títulos.', v_min_purchase;
  END IF;

  RETURN NEW;
END;
$$;

CREATE TRIGGER trigger_validate_order
  BEFORE INSERT ON public.orders
  FOR EACH ROW
  EXECUTE FUNCTION public.validate_order_insert();
