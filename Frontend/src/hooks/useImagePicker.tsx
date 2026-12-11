import { useRef, type ReactElement } from "react";

export const IMAGE_ACCEPT = "image/jpeg,image/png,image/webp";

/** Hidden file input for one image; render `input`, call `open`. */
export function useImagePicker(onPick: (file: File) => void, label?: string): { open: () => void; input: ReactElement } {
  const ref = useRef<HTMLInputElement>(null);
  const input = (
    <input
      ref={ref}
      type="file"
      accept={IMAGE_ACCEPT}
      aria-label={label}
      hidden
      onChange={(e) => {
        const file = e.target.files?.[0];
        if (file) onPick(file);
        // Same file again must fire onChange
        e.target.value = "";
      }}
    />
  );
  return { open: () => ref.current?.click(), input };
}
