import { useRef } from 'react';
import { ImagePlus, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { SignedImage } from '@/components/SignedImage';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'sonner';

interface Props {
  paths: string[];
  onChange: (paths: string[]) => void;
  busy: boolean;
  onBusyChange: (busy: boolean) => void;
}

export function StrategyPhotos({ paths, onChange, busy, onBusyChange }: Props) {
  const input = useRef<HTMLInputElement>(null);
  const { user } = useAuth();

  const upload = async (files: FileList | null) => {
    if (!files || !user || busy) return;
    onBusyChange(true);
    const added: string[] = [];
    try {
      for (const file of Array.from(files)) {
        if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type) || file.size > 5 * 1024 * 1024) {
          toast.error(`${file.name}: use PNG, JPG or WEBP under 5 MB`);
          continue;
        }
        try {
          const bitmap = await createImageBitmap(file);
          const scale = Math.min(1, 2400 / Math.max(bitmap.width, bitmap.height));
          const canvas = document.createElement('canvas');
          canvas.width = Math.round(bitmap.width * scale);
          canvas.height = Math.round(bitmap.height * scale);
          const context = canvas.getContext('2d');
          if (!context) { bitmap.close(); throw new Error('Image unavailable'); }
          context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
          bitmap.close();
          const blob = await new Promise<Blob | null>(resolve => canvas.toBlob(resolve, 'image/webp', 0.9));
          if (!blob) throw new Error('Image unavailable');
          const path = `${user.id}/${crypto.randomUUID()}.webp`;
          const { error } = await supabase.storage.from('strategy-photos').upload(path, blob, { contentType: 'image/webp' });
          if (error) throw error;
          added.push(path);
          onChange([...paths, ...added]);
        } catch {
          toast.error(`Could not attach ${file.name}. Please try again.`);
        }
      }
    } finally {
      onBusyChange(false);
      if (input.current) input.current.value = '';
    }
  };

  return (
    <div className="space-y-3">
      <input ref={input} type="file" accept="image/png,image/jpeg,image/webp" multiple className="hidden" aria-label="Attach strategy photos" onChange={event => void upload(event.target.files)} />
      <Button variant="outline" onClick={() => input.current?.click()} disabled={busy}>
        <ImagePlus className="w-4 h-4 mr-2" />{busy ? 'Uploading…' : 'Attach Photos'}
      </Button>
      {paths.length > 0 && <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
        {paths.map((path, index) => <div key={path} className="relative aspect-square">
          <SignedImage bucket="strategy-photos" path={path} alt={`Attachment ${index + 1}`} className="w-full h-full object-cover rounded-lg border border-border" />
          <Button size="icon" variant="secondary" className="absolute top-1 right-1 h-7 w-7" aria-label={`Remove photo ${index + 1}`} disabled={busy} onClick={() => onChange(paths.filter(item => item !== path))}><X className="w-4 h-4" /></Button>
        </div>)}
      </div>}
    </div>
  );
}