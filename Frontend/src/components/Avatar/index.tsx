import { assetUrl } from "@/api/client";

interface Props {
  /** Photo URL; null shows the grey placeholder. */
  src: string | null;
  className?: string;
}

/** Decorative: the name is always shown next to it. */
export default function Avatar({ src, className }: Props) {
  if (src) return <img className={className} src={assetUrl(src)} alt="" />;

  return (
    <svg className={className} viewBox="0 0 40 40" aria-hidden="true">
      <rect width="40" height="40" fill="var(--avatar-placeholder-bg)" />
      <circle cx="20" cy="14.5" r="6" fill="var(--avatar-placeholder-icon)" />
      <path d="M8 32c0-6 5.4-10 12-10s12 4 12 10z" fill="var(--avatar-placeholder-icon)" />
    </svg>
  );
}
