CREATE TYPE public.app_role AS ENUM ('admin', 'client');

CREATE TABLE public.user_roles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role public.app_role NOT NULL,
  UNIQUE (user_id, role)
);
GRANT SELECT ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role public.app_role)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role
  )
$$;
REVOKE EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) TO authenticated, service_role;

CREATE POLICY "Users read own role, admins read all" ON public.user_roles
  FOR SELECT TO authenticated
  USING (user_id = (SELECT auth.uid()) OR (SELECT public.has_role((SELECT auth.uid()), 'admin')));

CREATE TABLE public.profiles (
  id uuid PRIMARY KEY,
  name text NOT NULL DEFAULT '',
  email text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.profiles TO authenticated;
GRANT ALL ON public.profiles TO service_role;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users read own profile, admins read all" ON public.profiles
  FOR SELECT TO authenticated
  USING (id = (SELECT auth.uid()) OR (SELECT public.has_role((SELECT auth.uid()), 'admin')));

CREATE TABLE public.skin_types (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text UNIQUE,
  name text NOT NULL,
  label text NOT NULL DEFAULT '',
  tone integer NOT NULL DEFAULT 1,
  description text NOT NULL DEFAULT '',
  characteristics text[] NOT NULL DEFAULT '{}',
  ingredients text[] NOT NULL DEFAULT '{}',
  routine text[] NOT NULL DEFAULT '{}',
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.skin_types TO authenticated;
GRANT ALL ON public.skin_types TO service_role;
ALTER TABLE public.skin_types ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Signed-in users read skin types" ON public.skin_types
  FOR SELECT TO authenticated USING (true);
CREATE POLICY "Admins add skin types" ON public.skin_types
  FOR INSERT TO authenticated
  WITH CHECK ((SELECT public.has_role((SELECT auth.uid()), 'admin')));
CREATE POLICY "Admins edit skin types" ON public.skin_types
  FOR UPDATE TO authenticated
  USING ((SELECT public.has_role((SELECT auth.uid()), 'admin')))
  WITH CHECK ((SELECT public.has_role((SELECT auth.uid()), 'admin')));
CREATE POLICY "Admins delete skin types" ON public.skin_types
  FOR DELETE TO authenticated
  USING ((SELECT public.has_role((SELECT auth.uid()), 'admin')));

CREATE TABLE public.care_infos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  skin_type_id uuid NOT NULL REFERENCES public.skin_types(id) ON DELETE CASCADE,
  title text NOT NULL,
  content text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX care_infos_skin_type_id_idx ON public.care_infos (skin_type_id, created_at);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.care_infos TO authenticated;
GRANT ALL ON public.care_infos TO service_role;
ALTER TABLE public.care_infos ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Signed-in users read care info" ON public.care_infos
  FOR SELECT TO authenticated USING (true);
CREATE POLICY "Admins add care info" ON public.care_infos
  FOR INSERT TO authenticated
  WITH CHECK ((SELECT public.has_role((SELECT auth.uid()), 'admin')));
CREATE POLICY "Admins edit care info" ON public.care_infos
  FOR UPDATE TO authenticated
  USING ((SELECT public.has_role((SELECT auth.uid()), 'admin')))
  WITH CHECK ((SELECT public.has_role((SELECT auth.uid()), 'admin')));
CREATE POLICY "Admins delete care info" ON public.care_infos
  FOR DELETE TO authenticated
  USING ((SELECT public.has_role((SELECT auth.uid()), 'admin')));

CREATE TABLE public.consultations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  skin_type_id uuid REFERENCES public.skin_types(id) ON DELETE SET NULL,
  skin_type_name text NOT NULL,
  scores jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX consultations_user_id_created_at_idx ON public.consultations (user_id, created_at DESC);
CREATE INDEX consultations_skin_type_id_idx ON public.consultations (skin_type_id);
CREATE INDEX consultations_created_at_idx ON public.consultations (created_at DESC);
GRANT SELECT, INSERT ON public.consultations TO authenticated;
GRANT ALL ON public.consultations TO service_role;
ALTER TABLE public.consultations ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users read own consultations, admins read all" ON public.consultations
  FOR SELECT TO authenticated
  USING (user_id = (SELECT auth.uid()) OR (SELECT public.has_role((SELECT auth.uid()), 'admin')));
CREATE POLICY "Users save own consultations" ON public.consultations
  FOR INSERT TO authenticated
  WITH CHECK (user_id = (SELECT auth.uid()));

CREATE VIEW public.user_overview WITH (security_invoker = on) AS
SELECT p.id, p.name, p.email, p.created_at, lc.skin_type_name, lc.created_at AS last_consultation_at
FROM public.profiles p
LEFT JOIN LATERAL (
  SELECT c.skin_type_name, c.created_at
  FROM public.consultations c
  WHERE c.user_id = p.id
  ORDER BY c.created_at DESC
  LIMIT 1
) lc ON true
WHERE NOT EXISTS (
  SELECT 1 FROM public.user_roles r WHERE r.user_id = p.id AND r.role = 'admin'
);
GRANT SELECT ON public.user_overview TO authenticated;
GRANT ALL ON public.user_overview TO service_role;

CREATE VIEW public.consultation_records WITH (security_invoker = on) AS
SELECT c.id, c.user_id, p.name AS user_name, p.email AS user_email, c.skin_type_name, c.created_at
FROM public.consultations c
JOIN public.profiles p ON p.id = c.user_id;
GRANT SELECT ON public.consultation_records TO authenticated;
GRANT ALL ON public.consultation_records TO service_role;

CREATE FUNCTION public.skin_type_distribution()
RETURNS TABLE (skin_type_name text, user_count bigint)
LANGUAGE sql
STABLE
SECURITY INVOKER
SET search_path = public
AS $$
  SELECT o.skin_type_name, count(*)
  FROM public.user_overview o
  WHERE o.skin_type_name IS NOT NULL
  GROUP BY o.skin_type_name
$$;
REVOKE EXECUTE ON FUNCTION public.skin_type_distribution() FROM public, anon;
GRANT EXECUTE ON FUNCTION public.skin_type_distribution() TO authenticated, service_role;

CREATE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, name, email)
  VALUES (
    NEW.id,
    COALESCE(NULLIF(TRIM(NEW.raw_user_meta_data->>'name'), ''), split_part(COALESCE(NEW.email, ''), '@', 1)),
    COALESCE(NEW.email, '')
  )
  ON CONFLICT (id) DO NOTHING;
  INSERT INTO public.user_roles (user_id, role)
  VALUES (NEW.id, 'client')
  ON CONFLICT (user_id, role) DO NOTHING;
  RETURN NEW;
END;
$$;
REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM public, anon, authenticated;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

INSERT INTO public.skin_types (id, slug, name, label, tone, description, characteristics, ingredients, routine) VALUES
  ('00000000-0000-4000-8000-000000000001', 'normal', 'Normal Skin', 'Kulit Normal', 1, 'Kulit dengan kadar minyak dan air yang seimbang. Terasa nyaman sepanjang hari dan jarang mengalami masalah berarti.', ARRAY['Tidak terlalu berminyak dan tidak terlalu kering', 'Pori-pori kecil dan nyaris tidak terlihat', 'Tekstur halus dan warna kulit merata', 'Jarang berjerawat atau iritasi']::text[], ARRAY['Hyaluronic Acid', 'Vitamin C', 'Niacinamide', 'Glycerin', 'Vitamin E']::text[], ARRAY['Pembersih wajah lembut', 'Toner penyeimbang', 'Serum antioksidan', 'Pelembap ringan', 'Tabir surya (pagi)']::text[]),
  ('00000000-0000-4000-8000-000000000002', 'oily', 'Oily Skin', 'Kulit Berminyak', 2, 'Kulit yang menghasilkan sebum berlebih sehingga tampak mengilap, terutama di siang hari, dan cenderung mudah berkomedo.', ARRAY['Wajah tampak mengilap beberapa jam setelah dibersihkan', 'Pori-pori terlihat besar', 'Mudah muncul komedo dan jerawat', 'Riasan cepat luntur']::text[], ARRAY['Salicylic Acid (BHA)', 'Niacinamide', 'Zinc', 'Clay', 'Tea Tree', 'Hyaluronic Acid']::text[], ARRAY['Pembersih gel', 'Toner tanpa alkohol', 'Serum niacinamide', 'Pelembap gel', 'Tabir surya ringan (pagi)']::text[]),
  ('00000000-0000-4000-8000-000000000003', 'dry', 'Dry Skin', 'Kulit Kering', 3, 'Kulit yang kekurangan minyak alami dan kelembapan sehingga terasa kencang, kasar, dan terkadang mengelupas.', ARRAY['Terasa kencang atau tertarik setelah mencuci muka', 'Tekstur kasar dan tampak kusam', 'Mudah mengelupas atau bersisik', 'Garis halus lebih mudah terlihat']::text[], ARRAY['Ceramide', 'Hyaluronic Acid', 'Squalane', 'Shea Butter', 'Glycerin', 'Panthenol']::text[], ARRAY['Pembersih krim', 'Toner pelembap', 'Serum hyaluronic acid', 'Krim pelembap', 'Tabir surya melembapkan (pagi)']::text[]),
  ('00000000-0000-4000-8000-000000000004', 'combination', 'Combination Skin', 'Kulit Kombinasi', 4, 'Perpaduan dua kondisi kulit: area T-zone cenderung berminyak, sedangkan pipi normal hingga kering.', ARRAY['Dahi, hidung, dan dagu mudah berminyak', 'Pipi terasa normal atau kering', 'Pori-pori lebih besar di area T-zone', 'Kondisi kulit berubah mengikuti cuaca']::text[], ARRAY['Niacinamide', 'Hyaluronic Acid', 'Green Tea', 'Salicylic Acid (BHA)', 'Aloe Vera']::text[], ARRAY['Pembersih lembut', 'Toner penyeimbang', 'Serum niacinamide', 'Pelembap gel-krim', 'Tabir surya (pagi)']::text[]),
  ('00000000-0000-4000-8000-000000000005', 'sensitive', 'Sensitive Skin', 'Kulit Sensitif', 5, 'Kulit yang mudah bereaksi terhadap produk, cuaca, atau gesekan, ditandai dengan kemerahan, rasa perih, atau gatal.', ARRAY['Mudah kemerahan', 'Terasa perih atau gatal saat memakai produk tertentu', 'Bereaksi terhadap perubahan cuaca', 'Kulit terasa tipis dan mudah iritasi']::text[], ARRAY['Centella Asiatica', 'Ceramide', 'Panthenol', 'Aloe Vera', 'Oat Extract', 'Allantoin']::text[], ARRAY['Pembersih tanpa pewangi', 'Toner penenang', 'Serum centella', 'Pelembap ceramide', 'Tabir surya mineral (pagi)']::text[]);

INSERT INTO public.care_infos (skin_type_id, title, content, created_at) VALUES
  ('00000000-0000-4000-8000-000000000001', 'Jaga keseimbangan', 'Gunakan pembersih lembut dua kali sehari agar lapisan pelindung kulit tetap terjaga.', '2026-01-05T08:00:00Z'),
  ('00000000-0000-4000-8000-000000000001', 'Pelembap ringan', 'Pilih pelembap bertekstur ringan untuk menjaga kelembapan tanpa terasa berat.', '2026-01-05T08:01:00Z'),
  ('00000000-0000-4000-8000-000000000001', 'Tabir surya setiap hari', 'Pakai tabir surya minimal SPF 30 setiap pagi, termasuk saat di dalam ruangan.', '2026-01-05T08:02:00Z'),
  ('00000000-0000-4000-8000-000000000001', 'Eksfoliasi secukupnya', 'Eksfoliasi lembut 1–2 kali seminggu sudah cukup untuk menjaga kulit tetap cerah.', '2026-01-05T08:03:00Z'),
  ('00000000-0000-4000-8000-000000000002', 'Bersihkan tanpa berlebihan', 'Cuci muka dua kali sehari dengan pembersih berbahan gel. Mencuci terlalu sering justru memicu produksi minyak.', '2026-01-05T08:00:00Z'),
  ('00000000-0000-4000-8000-000000000002', 'Tetap pakai pelembap', 'Kulit berminyak tetap butuh kelembapan. Pilih pelembap berbahan dasar air dan berlabel non-comedogenic.', '2026-01-05T08:01:00Z'),
  ('00000000-0000-4000-8000-000000000002', 'Eksfoliasi kimiawi lembut', 'Produk dengan BHA 1–2 kali seminggu membantu membersihkan pori-pori dari dalam.', '2026-01-05T08:02:00Z'),
  ('00000000-0000-4000-8000-000000000002', 'Tabir surya ringan', 'Gunakan tabir surya bertekstur gel atau fluid agar tidak terasa lengket.', '2026-01-05T08:03:00Z'),
  ('00000000-0000-4000-8000-000000000003', 'Pembersih yang melembapkan', 'Gunakan pembersih berbahan krim atau susu yang tidak banyak berbusa.', '2026-01-05T08:00:00Z'),
  ('00000000-0000-4000-8000-000000000003', 'Lapisi kelembapan', 'Aplikasikan serum pelembap saat kulit masih sedikit basah, lalu kunci dengan krim yang lebih kaya.', '2026-01-05T08:01:00Z'),
  ('00000000-0000-4000-8000-000000000003', 'Hindari air panas', 'Air hangat suam-suam kuku lebih ramah bagi kulit dibandingkan air panas.', '2026-01-05T08:02:00Z'),
  ('00000000-0000-4000-8000-000000000003', 'Perawatan malam', 'Gunakan krim malam atau sleeping mask untuk membantu kulit tetap lembap saat tidur.', '2026-01-05T08:03:00Z'),
  ('00000000-0000-4000-8000-000000000004', 'Rawat sesuai area', 'Gunakan produk ringan di T-zone dan tambahkan pelembap ekstra di area pipi yang kering.', '2026-01-05T08:00:00Z'),
  ('00000000-0000-4000-8000-000000000004', 'Pembersih seimbang', 'Pilih pembersih lembut yang membersihkan minyak tanpa membuat pipi terasa kering.', '2026-01-05T08:01:00Z'),
  ('00000000-0000-4000-8000-000000000004', 'Masker bergantian', 'Coba multi-masking: masker clay di T-zone dan masker pelembap di pipi.', '2026-01-05T08:02:00Z'),
  ('00000000-0000-4000-8000-000000000004', 'Pelembap bertekstur lotion', 'Tekstur lotion atau gel-krim cocok untuk melembapkan tanpa menambah kilap.', '2026-01-05T08:03:00Z'),
  ('00000000-0000-4000-8000-000000000005', 'Pilih produk sederhana', 'Utamakan produk dengan daftar kandungan singkat, tanpa pewangi dan tanpa alkohol.', '2026-01-05T08:00:00Z'),
  ('00000000-0000-4000-8000-000000000005', 'Uji coba terlebih dahulu', 'Oleskan produk baru di belakang telinga atau lengan selama 24 jam sebelum dipakai di wajah.', '2026-01-05T08:01:00Z'),
  ('00000000-0000-4000-8000-000000000005', 'Perkuat pelindung kulit', 'Gunakan pelembap dengan kandungan penenang untuk membantu menjaga lapisan pelindung kulit.', '2026-01-05T08:02:00Z'),
  ('00000000-0000-4000-8000-000000000005', 'Kenalkan produk satu per satu', 'Tambahkan satu produk baru dalam satu waktu agar mudah mengenali pemicu reaksi.', '2026-01-05T08:03:00Z');

INSERT INTO public.profiles (id, name, email, created_at) VALUES
  ('11111111-1111-4111-8111-000000000001', 'Alya Putri', 'alya@gmail.com', '2026-08-14T08:00:00Z'),
  ('11111111-1111-4111-8111-000000000002', 'Nadia Safitri', 'nadia@gmail.com', '2026-08-29T08:00:00Z'),
  ('11111111-1111-4111-8111-000000000003', 'Citra Maharani', 'citra@gmail.com', '2026-09-12T08:00:00Z'),
  ('11111111-1111-4111-8111-000000000004', 'Dinda Aulia', 'dinda@gmail.com', '2026-09-27T08:00:00Z'),
  ('11111111-1111-4111-8111-000000000005', 'Sarah Amelia', 'sarah@gmail.com', '2026-10-06T08:00:00Z'),
  ('11111111-1111-4111-8111-000000000006', 'Putri Anggraini', 'putri@gmail.com', '2026-10-21T08:00:00Z'),
  ('11111111-1111-4111-8111-000000000007', 'Rania Zahra', 'rania@gmail.com', '2026-08-20T08:00:00Z'),
  ('11111111-1111-4111-8111-000000000008', 'Maya Kusuma', 'maya@gmail.com', '2026-11-30T08:00:00Z');

INSERT INTO public.consultations (user_id, skin_type_id, skin_type_name, created_at) VALUES
  ('11111111-1111-4111-8111-000000000001', '00000000-0000-4000-8000-000000000004', 'Combination Skin', '2026-09-03T09:30:00.000Z'),
  ('11111111-1111-4111-8111-000000000001', '00000000-0000-4000-8000-000000000002', 'Oily Skin', '2026-11-20T09:30:00.000Z'),
  ('11111111-1111-4111-8111-000000000002', '00000000-0000-4000-8000-000000000003', 'Dry Skin', '2026-09-15T09:30:00.000Z'),
  ('11111111-1111-4111-8111-000000000003', '00000000-0000-4000-8000-000000000004', 'Combination Skin', '2026-10-02T09:30:00.000Z'),
  ('11111111-1111-4111-8111-000000000004', '00000000-0000-4000-8000-000000000001', 'Normal Skin', '2026-10-11T09:30:00.000Z'),
  ('11111111-1111-4111-8111-000000000005', '00000000-0000-4000-8000-000000000005', 'Sensitive Skin', '2026-10-19T09:30:00.000Z'),
  ('11111111-1111-4111-8111-000000000006', '00000000-0000-4000-8000-000000000002', 'Oily Skin', '2026-11-01T09:30:00.000Z'),
  ('11111111-1111-4111-8111-000000000007', '00000000-0000-4000-8000-000000000001', 'Normal Skin', '2026-08-25T09:30:00.000Z'),
  ('11111111-1111-4111-8111-000000000007', '00000000-0000-4000-8000-000000000004', 'Combination Skin', '2026-11-28T09:30:00.000Z'),
  ('11111111-1111-4111-8111-000000000008', '00000000-0000-4000-8000-000000000003', 'Dry Skin', '2026-12-04T09:30:00.000Z');

