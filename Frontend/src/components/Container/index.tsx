import type { ReactNode } from "react";
import s from "./style.module.css";

interface Props {
  children: ReactNode;
  className?: string;
}

/**
 * Container - A reusable wrapper component with consistent side margins
 * and overflow protection. Use this for all full-width components like pages
 * and headers to maintain consistent padding and prevent width overflow.
 * 
 * Side margins: 1.5rem, 50px from 1024px up (content max width = 100% - 100px)
 * Prevents horizontal overflow with overflow-x: clip
 */
export default function Container({ children, className = "" }: Props) {
  return (
    <div className={`${s.container} ${className}`}>
      {children}
    </div>
  );
}
