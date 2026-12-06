import { prisma } from "@/lib/prisma";
import { slugify } from "@/lib/slug";

export async function resolveBranchByInterest(interest: string) {
  const cleaned = interest.trim();
  if (!cleaned) return null;
  const slug = slugify(cleaned);

  const exact = await prisma.branch.findFirst({
    where: {
      OR: [{ slug }, { name: cleaned }],
    },
  });

  return exact;
}

export async function getBranchCapacity(branchId: string) {
  return prisma.branchCapacity.findUnique({
    where: { branchId },
  });
}

export async function getAcceptedApplicationCount(branchId: string) {
  return prisma.trialApplication.count({
    where: {
      branchId,
      status: {
        notIn: ["WAITLIST", "CANCELED"],
      },
    },
  });
}

export async function getNextQueuePosition(branchId: string) {
  const last = await prisma.trialApplication.findFirst({
    where: { branchId, status: "WAITLIST" },
    orderBy: { queuePosition: "desc" },
    select: { queuePosition: true },
  });

  return (last?.queuePosition ?? 0) + 1;
}

export async function shouldQueueApplication(branchId: string) {
  const capacity = await getBranchCapacity(branchId);
  if (!capacity || capacity.maxActiveApplications == null) {
    return { shouldQueue: false, capacity, accepted: 0 };
  }

  const accepted = await getAcceptedApplicationCount(branchId);
  const shouldQueue = capacity.waitingEnabled && accepted >= capacity.maxActiveApplications;

  return { shouldQueue, capacity, accepted };
}
