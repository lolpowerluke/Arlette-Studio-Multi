import type { ReactNode } from "react";
import BuggyPhoto from "@/components/BuggyPhoto";
import s from "./style.module.css";

interface Props {
  src?: string;
  alt: string;
  /** Badge or other overlay. */
  children?: ReactNode;
}

/** Wavy teal picture frame around a buggy photo. */
export default function BuggyFrame({ src, alt, children }: Props) {
  return (
    <div className={s.frame}>
      <svg className={s.wave} viewBox="0 0 170 165" preserveAspectRatio="none" aria-hidden="true">
        <path
          d="M4 26C2 10 10 2 28 3C58 5 72 10 98 8C118 6 130 1 148 2C163 3 170 11 167 27C163 50 160 62 161 86C162 108 168 122 167 141C166 157 157 164 140 162C114 159 100 154 76 157C56 159 44 164 26 163C10 162 2 154 4 138C6 116 11 104 10 80C9 58 6 46 4 26Z"
          fill="var(--buggy-frame-bg)"
        />
      </svg>
      <div className={s.inner}>
        <BuggyPhoto src={src} alt={alt} placeholderClassName={s.placeholder} />
      </div>
      {children}
    </div>
  );
}
