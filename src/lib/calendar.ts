import { prisma } from "@/lib/prisma";

function escapeIcsText(value: string) {
  return value.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\n/g, "\\n");
}

function toUtcDateString(date: Date) {
  return date.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
}

function nextDateForWeekday(dayLabel: string) {
  const map: Record<string, number> = {
    pazartesi: 1,
    sali: 2,
    çarşamba: 3,
    carsamba: 3,
    perşembe: 4,
    persembe: 4,
    cuma: 5,
    cumartesi: 6,
    pazar: 0,
  };

  const targetDay = map[dayLabel.trim().toLowerCase()];
  const now = new Date();
  if (typeof targetDay !== "number") return now;

  const result = new Date(now);
  const diff = (targetDay - now.getDay() + 7) % 7;
  result.setDate(now.getDate() + diff);
  return result;
}

function buildDateTime(dayLabel: string, time: string) {
  const [hour, minute] = time.split(":").map((item) => Number(item));
  const date = nextDateForWeekday(dayLabel);
  date.setHours(Number.isNaN(hour) ? 0 : hour, Number.isNaN(minute) ? 0 : minute, 0, 0);
  return date;
}

export async function buildIcsCalendar(branchSlug?: string | null) {
  const normalizedBranchSlug = branchSlug ?? undefined;
  const branches = await prisma.branch.findMany({
    where: {
      status: "PUBLISHED",
      ...(normalizedBranchSlug ? { slug: normalizedBranchSlug } : {}),
    },
    include: {
      scheduleItems: {
        orderBy: { order: "asc" },
      },
    },
    orderBy: { name: "asc" },
  });

  const nowStamp = toUtcDateString(new Date());
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//LMZSK//Program//TR",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "X-WR-CALNAME:LMZSK Program",
    "X-WR-TIMEZONE:Europe/Istanbul",
  ];

  for (const branch of branches) {
    for (const item of branch.scheduleItems) {
      const start = buildDateTime(item.dayLabel, item.startTime);
      const end = buildDateTime(item.dayLabel, item.endTime);
      const uid = `${item.id}@lmzsk.local`;
      const description = [
        `Branş: ${branch.name}`,
        item.location ? `Konum: ${item.location}` : "",
        item.note ? `Not: ${item.note}` : "",
      ]
        .filter(Boolean)
        .join("\n");

      lines.push("BEGIN:VEVENT");
      lines.push(`UID:${uid}`);
      lines.push(`DTSTAMP:${nowStamp}`);
      lines.push(`DTSTART:${toUtcDateString(start)}`);
      lines.push(`DTEND:${toUtcDateString(end)}`);
      lines.push(`RRULE:FREQ=WEEKLY`);
      lines.push(`SUMMARY:${escapeIcsText(`${branch.name} Antrenmanı`)}`);
      lines.push(`DESCRIPTION:${escapeIcsText(description)}`);
      if (item.location) {
        lines.push(`LOCATION:${escapeIcsText(item.location)}`);
      }
      lines.push("END:VEVENT");
    }
  }

  lines.push("END:VCALENDAR");
  return lines.join("\r\n");
}
