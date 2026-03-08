
CREATE TABLE public.user_interface_settings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL UNIQUE,
  interface_style text NOT NULL DEFAULT 'glass',
  animation_level text NOT NULL DEFAULT 'smooth',
  dashboard_layout text NOT NULL DEFAULT 'cards',
  theme_mode text NOT NULL DEFAULT 'dark',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.user_interface_settings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own interface settings"
  ON public.user_interface_settings FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own interface settings"
  ON public.user_interface_settings FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own interface settings"
  ON public.user_interface_settings FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id);

CREATE TRIGGER update_interface_settings_updated_at
  BEFORE UPDATE ON public.user_interface_settings
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();
