import { useState } from "react";
import { assetUrl } from "@/api/client";
import { PhotoPlaceholder } from "@/components/Icons";

interface Props {
  src?: string;
  alt: string;
  placeholderClassName?: string;
}

/** Buggy photo that falls back to the placeholder when missing or broken. */
export default function BuggyPhoto({ src, alt, placeholderClassName }: Props) {
  // Remember which url failed, so a new photo gets a fresh chance.
  const [failedSrc, setFailedSrc] = useState<string | null>(null);

  if (src && src !== failedSrc) {
    return <img src={assetUrl(src)} alt={alt} loading="lazy" onError={() => setFailedSrc(src)} />;
  }
  return <PhotoPlaceholder className={placeholderClassName} label={`${alt} (geen foto)`} />;
}
