import { useSignedUrl } from '@/hooks/useSignedUrl';

interface SignedImageProps {
  bucket: string;
  path: string;
  alt: string;
  className?: string;
  onClick?: () => void;
}

export function SignedImage({ bucket, path, alt, className, onClick }: SignedImageProps) {
  const url = useSignedUrl(bucket, path);
  if (!url) return <div className={className + ' bg-muted animate-pulse'} />;
  return <img src={url} alt={alt} className={className} onClick={onClick} />;
}
