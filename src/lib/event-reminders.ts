import { prisma } from "@/lib/prisma";
import { sendWhatsappNotification } from "@/lib/notifications";

export async function sendUpcomingEventReminders() {
  const now = new Date();
  const horizon = new Date(now.getTime() + 24 * 60 * 60 * 1000);

  const [events, parents] = await Promise.all([
    prisma.event.findMany({
      where: {
        status: "PUBLISHED",
        eventDate: {
          gte: now,
          lte: horizon,
        },
      },
      orderBy: { eventDate: "asc" },
    }),
    prisma.parent.findMany({
      select: {
        id: true,
        phone: true,
      },
    }),
  ]);

  let sent = 0;
  let failed = 0;
  for (const event of events) {
    const eventDate = new Intl.DateTimeFormat("tr-TR", {
      dateStyle: "short",
      timeStyle: "short",
      timeZone: "Europe/Istanbul",
    }).format(event.eventDate);

    for (const parent of parents) {
      const result = await sendWhatsappNotification({
        phone: parent.phone,
        template: "event_reminder",
        message: `${event.title} etkinliği ${eventDate} tarihinde gerçekleşecektir.`,
        payload: { parentId: parent.id, eventId: event.id },
      });

      if (result.ok) {
        sent += 1;
      } else {
        failed += 1;
      }
    }
  }

  return {
    eventsCount: events.length,
    recipients: parents.length,
    sent,
    failed,
  };
}
