import type { ReactNode } from "react";
import BackButton from "@/components/BackButton";
import s from "./style.module.css";

interface Props {
  title: string;
  backTo?: string;
  backLabel?: string;
  /** Optional subtitle under the title. */
  children?: ReactNode;
}

/** Back button left, page title centred. */
export default function PageHeading({ title, backTo, backLabel = "Terug naar overzicht", children }: Props) {
  return (
    <header className={s.heading}>
      <div>{backTo && <BackButton label={backLabel} to={backTo} />}</div>
      <div className={s.text}>
        <h1>{title}</h1>
        {children}
      </div>
    </header>
  );
}
