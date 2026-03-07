import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';

const urlCache = new Map<string, { url: string; expires: number }>();
const SIGNED_URL_TTL = 3500; // seconds (just under 1hr)

function isFullUrl(url: string) {
  return url.startsWith('http://') || url.startsWith('https://');
}

export function useSignedUrl(bucket: string, path: string | undefined) {
  const [signedUrl, setSignedUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!path) { setSignedUrl(null); return; }
    if (isFullUrl(path)) { setSignedUrl(path); return; }

    const cached = urlCache.get(`${bucket}/${path}`);
    if (cached && cached.expires > Date.now()) {
      setSignedUrl(cached.url);
      return;
    }

    let cancelled = false;
    supabase.storage.from(bucket).createSignedUrl(path, 3600).then(({ data, error }) => {
      if (!cancelled && data?.signedUrl) {
        urlCache.set(`${bucket}/${path}`, { url: data.signedUrl, expires: Date.now() + SIGNED_URL_TTL * 1000 });
        setSignedUrl(data.signedUrl);
      } else if (!cancelled) {
        setSignedUrl(null);
      }
    });
    return () => { cancelled = true; };
  }, [bucket, path]);

  return signedUrl;
}

export async function getSignedUrl(bucket: string, path: string): Promise<string | null> {
  if (isFullUrl(path)) return path;
  const cached = urlCache.get(`${bucket}/${path}`);
  if (cached && cached.expires > Date.now()) return cached.url;
  const { data } = await supabase.storage.from(bucket).createSignedUrl(path, 3600);
  if (data?.signedUrl) {
    urlCache.set(`${bucket}/${path}`, { url: data.signedUrl, expires: Date.now() + SIGNED_URL_TTL * 1000 });
    return data.signedUrl;
  }
  return null;
}
