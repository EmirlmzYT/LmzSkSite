import { z } from "zod";

const envSchema = z.object({
  DATABASE_URL: z.string().min(1),
  SESSION_TTL_DAYS: z.coerce.number().int().min(1).max(90).default(7),
  ADMIN_NAME: z.string().min(1).default("Kulüp Yöneticisi"),
  ADMIN_EMAIL: z.string().email().default("yonetici@lmzsk.local"),
  ADMIN_PASSWORD: z.string().min(8).default("DegistirBeni123!"),
  SMTP_HOST: z.string().optional().default(""),
  SMTP_PORT: z.coerce.number().int().positive().default(587),
  SMTP_SECURE: z
    .union([z.literal("true"), z.literal("false")])
    .optional()
    .default("false")
    .transform((value) => value === "true"),
  SMTP_USER: z.string().optional().default(""),
  SMTP_PASS: z.string().optional().default(""),
  SMTP_FROM: z.string().email().default("noreply@lmzsk.local"),
  CONTACT_TARGET_EMAIL: z.string().email().default("iletisim@lmzsk.local"),
  INTERNAL_CRON_TOKEN: z.string().optional().default(""),
  BACKUP_DIR: z.string().optional().default("backups"),
  BACKUP_RETENTION_COUNT: z.coerce.number().int().min(1).max(90).default(14),
  SITE_URL: z.string().url().default("http://localhost:3000"),
  NETGSM_USER: z.string().optional().default(""),
  NETGSM_PASS: z.string().optional().default(""),
  NETGSM_HEADER: z.string().optional().default(""),
  META_WHATSAPP_TOKEN: z.string().optional().default(""),
  META_WHATSAPP_PHONE_NUMBER_ID: z.string().optional().default(""),
  META_WHATSAPP_VERIFY_TOKEN: z.string().optional().default(""),
  ANALYTICS_RETENTION_DAYS: z.coerce.number().int().min(30).max(3650).default(365),
  OTP_TTL_MINUTES: z.coerce.number().int().min(1).max(60).default(5),
  PARENT_SESSION_TTL_DAYS: z.coerce.number().int().min(1).max(30).default(7),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  const issueSummary = parsed.error.issues
    .map((issue) => `${issue.path.join(".")}: ${issue.message}`)
    .join(" | ");

  throw new Error(`Geçersiz ortam değişkenleri: ${issueSummary}`);
}

export const env = parsed.data;
