import { assetUrl } from "@/api/client";
import { useImagePicker } from "@/hooks/useImagePicker";
import s from "./style.module.css";

interface Props {
  images: string[];
  /** Alt-text base, e.g. the buggy name ("Belino Prima 2"). */
  alt: string;
  /** Omit for a read-only gallery (product page). */
  onUpload?: (file: File) => void;
  /** Omit for a read-only gallery. */
  onDelete?: (index: number) => void;
}

/**
 * "Album V2" — image grid with upload + per-image delete. Empty state is the
 * bare frame. The parent owns the API calls; this component only renders.
 */
export default function ImageAlbum({ images, alt, onUpload, onDelete }: Props) {
  const picker = useImagePicker((file) => onUpload?.(file));
  const editable = Boolean(onUpload || onDelete);

  return (
    <div className={s.album} role="group" aria-label={editable ? "Afbeeldingen beheren" : "Afbeeldingen"}>
      {images.map((src, index) => (
        <figure className={s.frame} key={`${index}-${src}`}>
          <img className={s.image} src={assetUrl(src)} alt={`${alt} ${index + 1}`} />
          {onDelete && (
            <button
              type="button"
              className={s.delete}
              aria-label={`Verwijder afbeelding ${index + 1}`}
              onClick={() => onDelete(index)}
            >
              ✕
            </button>
          )}
        </figure>
      ))}

      {/*{images.length === 0 && (*/}
      {/*  <div className={`${s.frame} ${s.empty}`} aria-hidden="true" />*/}
      {/*)}*/}

      {onUpload && (
        <>
          {picker.input}
          <button
            type="button"
            className="addImgBtn"
            aria-label="Afbeelding toevoegen"
            onClick={() => picker.open()}
          >
            <img src="/assets/plus_icon.svg" alt=""/>
          </button>
        </>
      )}
    </div>
  );
}
