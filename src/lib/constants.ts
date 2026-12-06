export const USER_ROLES = ["KULUP_YONETICISI", "ADMIN"] as const;
export type UserRole = (typeof USER_ROLES)[number];

export const PUBLISH_STATUSES = ["DRAFT", "IN_REVIEW", "APPROVED", "PUBLISHED"] as const;
export type PublishStatus = (typeof PUBLISH_STATUSES)[number];

export const MENU_ITEM_TYPES = ["SYSTEM_ROUTE", "PAGE", "BRANCH", "CUSTOM_URL"] as const;
export type MenuItemType = (typeof MENU_ITEM_TYPES)[number];

export const CONTACT_MESSAGE_STATUSES = ["NEW", "READ", "ARCHIVED"] as const;
export type ContactMessageStatus = (typeof CONTACT_MESSAGE_STATUSES)[number];

export const TRIAL_APPLICATION_STATUSES = [
  "NEW",
  "WAITLIST",
  "CONTACTED",
  "SCHEDULED",
  "COMPLETED",
  "CANCELED",
] as const;
export type TrialApplicationStatus = (typeof TRIAL_APPLICATION_STATUSES)[number];

export const TRIAL_QUEUE_STATUSES = ["ACCEPTED", "WAITLIST"] as const;
export type TrialQueueStatus = (typeof TRIAL_QUEUE_STATUSES)[number];

export const ATTENDANCE_STATUSES = ["PRESENT", "ABSENT", "EXCUSED"] as const;
export type AttendanceStatus = (typeof ATTENDANCE_STATUSES)[number];

export const DUES_STATUSES = ["PENDING", "PAID", "OVERDUE"] as const;
export type DuesStatus = (typeof DUES_STATUSES)[number];

export const VISUAL_STYLES = ["SPORTIVE", "CORPORATE"] as const;
export type VisualStyle = (typeof VISUAL_STYLES)[number];

export const GALLERY_ALBUM_CATEGORIES = [
  "GENERAL",
  "BRANCH",
  "EVENT",
  "ACHIEVEMENT",
] as const;
export type GalleryAlbumCategory = (typeof GALLERY_ALBUM_CATEGORIES)[number];

export const SCHEDULE_STATES = ["UPCOMING", "TODAY", "OVERDUE"] as const;
export type ScheduleState = (typeof SCHEDULE_STATES)[number];

export const SCHEDULE_CONTENT_TYPES = [
  "PAGE",
  "BRANCH",
  "ANNOUNCEMENT",
  "GALLERY_ALBUM",
  "EVENT",
  "ACHIEVEMENT",
] as const;
export type ScheduleContentType = (typeof SCHEDULE_CONTENT_TYPES)[number];

export const REVISION_OPERATIONS = [
  "CREATE",
  "UPDATE",
  "SUBMIT_REVIEW",
  "APPROVE",
  "PUBLISH",
  "UNPUBLISH",
  "ROLLBACK",
  "AUTO_PUBLISH",
] as const;
export type RevisionOperation = (typeof REVISION_OPERATIONS)[number];
