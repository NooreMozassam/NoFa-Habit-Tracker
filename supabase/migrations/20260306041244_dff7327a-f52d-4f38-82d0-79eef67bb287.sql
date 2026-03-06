ALTER TABLE public.trader_journal ADD COLUMN chart_image_urls jsonb DEFAULT '[]'::jsonb;

-- Migrate existing single image data to array format
UPDATE public.trader_journal 
SET chart_image_urls = jsonb_build_array(chart_image_url)
WHERE chart_image_url IS NOT NULL;