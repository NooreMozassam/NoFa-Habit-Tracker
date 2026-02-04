-- Tighten profiles policies to authenticated role only (still works for signed-in users, including "guest" anonymous accounts)
ALTER POLICY "Users can insert own profile" ON public.profiles TO authenticated;
ALTER POLICY "Users can update own profile" ON public.profiles TO authenticated;
ALTER POLICY "Users can view own profile" ON public.profiles TO authenticated;

-- Validate profiles.custom_sections structure and size server-side
CREATE OR REPLACE FUNCTION public.validate_profile_custom_sections()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  sections jsonb;
  section jsonb;
  n int;
BEGIN
  sections := COALESCE(NEW.custom_sections, '[]'::jsonb);

  IF jsonb_typeof(sections) <> 'array' THEN
    RAISE EXCEPTION 'custom_sections must be a JSON array';
  END IF;

  n := jsonb_array_length(sections);
  IF n > 20 THEN
    RAISE EXCEPTION 'custom_sections max 20 items';
  END IF;

  -- Prevent excessively large payloads
  IF pg_column_size(sections) > 8192 THEN
    RAISE EXCEPTION 'custom_sections payload too large';
  END IF;

  FOR section IN SELECT value FROM jsonb_array_elements(sections)
  LOOP
    IF jsonb_typeof(section) <> 'object' THEN
      RAISE EXCEPTION 'custom_sections elements must be objects';
    END IF;

    -- Allow optional id, but validate if present
    IF section ? 'id' THEN
      IF jsonb_typeof(section->'id') <> 'string' OR length(section->>'id') > 64 THEN
        RAISE EXCEPTION 'custom_sections.id must be a string up to 64 chars';
      END IF;
    END IF;

    IF NOT (section ? 'label') OR jsonb_typeof(section->'label') <> 'string' THEN
      RAISE EXCEPTION 'custom_sections.label must be a string';
    END IF;
    IF length(trim(section->>'label')) < 1 OR length(section->>'label') > 60 THEN
      RAISE EXCEPTION 'custom_sections.label must be 1-60 chars';
    END IF;

    IF NOT (section ? 'value') OR jsonb_typeof(section->'value') <> 'string' THEN
      RAISE EXCEPTION 'custom_sections.value must be a string';
    END IF;
    IF length(section->>'value') > 280 THEN
      RAISE EXCEPTION 'custom_sections.value too long (max 280 chars)';
    END IF;

    -- Reject unexpected keys to prevent nested/malformed structures
    IF EXISTS (
      SELECT 1
      FROM jsonb_object_keys(section) k
      WHERE k NOT IN ('id','label','value')
    ) THEN
      RAISE EXCEPTION 'custom_sections contains unsupported keys';
    END IF;
  END LOOP;

  NEW.custom_sections := sections;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS validate_profile_custom_sections ON public.profiles;
CREATE TRIGGER validate_profile_custom_sections
BEFORE INSERT OR UPDATE OF custom_sections ON public.profiles
FOR EACH ROW
EXECUTE FUNCTION public.validate_profile_custom_sections();
