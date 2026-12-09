import { useState, type ReactNode } from "react";
import { assetUrl } from "@/api/client";
import s from "./style.module.css";

interface Props {
  src?: string;
  alt: string;
  /** Badge or other overlay. */
  children?: ReactNode;
}

/** Wavy teal picture frame around a buggy photo. */
export default function BuggyFrame({ src, alt, children }: Props) {
  // Remember which url failed, so a new photo gets a fresh chance.
  const [failedSrc, setFailedSrc] = useState<string | null>(null);

  return (
    <div className={s.frame}>
      <svg className={s.wave} viewBox="0 0 170 165" preserveAspectRatio="none" aria-hidden="true">
        <path
          d="M4 26C2 10 10 2 28 3C58 5 72 10 98 8C118 6 130 1 148 2C163 3 170 11 167 27C163 50 160 62 161 86C162 108 168 122 167 141C166 157 157 164 140 162C114 159 100 154 76 157C56 159 44 164 26 163C10 162 2 154 4 138C6 116 11 104 10 80C9 58 6 46 4 26Z"
          fill="var(--buggy-frame-bg)"
        />
      </svg>
      <div className={s.inner}>
        {src && src !== failedSrc ? (
          <img src={assetUrl(src)} alt={alt} loading="lazy" onError={() => setFailedSrc(src)} />
        ) : (
          <svg className={s.placeholder} viewBox="0 0 48 48" role="img" aria-label={`${alt} (geen foto)`}>
            <rect width="48" height="48" rx="8" fill="var(--buggy-placeholder-bg)" />
            <circle cx="15" cy="16" r="5" fill="var(--buggy-placeholder-icon)" />
            <path d="M5 39 17 27 24 33 35 21 44 30" fill="none" stroke="var(--buggy-placeholder-icon)" strokeWidth="5" strokeLinejoin="round" />
          </svg>
        )}
      </div>
      {children}
    </div>
  );
}
