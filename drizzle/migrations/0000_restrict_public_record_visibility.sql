ALTER TABLE public.announcements
  ADD COLUMN is_published boolean NOT NULL DEFAULT true;

ALTER TABLE public.winners
  ADD COLUMN is_published boolean NOT NULL DEFAULT true;

DROP POLICY "Campaigns viewable by everyone" ON public.campaigns;
CREATE POLICY "Public can view active and closed campaigns"
  ON public.campaigns FOR SELECT TO anon
  USING (status IN ('active', 'closed'));
CREATE POLICY "Authenticated users view campaigns by status"
  ON public.campaigns FOR SELECT TO authenticated
  USING (
    status IN ('active', 'closed')
    OR (select public.has_role((select auth.uid()), 'admin'::public.app_role))
  );

DROP POLICY "Announcements viewable by everyone" ON public.announcements;
CREATE POLICY "Public can view published announcements"
  ON public.announcements FOR SELECT TO anon
  USING (is_published = true);
CREATE POLICY "Authenticated users view announcements by publication"
  ON public.announcements FOR SELECT TO authenticated
  USING (
    is_published = true
    OR (select public.has_role((select auth.uid()), 'admin'::public.app_role))
  );

DROP POLICY "Winners viewable by everyone" ON public.winners;
CREATE POLICY "Public can view published winners"
  ON public.winners FOR SELECT TO anon
  USING (is_published = true);
CREATE POLICY "Authenticated users view winners by publication"
  ON public.winners FOR SELECT TO authenticated
  USING (
    is_published = true
    OR (select public.has_role((select auth.uid()), 'admin'::public.app_role))
  );

DROP POLICY "Anyone can view settings" ON public.platform_settings;
CREATE POLICY "Public can view required site settings"
  ON public.platform_settings FOR SELECT TO anon
  USING (key IN (
    'maintenance_mode',
    'welcome_message',
    'min_purchase_quantity',
    'max_tickets_per_user',
    'operating_hours_start',
    'operating_hours_end',
    'roulette_winners_visible'
  ));
CREATE POLICY "Authenticated users view settings by role"
  ON public.platform_settings FOR SELECT TO authenticated
  USING (
    key IN (
      'maintenance_mode',
      'welcome_message',
      'min_purchase_quantity',
      'max_tickets_per_user',
      'operating_hours_start',
      'operating_hours_end',
      'roulette_winners_visible'
    )
    OR (select public.has_role((select auth.uid()), 'admin'::public.app_role))
  );