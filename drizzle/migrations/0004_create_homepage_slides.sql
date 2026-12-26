CREATE TABLE public.homepage_slides (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 image_url text NOT NULL CHECK (char_length(image_url) BETWEEN 1 AND 2048),
 heading text NOT NULL CHECK (char_length(btrim(heading)) BETWEEN 1 AND 200),
 subtitle text NOT NULL DEFAULT '' CHECK (char_length(subtitle) <= 2000),
 button_text text NOT NULL CHECK (char_length(btrim(button_text)) BETWEEN 1 AND 100),
 button_url text NOT NULL CHECK (char_length(button_url) BETWEEN 1 AND 2048),
 enabled boolean NOT NULL DEFAULT true,
 display_order integer NOT NULL DEFAULT 1 CHECK (display_order BETWEEN 1 AND 10000)
);
GRANT SELECT ON public.homepage_slides TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.homepage_slides TO authenticated;
GRANT ALL ON public.homepage_slides TO service_role;
ALTER TABLE public.homepage_slides ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public enabled slides" ON public.homepage_slides FOR SELECT TO anon USING (enabled);
CREATE POLICY "Authenticated visible slides" ON public.homepage_slides FOR SELECT TO authenticated USING (enabled OR (select public.has_role((select auth.uid()), 'admin')));
CREATE POLICY "Admin insert slides" ON public.homepage_slides FOR INSERT TO authenticated WITH CHECK ((select public.has_role((select auth.uid()), 'admin')));
CREATE POLICY "Admin update slides" ON public.homepage_slides FOR UPDATE TO authenticated USING ((select public.has_role((select auth.uid()), 'admin'))) WITH CHECK ((select public.has_role((select auth.uid()), 'admin')));
CREATE POLICY "Admin delete slides" ON public.homepage_slides FOR DELETE TO authenticated USING ((select public.has_role((select auth.uid()), 'admin')));
CREATE INDEX homepage_slides_display_idx ON public.homepage_slides (enabled, display_order, id);
INSERT INTO public.homepage_slides (image_url, heading, subtitle, button_text, button_url, enabled, display_order) VALUES
('/__l5e/assets-v1/e026b65f-a027-4f00-9da6-dbeb1ed58b56/diy-bead-box-showcase.png', 'Play Town — Toys in Pakistan.', 'A colourful jewellery-making kit packed with beads, charms and everything little creators need for bracelets and necklaces.', 'Shop DIY Bead Box', '/products/diy-bead-box', true, 1),
('/__l5e/assets-v1/1a5795ed-cf27-41eb-a724-defb58bdffdd/playhouse-tent-main.jpeg', 'Big adventures begin in the Playhouse Tent.', 'A bright indoor and outdoor hideaway for pretend play, cosy reading time and unforgettable little adventures.', 'Shop Playhouse Tent', '/products/playhouse-tent-kids-indoor-outdoor', true, 2),
('/__l5e/assets-v1/026eedad-2330-4a02-a2e3-a35ab1cb980d/dancing-cactus-features.jpg', 'Meet the playful Dancing Cactus.', 'An interactive musical friend that sings, dances, lights up and repeats what children say for laugh-out-loud playtime.', 'Shop Dancing Cactus', '/products/dancing-cactus', true, 3);