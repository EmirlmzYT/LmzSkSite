import type {
  PublishStatus,
  RevisionOperation,
  ScheduleContentType,
  ScheduleState,
} from "@/lib/constants";

export type ScheduledItem = {
  id: string;
  title: string;
  slug: string;
  contentType: ScheduleContentType;
  scheduledPublishAt: string;
  scheduleState: ScheduleState;
  status: PublishStatus;
};

export type BackupSnapshot = {
  id: string;
  createdAt: string;
  dbFile: string;
  mediaDir: string;
  sizeBytes: number;
};

export type BackupRestoreResult = {
  restoredSnapshotId: string;
  restoredAt: string;
  dbRestored: boolean;
  mediaRestored: boolean;
  notes: string[];
};

export type ContentRevisionItem = {
  id: string;
  contentType: ScheduleContentType;
  contentId: string;
  version: number;
  title: string;
  status: PublishStatus;
  operation: RevisionOperation;
  changeSummary: string | null;
  createdAt: string;
  createdBy: {
    id: string;
    name: string;
    email: string;
  } | null;
};
