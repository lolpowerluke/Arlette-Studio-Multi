import { api } from "./client";
import type { MailTemplate, MailTemplateInput } from "./types";

export function getMailTemplates(): Promise<MailTemplate[]> {
  return api<MailTemplate[]>("/api/mail-templates");
}

export function updateMailTemplate(key: string, input: MailTemplateInput): Promise<MailTemplate> {
  return api<MailTemplate>(`/api/mail-templates/${key}`, { method: "PUT", json: input });
}

/** Back to the default text. */
export function resetMailTemplate(key: string): Promise<MailTemplate> {
  return api<MailTemplate>(`/api/mail-templates/${key}`, { method: "DELETE" });
}
