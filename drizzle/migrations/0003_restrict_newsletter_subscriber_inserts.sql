DROP POLICY IF EXISTS "Visitors can subscribe" ON public.newsletter_subscribers;
CREATE POLICY "Visitors can subscribe" ON public.newsletter_subscribers
  FOR INSERT TO anon, authenticated
  WITH CHECK (
    char_length(email) <= 254
    AND email = lower(btrim(email))
    AND email ~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]{2,}$'
    AND source IN ('site_band', 'newsletter_band')
  );