import { useState } from "react";
import { errorFields, errorMessage } from "@/lib/errors";

/** Saving flag + general and per-field errors around one async save. */
export function useFormSubmit() {
  const [saving, setSaving] = useState(false);
  const [generalError, setGeneralError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const clearErrors = (): void => {
    setGeneralError(null);
    setFieldErrors({});
  };

  const submit = async (action: () => Promise<void>): Promise<void> => {
    setSaving(true);
    clearErrors();
    try {
      await action();
    } catch (err) {
      setGeneralError(errorMessage(err));
      setFieldErrors(errorFields(err) ?? {});
    } finally {
      setSaving(false);
    }
  };

  return { saving, generalError, setGeneralError, fieldErrors, clearErrors, submit };
}
