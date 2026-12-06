import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

import { buildIcsCalendar } from "@/lib/calendar";

export async function GET(request: NextRequest) {
  const branchSlug = request.nextUrl.searchParams.get("brans");
  const content = await buildIcsCalendar(branchSlug);

  const fileName = branchSlug ? `lmzsk-program-${branchSlug}.ics` : "lmzsk-program.ics";

  return new NextResponse(content, {
    status: 200,
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": `attachment; filename=\"${fileName}\"`,
      "Cache-Control": "no-store",
    },
  });
}
