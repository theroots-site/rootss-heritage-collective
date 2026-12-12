DROP POLICY IF EXISTS "Anyone can view brand images" ON storage.objects;
CREATE POLICY "Admins can view brand images" ON storage.objects FOR SELECT TO authenticated
USING (bucket_id = 'rootss-images' AND (select public.has_role((select auth.uid()), 'admin')));

DROP POLICY IF EXISTS "Anyone can view collection status" ON public.collection_settings;
CREATE POLICY "Visitors can view visible collection status" ON public.collection_settings FOR SELECT TO anon
USING (status <> 'hidden');
CREATE POLICY "Signed-in can view visible collection status, admins all" ON public.collection_settings FOR SELECT TO authenticated
USING (status <> 'hidden' OR (select public.has_role((select auth.uid()), 'admin')));