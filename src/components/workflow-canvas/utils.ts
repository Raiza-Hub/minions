import { z } from "zod";

export function formatFileSize(bytes: number) {
  if (bytes === 0) return "0 Bytes";

  const units = ["Bytes", "KB", "MB", "GB"];
  const unitIndex = Math.floor(Math.log(bytes) / Math.log(1024));
  const value = bytes / 1024 ** unitIndex;

  return `${Number(value.toFixed(1))} ${units[unitIndex]}`;
}

export const workflowInputSchema = z.object({
  caFile: z
    .boolean()
    .refine((hasFile) => hasFile, "Upload the CA spreadsheet."),
  examFile: z
    .boolean()
    .refine((hasFile) => hasFile, "Upload the Exam spreadsheet."),
  email: z
    .string()
    .trim()
    .min(1, "Enter your portal email.")
    .pipe(z.email("Enter a valid email address.")),
  password: z.string().trim().min(1, "Enter your portal password."),
  portalUrl: z
    .string()
    .trim()
    .min(1, "Enter your portal URL.")
    .pipe(z.url("Enter a valid portal URL.")),
});
