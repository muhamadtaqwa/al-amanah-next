import path from "path";
import { prisma } from "@/lib/prisma";

export const ERAPORT_STORAGE_DIR = path.resolve(
  process.cwd(),
  "storage",
  "eraport"
);

export interface EraportJadwalState {
  bukaMulai: string | null;
  bukaSelesai: string | null;
  bukaMulaiLabel: string | null;
  bukaSelesaiLabel: string | null;
  isOpen: boolean;
  status: "closed" | "upcoming" | "open" | "expired";
}

function toJakartaInputValue(d: Date): string {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).formatToParts(d);

  const get = (type: string) => parts.find((p) => p.type === type)?.value || "00";
  const hour = get("hour") === "24" ? "00" : get("hour");
  return `${get("year")}-${get("month")}-${get("day")}T${hour}:${get("minute")}`;
}

function formatJadwalLabel(d: Date): string {
  return d.toLocaleDateString("id-ID", {
    timeZone: "Asia/Jakarta",
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

/**
 * Mengonversi nilai input `datetime-local` (YYYY-MM-DDTHH:mm) sebagai waktu WIB (+07:00)
 * agar konsisten baik di server lokal WIB maupun server produksi UTC.
 */
export function parseJakartaDateTime(value: string): Date {
  const trimmed = value.trim();
  if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2})?$/.test(trimmed)) {
    const withSeconds = trimmed.length === 16 ? `${trimmed}:00` : trimmed;
    return new Date(`${withSeconds}+07:00`);
  }
  return new Date(trimmed);
}

/**
 * Menyelesaikan path file PDF E-Rapor secara aman di dalam `storage/eraport/`
 * untuk mencegah path traversal.
 */
export function resolveEraportFilePath(filePath: string): string | null {
  const baseName = path.basename(filePath);
  if (!baseName || baseName === "." || baseName === "..") return null;
  const resolved = path.resolve(ERAPORT_STORAGE_DIR, baseName);
  if (!resolved.startsWith(`${ERAPORT_STORAGE_DIR}${path.sep}`)) return null;
  return resolved;
}

export async function getEraportJadwalState(): Promise<EraportJadwalState> {
  const setting = await prisma.eraportSetting.findFirst({
    orderBy: { id: "asc" },
  });

  const mulai = setting?.bukaMulai ?? null;
  const selesai = setting?.bukaSelesai ?? null;
  const now = new Date();

  let isOpen = false;
  let status: EraportJadwalState["status"] = "closed";

  if (mulai && selesai) {
    if (now < mulai) {
      status = "upcoming";
    } else if (now > selesai) {
      status = "expired";
    } else {
      status = "open";
      isOpen = true;
    }
  }

  return {
    bukaMulai: mulai ? toJakartaInputValue(mulai) : null,
    bukaSelesai: selesai ? toJakartaInputValue(selesai) : null,
    bukaMulaiLabel: mulai ? formatJadwalLabel(mulai) : null,
    bukaSelesaiLabel: selesai ? formatJadwalLabel(selesai) : null,
    isOpen,
    status,
  };
}
