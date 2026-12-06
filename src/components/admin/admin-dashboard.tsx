"use client";

import Image from "next/image";
import {
  useEffect,
  useMemo,
  useState,
  useTransition,
  type ComponentType,
} from "react";
import type {
  Achievement,
  Announcement,
  Branch,
  BranchCoach,
  BranchScheduleItem,
  ContactMessage,
  Event,
  GalleryAlbum,
  GalleryImage,
  MediaAsset,
  MenuItem,
  Page,
  SiteSetting,
  TrialApplication,
  User,
} from "@prisma/client";
import {
  Award,
  CalendarClock,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Compass,
  DatabaseBackup,
  FileImage,
  FileText,
  GripVertical,
  ImagePlus,
  LayoutPanelTop,
  ListOrdered,
  Menu as MenuIcon,
  Megaphone,
  MessageSquare,
  SearchCheck,
  Search,
  Settings2,
  Shield,
  Sparkles,
  X,
  UsersRound,
} from "lucide-react";

import { RichTextEditor } from "@/components/admin/rich-text-editor";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/cn";
import {
  GALLERY_ALBUM_CATEGORIES,
  PUBLISH_STATUSES,
  TRIAL_APPLICATION_STATUSES,
  type GalleryAlbumCategory,
  type ContactMessageStatus,
  type MenuItemType,
  type PublishStatus,
  type ScheduleContentType,
  type ScheduleState,
  type TrialApplicationStatus,
  type UserRole,
  type VisualStyle,
} from "@/lib/constants";
import { readJsonResponse } from "@/lib/read-json-response";
import { slugify } from "@/lib/slug";
import type {
  BackupRestoreResult,
  BackupSnapshot,
  ContentRevisionItem,
  ScheduledItem,
} from "@/types/admin";

type AdminUser = Pick<User, "id" | "name" | "email" | "role" | "isActive" | "createdAt">;

type AdminInitialData = {
  currentUser: { id: string; name: string; email: string; role: UserRole };
  settings: SiteSetting;
  pages: Page[];
  menuItems: MenuItem[];
  branches: BranchWithDetails[];
  announcements: Announcement[];
  albums: AlbumWithImages[];
  events: Event[];
  achievements: Achievement[];
  trialApplications: TrialApplication[];
  mediaAssets: MediaAsset[];
  users: AdminUser[];
  contactMessages: ContactMessage[];
};

type BranchWithDetails = Branch & {
  coaches: BranchCoach[];
  scheduleItems: BranchScheduleItem[];
  galleryImages: GalleryImage[];
};

type AlbumWithImages = GalleryAlbum & {
  images: GalleryImage[];
};

type TabId =
  | "settings"
  | "pages"
  | "menu"
  | "branches"
  | "announcements"
  | "events"
  | "achievements"
  | "gallery"
  | "trialApplications"
  | "calendar"
  | "backups"
  | "media"
  | "messages"
  | "users";

type PageFilter = "ALL" | PublishStatus;
type MessageFilter = "ALL" | ContactMessageStatus;
type UserFilter = "ALL" | UserRole;
type TrialFilter = "ALL" | TrialApplicationStatus;

type WorkflowTarget = {
  contentType: ScheduleContentType;
  contentId: string;
  status: PublishStatus;
  scheduledPublishAt: Date | string | null;
  publishedAt: Date | string | null;
  revisionKey: string;
};

const tabItems: Array<{ id: TabId; label: string; icon: ComponentType<{ className: string }> }> = [
  { id: "settings", label: "Ayarlar", icon: Settings2 },
  { id: "pages", label: "Sayfalar", icon: FileText },
  { id: "menu", label: "Menü", icon: LayoutPanelTop },
  { id: "branches", label: "Branşlar", icon: Compass },
  { id: "announcements", label: "Duyurular", icon: Megaphone },
  { id: "events", label: "Etkinlikler", icon: CalendarClock },
  { id: "achievements", label: "Başarılar", icon: Award },
  { id: "gallery", label: "Galeri", icon: FileImage },
  { id: "trialApplications", label: "Ön Kayıtlar", icon: ClipboardList },
  { id: "calendar", label: "Takvim", icon: CalendarClock },
  { id: "backups", label: "Yedekler", icon: DatabaseBackup },
  { id: "media", label: "Medya", icon: ImagePlus },
  { id: "messages", label: "Mesajlar", icon: MessageSquare },
  { id: "users", label: "Kullanıcılar", icon: Shield },
];

const PAGE_SIZE = 8;

async function sendJson<T>(url: string, method: string, body?: unknown): Promise<T> {
  const response = await fetch(url, {
    method,
    headers: body ? { "Content-Type": "application/json" } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  const payload = await readJsonResponse<T>(response);
  if (!response.ok) throw new Error(payload.message ?? "İşlem başarısız.");
  return payload;
}

export function AdminDashboard({ initialData }: { initialData: AdminInitialData }) {
  const [activeTab, setActiveTab] = useState<TabId>("settings");
  const [settings, setSettings] = useState(initialData.settings);
  const [pages, setPages] = useState(initialData.pages);
  const [menuItems, setMenuItems] = useState(initialData.menuItems);
  const [branches, setBranches] = useState(initialData.branches);
  const [announcements, setAnnouncements] = useState(initialData.announcements);
  const [events, setEvents] = useState(initialData.events);
  const [achievements, setAchievements] = useState(initialData.achievements);
  const [albums, setAlbums] = useState(initialData.albums);
  const [trialApplications, setTrialApplications] = useState(initialData.trialApplications);
  const [mediaAssets, setMediaAssets] = useState(initialData.mediaAssets);
  const [users, setUsers] = useState(initialData.users);
  const [messages, setMessages] = useState(initialData.contactMessages);
  const [branchesJson, setBranchesJson] = useState(JSON.stringify(initialData.branches, null, 2));
  const [announcementsJson, setAnnouncementsJson] = useState(
    JSON.stringify(initialData.announcements, null, 2),
  );
  const [albumsJson, setAlbumsJson] = useState(JSON.stringify(initialData.albums, null, 2));
  const [eventsJson, setEventsJson] = useState(JSON.stringify(initialData.events, null, 2));
  const [achievementsJson, setAchievementsJson] = useState(
    JSON.stringify(initialData.achievements, null, 2),
  );
  const [editingPage, setEditingPage] = useState<Page>(pages[0] ?? emptyPage());
  const [editingBranch, setEditingBranch] = useState<BranchWithDetails>(
    initialData.branches[0] ?? emptyBranch(),
  );
  const [editingAnnouncement, setEditingAnnouncement] = useState<Announcement>(
    initialData.announcements[0] ?? emptyAnnouncement(),
  );
  const [editingEvent, setEditingEvent] = useState<Event>(
    initialData.events[0] ?? emptyEvent(),
  );
  const [editingAchievement, setEditingAchievement] = useState<Achievement>(
    initialData.achievements[0] ?? emptyAchievement(),
  );
  const [editingAlbum, setEditingAlbum] = useState<AlbumWithImages>(
    initialData.albums[0] ?? emptyAlbum(),
  );

  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const [newUser, setNewUser] = useState({
    name: "",
    email: "",
    password: "",
    role: "ADMIN" as UserRole,
  });
  const [draggedMenuId, setDraggedMenuId] = useState<string | null>(null);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  const [commandOpen, setCommandOpen] = useState(false);
  const [commandQuery, setCommandQuery] = useState("");
  const [advancedMode, setAdvancedMode] = useState({
    branches: false,
    announcements: false,
    events: false,
    achievements: false,
    gallery: false,
  });

  const [pageQuery, setPageQuery] = useState("");
  const [pageFilter, setPageFilter] = useState<PageFilter>("ALL");
  const [pagesPage, setPagesPage] = useState(1);

  const [menuQuery, setMenuQuery] = useState("");

  const [mediaQuery, setMediaQuery] = useState("");
  const [mediaPage, setMediaPage] = useState(1);

  const [messageQuery, setMessageQuery] = useState("");
  const [messageFilter, setMessageFilter] = useState<MessageFilter>("ALL");
  const [messagesPage, setMessagesPage] = useState(1);

  const [userQuery, setUserQuery] = useState("");
  const [userFilter, setUserFilter] = useState<UserFilter>("ALL");
  const [usersPage, setUsersPage] = useState(1);

  const [branchQuery, setBranchQuery] = useState("");
  const [branchesPage, setBranchesPage] = useState(1);
  const [branchStatusFilter, setBranchStatusFilter] = useState<PageFilter>("ALL");

  const [announcementQuery, setAnnouncementQuery] = useState("");
  const [announcementsPage, setAnnouncementsPage] = useState(1);
  const [announcementStatusFilter, setAnnouncementStatusFilter] = useState<PageFilter>("ALL");

  const [albumQuery, setAlbumQuery] = useState("");
  const [albumsPage, setAlbumsPage] = useState(1);
  const [albumStatusFilter, setAlbumStatusFilter] = useState<PageFilter>("ALL");

  const [eventQuery, setEventQuery] = useState("");
  const [eventsPage, setEventsPage] = useState(1);
  const [eventStatusFilter, setEventStatusFilter] = useState<PageFilter>("ALL");

  const [achievementQuery, setAchievementQuery] = useState("");
  const [achievementsPage, setAchievementsPage] = useState(1);
  const [achievementStatusFilter, setAchievementStatusFilter] = useState<PageFilter>("ALL");

  const [trialQuery, setTrialQuery] = useState("");
  const [trialFilter, setTrialFilter] = useState<TrialFilter>("ALL");
  const [trialPage, setTrialPage] = useState(1);

  const [calendarItems, setCalendarItems] = useState<ScheduledItem[]>([]);
  const [backupSnapshots, setBackupSnapshots] = useState<BackupSnapshot[]>([]);
  const [backupConfirmText, setBackupConfirmText] = useState("");
  const [selectedBackupId, setSelectedBackupId] = useState("");
  const [revisionItems, setRevisionItems] = useState<ContentRevisionItem[]>([]);
  const [revisionLoading, setRevisionLoading] = useState(false);

  const sortedMenu = useMemo(() => [...menuItems].sort((a, b) => a.order - b.order), [menuItems]);
  const isManager = initialData.currentUser.role === "KULUP_YONETICISI";
  const visibleTabs = useMemo(
    () => tabItems.filter((tab) => (tab.id === "users" ? isManager : true)),
    [isManager],
  );
  const imageMediaAssets = useMemo(
    () =>
      [...mediaAssets]
        .filter((asset) => asset.mimeType.startsWith("image/"))
        .sort(
          (a, b) =>
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
        ),
    [mediaAssets],
  );
  const workflowTarget = useMemo<WorkflowTarget | null>(() => {
    if (activeTab === "pages" && editingPage.id) {
      return {
        contentType: "PAGE",
        contentId: editingPage.id,
        status: normalizePublishStatus(editingPage.status),
        scheduledPublishAt: editingPage.scheduledPublishAt,
        publishedAt: editingPage.publishedAt,
        revisionKey: `${editingPage.id}:${new Date(editingPage.updatedAt).toISOString()}`,
      };
    }

    if (activeTab === "branches" && editingBranch.id) {
      return {
        contentType: "BRANCH",
        contentId: editingBranch.id,
        status: normalizePublishStatus(editingBranch.status),
        scheduledPublishAt: editingBranch.scheduledPublishAt,
        publishedAt: editingBranch.publishedAt,
        revisionKey: `${editingBranch.id}:${new Date(editingBranch.updatedAt).toISOString()}`,
      };
    }

    if (activeTab === "announcements" && editingAnnouncement.id) {
      return {
        contentType: "ANNOUNCEMENT",
        contentId: editingAnnouncement.id,
        status: normalizePublishStatus(editingAnnouncement.status),
        scheduledPublishAt: editingAnnouncement.scheduledPublishAt,
        publishedAt: editingAnnouncement.publishedAt,
        revisionKey: `${editingAnnouncement.id}:${new Date(editingAnnouncement.updatedAt).toISOString()}`,
      };
    }

    if (activeTab === "events" && editingEvent.id) {
      return {
        contentType: "EVENT",
        contentId: editingEvent.id,
        status: normalizePublishStatus(editingEvent.status),
        scheduledPublishAt: editingEvent.scheduledPublishAt,
        publishedAt: editingEvent.publishedAt,
        revisionKey: `${editingEvent.id}:${new Date(editingEvent.updatedAt).toISOString()}`,
      };
    }

    if (activeTab === "achievements" && editingAchievement.id) {
      return {
        contentType: "ACHIEVEMENT",
        contentId: editingAchievement.id,
        status: normalizePublishStatus(editingAchievement.status),
        scheduledPublishAt: editingAchievement.scheduledPublishAt,
        publishedAt: editingAchievement.publishedAt,
        revisionKey: `${editingAchievement.id}:${new Date(editingAchievement.updatedAt).toISOString()}`,
      };
    }

    if (activeTab === "gallery" && editingAlbum.id) {
      return {
        contentType: "GALLERY_ALBUM",
        contentId: editingAlbum.id,
        status: normalizePublishStatus(editingAlbum.status),
        scheduledPublishAt: editingAlbum.scheduledPublishAt,
        publishedAt: editingAlbum.publishedAt,
        revisionKey: `${editingAlbum.id}:${new Date(editingAlbum.updatedAt).toISOString()}`,
      };
    }

    return null;
  }, [
    activeTab,
    editingPage.id,
    editingPage.status,
    editingPage.scheduledPublishAt,
    editingPage.publishedAt,
    editingBranch.id,
    editingBranch.status,
    editingBranch.scheduledPublishAt,
    editingBranch.publishedAt,
    editingAnnouncement.id,
    editingAnnouncement.status,
    editingAnnouncement.scheduledPublishAt,
    editingAnnouncement.publishedAt,
    editingEvent.id,
    editingEvent.status,
    editingEvent.scheduledPublishAt,
    editingEvent.publishedAt,
    editingAchievement.id,
    editingAchievement.status,
    editingAchievement.scheduledPublishAt,
    editingAchievement.publishedAt,
    editingAlbum.id,
    editingAlbum.status,
    editingAlbum.scheduledPublishAt,
    editingAlbum.publishedAt,
    editingPage.updatedAt,
    editingBranch.updatedAt,
    editingAnnouncement.updatedAt,
    editingEvent.updatedAt,
    editingAchievement.updatedAt,
    editingAlbum.updatedAt,
  ]);

  useEffect(() => {
    document.documentElement.dataset.visualStyle =
      settings.visualStyle === "CORPORATE" ? "corporate" : "sportive";
  }, [settings.visualStyle]);

  const filteredPages = useMemo(() => {
    const query = pageQuery.trim().toLowerCase();
    return pages.filter((page) => {
      if (pageFilter !== "ALL" && page.status !== pageFilter) return false;
      if (!query) return true;
      return (
        page.title.toLowerCase().includes(query) ||
        page.slug.toLowerCase().includes(query) ||
        (page.summary ?? "").toLowerCase().includes(query)
      );
    });
  }, [pageFilter, pageQuery, pages]);
  const pagedPages = useMemo(
    () => paginate(filteredPages, pagesPage, PAGE_SIZE),
    [filteredPages, pagesPage],
  );

  const filteredMenuItems = useMemo(() => {
    const query = menuQuery.trim().toLowerCase();
    if (!query) return sortedMenu;
    return sortedMenu.filter(
      (item) =>
        item.label.toLowerCase().includes(query) || item.href.toLowerCase().includes(query),
    );
  }, [menuQuery, sortedMenu]);

  const filteredMediaAssets = useMemo(() => {
    const query = mediaQuery.trim().toLowerCase();
    if (!query) return mediaAssets;
    return mediaAssets.filter(
      (asset) =>
        asset.originalName.toLowerCase().includes(query) ||
        asset.fileName.toLowerCase().includes(query) ||
        asset.mimeType.toLowerCase().includes(query),
    );
  }, [mediaAssets, mediaQuery]);
  const pagedMedia = useMemo(
    () => paginate(filteredMediaAssets, mediaPage, PAGE_SIZE),
    [filteredMediaAssets, mediaPage],
  );

  const filteredMessages = useMemo(() => {
    const query = messageQuery.trim().toLowerCase();
    return messages.filter((message) => {
      if (messageFilter !== "ALL" && message.status !== messageFilter) return false;
      if (!query) return true;
      return (
        message.name.toLowerCase().includes(query) ||
        message.email.toLowerCase().includes(query) ||
        (message.subject ?? "").toLowerCase().includes(query) ||
        message.message.toLowerCase().includes(query)
      );
    });
  }, [messageFilter, messageQuery, messages]);
  const pagedMessages = useMemo(
    () => paginate(filteredMessages, messagesPage, PAGE_SIZE),
    [filteredMessages, messagesPage],
  );

  const filteredUsers = useMemo(() => {
    const query = userQuery.trim().toLowerCase();
    return users.filter((user) => {
      if (userFilter !== "ALL" && user.role !== userFilter) return false;
      if (!query) return true;
      return user.name.toLowerCase().includes(query) || user.email.toLowerCase().includes(query);
    });
  }, [userFilter, userQuery, users]);
  const pagedUsers = useMemo(
    () => paginate(filteredUsers, usersPage, PAGE_SIZE),
    [filteredUsers, usersPage],
  );

  const filteredBranches = useMemo(() => {
    const query = branchQuery.trim().toLowerCase();
    return branches.filter((item) => {
      if (branchStatusFilter !== "ALL" && item.status !== branchStatusFilter) return false;
      if (!query) return true;
      return item.name.toLowerCase().includes(query) || item.slug.toLowerCase().includes(query);
    });
  }, [branchQuery, branchStatusFilter, branches]);
  const pagedBranches = useMemo(
    () => paginate(filteredBranches, branchesPage, PAGE_SIZE),
    [filteredBranches, branchesPage],
  );

  const filteredAnnouncements = useMemo(() => {
    const query = announcementQuery.trim().toLowerCase();
    return announcements.filter((item) => {
      if (announcementStatusFilter !== "ALL" && item.status !== announcementStatusFilter) return false;
      if (!query) return true;
      return item.title.toLowerCase().includes(query) || item.slug.toLowerCase().includes(query);
    });
  }, [announcementQuery, announcementStatusFilter, announcements]);
  const pagedAnnouncements = useMemo(
    () => paginate(filteredAnnouncements, announcementsPage, PAGE_SIZE),
    [filteredAnnouncements, announcementsPage],
  );

  const filteredAlbums = useMemo(() => {
    const query = albumQuery.trim().toLowerCase();
    return albums.filter((item) => {
      if (albumStatusFilter !== "ALL" && item.status !== albumStatusFilter) return false;
      if (!query) return true;
      return item.title.toLowerCase().includes(query) || item.slug.toLowerCase().includes(query);
    });
  }, [albumQuery, albumStatusFilter, albums]);
  const pagedAlbums = useMemo(
    () => paginate(filteredAlbums, albumsPage, PAGE_SIZE),
    [filteredAlbums, albumsPage],
  );

  const filteredEvents = useMemo(() => {
    const query = eventQuery.trim().toLowerCase();
    return events.filter((item) => {
      if (eventStatusFilter !== "ALL" && item.status !== eventStatusFilter) return false;
      if (!query) return true;
      return item.title.toLowerCase().includes(query) || item.slug.toLowerCase().includes(query);
    });
  }, [eventQuery, eventStatusFilter, events]);
  const pagedEvents = useMemo(
    () => paginate(filteredEvents, eventsPage, PAGE_SIZE),
    [filteredEvents, eventsPage],
  );

  const filteredAchievements = useMemo(() => {
    const query = achievementQuery.trim().toLowerCase();
    return achievements.filter((item) => {
      if (achievementStatusFilter !== "ALL" && item.status !== achievementStatusFilter) return false;
      if (!query) return true;
      return item.title.toLowerCase().includes(query) || item.slug.toLowerCase().includes(query);
    });
  }, [achievementQuery, achievementStatusFilter, achievements]);
  const pagedAchievements = useMemo(
    () => paginate(filteredAchievements, achievementsPage, PAGE_SIZE),
    [filteredAchievements, achievementsPage],
  );

  const filteredTrials = useMemo(() => {
    const query = trialQuery.trim().toLowerCase();
    return trialApplications.filter((item) => {
      if (trialFilter !== "ALL" && item.status !== trialFilter) return false;
      if (!query) return true;
      return (
        item.fullName.toLowerCase().includes(query) ||
        item.guardianName.toLowerCase().includes(query) ||
        item.phone.toLowerCase().includes(query) ||
        item.branchInterest.toLowerCase().includes(query)
      );
    });
  }, [trialQuery, trialFilter, trialApplications]);
  const pagedTrials = useMemo(
    () => paginate(filteredTrials, trialPage, PAGE_SIZE),
    [filteredTrials, trialPage],
  );

  const commandItems = useMemo(() => {
    const navItems = visibleTabs.map((tab) => ({
      key: `nav-${tab.id}`,
      title: `${tab.label} sekmesine git`,
      onSelect: () => {
        setActiveTab(tab.id);
        setCommandOpen(false);
      },
      subtitle: "Navigasyon",
    }));

    const pageItems = pages.map((item) => ({
      key: `page-${item.id}`,
      title: item.title,
      subtitle: "Sayfa",
      onSelect: () => {
        setActiveTab("pages");
        setEditingPage(item);
        setCommandOpen(false);
      },
    }));

    const branchItems = branches.map((item) => ({
      key: `branch-${item.id}`,
      title: item.name,
      subtitle: "Branş",
      onSelect: () => {
        setActiveTab("branches");
        setEditingBranch(item);
        setCommandOpen(false);
      },
    }));

    const announcementItems = announcements.map((item) => ({
      key: `announcement-${item.id}`,
      title: item.title,
      subtitle: "Duyuru",
      onSelect: () => {
        setActiveTab("announcements");
        setEditingAnnouncement(item);
        setCommandOpen(false);
      },
    }));

    const eventItems = events.map((item) => ({
      key: `event-${item.id}`,
      title: item.title,
      subtitle: "Etkinlik",
      onSelect: () => {
        setActiveTab("events");
        setEditingEvent(item);
        setCommandOpen(false);
      },
    }));

    const achievementItems = achievements.map((item) => ({
      key: `achievement-${item.id}`,
      title: item.title,
      subtitle: "Başarı",
      onSelect: () => {
        setActiveTab("achievements");
        setEditingAchievement(item);
        setCommandOpen(false);
      },
    }));

    const albumItems = albums.map((item) => ({
      key: `album-${item.id}`,
      title: item.title,
      subtitle: "Galeri",
      onSelect: () => {
        setActiveTab("gallery");
        setEditingAlbum(item);
        setCommandOpen(false);
      },
    }));

    const all = [
      ...navItems,
      ...pageItems,
      ...branchItems,
      ...announcementItems,
      ...eventItems,
      ...achievementItems,
      ...albumItems,
    ];
    const query = commandQuery.trim().toLowerCase();
    if (!query) return all.slice(0, 20);
    return all
      .filter(
        (item) =>
          item.title.toLowerCase().includes(query) || item.subtitle.toLowerCase().includes(query),
      )
      .slice(0, 30);
  }, [visibleTabs, pages, branches, announcements, events, achievements, albums, commandQuery]);

  const groupedCalendarItems = useMemo(() => {
    return {
      UPCOMING: calendarItems.filter((item) => item.scheduleState === "UPCOMING"),
      TODAY: calendarItems.filter((item) => item.scheduleState === "TODAY"),
      OVERDUE: calendarItems.filter((item) => item.scheduleState === "OVERDUE"),
    } satisfies Record<ScheduleState, ScheduledItem[]>;
  }, [calendarItems]);

  const handlePageQueryChange = (value: string) => {
    setPageQuery(value);
    setPagesPage(1);
  };

  const handlePageFilterChange = (value: PageFilter) => {
    setPageFilter(value);
    setPagesPage(1);
  };

  const handleMediaQueryChange = (value: string) => {
    setMediaQuery(value);
    setMediaPage(1);
  };

  const handleMessageQueryChange = (value: string) => {
    setMessageQuery(value);
    setMessagesPage(1);
  };

  const handleMessageFilterChange = (value: MessageFilter) => {
    setMessageFilter(value);
    setMessagesPage(1);
  };

  const handleUserQueryChange = (value: string) => {
    setUserQuery(value);
    setUsersPage(1);
  };

  const handleUserFilterChange = (value: UserFilter) => {
    setUserFilter(value);
    setUsersPage(1);
  };

  const handleBranchQueryChange = (value: string) => {
    setBranchQuery(value);
    setBranchesPage(1);
  };

  const handleBranchFilterChange = (value: PageFilter) => {
    setBranchStatusFilter(value);
    setBranchesPage(1);
  };

  const handleAnnouncementQueryChange = (value: string) => {
    setAnnouncementQuery(value);
    setAnnouncementsPage(1);
  };

  const handleAnnouncementFilterChange = (value: PageFilter) => {
    setAnnouncementStatusFilter(value);
    setAnnouncementsPage(1);
  };

  const handleAlbumQueryChange = (value: string) => {
    setAlbumQuery(value);
    setAlbumsPage(1);
  };

  const handleAlbumFilterChange = (value: PageFilter) => {
    setAlbumStatusFilter(value);
    setAlbumsPage(1);
  };

  const handleEventQueryChange = (value: string) => {
    setEventQuery(value);
    setEventsPage(1);
  };

  const handleEventFilterChange = (value: PageFilter) => {
    setEventStatusFilter(value);
    setEventsPage(1);
  };

  const handleAchievementQueryChange = (value: string) => {
    setAchievementQuery(value);
    setAchievementsPage(1);
  };

  const handleAchievementFilterChange = (value: PageFilter) => {
    setAchievementStatusFilter(value);
    setAchievementsPage(1);
  };

  const handleTrialQueryChange = (value: string) => {
    setTrialQuery(value);
    setTrialPage(1);
  };

  const handleTrialFilterChange = (value: TrialFilter) => {
    setTrialFilter(value);
    setTrialPage(1);
  };

  const openScheduledItem = (item: ScheduledItem) => {
    if (item.contentType === "PAGE") {
      const target = pages.find((page) => page.id === item.id);
      if (target) setEditingPage(target);
      setActiveTab("pages");
      return;
    }

    if (item.contentType === "BRANCH") {
      const target = branches.find((branch) => branch.id === item.id);
      if (target) setEditingBranch(target);
      setActiveTab("branches");
      return;
    }

    if (item.contentType === "ANNOUNCEMENT") {
      const target = announcements.find((announcement) => announcement.id === item.id);
      if (target) setEditingAnnouncement(target);
      setActiveTab("announcements");
      return;
    }

    if (item.contentType === "EVENT") {
      const target = events.find((event) => event.id === item.id);
      if (target) setEditingEvent(target);
      setActiveTab("events");
      return;
    }

    if (item.contentType === "ACHIEVEMENT") {
      const target = achievements.find((achievement) => achievement.id === item.id);
      if (target) setEditingAchievement(target);
      setActiveTab("achievements");
      return;
    }

    const target = albums.find((album) => album.id === item.id);
    if (target) setEditingAlbum(target);
    setActiveTab("gallery");
  };

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setCommandOpen((prev) => !prev);
      }
      if (event.key === "Escape") {
        setCommandOpen(false);
        setIsMobileSidebarOpen(false);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const runTask = (task: () => Promise<void>, okMessage: string) => {
    setError(null);
    setSuccess(null);
    startTransition(async () => {
      try {
        await task();
        setSuccess(okMessage);
      } catch (taskError) {
        setError(taskError instanceof Error ? taskError.message : "Beklenmeyen hata.");
      }
    });
  };

  const refresh = async () => {
    const response = await sendJson<{ ok: true; data: AdminInitialData }>("/api/auth/session", "GET");
    const data = response.data;
    setSettings(data.settings);
    setPages(data.pages);
    setMenuItems(data.menuItems);
    setBranches(data.branches);
    setAnnouncements(data.announcements);
    setEvents(data.events);
    setAchievements(data.achievements);
    setAlbums(data.albums);
    setTrialApplications(data.trialApplications);
    setMediaAssets(data.mediaAssets);
    setUsers(data.users);
    setMessages(data.contactMessages);
    setBranchesJson(JSON.stringify(data.branches, null, 2));
    setAnnouncementsJson(JSON.stringify(data.announcements, null, 2));
    setEventsJson(JSON.stringify(data.events, null, 2));
    setAchievementsJson(JSON.stringify(data.achievements, null, 2));
    setAlbumsJson(JSON.stringify(data.albums, null, 2));
    setEditingPage((prev) => {
      if (!data.pages.length) return emptyPage();
      return data.pages.find((page) => page.id === prev.id) ?? data.pages[0];
    });
    setEditingBranch((prev) => {
      if (!data.branches.length) return emptyBranch();
      return data.branches.find((item) => item.id === prev.id) ?? data.branches[0];
    });
    setEditingAnnouncement((prev) => {
      if (!data.announcements.length) return emptyAnnouncement();
      return data.announcements.find((item) => item.id === prev.id) ?? data.announcements[0];
    });
    setEditingEvent((prev) => {
      if (!data.events.length) return emptyEvent();
      return data.events.find((item) => item.id === prev.id) ?? data.events[0];
    });
    setEditingAchievement((prev) => {
      if (!data.achievements.length) return emptyAchievement();
      return data.achievements.find((item) => item.id === prev.id) ?? data.achievements[0];
    });
    setEditingAlbum((prev) => {
      if (!data.albums.length) return emptyAlbum();
      return data.albums.find((item) => item.id === prev.id) ?? data.albums[0];
    });
  };

  const refreshCalendar = async () => {
    const response = await sendJson<{ ok: true; data: ScheduledItem[] }>("/api/admin/calendar", "GET");
    setCalendarItems(response.data);
  };

  const refreshBackups = async () => {
    const response = await sendJson<{ ok: true; data: BackupSnapshot[] }>("/api/admin/backups", "GET");
    setBackupSnapshots(response.data);
  };

  const refreshRevisions = async (target = workflowTarget) => {
    if (!target) {
      setRevisionItems([]);
      return;
    }

    setRevisionLoading(true);
    try {
      const response = await sendJson<{ ok: true; data: ContentRevisionItem[] }>(
        `/api/admin/revisionscontentType=${target.contentType}&contentId=${target.contentId}`,
        "GET",
      );
      setRevisionItems(response.data);
    } finally {
      setRevisionLoading(false);
    }
  };

  useEffect(() => {
    let timerId: number | null = null;
    if (activeTab === "calendar") {
      timerId = window.setTimeout(() => {
        void refreshCalendar();
      }, 0);
    }
    if (activeTab === "backups") {
      timerId = window.setTimeout(() => {
        void refreshBackups();
      }, 0);
    }
    return () => {
      if (timerId) window.clearTimeout(timerId);
    };
  }, [activeTab]);

  useEffect(() => {
    let timerId: number | null = null;
    if (workflowTarget) {
      timerId = window.setTimeout(() => {
        void (async () => {
          setRevisionLoading(true);
          try {
            const response = await sendJson<{ ok: true; data: ContentRevisionItem[] }>(
              `/api/admin/revisions?contentType=${workflowTarget.contentType}&contentId=${workflowTarget.contentId}`,
              "GET",
            );
            setRevisionItems(response.data);
          } finally {
            setRevisionLoading(false);
          }
        })();
      }, 0);
    } else {
      timerId = window.setTimeout(() => {
        setRevisionItems([]);
      }, 0);
    }

    return () => {
      if (timerId) window.clearTimeout(timerId);
    };
  }, [workflowTarget]);

  const savePage = (overrides: Partial<Page> = {}, okMessage = "Sayfa kaydedildi.") =>
    runTask(async () => {
      const nextPage = { ...editingPage, ...overrides };
      await sendJson("/api/admin/pages", "POST", {
        ...nextPage,
        scheduledPublishAt: nextPage.scheduledPublishAt ?
           new Date(nextPage.scheduledPublishAt).toISOString()
          : null,
      });
      await refresh();
    }, okMessage);

  const saveBranch = (
    overrides: Partial<BranchWithDetails> = {},
    okMessage = "Branş kaydedildi.",
  ) =>
    runTask(async () => {
      const nextBranch = { ...editingBranch, ...overrides };
      await sendJson("/api/admin/branches", "POST", {
        id: nextBranch.id || null,
        name: nextBranch.name,
        slug: nextBranch.slug,
        intro: nextBranch.intro ?? "",
        coverUrl: nextBranch.coverUrl ?? "",
        status: nextBranch.status,
        scheduledPublishAt: nextBranch.scheduledPublishAt ?
           new Date(nextBranch.scheduledPublishAt).toISOString()
          : null,
        coaches: nextBranch.coaches.map((coach, index) => ({
          name: coach.name,
          title: coach.title ?? "",
          bio: coach.bio ?? "",
          photoUrl: coach.photoUrl ?? "",
          order: index,
        })),
        scheduleItems: nextBranch.scheduleItems.map((item, index) => ({
          dayLabel: item.dayLabel,
          startTime: item.startTime,
          endTime: item.endTime,
          location: item.location ?? "",
          note: item.note ?? "",
          order: index,
        })),
        galleryImages: nextBranch.galleryImages
          .filter((image) => image.url.trim())
          .map((image, index) => ({
            title: image.title ?? "",
            url: image.url,
            alt: image.alt ?? "",
            caption: image.caption ?? "",
            order: index,
            status: normalizePublishStatus(image.status),
          })),
      });
      await refresh();
    }, okMessage);

  const saveAnnouncement = (
    overrides: Partial<Announcement> = {},
    okMessage = "Duyuru kaydedildi.",
  ) =>
    runTask(async () => {
      const nextAnnouncement = { ...editingAnnouncement, ...overrides };
      await sendJson("/api/admin/announcements", "POST", {
        ...nextAnnouncement,
        scheduledPublishAt: nextAnnouncement.scheduledPublishAt ?
           new Date(nextAnnouncement.scheduledPublishAt).toISOString()
          : null,
      });
      await refresh();
    }, okMessage);

  const saveEvent = (
    overrides: Partial<Event> = {},
    okMessage = "Etkinlik kaydedildi.",
  ) =>
    runTask(async () => {
      const nextEvent = { ...editingEvent, ...overrides };
      await sendJson("/api/admin/events", "POST", {
        ...nextEvent,
        eventDate: new Date(nextEvent.eventDate).toISOString(),
        scheduledPublishAt: nextEvent.scheduledPublishAt ?
           new Date(nextEvent.scheduledPublishAt).toISOString()
          : null,
      });
      await refresh();
    }, okMessage);

  const saveAchievement = (
    overrides: Partial<Achievement> = {},
    okMessage = "Başarı kaydedildi.",
  ) =>
    runTask(async () => {
      const nextAchievement = { ...editingAchievement, ...overrides };
      await sendJson("/api/admin/achievements", "POST", {
        ...nextAchievement,
        achievementDate: nextAchievement.achievementDate ?
           new Date(nextAchievement.achievementDate).toISOString()
          : null,
        scheduledPublishAt: nextAchievement.scheduledPublishAt ?
           new Date(nextAchievement.scheduledPublishAt).toISOString()
          : null,
      });
      await refresh();
    }, okMessage);

  const saveAlbum = (
    overrides: Partial<AlbumWithImages> = {},
    okMessage = "Albüm kaydedildi.",
  ) =>
    runTask(async () => {
      const nextAlbum = { ...editingAlbum, ...overrides };
      await sendJson("/api/admin/gallery/albums", "POST", {
        id: nextAlbum.id || null,
        title: nextAlbum.title,
        slug: nextAlbum.slug,
        description: nextAlbum.description ?? "",
        coverUrl: nextAlbum.coverUrl ?? "",
        category: nextAlbum.category ?? "GENERAL",
        status: nextAlbum.status,
        scheduledPublishAt: nextAlbum.scheduledPublishAt ?
           new Date(nextAlbum.scheduledPublishAt).toISOString()
          : null,
        order: nextAlbum.order ?? 0,
        images: nextAlbum.images
          .filter((image) => image.url.trim())
          .map((image, index) => ({
            title: image.title ?? "",
            url: image.url,
            alt: image.alt ?? "",
            caption: image.caption ?? "",
            order: index,
            status: normalizePublishStatus(image.status),
          })),
      });
      await refresh();
    }, okMessage);

  const applyWorkflowStatus = (
    target: WorkflowTarget["contentType"],
    nextStatus: PublishStatus,
  ) => {
    const okMessage = getWorkflowSuccessMessage(target, nextStatus);
    if (target === "PAGE") {
      savePage({ status: nextStatus }, okMessage);
      return;
    }
    if (target === "BRANCH") {
      saveBranch({ status: nextStatus }, okMessage);
      return;
    }
    if (target === "ANNOUNCEMENT") {
      saveAnnouncement({ status: nextStatus }, okMessage);
      return;
    }
    if (target === "EVENT") {
      saveEvent({ status: nextStatus }, okMessage);
      return;
    }
    if (target === "ACHIEVEMENT") {
      saveAchievement({ status: nextStatus }, okMessage);
      return;
    }
    saveAlbum({ status: nextStatus }, okMessage);
  };

  const rollbackRevision = (revisionId: string) => {
    if (!workflowTarget) return;

    runTask(async () => {
      await sendJson("/api/admin/revisions/restore", "POST", {
        contentType: workflowTarget.contentType,
        contentId: workflowTarget.contentId,
        revisionId,
      });
      await refresh();
    }, "Revizyon geri yüklendi.");
  };

  return (
    <div className="grid gap-5">
      <header className="admin-shell-card hero-gradient relative overflow-hidden rounded-[2rem] p-5 sm:p-6">
        <div className="pointer-events-none absolute -right-20 -top-20 h-48 w-48 rounded-full bg-[var(--primary)]/20 blur-3xl" />
        <div className="pointer-events-none absolute -left-16 bottom-0 h-40 w-40 rounded-full bg-[var(--secondary)]/10 blur-3xl" />
        <div className="relative grid gap-5 xl:grid-cols-[minmax(0,1.2fr)_auto] xl:items-end">
          <div className="grid gap-4">
            <div className="admin-kicker">
              <Sparkles className="h-3.5 w-3.5" />
              Yönetim Merkezi
            </div>
            <div className="grid gap-2">
              <h1 className="text-3xl font-bold tracking-[-0.03em] sm:text-4xl">
                İçerik, yayın ve operasyon merkezi
              </h1>
              <p className="max-w-2xl text-sm leading-7 text-[var(--muted)] sm:text-base">
                Tüm kulüp vitrini, yayın akışı, medya ve kullanıcı işlemleri tek panelden
                yönetilir.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <div className="admin-soft-card rounded-[1.35rem] px-4 py-3">
                <p className="text-[0.68rem] font-extrabold uppercase tracking-[0.18em] text-[var(--muted)]">
                  Aktif Operatör
                </p>
                <p className="mt-1 text-base font-semibold">{initialData.currentUser.name}</p>
                <p className="mt-1 text-sm text-[var(--muted)]">{initialData.currentUser.email}</p>
              </div>
              <div className="inline-flex rounded-full border border-[var(--border)] bg-[var(--surface)]/82 px-4 py-2 text-xs font-bold uppercase tracking-[0.14em] text-[var(--muted)] shadow-[0_18px_30px_-24px_color-mix(in_srgb,var(--secondary)_45%,transparent)]">
                {initialData.currentUser.role}
              </div>
            </div>
          </div>
          <div className="flex flex-wrap gap-2 xl:justify-end">
            <Button variant="ghost" className="min-w-28" onClick={() => (window.location.href = "/yonetim/kapasite")}>
              Kapasite
            </Button>
            <Button variant="ghost" className="min-w-28" onClick={() => (window.location.href = "/yonetim/analitik")}>
              Analitik
            </Button>
            <Button variant="ghost" className="min-w-28" onClick={() => runTask(refresh, "Yenilendi.")}>
              Yenile
            </Button>
            <Button
              variant="accent"
              className="min-w-28"
              onClick={() =>
                runTask(async () => {
                  await sendJson("/api/auth/logout", "POST");
                  window.location.reload();
                }, "Çıkış yapılıyor...")
              }
            >
              Çıkış
            </Button>
          </div>
        </div>
      </header>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <QuickStat
          icon={FileText}
          label="Yayında Sayfa"
          value={String(pages.filter((page) => page.status === "PUBLISHED").length)}
        />
        <QuickStat
          icon={ListOrdered}
          label="Görünür Menü"
          value={String(menuItems.filter((item) => item.isVisible).length)}
        />
        <QuickStat
          icon={MessageSquare}
          label="Yeni Mesaj"
          value={String(messages.filter((message) => message.status === "NEW").length)}
        />
        <QuickStat icon={UsersRound} label="Toplam Kullanıcı" value={String(users.length)} />
      </div>

      <div className="lg:hidden">
        <div className="flex flex-wrap gap-2">
          <Button
            variant="ghost"
            className="w-fit gap-2 rounded-[1rem]"
            onClick={() => setIsMobileSidebarOpen(true)}
          >
            <MenuIcon className="h-4 w-4" />
            Menü
          </Button>
          <Button variant="ghost" className="w-fit gap-2 rounded-[1rem]" onClick={() => setCommandOpen(true)}>
            <SearchCheck className="h-4 w-4" />
            Ctrl + K
          </Button>
        </div>
      </div>

      {isMobileSidebarOpen ? (
        <div className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm lg:hidden">
          <div className="admin-sidebar absolute left-0 top-0 h-full w-72 p-3 shadow-xl">
            <div className="mb-4 flex items-center justify-between">
              <p className="text-sm font-bold uppercase tracking-[0.12em] text-[var(--muted)]">
                Menü
              </p>
              <Button variant="ghost" size="sm" onClick={() => setIsMobileSidebarOpen(false)}>
                <X className="h-4 w-4" />
              </Button>
            </div>
            <nav className="grid gap-1">
              {visibleTabs.map((tab) => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    data-active={activeTab === tab.id}
                    className={cn(
                      "admin-nav-item inline-flex items-center gap-2 rounded-[1rem] px-3.5 py-2.5 text-sm font-semibold transition",
                      activeTab === tab.id ?
                         "bg-[linear-gradient(135deg,color-mix(in_srgb,var(--primary)_90%,white_10%),color-mix(in_srgb,var(--primary-strong)_88%,black_12%))] text-[var(--primary-contrast)] shadow-[0_22px_36px_-24px_color-mix(in_srgb,var(--primary)_75%,transparent)]"
                        : "text-[var(--foreground)] hover:bg-[var(--surface-soft)]",
                    )}
                    onClick={() => {
                      setActiveTab(tab.id);
                      setIsMobileSidebarOpen(false);
                    }}
                  >
                    <Icon className="h-4 w-4" />
                    {tab.label}
                  </button>
                );
              })}
            </nav>
          </div>
        </div>
      ) : null}

      <div className="grid gap-4 lg:grid-cols-[auto_1fr]">
        <aside
          className={cn(
            "admin-sidebar hidden h-fit rounded-[1.9rem] p-3 lg:block",
            isSidebarCollapsed ? "w-24" : "w-72",
          )}
        >
          <div className="mb-4 flex items-center justify-between gap-2">
            {isSidebarCollapsed ? null : (
              <div>
                <p className="text-[0.68rem] font-extrabold uppercase tracking-[0.18em] text-[var(--muted)]">
                  Navigasyon
                </p>
                <p className="mt-1 text-sm text-[var(--muted)]">Yönetim modülleri</p>
              </div>
            )}
            <div className="flex gap-1">
              <Button variant="ghost" size="sm" onClick={() => setCommandOpen(true)}>
                <SearchCheck className="h-4 w-4" />
              </Button>
              <Button variant="ghost" size="sm" onClick={() => setIsSidebarCollapsed((prev) => !prev)}>
                {isSidebarCollapsed ? ">>" : "<<"}
              </Button>
            </div>
          </div>
          <nav className="grid gap-1">
            {visibleTabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  data-active={activeTab === tab.id}
                  className={cn(
                    "admin-nav-item inline-flex items-center rounded-[1rem] px-3.5 py-3 text-sm font-semibold transition",
                    isSidebarCollapsed ? "justify-center" : "justify-start gap-2",
                    activeTab === tab.id ?
                       "bg-[linear-gradient(135deg,color-mix(in_srgb,var(--primary)_92%,white_8%),color-mix(in_srgb,var(--primary-strong)_88%,black_10%))] text-[var(--primary-contrast)] shadow-[0_24px_40px_-28px_color-mix(in_srgb,var(--primary)_72%,transparent)]"
                      : "bg-transparent text-[var(--foreground)] hover:bg-[var(--surface-soft)]",
                  )}
                  onClick={() => setActiveTab(tab.id)}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  {isSidebarCollapsed ? null : tab.label}
                </button>
              );
            })}
          </nav>
        </aside>

        <div className="grid gap-5">
          {error ? (
            <p className="admin-soft-card rounded-[1.25rem] border-red-200 bg-red-50/90 p-3 text-sm text-red-700">
              {error}
            </p>
          ) : null}
          {success ? (
            <p className="admin-soft-card rounded-[1.25rem] border-emerald-200 bg-emerald-50/90 p-3 text-sm text-emerald-700">
              {success}
            </p>
          ) : null}
          {isPending ? <p className="text-sm text-[var(--muted)]">İşlem sürüyor...</p> : null}

      {activeTab === "settings" ? (
        <section className={sectionClass}>
          <h2 className="text-xl font-bold">Site Ayarları</h2>
          <div className="grid gap-4 xl:grid-cols-2">
            <AssetPicker
              label="Açık Tema Logosu"
              description="Header ve açık tema görünümü için kullanılacak logo."
              value={settings.logoUrl}
              assets={imageMediaAssets}
              onChange={(logoUrl) => setSettings({ ...settings, logoUrl })}
              onUploaded={() => runTask(refresh, "Logo dosyası yüklendi.")}
            />
            <AssetPicker
              label="Koyu Tema Logosu"
              description="Koyu temada otomatik olarak bu logo kullanılır. Boş bırakırsan açık tema logosu kullanılır."
              value={settings.darkLogoUrl}
              assets={imageMediaAssets}
              onChange={(darkLogoUrl) => setSettings({ ...settings, darkLogoUrl })}
              onUploaded={() => runTask(refresh, "Logo dosyası yüklendi.")}
            />
          </div>
          <div className="grid gap-3 md:grid-cols-2">
            <Input
              label="Kulüp Adı"
              value={settings.clubName}
              onChange={(clubName) => setSettings({ ...settings, clubName })}
            />
            <Input
              label="Slogan"
              value={settings.slogan ?? ""}
              onChange={(slogan) => setSettings({ ...settings, slogan })}
            />
            <Input
              label="E-posta"
              value={settings.contactEmail ?? ""}
              onChange={(contactEmail) => setSettings({ ...settings, contactEmail })}
            />
            <Input
              label="Telefon"
              value={settings.phone ?? ""}
              onChange={(phone) => setSettings({ ...settings, phone })}
            />
            <Input
              label="WhatsApp"
              value={settings.whatsappPhone ?? ""}
              onChange={(whatsappPhone) => setSettings({ ...settings, whatsappPhone })}
            />
            <Input
              label="Adres"
              value={settings.address ?? ""}
              onChange={(address) => setSettings({ ...settings, address })}
            />
            <label className="grid gap-1">
              <span className="text-sm font-semibold">Tema Yönü</span>
              <select
                value={settings.visualStyle}
                className={fieldClass}
                onChange={(event) =>
                  setSettings({ ...settings, visualStyle: event.target.value as VisualStyle })
                }
              >
                <option value="SPORTIVE">Sportif (enerjik)</option>
                <option value="CORPORATE">Kurumsal (sade)</option>
              </select>
            </label>
          </div>
          <label className="inline-flex items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--background)] px-3 py-2 text-sm font-semibold">
            <input
              type="checkbox"
              checked={settings.showClubName}
              onChange={(event) =>
                setSettings({ ...settings, showClubName: event.target.checked })
              }
            />
            Header&apos;da site adı göster
          </label>
          <Button
            className="w-fit"
            onClick={() =>
              runTask(async () => {
                await sendJson("/api/admin/site-settings", "PUT", settings);
                await refresh();
              }, "Ayarlar kaydedildi.")
            }
          >
            Kaydet
          </Button>
        </section>
      ) : null}

      {activeTab === "pages" ? (
        <section className={sectionClass}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-xl font-bold">Sayfa Yönetimi</h2>
            <Button variant="ghost" size="sm" onClick={() => setEditingPage(emptyPage())}>
              + Yeni Sayfa
            </Button>
          </div>

          <div className="grid gap-4 xl:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
            <div className="grid gap-3">
              <div className="flex flex-wrap gap-2">
                <SearchInput
                  value={pageQuery}
                  onChange={handlePageQueryChange}
                  placeholder="Başlık veya slug ara..."
                />
                <select
                  className={fieldClass}
                  value={pageFilter}
                  onChange={(event) => handlePageFilterChange(event.target.value as PageFilter)}
                >
                  <option value="ALL">Tüm Durumlar</option>
                  {PUBLISH_STATUSES.map((status) => (
                    <option key={status} value={status}>
                      {statusLabel(status)}
                    </option>
                  ))}
                </select>
              </div>

              <div className={tableShellClass}>
                <table className={tableClass}>
                  <thead>
                    <tr>
                      <th>Başlık</th>
                      <th>Slug</th>
                      <th>Durum</th>
                      <th>Plan</th>
                      <th>Tip</th>
                      <th>Güncelleme</th>
                    </tr>
                  </thead>
                  <tbody>
                    {pagedPages.items.length ? (
                      pagedPages.items.map((page) => (
                        <tr
                          key={page.id || page.slug}
                          className={cn(
                            "cursor-pointer",
                            editingPage.id === page.id && "bg-[var(--surface-soft)]/70",
                          )}
                          onClick={() => setEditingPage(page)}
                        >
                          <td className="font-medium">{page.title}</td>
                          <td>{page.slug}</td>
                          <td>
                            <StatusPill status={page.status as PublishStatus} />
                          </td>
                          <td>{formatDateTimeLocal(page.scheduledPublishAt)}</td>
                          <td>{page.isSystem ? "Sistem" : "Özel"}</td>
                          <td>{formatDate(page.updatedAt)}</td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                    <td colSpan={7} className="text-center text-sm text-[var(--muted)]">
                          Sonuç bulunamadı.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              <PaginationControls
                page={pagedPages.page}
                totalPages={pagedPages.totalPages}
                onChange={setPagesPage}
              />
            </div>

            <div className="admin-soft-card grid gap-3 rounded-[1.4rem] p-4">
              <h3 className="text-lg font-semibold">Sayfa Düzenleyici</h3>
              <Input
                label="Başlık"
                value={editingPage.title}
                onChange={(title) => setEditingPage({ ...editingPage, title })}
              />
              <Input
                label="Slug"
                value={editingPage.slug}
                onChange={(slug) => setEditingPage({ ...editingPage, slug: slugify(slug) })}
              />
              <TextArea
                label="Özet"
                value={editingPage.summary ?? ""}
                onChange={(summary) => setEditingPage({ ...editingPage, summary })}
              />
              <Input
                label="Kapak URL"
                value={editingPage.coverUrl ?? ""}
                onChange={(coverUrl) => setEditingPage({ ...editingPage, coverUrl })}
              />
              <StatusSelect
                value={editingPage.status}
                onChange={(status) => setEditingPage({ ...editingPage, status })}
              />
              <DateTimeInput
                label="Planlı Yayın"
                value={editingPage.scheduledPublishAt}
                onChange={(scheduledPublishAt) =>
                  setEditingPage({ ...editingPage, scheduledPublishAt })
                }
              />
              <RichTextEditor
                value={editingPage.content}
                onChange={(content: string) => setEditingPage({ ...editingPage, content })}
              />
              <div className="flex flex-wrap gap-2">
                <Button onClick={() => savePage()}>Kaydet</Button>
                {editingPage.id && !editingPage.isSystem ? (
                  <Button
                    variant="danger"
                    onClick={() =>
                      runTask(async () => {
                        await sendJson(`/api/admin/pages/${editingPage.id}`, "DELETE");
                        setEditingPage(emptyPage());
                        await refresh();
                      }, "Sayfa silindi.")
                    }
                  >
                    Sil
                  </Button>
                ) : null}
              </div>
              <WorkflowPanel
                target={{
                  contentType: "PAGE",
                  contentId: editingPage.id,
                  status: normalizePublishStatus(editingPage.status),
                  scheduledPublishAt: editingPage.scheduledPublishAt,
                  publishedAt: editingPage.publishedAt,
                  revisionKey: `${editingPage.id}:${new Date(editingPage.updatedAt).toISOString()}`,
                }}
                revisions={workflowTarget?.contentType === "PAGE" ? revisionItems : []}
                isLoading={revisionLoading && workflowTarget?.contentType === "PAGE"}
                onAction={(status) => applyWorkflowStatus("PAGE", status)}
                onRollback={rollbackRevision}
                onRefresh={() => void refreshRevisions()}
              />
            </div>
          </div>
        </section>
      ) : null}

      {activeTab === "menu" ? (
        <section className={sectionClass}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-xl font-bold">Menü Düzeni</h2>
            <div className="flex flex-wrap gap-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={() =>
                  setMenuItems((prev) => [
                    ...prev,
                    {
                      id: `local-${crypto.randomUUID()}`,
                      label: "Yeni Oge",
                      href: "/yeni-oge",
                      itemType: "CUSTOM_URL" as MenuItemType,
                      order: prev.length,
                      isVisible: true,
                      pageId: null,
                      branchId: null,
                      createdAt: new Date(),
                      updatedAt: new Date(),
                    },
                  ])
                }
              >
                Oge Ekle
              </Button>
              <Button
                size="sm"
                onClick={() =>
                  runTask(async () => {
                    await sendJson("/api/admin/menu", "PUT", {
                      items: menuItems.map((item, index) => ({
                        id: item.id.startsWith("local-") ? null : item.id,
                        label: item.label,
                        href: item.href,
                        itemType: item.itemType,
                        order: index,
                        isVisible: item.isVisible,
                        pageId: item.pageId,
                        branchId: item.branchId,
                      })),
                    });
                    await refresh();
                  }, "Menü kaydedildi.")
                }
              >
                Menüyü Kaydet
              </Button>
            </div>
          </div>

          <SearchInput
            value={menuQuery}
            onChange={setMenuQuery}
            placeholder="Menü etiketi veya URL ara..."
          />

          <div className="grid gap-2">
            {filteredMenuItems.length ? (
              filteredMenuItems.map((item) => (
                <div
                  key={item.id}
                  draggable
                  onDragStart={() => setDraggedMenuId(item.id)}
                  onDragOver={(event) => event.preventDefault()}
                  onDrop={() => {
                    if (!draggedMenuId || draggedMenuId === item.id) return;
                    const arr = [...sortedMenu];
                    const from = arr.findIndex((x) => x.id === draggedMenuId);
                    const to = arr.findIndex((x) => x.id === item.id);
                    if (from < 0 || to < 0) return;
                    const [moved] = arr.splice(from, 1);
                    arr.splice(to, 0, moved);
                    setMenuItems(arr.map((x, index) => ({ ...x, order: index })));
                  }}
                  className="grid gap-2 admin-soft-card rounded-[1.15rem] p-3 lg:grid-cols-[auto_1fr_1fr_auto]"
                >
                  <div className="mt-7 flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--surface)] text-[var(--muted)]">
                    <GripVertical className="h-4 w-4" />
                  </div>
                  <Input
                    label="Etiket"
                    value={item.label}
                    onChange={(label) =>
                      setMenuItems((prev) =>
                        prev.map((current) =>
                          current.id === item.id ? { ...current, label } : current,
                        ),
                      )
                    }
                  />
                  <Input
                    label="URL"
                    value={item.href}
                    onChange={(href) =>
                      setMenuItems((prev) =>
                        prev.map((current) =>
                          current.id === item.id ? { ...current, href } : current,
                        ),
                      )
                    }
                  />
                  <label className="mt-7 inline-flex items-center gap-2 admin-soft-card rounded-[1rem] px-3 py-2 text-sm font-semibold">
                    <input
                      type="checkbox"
                      checked={item.isVisible}
                      onChange={(event) =>
                        setMenuItems((prev) =>
                          prev.map((current) =>
                            current.id === item.id ?
                               { ...current, isVisible: event.target.checked }
                              : current,
                          ),
                        )
                      }
                    />
                    Görünür
                  </label>
                </div>
              ))
            ) : (
              <EmptyState text="Menü aramasına uygun öğe bulunamadı." />
            )}
          </div>
        </section>
      ) : null}

      {activeTab === "branches" ? (
        <section className={sectionClass}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-xl font-bold">Branş Yönetimi</h2>
            <div className="flex flex-wrap gap-2">
              <Button variant="ghost" size="sm" onClick={() => setEditingBranch(emptyBranch())}>
                + Yeni Branş
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() =>
                  setAdvancedMode((prev) => ({ ...prev, branches: !prev.branches }))
                }
              >
                {advancedMode.branches ? "GUI Moda Dön" : "Advanced JSON"}
              </Button>
            </div>
          </div>

          {advancedMode.branches ? (
            <JsonCrudPanel
              title="Branş JSON"
              value={branchesJson}
              onChange={setBranchesJson}
              onSave={() =>
                runTask(async () => {
                  for (const item of JSON.parse(branchesJson) as unknown[]) {
                    await sendJson("/api/admin/branches", "POST", item);
                  }
                  await refresh();
                }, "Branş verileri kaydedildi.")
              }
            />
          ) : (
            <div className="grid gap-4 xl:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
              <div className="grid gap-3">
                <div className="flex flex-wrap gap-2">
                  <SearchInput
                    value={branchQuery}
                    onChange={handleBranchQueryChange}
                    placeholder="Branş ara..."
                  />
                  <select
                    className={fieldClass}
                    value={branchStatusFilter}
                    onChange={(event) =>
                      handleBranchFilterChange(event.target.value as PageFilter)
                    }
                  >
                    <option value="ALL">Tüm Durumlar</option>
                    {PUBLISH_STATUSES.map((status) => (
                      <option key={status} value={status}>
                        {statusLabel(status)}
                      </option>
                    ))}
                  </select>
                </div>
                <div className={tableShellClass}>
                  <table className={tableClass}>
                    <thead>
                      <tr>
                        <th>Branş</th>
                  <th>Sıra</th>
                        <th>Slug</th>
                        <th>Durum</th>
                        <th>Plan</th>
                      </tr>
                    </thead>
                    <tbody>
                      {pagedBranches.items.length ? (
                        pagedBranches.items.map((item) => (
                          <tr
                            key={item.id}
                            className={cn(
                              "cursor-pointer",
                              editingBranch.id === item.id && "bg-[var(--surface-soft)]/70",
                            )}
                            onClick={() => setEditingBranch(item)}
                          >
                            <td className="font-medium">{item.name}</td>
                            <td>{item.slug}</td>
                            <td>
                              <StatusPill status={item.status as PublishStatus} />
                            </td>
                            <td>{formatDateTimeLocal(item.scheduledPublishAt)}</td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan={4} className="text-center text-sm text-[var(--muted)]">
                            Branş sonucu bulunamadı.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
                <PaginationControls
                  page={pagedBranches.page}
                  totalPages={pagedBranches.totalPages}
                  onChange={setBranchesPage}
                />
              </div>

              <div className="admin-soft-card grid gap-3 rounded-[1.4rem] p-4">
                <h3 className="text-lg font-semibold">Branş Düzenleyici</h3>
                <Input
                  label="Branş Adı"
                  value={editingBranch.name}
                  onChange={(name) => setEditingBranch({ ...editingBranch, name })}
                />
                <Input
                  label="Slug"
                  value={editingBranch.slug}
                  onChange={(slug) => setEditingBranch({ ...editingBranch, slug: slugify(slug) })}
                />
                <StatusSelect
                  value={editingBranch.status}
                  onChange={(status) => setEditingBranch({ ...editingBranch, status })}
                />
                <DateTimeInput
                  label="Planlı Yayın"
                  value={editingBranch.scheduledPublishAt}
                  onChange={(scheduledPublishAt) =>
                    setEditingBranch({ ...editingBranch, scheduledPublishAt })
                  }
                />
                <TextArea
                  label="Tanıtım"
                  value={editingBranch.intro ?? ""}
                  onChange={(intro) => setEditingBranch({ ...editingBranch, intro })}
                />
                <Input
                  label="Kapak URL"
                  value={editingBranch.coverUrl ?? ""}
                  onChange={(coverUrl) => setEditingBranch({ ...editingBranch, coverUrl })}
                />
                <div className="grid gap-2">
                  <div className="flex items-center justify-between gap-2">
                    <label className="text-sm font-semibold">Antrenörler</label>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() =>
                        setEditingBranch((prev) => ({
                          ...prev,
                          coaches: [
                            ...prev.coaches,
                            {
                              id: `local-${crypto.randomUUID()}`,
                              branchId: prev.id || "",
                              name: "",
                              title: "",
                              bio: "",
                              photoUrl: "",
                              order: prev.coaches.length,
                            },
                          ],
                        }))
                      }
                    >
                      + Antrenör Ekle
                    </Button>
                  </div>
                  <div className="grid gap-2">
                    {editingBranch.coaches.length ? (
                      editingBranch.coaches.map((coach, index) => (
                        <div
                          key={coach.id}
                          className="admin-soft-card grid gap-2 rounded-[1.15rem] p-3"
                        >
                          <div className="grid gap-2 md:grid-cols-2">
                            <Input
                              label={`Antrenör ${index + 1} İsim`}
                              value={coach.name}
                              onChange={(name) =>
                                setEditingBranch((prev) => ({
                                  ...prev,
                                  coaches: prev.coaches.map((item, itemIndex) =>
                                    itemIndex === index ? { ...item, name } : item,
                                  ),
                                }))
                              }
                            />
                            <Input
                              label="Unvan"
                              value={coach.title ?? ""}
                              onChange={(title) =>
                                setEditingBranch((prev) => ({
                                  ...prev,
                                  coaches: prev.coaches.map((item, itemIndex) =>
                                    itemIndex === index ? { ...item, title } : item,
                                  ),
                                }))
                              }
                            />
                          </div>
                          <Input
                            label="Fotograf URL"
                            value={coach.photoUrl ?? ""}
                            onChange={(photoUrl) =>
                              setEditingBranch((prev) => ({
                                ...prev,
                                coaches: prev.coaches.map((item, itemIndex) =>
                                  itemIndex === index ? { ...item, photoUrl } : item,
                                ),
                              }))
                            }
                          />
                          <TextArea
                            label="Biyografi"
                            value={coach.bio ?? ""}
                            onChange={(bio) =>
                              setEditingBranch((prev) => ({
                                ...prev,
                                coaches: prev.coaches.map((item, itemIndex) =>
                                  itemIndex === index ? { ...item, bio } : item,
                                ),
                              }))
                            }
                          />
                          <Button
                            variant="danger"
                            size="sm"
                            className="w-fit"
                            onClick={() =>
                              setEditingBranch((prev) => ({
                                ...prev,
                                coaches: prev.coaches.filter((_, itemIndex) => itemIndex !== index),
                              }))
                            }
                          >
                            Antrenörü Kaldır
                          </Button>
                        </div>
                      ))
                    ) : (
                      <EmptyState text="Antrenör kaydı henüz yok." />
                    )}
                  </div>
                </div>

                <div className="grid gap-2">
                  <div className="flex items-center justify-between gap-2">
                    <label className="text-sm font-semibold">Program</label>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() =>
                        setEditingBranch((prev) => ({
                          ...prev,
                          scheduleItems: [
                            ...prev.scheduleItems,
                            {
                              id: `local-${crypto.randomUUID()}`,
                              branchId: prev.id || "",
                              dayLabel: "Pazartesi",
                              startTime: "18:00",
                              endTime: "19:00",
                              location: "",
                              note: "",
                              order: prev.scheduleItems.length,
                            },
                          ],
                        }))
                      }
                    >
                      + Seans Ekle
                    </Button>
                  </div>
                  <div className="grid gap-2">
                    {editingBranch.scheduleItems.length ? (
                      editingBranch.scheduleItems.map((schedule, index) => (
                        <div
                          key={schedule.id}
                          className="admin-soft-card grid gap-2 rounded-[1.15rem] p-3"
                        >
                          <div className="grid gap-2 md:grid-cols-3">
                            <Input
                              label="Gun"
                              value={schedule.dayLabel}
                              onChange={(dayLabel) =>
                                setEditingBranch((prev) => ({
                                  ...prev,
                                  scheduleItems: prev.scheduleItems.map((item, itemIndex) =>
                                    itemIndex === index ? { ...item, dayLabel } : item,
                                  ),
                                }))
                              }
                            />
                            <Input
                              label="Baslangic"
                              value={schedule.startTime}
                              onChange={(startTime) =>
                                setEditingBranch((prev) => ({
                                  ...prev,
                                  scheduleItems: prev.scheduleItems.map((item, itemIndex) =>
                                    itemIndex === index ? { ...item, startTime } : item,
                                  ),
                                }))
                              }
                            />
                            <Input
                              label="Bitis"
                              value={schedule.endTime}
                              onChange={(endTime) =>
                                setEditingBranch((prev) => ({
                                  ...prev,
                                  scheduleItems: prev.scheduleItems.map((item, itemIndex) =>
                                    itemIndex === index ? { ...item, endTime } : item,
                                  ),
                                }))
                              }
                            />
                          </div>
                          <Input
                            label="Konum"
                            value={schedule.location ?? ""}
                            onChange={(location) =>
                              setEditingBranch((prev) => ({
                                ...prev,
                                scheduleItems: prev.scheduleItems.map((item, itemIndex) =>
                                  itemIndex === index ? { ...item, location } : item,
                                ),
                              }))
                            }
                          />
                          <TextArea
                            label="Not"
                            value={schedule.note ?? ""}
                            onChange={(note) =>
                              setEditingBranch((prev) => ({
                                ...prev,
                                scheduleItems: prev.scheduleItems.map((item, itemIndex) =>
                                  itemIndex === index ? { ...item, note } : item,
                                ),
                              }))
                            }
                          />
                          <Button
                            variant="danger"
                            size="sm"
                            className="w-fit"
                            onClick={() =>
                              setEditingBranch((prev) => ({
                                ...prev,
                                scheduleItems: prev.scheduleItems.filter(
                                  (_, itemIndex) => itemIndex !== index,
                                ),
                              }))
                            }
                          >
                            Seansi Kaldır
                          </Button>
                        </div>
                      ))
                    ) : (
                      <EmptyState text="Program kaydı henüz yok." />
                    )}
                  </div>
                </div>

                <div className="grid gap-2">
                  <div className="flex items-center justify-between gap-2">
                    <label className="text-sm font-semibold">Branş Galerisi</label>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() =>
                        setEditingBranch((prev) => ({
                          ...prev,
                          galleryImages: [
                            ...prev.galleryImages,
                            {
                              id: `local-${crypto.randomUUID()}`,
                              albumId: null,
                              branchId: prev.id || "",
                              title: "",
                              url: "",
                              alt: "",
                              caption: "",
                              order: prev.galleryImages.length,
                              status: "PUBLISHED",
                              createdAt: new Date(),
                            },
                          ],
                        }))
                      }
                    >
                      + Görsel Ekle
                    </Button>
                  </div>
                  <div className="grid gap-2">
                    {editingBranch.galleryImages.length ? (
                      editingBranch.galleryImages.map((image, index) => (
                        <div
                          key={image.id}
                          className="admin-soft-card grid gap-2 rounded-[1.15rem] p-3"
                        >
                          <div className="grid gap-2 md:grid-cols-2">
                            <Input
                              label="Başlık"
                              value={image.title ?? ""}
                              onChange={(title) =>
                                setEditingBranch((prev) => ({
                                  ...prev,
                                  galleryImages: prev.galleryImages.map((item, itemIndex) =>
                                    itemIndex === index ? { ...item, title } : item,
                                  ),
                                }))
                              }
                            />
                            <label className="grid gap-1">
                              <span className="text-sm font-semibold">Durum</span>
                              <select
                                className={fieldClass}
                                value={image.status}
                                onChange={(event) =>
                                  setEditingBranch((prev) => ({
                                    ...prev,
                                    galleryImages: prev.galleryImages.map((item, itemIndex) =>
                                      itemIndex === index ?
                                         {
                                            ...item,
                                            status:
                                              event.target.value === "DRAFT" ?
                                                 "DRAFT"
                                                : "PUBLISHED",
                                          }
                                        : item,
                                    ),
                                  }))
                                }
                              >
                                <option value="PUBLISHED">Yayında</option>
                                <option value="DRAFT">Taslak</option>
                              </select>
                            </label>
                          </div>
                          <Input
                            label="Görsel URL"
                            value={image.url}
                            onChange={(url) =>
                              setEditingBranch((prev) => ({
                                ...prev,
                                galleryImages: prev.galleryImages.map((item, itemIndex) =>
                                  itemIndex === index ? { ...item, url } : item,
                                ),
                              }))
                            }
                          />
                          <Input
                            label="Alt Metin"
                            value={image.alt ?? ""}
                            onChange={(alt) =>
                              setEditingBranch((prev) => ({
                                ...prev,
                                galleryImages: prev.galleryImages.map((item, itemIndex) =>
                                  itemIndex === index ? { ...item, alt } : item,
                                ),
                              }))
                            }
                          />
                          <TextArea
                            label="Açıklama"
                            value={image.caption ?? ""}
                            onChange={(caption) =>
                              setEditingBranch((prev) => ({
                                ...prev,
                                galleryImages: prev.galleryImages.map((item, itemIndex) =>
                                  itemIndex === index ? { ...item, caption } : item,
                                ),
                              }))
                            }
                          />
                          <Button
                            variant="danger"
                            size="sm"
                            className="w-fit"
                            onClick={() =>
                              setEditingBranch((prev) => ({
                                ...prev,
                                galleryImages: prev.galleryImages.filter(
                                  (_, itemIndex) => itemIndex !== index,
                                ),
                              }))
                            }
                          >
                            Görseli Kaldır
                          </Button>
                        </div>
                      ))
                    ) : (
                      <EmptyState text="Branş galerisi henüz boş." />
                    )}
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button onClick={() => saveBranch()}>Kaydet</Button>
                  {editingBranch.id ? (
                    <Button
                      variant="danger"
                      onClick={() =>
                        runTask(async () => {
                          await sendJson(`/api/admin/branches/${editingBranch.id}`, "DELETE");
                          setEditingBranch(emptyBranch());
                          await refresh();
                        }, "Branş silindi.")
                      }
                    >
                      Sil
                    </Button>
                  ) : null}
                </div>
                <WorkflowPanel
                  target={{
                    contentType: "BRANCH",
                    contentId: editingBranch.id,
                    status: normalizePublishStatus(editingBranch.status),
                    scheduledPublishAt: editingBranch.scheduledPublishAt,
                    publishedAt: editingBranch.publishedAt,
                    revisionKey: `${editingBranch.id}:${new Date(editingBranch.updatedAt).toISOString()}`,
                  }}
                  revisions={workflowTarget?.contentType === "BRANCH" ? revisionItems : []}
                  isLoading={revisionLoading && workflowTarget?.contentType === "BRANCH"}
                  onAction={(status) => applyWorkflowStatus("BRANCH", status)}
                  onRollback={rollbackRevision}
                  onRefresh={() => void refreshRevisions()}
                />
              </div>
            </div>
          )}
        </section>
      ) : null}

      {activeTab === "announcements" ? (
        <section className={sectionClass}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-xl font-bold">Duyuru Yönetimi</h2>
            <div className="flex flex-wrap gap-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setEditingAnnouncement(emptyAnnouncement())}
              >
                + Yeni Duyuru
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() =>
                  setAdvancedMode((prev) => ({ ...prev, announcements: !prev.announcements }))
                }
              >
                {advancedMode.announcements ? "GUI Moda Dön" : "Advanced JSON"}
              </Button>
            </div>
          </div>

          {advancedMode.announcements ? (
            <JsonCrudPanel
              title="Duyuru JSON"
              value={announcementsJson}
              onChange={setAnnouncementsJson}
              onSave={() =>
                runTask(async () => {
                  for (const item of JSON.parse(announcementsJson) as unknown[]) {
                    await sendJson("/api/admin/announcements", "POST", item);
                  }
                  await refresh();
                }, "Duyurular kaydedildi.")
              }
            />
          ) : (
            <div className="grid gap-4 xl:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
              <div className="grid gap-3">
                <div className="flex flex-wrap gap-2">
                  <SearchInput
                    value={announcementQuery}
                    onChange={handleAnnouncementQueryChange}
                    placeholder="Duyuru ara..."
                  />
                  <select
                    className={fieldClass}
                    value={announcementStatusFilter}
                    onChange={(event) =>
                      handleAnnouncementFilterChange(event.target.value as PageFilter)
                    }
                  >
                    <option value="ALL">Tüm Durumlar</option>
                    {PUBLISH_STATUSES.map((status) => (
                      <option key={status} value={status}>
                        {statusLabel(status)}
                      </option>
                    ))}
                  </select>
                </div>
                <div className={tableShellClass}>
                  <table className={tableClass}>
                    <thead>
                      <tr>
                        <th>Duyuru</th>
                        <th>Slug</th>
                        <th>Durum</th>
                        <th>Plan</th>
                        <th>Yayın</th>
                      </tr>
                    </thead>
                    <tbody>
                      {pagedAnnouncements.items.length ? (
                        pagedAnnouncements.items.map((item) => (
                          <tr
                            key={item.id}
                            className={cn(
                              "cursor-pointer",
                              editingAnnouncement.id === item.id && "bg-[var(--surface-soft)]/70",
                            )}
                            onClick={() => setEditingAnnouncement(item)}
                          >
                            <td className="font-medium">{item.title}</td>
                            <td>{item.slug}</td>
                            <td>
                              <StatusPill status={item.status as PublishStatus} />
                            </td>
                            <td>{formatDateTimeLocal(item.scheduledPublishAt)}</td>
                            <td>{item.publishedAt ? formatDate(item.publishedAt) : "-"}</td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan={5} className="text-center text-sm text-[var(--muted)]">
                            Duyuru sonucu bulunamadı.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
                <PaginationControls
                  page={pagedAnnouncements.page}
                  totalPages={pagedAnnouncements.totalPages}
                  onChange={setAnnouncementsPage}
                />
              </div>
              <div className="admin-soft-card grid gap-3 rounded-[1.4rem] p-4">
                <h3 className="text-lg font-semibold">Duyuru Düzenleyici</h3>
                <Input
                  label="Başlık"
                  value={editingAnnouncement.title}
                  onChange={(title) => setEditingAnnouncement({ ...editingAnnouncement, title })}
                />
                <Input
                  label="Slug"
                  value={editingAnnouncement.slug}
                  onChange={(slug) =>
                    setEditingAnnouncement({ ...editingAnnouncement, slug: slugify(slug) })
                  }
                />
                <TextArea
                  label="Özet"
                  value={editingAnnouncement.excerpt ?? ""}
                  onChange={(excerpt) =>
                    setEditingAnnouncement({ ...editingAnnouncement, excerpt })
                  }
                />
                <Input
                  label="Kapak URL"
                  value={editingAnnouncement.coverUrl ?? ""}
                  onChange={(coverUrl) =>
                    setEditingAnnouncement({ ...editingAnnouncement, coverUrl })
                  }
                />
                <StatusSelect
                  value={editingAnnouncement.status}
                  onChange={(status) => setEditingAnnouncement({ ...editingAnnouncement, status })}
                />
                <DateTimeInput
                  label="Planlı Yayın"
                  value={editingAnnouncement.scheduledPublishAt}
                  onChange={(scheduledPublishAt) =>
                    setEditingAnnouncement({ ...editingAnnouncement, scheduledPublishAt })
                  }
                />
                <RichTextEditor
                  value={editingAnnouncement.content}
                  onChange={(content: string) => setEditingAnnouncement({ ...editingAnnouncement, content })}
                />
                <div className="flex flex-wrap gap-2">
                  <Button onClick={() => saveAnnouncement()}>Kaydet</Button>
                  {editingAnnouncement.id ? (
                    <Button
                      variant="danger"
                      onClick={() =>
                        runTask(async () => {
                          await sendJson(
                            `/api/admin/announcements/${editingAnnouncement.id}`,
                            "DELETE",
                          );
                          setEditingAnnouncement(emptyAnnouncement());
                          await refresh();
                        }, "Duyuru silindi.")
                      }
                    >
                      Sil
                    </Button>
                  ) : null}
                </div>
                <WorkflowPanel
                  target={{
                    contentType: "ANNOUNCEMENT",
                    contentId: editingAnnouncement.id,
                    status: normalizePublishStatus(editingAnnouncement.status),
                    scheduledPublishAt: editingAnnouncement.scheduledPublishAt,
                    publishedAt: editingAnnouncement.publishedAt,
                    revisionKey: `${editingAnnouncement.id}:${new Date(editingAnnouncement.updatedAt).toISOString()}`,
                  }}
                  revisions={workflowTarget?.contentType === "ANNOUNCEMENT" ? revisionItems : []}
                  isLoading={revisionLoading && workflowTarget?.contentType === "ANNOUNCEMENT"}
                  onAction={(status) => applyWorkflowStatus("ANNOUNCEMENT", status)}
                  onRollback={rollbackRevision}
                  onRefresh={() => void refreshRevisions()}
                />
              </div>
            </div>
          )}
        </section>
      ) : null}

      {activeTab === "events" ? (
        <section className={sectionClass}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-xl font-bold">Etkinlik Yönetimi</h2>
            <div className="flex flex-wrap gap-2">
              <Button variant="ghost" size="sm" onClick={() => setEditingEvent(emptyEvent())}>
                + Yeni Etkinlik
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setAdvancedMode((prev) => ({ ...prev, events: !prev.events }))}
              >
                {advancedMode.events ? "GUI Moda Dön" : "Advanced JSON"}
              </Button>
            </div>
          </div>

          {advancedMode.events ? (
            <JsonCrudPanel
              title="Etkinlik JSON"
              value={eventsJson}
              onChange={setEventsJson}
              onSave={() =>
                runTask(async () => {
                  for (const item of JSON.parse(eventsJson) as unknown[]) {
                    await sendJson("/api/admin/events", "POST", item);
                  }
                  await refresh();
                }, "Etkinlik kayıtları güncellendi.")
              }
            />
          ) : (
            <div className="grid gap-4 xl:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
              <div className="grid gap-3">
                <div className="flex flex-wrap gap-2">
                  <SearchInput
                    value={eventQuery}
                    onChange={handleEventQueryChange}
                    placeholder="Etkinlik ara..."
                  />
                  <select
                    className={fieldClass}
                    value={eventStatusFilter}
                    onChange={(event) => handleEventFilterChange(event.target.value as PageFilter)}
                  >
                    <option value="ALL">Tüm Durumlar</option>
                    {PUBLISH_STATUSES.map((status) => (
                      <option key={status} value={status}>
                        {statusLabel(status)}
                      </option>
                    ))}
                  </select>
                </div>
                <div className={tableShellClass}>
                  <table className={tableClass}>
                    <thead>
                      <tr>
                        <th>Etkinlik</th>
                        <th>Tarih</th>
                        <th>Durum</th>
                        <th>Plan</th>
                      </tr>
                    </thead>
                    <tbody>
                      {pagedEvents.items.length ? (
                        pagedEvents.items.map((item) => (
                          <tr
                            key={item.id}
                            className={cn(
                              "cursor-pointer",
                              editingEvent.id === item.id && "bg-[var(--surface-soft)]/70",
                            )}
                            onClick={() => setEditingEvent(item)}
                          >
                            <td className="font-medium">{item.title}</td>
                            <td>{formatDate(item.eventDate)}</td>
                            <td>
                              <StatusPill status={item.status as PublishStatus} />
                            </td>
                            <td>{formatDateTimeLocal(item.scheduledPublishAt)}</td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan={4} className="text-center text-sm text-[var(--muted)]">
                            Etkinlik sonucu bulunamadı.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
                <PaginationControls
                  page={pagedEvents.page}
                  totalPages={pagedEvents.totalPages}
                  onChange={setEventsPage}
                />
              </div>

              <div className="admin-soft-card grid gap-3 rounded-[1.4rem] p-4">
                <h3 className="text-lg font-semibold">Etkinlik Düzenleyici</h3>
                <Input
                  label="Başlık"
                  value={editingEvent.title}
                  onChange={(title) => setEditingEvent({ ...editingEvent, title })}
                />
                <Input
                  label="Slug"
                  value={editingEvent.slug}
                  onChange={(slug) => setEditingEvent({ ...editingEvent, slug: slugify(slug) })}
                />
                <TextArea
                  label="Özet"
                  value={editingEvent.excerpt ?? ""}
                  onChange={(excerpt) => setEditingEvent({ ...editingEvent, excerpt })}
                />
                <Input
                  label="Kapak URL"
                  value={editingEvent.coverUrl ?? ""}
                  onChange={(coverUrl) => setEditingEvent({ ...editingEvent, coverUrl })}
                />
                <DateTimeInput
                  label="Etkinlik Tarihi"
                  value={editingEvent.eventDate}
                  onChange={(eventDate) =>
                    setEditingEvent({ ...editingEvent, eventDate: eventDate ?? new Date() })
                  }
                />
                <Input
                  label="Konum"
                  value={editingEvent.location ?? ""}
                  onChange={(location) => setEditingEvent({ ...editingEvent, location })}
                />
                <Input
                  label="Kayıt URL"
                  value={editingEvent.registrationUrl ?? ""}
                  onChange={(registrationUrl) => setEditingEvent({ ...editingEvent, registrationUrl })}
                />
                <StatusSelect
                  value={editingEvent.status}
                  onChange={(status) => setEditingEvent({ ...editingEvent, status })}
                />
                <DateTimeInput
                  label="Planlı Yayın"
                  value={editingEvent.scheduledPublishAt}
                  onChange={(scheduledPublishAt) =>
                    setEditingEvent({ ...editingEvent, scheduledPublishAt })
                  }
                />
                <RichTextEditor
                  value={editingEvent.content}
                  onChange={(content: string) => setEditingEvent({ ...editingEvent, content })}
                />
                <div className="flex flex-wrap gap-2">
                  <Button onClick={() => saveEvent()}>Kaydet</Button>
                  {editingEvent.id ? (
                    <Button
                      variant="danger"
                      onClick={() =>
                        runTask(async () => {
                          await sendJson(`/api/admin/events/${editingEvent.id}`, "DELETE");
                          setEditingEvent(emptyEvent());
                          await refresh();
                        }, "Etkinlik silindi.")
                      }
                    >
                      Sil
                    </Button>
                  ) : null}
                </div>
                <WorkflowPanel
                  target={{
                    contentType: "EVENT",
                    contentId: editingEvent.id,
                    status: normalizePublishStatus(editingEvent.status),
                    scheduledPublishAt: editingEvent.scheduledPublishAt,
                    publishedAt: editingEvent.publishedAt,
                    revisionKey: `${editingEvent.id}:${new Date(editingEvent.updatedAt).toISOString()}`,
                  }}
                  revisions={workflowTarget?.contentType === "EVENT" ? revisionItems : []}
                  isLoading={revisionLoading && workflowTarget?.contentType === "EVENT"}
                  onAction={(status) => applyWorkflowStatus("EVENT", status)}
                  onRollback={rollbackRevision}
                  onRefresh={() => void refreshRevisions()}
                />
              </div>
            </div>
          )}
        </section>
      ) : null}

      {activeTab === "achievements" ? (
        <section className={sectionClass}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-xl font-bold">Başarı Yönetimi</h2>
            <div className="flex flex-wrap gap-2">
              <Button variant="ghost" size="sm" onClick={() => setEditingAchievement(emptyAchievement())}>
                + Yeni Başarı
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setAdvancedMode((prev) => ({ ...prev, achievements: !prev.achievements }))}
              >
                {advancedMode.achievements ? "GUI Moda Dön" : "Advanced JSON"}
              </Button>
            </div>
          </div>

          {advancedMode.achievements ? (
            <JsonCrudPanel
              title="Başarı JSON"
              value={achievementsJson}
              onChange={setAchievementsJson}
              onSave={() =>
                runTask(async () => {
                  for (const item of JSON.parse(achievementsJson) as unknown[]) {
                    await sendJson("/api/admin/achievements", "POST", item);
                  }
                  await refresh();
                }, "Başarı kayıtları güncellendi.")
              }
            />
          ) : (
            <div className="grid gap-4 xl:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
              <div className="grid gap-3">
                <div className="flex flex-wrap gap-2">
                  <SearchInput
                    value={achievementQuery}
                    onChange={handleAchievementQueryChange}
                    placeholder="Başarı ara..."
                  />
                  <select
                    className={fieldClass}
                    value={achievementStatusFilter}
                    onChange={(event) => handleAchievementFilterChange(event.target.value as PageFilter)}
                  >
                    <option value="ALL">Tüm Durumlar</option>
                    {PUBLISH_STATUSES.map((status) => (
                      <option key={status} value={status}>
                        {statusLabel(status)}
                      </option>
                    ))}
                  </select>
                </div>
                <div className={tableShellClass}>
                  <table className={tableClass}>
                    <thead>
                      <tr>
                        <th>Başlık</th>
                        <th>Kategori</th>
                        <th>Durum</th>
                        <th>Plan</th>
                      </tr>
                    </thead>
                    <tbody>
                      {pagedAchievements.items.length ? (
                        pagedAchievements.items.map((item) => (
                          <tr
                            key={item.id}
                            className={cn(
                              "cursor-pointer",
                              editingAchievement.id === item.id && "bg-[var(--surface-soft)]/70",
                            )}
                            onClick={() => setEditingAchievement(item)}
                          >
                            <td className="font-medium">{item.title}</td>
                            <td>{item.category || "-"}</td>
                            <td>
                              <StatusPill status={item.status as PublishStatus} />
                            </td>
                            <td>{formatDateTimeLocal(item.scheduledPublishAt)}</td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan={4} className="text-center text-sm text-[var(--muted)]">
                            Başarı sonucu bulunamadı.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
                <PaginationControls
                  page={pagedAchievements.page}
                  totalPages={pagedAchievements.totalPages}
                  onChange={setAchievementsPage}
                />
              </div>

              <div className="admin-soft-card grid gap-3 rounded-[1.4rem] p-4">
                <h3 className="text-lg font-semibold">Başarı Düzenleyici</h3>
                <Input
                  label="Başlık"
                  value={editingAchievement.title}
                  onChange={(title) => setEditingAchievement({ ...editingAchievement, title })}
                />
                <Input
                  label="Slug"
                  value={editingAchievement.slug}
                  onChange={(slug) =>
                    setEditingAchievement({ ...editingAchievement, slug: slugify(slug) })
                  }
                />
                <TextArea
                  label="Özet"
                  value={editingAchievement.excerpt ?? ""}
                  onChange={(excerpt) => setEditingAchievement({ ...editingAchievement, excerpt })}
                />
                <Input
                  label="Kapak URL"
                  value={editingAchievement.coverUrl ?? ""}
                  onChange={(coverUrl) =>
                    setEditingAchievement({ ...editingAchievement, coverUrl })
                  }
                />
                <DateTimeInput
                  label="Başarı Tarihi"
                  value={editingAchievement.achievementDate}
                  onChange={(achievementDate) =>
                    setEditingAchievement({ ...editingAchievement, achievementDate })
                  }
                />
                <Input
                  label="Kategori"
                  value={editingAchievement.category ?? ""}
                  onChange={(category) => setEditingAchievement({ ...editingAchievement, category })}
                />
                <Input
                  label="Sporcu / Takım"
                  value={editingAchievement.athleteOrTeam ?? ""}
                  onChange={(athleteOrTeam) =>
                    setEditingAchievement({ ...editingAchievement, athleteOrTeam })
                  }
                />
                <StatusSelect
                  value={editingAchievement.status}
                  onChange={(status) => setEditingAchievement({ ...editingAchievement, status })}
                />
                <DateTimeInput
                  label="Planlı Yayın"
                  value={editingAchievement.scheduledPublishAt}
                  onChange={(scheduledPublishAt) =>
                    setEditingAchievement({ ...editingAchievement, scheduledPublishAt })
                  }
                />
                <RichTextEditor
                  value={editingAchievement.content}
                  onChange={(content: string) =>
                    setEditingAchievement({ ...editingAchievement, content })
                  }
                />
                <div className="flex flex-wrap gap-2">
                  <Button onClick={() => saveAchievement()}>Kaydet</Button>
                  {editingAchievement.id ? (
                    <Button
                      variant="danger"
                      onClick={() =>
                        runTask(async () => {
                          await sendJson(`/api/admin/achievements/${editingAchievement.id}`, "DELETE");
                          setEditingAchievement(emptyAchievement());
                          await refresh();
                        }, "Başarı kaydı silindi.")
                      }
                    >
                      Sil
                    </Button>
                  ) : null}
                </div>
                <WorkflowPanel
                  target={{
                    contentType: "ACHIEVEMENT",
                    contentId: editingAchievement.id,
                    status: normalizePublishStatus(editingAchievement.status),
                    scheduledPublishAt: editingAchievement.scheduledPublishAt,
                    publishedAt: editingAchievement.publishedAt,
                    revisionKey: `${editingAchievement.id}:${new Date(editingAchievement.updatedAt).toISOString()}`,
                  }}
                  revisions={workflowTarget?.contentType === "ACHIEVEMENT" ? revisionItems : []}
                  isLoading={revisionLoading && workflowTarget?.contentType === "ACHIEVEMENT"}
                  onAction={(status) => applyWorkflowStatus("ACHIEVEMENT", status)}
                  onRollback={rollbackRevision}
                  onRefresh={() => void refreshRevisions()}
                />
              </div>
            </div>
          )}
        </section>
      ) : null}

      {activeTab === "trialApplications" ? (
        <section className={sectionClass}>
          <h2 className="text-xl font-bold">Ön Kayıt Başvuruları</h2>
          <div className="flex flex-wrap gap-2">
            <SearchInput
              value={trialQuery}
              onChange={handleTrialQueryChange}
              placeholder="Başvuru ara..."
            />
            <select
              className={fieldClass}
              value={trialFilter}
              onChange={(event) => handleTrialFilterChange(event.target.value as TrialFilter)}
            >
              <option value="ALL">Tüm Durumlar</option>
              {TRIAL_APPLICATION_STATUSES.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </div>
          <div className={tableShellClass}>
            <table className={tableClass}>
              <thead>
                <tr>
                  <th>Başvuran</th>
                  <th>Branş</th>
                  <th>Sıra</th>
                  <th>Telefon</th>
                  <th>Doğum Yılı</th>
                  <th>Durum</th>
                  <th>İşlem</th>
                </tr>
              </thead>
              <tbody>
                {pagedTrials.items.length ? (
                  pagedTrials.items.map((item) => (
                    <tr key={item.id}>
                      <td>
                        <p className="font-medium">{item.fullName}</p>
                        <p className="text-xs text-[var(--muted)]">Veli: {item.guardianName}</p>
                      </td>
                      <td>{item.branchInterest}</td>
                      <td>{item.queuePosition ?? "-"}</td>
                      <td>{item.phone}</td>
                      <td>{item.birthYear}</td>
                      <td>{item.status}</td>
                      <td>
                        <div className="flex flex-wrap gap-1">
                          {TRIAL_APPLICATION_STATUSES.map((status) => (
                            <Button
                              key={`${item.id}-${status}`}
                              variant={item.status === status ? "primary" : "ghost"}
                              size="sm"
                              onClick={() =>
                                runTask(async () => {
                                  await sendJson("/api/admin/trial-applications", "PUT", {
                                    id: item.id,
                                    status,
                                  });
                                  await refresh();
                                }, "Ön kayıt durumu güncellendi.")
                              }
                            >
                              {status}
                            </Button>
                          ))}
                          {item.status === "WAITLIST" ? (
                            <Button
                              variant="accent"
                              size="sm"
                              onClick={() =>
                                runTask(async () => {
                                  await sendJson("/api/admin/trial-applications/promote", "POST", {
                                    id: item.id,
                                  });
                                  await refresh();
                                }, "Bekleme listesinden terfi edildi.")
                              }
                            >
                              Sıradan Al
                            </Button>
                          ) : null}
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={7} className="text-center text-sm text-[var(--muted)]">
                      Başvuru sonucu bulunamadı.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          <PaginationControls
            page={pagedTrials.page}
            totalPages={pagedTrials.totalPages}
            onChange={setTrialPage}
          />
        </section>
      ) : null}

      {activeTab === "gallery" ? (
        <section className={sectionClass}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-xl font-bold">Galeri Yönetimi</h2>
            <div className="flex flex-wrap gap-2">
              <Button variant="ghost" size="sm" onClick={() => setEditingAlbum(emptyAlbum())}>
                + Yeni Albüm
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setAdvancedMode((prev) => ({ ...prev, gallery: !prev.gallery }))}
              >
                {advancedMode.gallery ? "GUI Moda Dön" : "Advanced JSON"}
              </Button>
            </div>
          </div>

          {advancedMode.gallery ? (
            <JsonCrudPanel
              title="Galeri JSON"
              value={albumsJson}
              onChange={setAlbumsJson}
              onSave={() =>
                runTask(async () => {
                  for (const item of JSON.parse(albumsJson) as unknown[]) {
                    await sendJson("/api/admin/gallery/albums", "POST", item);
                  }
                  await refresh();
                }, "Albümler kaydedildi.")
              }
            />
          ) : (
            <div className="grid gap-4 xl:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
              <div className="grid gap-3">
                <div className="flex flex-wrap gap-2">
                  <SearchInput
                    value={albumQuery}
                    onChange={handleAlbumQueryChange}
                    placeholder="Albüm ara..."
                  />
                  <select
                    className={fieldClass}
                    value={albumStatusFilter}
                    onChange={(event) => handleAlbumFilterChange(event.target.value as PageFilter)}
                  >
                    <option value="ALL">Tüm Durumlar</option>
                    {PUBLISH_STATUSES.map((status) => (
                      <option key={status} value={status}>
                        {statusLabel(status)}
                      </option>
                    ))}
                  </select>
                </div>
                <div className={tableShellClass}>
                  <table className={tableClass}>
                    <thead>
                      <tr>
                        <th>Albüm</th>
                        <th>Slug</th>
                        <th>Durum</th>
                        <th>Plan</th>
                        <th>Görsel</th>
                      </tr>
                    </thead>
                    <tbody>
                      {pagedAlbums.items.length ? (
                        pagedAlbums.items.map((item) => (
                          <tr
                            key={item.id}
                            className={cn(
                              "cursor-pointer",
                              editingAlbum.id === item.id && "bg-[var(--surface-soft)]/70",
                            )}
                            onClick={() => setEditingAlbum(item)}
                          >
                            <td className="font-medium">{item.title}</td>
                            <td>{item.slug}</td>
                            <td>
                              <StatusPill status={item.status as PublishStatus} />
                            </td>
                            <td>{formatDateTimeLocal(item.scheduledPublishAt)}</td>
                            <td>{item.images.length}</td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan={5} className="text-center text-sm text-[var(--muted)]">
                            Albüm sonucu bulunamadı.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
                <PaginationControls
                  page={pagedAlbums.page}
                  totalPages={pagedAlbums.totalPages}
                  onChange={setAlbumsPage}
                />
              </div>
              <div className="admin-soft-card grid gap-3 rounded-[1.4rem] p-4">
                <h3 className="text-lg font-semibold">Albüm Düzenleyici</h3>
                <Input
                  label="Başlık"
                  value={editingAlbum.title}
                  onChange={(title) => setEditingAlbum({ ...editingAlbum, title })}
                />
                <Input
                  label="Slug"
                  value={editingAlbum.slug}
                  onChange={(slug) => setEditingAlbum({ ...editingAlbum, slug: slugify(slug) })}
                />
                <TextArea
                  label="Açıklama"
                  value={editingAlbum.description ?? ""}
                  onChange={(description) => setEditingAlbum({ ...editingAlbum, description })}
                />
                <Input
                  label="Kapak URL"
                  value={editingAlbum.coverUrl ?? ""}
                  onChange={(coverUrl) => setEditingAlbum({ ...editingAlbum, coverUrl })}
                />
                <label className="grid gap-1.5">
                  <span className="text-[0.72rem] font-extrabold uppercase tracking-[0.14em] text-[var(--muted)]">
                    Kategori
                  </span>
                  <select
                    className={fieldClass}
                    value={editingAlbum.category ?? "GENERAL"}
                    onChange={(event) =>
                      setEditingAlbum({
                        ...editingAlbum,
                        category: event.target.value as GalleryAlbumCategory,
                      })
                    }
                  >
                    {GALLERY_ALBUM_CATEGORIES.map((category) => (
                      <option key={category} value={category}>
                        {category}
                      </option>
                    ))}
                  </select>
                </label>
                <StatusSelect
                  value={editingAlbum.status}
                  onChange={(status) => setEditingAlbum({ ...editingAlbum, status })}
                />
                <DateTimeInput
                  label="Planlı Yayın"
                  value={editingAlbum.scheduledPublishAt}
                  onChange={(scheduledPublishAt) =>
                    setEditingAlbum({ ...editingAlbum, scheduledPublishAt })
                  }
                />
                <Input
                  label="Sıralama"
                  value={String(editingAlbum.order)}
                  type="number"
                  onChange={(order) =>
                    setEditingAlbum({ ...editingAlbum, order: Number(order) || 0 })
                  }
                />

                <div className="grid gap-2">
                  <div className="flex items-center justify-between gap-2">
                    <label className="text-sm font-semibold">Albüm Görselleri</label>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() =>
                        setEditingAlbum((prev) => ({
                          ...prev,
                          images: [
                            ...prev.images,
                            {
                              id: `local-${crypto.randomUUID()}`,
                              albumId: prev.id || "",
                              branchId: null,
                              title: "",
                              url: "",
                              alt: "",
                              caption: "",
                              order: prev.images.length,
                              status: "PUBLISHED",
                              createdAt: new Date(),
                            },
                          ],
                        }))
                      }
                    >
                      + Görsel Ekle
                    </Button>
                  </div>
                  <div className="grid gap-2">
                    {editingAlbum.images.length ? (
                      editingAlbum.images.map((image, index) => (
                        <div
                          key={image.id}
                          className="admin-soft-card grid gap-2 rounded-[1.15rem] p-3"
                        >
                          <div className="grid gap-2 md:grid-cols-2">
                            <Input
                              label="Başlık"
                              value={image.title ?? ""}
                              onChange={(title) =>
                                setEditingAlbum((prev) => ({
                                  ...prev,
                                  images: prev.images.map((item, itemIndex) =>
                                    itemIndex === index ? { ...item, title } : item,
                                  ),
                                }))
                              }
                            />
                            <label className="grid gap-1">
                              <span className="text-sm font-semibold">Durum</span>
                              <select
                                className={fieldClass}
                                value={image.status}
                                onChange={(event) =>
                                  setEditingAlbum((prev) => ({
                                    ...prev,
                                    images: prev.images.map((item, itemIndex) =>
                                      itemIndex === index ?
                                         {
                                            ...item,
                                            status:
                                              event.target.value === "DRAFT" ?
                                                 "DRAFT"
                                                : "PUBLISHED",
                                          }
                                        : item,
                                    ),
                                  }))
                                }
                              >
                                <option value="PUBLISHED">Yayında</option>
                                <option value="DRAFT">Taslak</option>
                              </select>
                            </label>
                          </div>
                          <Input
                            label="Görsel URL"
                            value={image.url}
                            onChange={(url) =>
                              setEditingAlbum((prev) => ({
                                ...prev,
                                images: prev.images.map((item, itemIndex) =>
                                  itemIndex === index ? { ...item, url } : item,
                                ),
                              }))
                            }
                          />
                          <Input
                            label="Alt Metin"
                            value={image.alt ?? ""}
                            onChange={(alt) =>
                              setEditingAlbum((prev) => ({
                                ...prev,
                                images: prev.images.map((item, itemIndex) =>
                                  itemIndex === index ? { ...item, alt } : item,
                                ),
                              }))
                            }
                          />
                          <TextArea
                            label="Açıklama"
                            value={image.caption ?? ""}
                            onChange={(caption) =>
                              setEditingAlbum((prev) => ({
                                ...prev,
                                images: prev.images.map((item, itemIndex) =>
                                  itemIndex === index ? { ...item, caption } : item,
                                ),
                              }))
                            }
                          />
                          <Button
                            variant="danger"
                            size="sm"
                            className="w-fit"
                            onClick={() =>
                              setEditingAlbum((prev) => ({
                                ...prev,
                                images: prev.images.filter((_, itemIndex) => itemIndex !== index),
                              }))
                            }
                          >
                            Görseli Kaldır
                          </Button>
                        </div>
                      ))
                    ) : (
                      <EmptyState text="Bu albümde henüz görsel yok." />
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  <Button onClick={() => saveAlbum()}>Kaydet</Button>
                  {editingAlbum.id ? (
                    <Button
                      variant="danger"
                      onClick={() =>
                        runTask(async () => {
                          await sendJson(`/api/admin/gallery/albums/${editingAlbum.id}`, "DELETE");
                          setEditingAlbum(emptyAlbum());
                          await refresh();
                        }, "Albüm silindi.")
                      }
                    >
                      Sil
                    </Button>
                  ) : null}
                </div>
                <WorkflowPanel
                  target={{
                    contentType: "GALLERY_ALBUM",
                    contentId: editingAlbum.id,
                    status: normalizePublishStatus(editingAlbum.status),
                    scheduledPublishAt: editingAlbum.scheduledPublishAt,
                    publishedAt: editingAlbum.publishedAt,
                    revisionKey: `${editingAlbum.id}:${new Date(editingAlbum.updatedAt).toISOString()}`,
                  }}
                  revisions={workflowTarget?.contentType === "GALLERY_ALBUM" ? revisionItems : []}
                  isLoading={revisionLoading && workflowTarget?.contentType === "GALLERY_ALBUM"}
                  onAction={(status) => applyWorkflowStatus("GALLERY_ALBUM", status)}
                  onRollback={rollbackRevision}
                  onRefresh={() => void refreshRevisions()}
                />
              </div>
            </div>
          )}
        </section>
      ) : null}

      {activeTab === "calendar" ? (
        <section className={sectionClass}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-xl font-bold">Takvim Planlama</h2>
            <Button variant="ghost" size="sm" onClick={() => runTask(refreshCalendar, "Takvim yenilendi.")}>
              Yenile
            </Button>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <QuickStat icon={CalendarClock} label="Yaklaşan" value={String(groupedCalendarItems.UPCOMING.length)} />
            <QuickStat icon={CalendarClock} label="Bugün" value={String(groupedCalendarItems.TODAY.length)} />
            <QuickStat icon={CalendarClock} label="Gecikmiş" value={String(groupedCalendarItems.OVERDUE.length)} />
          </div>

          <div className={tableShellClass}>
            <table className={tableClass}>
              <thead>
                <tr>
                  <th>İçerik</th>
                  <th>Tip</th>
                  <th>Plan</th>
                  <th>Durum</th>
                  <th>İşlem</th>
                </tr>
              </thead>
              <tbody>
                {calendarItems.length ? (
                  calendarItems.map((item) => (
                    <tr key={`${item.contentType}-${item.id}`}>
                      <td className="font-medium">{item.title}</td>
                      <td>{contentTypeLabel(item.contentType)}</td>
                      <td>{formatDate(item.scheduledPublishAt)}</td>
                      <td>
                        <div className="flex flex-wrap items-center gap-2">
                          <StatusPill status={item.status} />
                          <span className={scheduleStatePillClass(item.scheduleState)}>
                            {scheduleStateLabel(item.scheduleState)}
                          </span>
                        </div>
                      </td>
                      <td>
                        <Button variant="ghost" size="sm" onClick={() => openScheduledItem(item)}>
                          Editore Git
                        </Button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={5} className="text-center text-sm text-[var(--muted)]">
                      Planlı içerik bulunamadı.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      ) : null}

      {activeTab === "backups" ? (
        <section className={sectionClass}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-xl font-bold">Yedekleme ve Geri Yükleme</h2>
            <Button
              variant="ghost"
              size="sm"
              onClick={() =>
                runTask(async () => {
                  await sendJson("/api/admin/backups/create", "POST");
                  await refreshBackups();
                }, "Yeni yedek oluşturuldu.")
              }
            >
              Manuel Yedek Al
            </Button>
          </div>

          {isManager ? (
            <div className="grid gap-2 rounded-2xl border border-amber-200 bg-amber-50/70 p-4">
              <p className="text-sm text-amber-700">
                Geri yükleme kritik işlemdir. İki adımlı onay gerekir.
              </p>
              <div className="grid gap-2 md:grid-cols-2">
                <label className="grid gap-1">
                  <span className="text-sm font-semibold">Yedek Seç</span>
                  <select
                    className={fieldClass}
                    value={selectedBackupId}
                    onChange={(event) => setSelectedBackupId(event.target.value)}
                  >
                    <option value="">Seçiniz</option>
                    {backupSnapshots.map((snapshot) => (
                      <option key={snapshot.id} value={snapshot.id}>
                        {snapshot.id}
                      </option>
                    ))}
                  </select>
                </label>
                <Input
                  label='Onay Metni ("RESTORE")'
                  value={backupConfirmText}
                  onChange={setBackupConfirmText}
                />
              </div>
              <Button
                variant="danger"
                className="w-fit"
                disabled={!selectedBackupId || backupConfirmText.trim() !== "RESTORE"}
                onClick={() =>
                  runTask(async () => {
                    const response = await sendJson<{ ok: true; data: BackupRestoreResult }>(
                      "/api/admin/backups/restore",
                      "POST",
                      {
                        snapshotId: selectedBackupId,
                        confirmation: backupConfirmText,
                      },
                    );
                    setBackupConfirmText("");
                    setSelectedBackupId("");
                    await refreshBackups();
                    setSuccess(
                      `Restore tamamlandı: ${response.data.restoredSnapshotId} (${response.data.restoredAt})`,
                    );
                  }, "Yedek geri yüklendi.")
                }
              >
                Restore Baslat
              </Button>
            </div>
          ) : (
            <EmptyState text="Restore işlemi sadece Kulüp Yöneticisi tarafında görünür." />
          )}

          <div className={tableShellClass}>
            <table className={tableClass}>
              <thead>
                <tr>
                  <th>Snapshot</th>
                  <th>Oluşturma</th>
                  <th>Boyut</th>
                  <th>DB</th>
                  <th>Medya</th>
                </tr>
              </thead>
              <tbody>
                {backupSnapshots.length ? (
                  backupSnapshots.map((snapshot) => (
                    <tr key={snapshot.id}>
                      <td className="font-medium">{snapshot.id}</td>
                      <td>{formatDate(snapshot.createdAt)}</td>
                      <td>{formatBytes(snapshot.sizeBytes)}</td>
                      <td>{snapshot.dbFile}</td>
                      <td>{snapshot.mediaDir}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={5} className="text-center text-sm text-[var(--muted)]">
                      Yedek bulunamadı.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      ) : null}

      {activeTab === "media" ? (
        <section className={sectionClass}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-xl font-bold">Medya Kütüphanesi</h2>
            <MediaUploader onUploaded={() => runTask(refresh, "Dosya yüklendi.")} />
          </div>
          <SearchInput
            value={mediaQuery}
            onChange={handleMediaQueryChange}
            placeholder="Dosya adi veya MIME tipi ara..."
          />
          <div className={tableShellClass}>
            <table className={tableClass}>
              <thead>
                <tr>
                  <th>Dosya</th>
                  <th>Tip</th>
                  <th>Boyut</th>
                  <th>Yüklenme</th>
                  <th>İşlem</th>
                </tr>
              </thead>
              <tbody>
                {pagedMedia.items.length ? (
                  pagedMedia.items.map((asset) => (
                    <tr key={asset.id}>
                      <td className="font-medium">{asset.originalName}</td>
                      <td>{asset.mimeType}</td>
                      <td>{formatBytes(asset.size)}</td>
                      <td>{formatDate(asset.createdAt)}</td>
                      <td>
                        <div className="flex flex-wrap gap-2">
                          <a href={asset.url} target="_blank" rel="noreferrer">
                            <Button variant="ghost" size="sm">
                              Ac
                            </Button>
                          </a>
                          <Button
                            variant="danger"
                            size="sm"
                            onClick={() =>
                              runTask(async () => {
                                await sendJson(`/api/admin/media/${asset.id}`, "DELETE");
                                await refresh();
                              }, "Dosya silindi.")
                            }
                          >
                            Sil
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={5} className="text-center text-sm text-[var(--muted)]">
                      Medya sonucu bulunamadı.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          <PaginationControls
            page={pagedMedia.page}
            totalPages={pagedMedia.totalPages}
            onChange={setMediaPage}
          />
        </section>
      ) : null}

      {activeTab === "messages" ? (
        <section className={sectionClass}>
          <h2 className="text-xl font-bold">Gelen Mesajlar</h2>
          <div className="flex flex-wrap gap-2">
            <SearchInput
              value={messageQuery}
              onChange={handleMessageQueryChange}
              placeholder="İsim, e-posta veya konu ara..."
            />
            <select
              className={fieldClass}
              value={messageFilter}
              onChange={(event) =>
                handleMessageFilterChange(event.target.value as MessageFilter)
              }
            >
              <option value="ALL">Tüm Durumlar</option>
              <option value="NEW">NEW</option>
              <option value="READ">READ</option>
              <option value="ARCHIVED">ARCHIVED</option>
            </select>
          </div>

          <div className={tableShellClass}>
            <table className={tableClass}>
              <thead>
                <tr>
                  <th>Gönderen</th>
                  <th>Konu</th>
                  <th>Mesaj</th>
                  <th>Durum</th>
                  <th>İşlem</th>
                </tr>
              </thead>
              <tbody>
                {pagedMessages.items.length ? (
                  pagedMessages.items.map((message) => (
                    <tr key={message.id}>
                      <td>
                        <p className="font-medium">{message.name}</p>
                        <p className="text-xs text-[var(--muted)]">{message.email}</p>
                      </td>
                      <td>{message.subject || "-"}</td>
                      <td className="max-w-[320px]">{truncate(message.message, 110)}</td>
                      <td>
                        <MessageStatusPill status={message.status as ContactMessageStatus} />
                      </td>
                      <td>
                        <div className="flex flex-wrap gap-1">
                          {(["NEW", "READ", "ARCHIVED"] as ContactMessageStatus[]).map((status) => (
                            <Button
                              key={status}
                              variant={message.status === status ? "primary" : "ghost"}
                              size="sm"
                              onClick={() =>
                                runTask(async () => {
                                  await sendJson("/api/admin/contact-messages", "PUT", {
                                    id: message.id,
                                    status,
                                  });
                                  await refresh();
                                }, "Durum güncellendi.")
                              }
                            >
                              {status}
                            </Button>
                          ))}
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={5} className="text-center text-sm text-[var(--muted)]">
                      Mesaj sonucu bulunamadı.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          <PaginationControls
            page={pagedMessages.page}
            totalPages={pagedMessages.totalPages}
            onChange={setMessagesPage}
          />
        </section>
      ) : null}

      {activeTab === "users" && isManager ? (
        <section className={sectionClass}>
          <h2 className="text-xl font-bold">Kullanıcı Yönetimi</h2>

          <div className="admin-soft-card grid gap-3 rounded-[1.4rem] p-4 md:grid-cols-2">
            <Input
              label="Ad Soyad"
              value={newUser.name}
              onChange={(name) => setNewUser({ ...newUser, name })}
            />
            <Input
              label="E-posta"
              type="email"
              value={newUser.email}
              onChange={(email) => setNewUser({ ...newUser, email })}
            />
            <Input
              label="Şifre"
              type="password"
              value={newUser.password}
              onChange={(password) => setNewUser({ ...newUser, password })}
            />
            <label className="grid gap-1">
              <span className="text-sm font-semibold">Rol</span>
              <select
                value={newUser.role}
                className={fieldClass}
                onChange={(event) =>
                  setNewUser({ ...newUser, role: event.target.value as UserRole })
                }
              >
                <option value="ADMIN">ADMIN</option>
                <option value="KULUP_YONETICISI">KULUP_YONETICISI</option>
              </select>
            </label>
            <Button
              className="w-fit"
              onClick={() =>
                runTask(async () => {
                  await sendJson("/api/admin/users", "POST", newUser);
                  setNewUser({ name: "", email: "", password: "", role: "ADMIN" });
                  await refresh();
                }, "Kullanıcı oluşturuldu.")
              }
            >
              Kullanıcı Ekle
            </Button>
          </div>

          <div className="flex flex-wrap gap-2">
            <SearchInput
              value={userQuery}
              onChange={handleUserQueryChange}
              placeholder="Kullanıcı ara..."
            />
            <select
              className={fieldClass}
              value={userFilter}
              onChange={(event) => handleUserFilterChange(event.target.value as UserFilter)}
            >
              <option value="ALL">Tüm Roller</option>
              <option value="ADMIN">ADMIN</option>
              <option value="KULUP_YONETICISI">KULUP_YONETICISI</option>
            </select>
          </div>

          <div className={tableShellClass}>
            <table className={tableClass}>
              <thead>
                <tr>
                  <th>İsim</th>
                  <th>E-posta</th>
                  <th>Rol</th>
                  <th>Durum</th>
                  <th>Oluşturma</th>
                  <th>İşlem</th>
                </tr>
              </thead>
              <tbody>
                {pagedUsers.items.length ? (
                  pagedUsers.items.map((user) => (
                    <tr key={user.id}>
                      <td className="font-medium">{user.name}</td>
                      <td>{user.email}</td>
                      <td>{user.role}</td>
                      <td>{user.isActive ? "Aktif" : "Pasif"}</td>
                      <td>{formatDate(user.createdAt)}</td>
                      <td>
                        <Button
                          variant="danger"
                          size="sm"
                          disabled={user.id === initialData.currentUser.id}
                          onClick={() =>
                            runTask(async () => {
                              await sendJson(`/api/admin/users/${user.id}`, "DELETE");
                              await refresh();
                            }, "Kullanıcı silindi.")
                          }
                        >
                          Sil
                        </Button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={6} className="text-center text-sm text-[var(--muted)]">
                      Kullanıcı sonucu bulunamadı.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          <PaginationControls
            page={pagedUsers.page}
            totalPages={pagedUsers.totalPages}
            onChange={setUsersPage}
          />
        </section>
      ) : null}

        </div>
      </div>

      {commandOpen ? (
        <div className="fixed inset-0 z-50 bg-black/50 p-4 backdrop-blur-sm" onClick={() => setCommandOpen(false)}>
          <div
            className="mx-auto mt-12 max-w-2xl overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="border-b border-[var(--border)] p-3">
              <label className="relative block">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--muted)]" />
                <input
                  autoFocus
                  value={commandQuery}
                  onChange={(event) => setCommandQuery(event.target.value)}
                  className={cn(fieldClass, "w-full pl-9")}
                  placeholder="Sekme veya kayıt ara..."
                />
              </label>
            </div>
            <div className="max-h-[65vh] overflow-y-auto p-2">
              {commandItems.length ? (
                commandItems.map((item) => (
                  <button
                    key={item.key}
                    className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-left transition hover:bg-[var(--surface-soft)]"
                    onClick={item.onSelect}
                  >
                    <span>
                      <span className="block text-sm font-semibold">{item.title}</span>
                      <span className="block text-xs text-[var(--muted)]">{item.subtitle}</span>
                    </span>
                    <SearchCheck className="h-4 w-4 text-[var(--muted)]" />
                  </button>
                ))
              ) : (
                <p className="px-3 py-6 text-center text-sm text-[var(--muted)]">
                  Sonuç bulunamadı.
                </p>
              )}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

function emptyPage(): Page {
  const now = new Date();
  return {
    id: "",
    title: "",
    slug: "",
    summary: "",
    content: "",
    coverUrl: "",
    status: "DRAFT",
    scheduledPublishAt: null,
    publishedAt: null,
    isSystem: false,
    systemKey: null,
    createdAt: now,
    updatedAt: now,
  };
}

function emptyBranch(): BranchWithDetails {
  const now = new Date();
  return {
    id: "",
    name: "",
    slug: "",
    intro: "",
    coverUrl: "",
    status: "DRAFT",
    scheduledPublishAt: null,
    publishedAt: null,
    createdAt: now,
    updatedAt: now,
    coaches: [],
    scheduleItems: [],
    galleryImages: [],
  };
}

function emptyAnnouncement(): Announcement {
  const now = new Date();
  return {
    id: "",
    title: "",
    slug: "",
    excerpt: "",
    content: "",
    coverUrl: "",
    status: "DRAFT",
    scheduledPublishAt: null,
    publishedAt: null,
    createdAt: now,
    updatedAt: now,
  };
}

function emptyEvent(): Event {
  const now = new Date();
  return {
    id: "",
    title: "",
    slug: "",
    excerpt: "",
    content: "",
    coverUrl: "",
    eventDate: now,
    location: "",
    registrationUrl: "",
    status: "DRAFT",
    scheduledPublishAt: null,
    publishedAt: null,
    createdAt: now,
    updatedAt: now,
  };
}

function emptyAchievement(): Achievement {
  const now = new Date();
  return {
    id: "",
    title: "",
    slug: "",
    excerpt: "",
    content: "",
    coverUrl: "",
    achievementDate: null,
    category: "",
    athleteOrTeam: "",
    status: "DRAFT",
    scheduledPublishAt: null,
    publishedAt: null,
    createdAt: now,
    updatedAt: now,
  };
}

function emptyAlbum(): AlbumWithImages {
  const now = new Date();
  return {
    id: "",
    title: "",
    slug: "",
    description: "",
    coverUrl: "",
    category: "GENERAL",
    status: "DRAFT",
    scheduledPublishAt: null,
    publishedAt: null,
    order: 0,
    createdAt: now,
    updatedAt: now,
    images: [],
  };
}

function contentTypeLabel(contentType: ScheduleContentType) {
  if (contentType === "PAGE") return "Sayfa";
  if (contentType === "BRANCH") return "Branş";
  if (contentType === "ANNOUNCEMENT") return "Duyuru";
  if (contentType === "GALLERY_ALBUM") return "Galeri Albümü";
  if (contentType === "EVENT") return "Etkinlik";
  return "Başarı";
}

function scheduleStateLabel(state: ScheduleState) {
  if (state === "TODAY") return "Bugün";
  if (state === "OVERDUE") return "Gecikmiş";
  return "Yaklaşan";
}

function scheduleStatePillClass(state: ScheduleState) {
  if (state === "TODAY") {
    return "inline-flex rounded-full bg-sky-100 px-2.5 py-1 text-xs font-bold uppercase tracking-[0.1em] text-sky-700";
  }
  if (state === "OVERDUE") {
    return "inline-flex rounded-full bg-rose-100 px-2.5 py-1 text-xs font-bold uppercase tracking-[0.1em] text-rose-700";
  }
  return "inline-flex rounded-full bg-violet-100 px-2.5 py-1 text-xs font-bold uppercase tracking-[0.1em] text-violet-700";
}

const sectionClass = "admin-shell-card relative grid gap-4 rounded-[1.9rem] p-5";

const fieldClass =
  "admin-field w-full px-3.5 py-3 text-sm text-[var(--foreground)] outline-none placeholder:text-[var(--muted)]";

const tableShellClass = "admin-table-wrap overflow-x-auto";

const tableClass =
  "min-w-full text-sm [&_th]:border-b [&_th]:border-[var(--border)] [&_th]:bg-[color-mix(in_srgb,var(--surface-soft)_42%,transparent)] [&_th]:px-4 [&_th]:py-3 [&_th]:text-left [&_th]:text-[0.68rem] [&_th]:font-extrabold [&_th]:uppercase [&_th]:tracking-[0.16em] [&_th]:text-[var(--muted)] [&_td]:border-b [&_td]:border-[var(--border)] [&_td]:px-4 [&_td]:py-3.5";

function Input({
  label,
  value,
  onChange,
  type = "text",
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
}) {
  return (
    <label className="grid gap-1.5">
      <span className="text-[0.72rem] font-extrabold uppercase tracking-[0.14em] text-[var(--muted)]">
        {label}
      </span>
      <input
        type={type}
        className={fieldClass}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
    </label>
  );
}

function TextArea({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <label className="grid gap-1.5">
      <span className="text-[0.72rem] font-extrabold uppercase tracking-[0.14em] text-[var(--muted)]">
        {label}
      </span>
      <textarea
        rows={4}
        className={cn(fieldClass, "min-h-28 resize-y")}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
    </label>
  );
}

function StatusSelect({
  value,
  onChange,
}: {
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <label className="grid gap-1.5">
      <span className="text-[0.72rem] font-extrabold uppercase tracking-[0.14em] text-[var(--muted)]">
        Durum
      </span>
      <select className={fieldClass} value={value} onChange={(event) => onChange(event.target.value)}>
        {PUBLISH_STATUSES.map((status) => (
          <option key={status} value={status}>
            {statusLabel(status)}
          </option>
        ))}
      </select>
    </label>
  );
}

function DateTimeInput({
  label,
  value,
  onChange,
}: {
  label: string;
  value: Date | string | null;
  onChange: (value: Date | null) => void;
}) {
  return (
    <label className="grid gap-1.5">
      <span className="text-[0.72rem] font-extrabold uppercase tracking-[0.14em] text-[var(--muted)]">
        {label}
      </span>
      <input
        type="datetime-local"
        className={fieldClass}
        value={toDateTimeLocalValue(value)}
        onChange={(event) => {
          if (!event.target.value) {
            onChange(null);
            return;
          }
          onChange(new Date(event.target.value));
        }}
      />
    </label>
  );
}

function WorkflowPanel({
  target,
  revisions,
  isLoading,
  onAction,
  onRollback,
  onRefresh,
}: {
  target: WorkflowTarget;
  revisions: ContentRevisionItem[];
  isLoading: boolean;
  onAction: (status: PublishStatus) => void;
  onRollback: (revisionId: string) => void;
  onRefresh: () => void;
}) {
  if (!target.contentId) {
    return (
      <div className="admin-empty rounded-[1.35rem] p-4 text-sm text-[var(--muted)]">
        Revizyon geçmişi ilk kayıttan sonra oluşur.
      </div>
    );
  }

  return (
    <section className="admin-soft-card grid gap-3 rounded-[1.5rem] p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-sm font-semibold tracking-[-0.01em]">Yayın Akışı</p>
          <p className="text-xs leading-6 text-[var(--muted)]">
            Planlı yayın sadece onaylı içerikte aktif tutulur.
          </p>
        </div>
        <Button variant="ghost" size="sm" onClick={onRefresh}>
          Geçmişi Yenile
        </Button>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <StatusPill status={target.status} />
        {target.scheduledPublishAt ? (
          <span className="rounded-full bg-sky-100 px-2.5 py-1 text-xs font-bold uppercase tracking-[0.1em] text-sky-700">
            Plan: {formatDateTimeLocal(target.scheduledPublishAt)}
          </span>
        ) : null}
        {target.publishedAt ? (
          <span className="rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-bold uppercase tracking-[0.1em] text-emerald-700">
            Son Yayın: {formatDateTimeLocal(target.publishedAt)}
          </span>
        ) : null}
      </div>

      <div className="flex flex-wrap gap-2">
        {getWorkflowActions(target.status).map((action) => (
          <Button
            key={`${target.contentType}-${action.nextStatus}`}
            variant={action.variant}
            size="sm"
            onClick={() => onAction(action.nextStatus)}
          >
            {action.label}
          </Button>
        ))}
      </div>

      <div className="grid gap-2">
        <div className="flex items-center justify-between gap-2">
          <p className="text-sm font-semibold">Revizyon Geçmişi</p>
          {isLoading ? <span className="text-xs text-[var(--muted)]">Yükleniyor...</span> : null}
        </div>
        {revisions.length ? (
          revisions.map((revision) => (
            <article
              key={revision.id}
              className="admin-soft-card grid gap-2 rounded-[1.2rem] p-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-[var(--surface-soft)] px-2.5 py-1 text-xs font-bold uppercase tracking-[0.1em] text-[var(--muted)]">
                    v{revision.version}
                  </span>
                  <span className="text-sm font-semibold">
                    {revisionOperationLabel(revision.operation)}
                  </span>
                  <StatusPill status={revision.status} />
                </div>
                <Button variant="ghost" size="sm" onClick={() => onRollback(revision.id)}>
                  Bu Revizyona Dön
                </Button>
              </div>
              <p className="text-xs text-[var(--muted)]">
                {formatDate(revision.createdAt)}
                {revision.createdBy ? ` | ${revision.createdBy.name}` : " | Sistem"}
              </p>
              <p className="text-sm text-[var(--muted)]">
                {revision.changeSummary ?? "Kayıt güncellendi."}
              </p>
            </article>
          ))
        ) : (
          <EmptyState text="Bu içerik için revizyon geçmişi bulunmuyor." />
        )}
      </div>
    </section>
  );
}

function JsonCrudPanel({
  title,
  value,
  onChange,
  onSave,
}: {
  title: string;
  value: string;
  onChange: (value: string) => void;
  onSave: () => void;
}) {
  return (
    <section className={sectionClass}>
      <div>
        <p className="text-[0.68rem] font-extrabold uppercase tracking-[0.18em] text-[var(--muted)]">
          Advanced Mod
        </p>
        <h2 className="mt-1 text-xl font-bold tracking-[-0.02em]">{title}</h2>
      </div>
      <textarea
        rows={18}
        className="admin-field min-h-80 w-full rounded-[1.25rem] px-4 py-3 font-mono text-xs text-[var(--foreground)] outline-none"
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
      <Button className="w-fit" onClick={onSave}>
        Kaydet
      </Button>
    </section>
  );
}

function AssetPicker({
  label,
  description,
  value,
  assets,
  onChange,
  onUploaded,
}: {
  label: string;
  description: string;
  value: string | null;
  assets: MediaAsset[];
  onChange: (value: string | null) => void;
  onUploaded: () => void;
}) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <section className="admin-soft-card grid gap-3 rounded-[1.5rem] p-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="grid gap-1">
          <p className="text-sm font-semibold">{label}</p>
          <p className="text-sm text-[var(--muted)]">{description}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="ghost" size="sm" onClick={() => setIsOpen((open) => !open)}>
            {isOpen ? "Seçiciyi Kapat" : "Logoyu Seç"}
          </Button>
          <Button variant="ghost" size="sm" onClick={() => onChange(null)} disabled={!value}>
            Temizle
          </Button>
        </div>
      </div>

      <div className="admin-soft-card grid gap-3 rounded-[1.35rem] p-4">
        <div className="admin-empty relative flex min-h-36 items-center justify-center rounded-[1.25rem] p-4">
          {value ? (
            <Image
              src={value}
              alt={label}
              width={220}
              height={220}
              unoptimized
              className="max-h-28 w-auto object-contain"
            />
          ) : (
            <div className="grid justify-items-center gap-2 text-center text-sm text-[var(--muted)]">
              <FileImage className="h-6 w-6" />
              <p>Henüz logo seçilmedi.</p>
            </div>
          )}
        </div>
        <div className="rounded-[1rem] bg-[var(--background)]/70 px-3 py-2 text-xs text-[var(--muted)]">
          {value ?? "Seçili dosya yok"}
        </div>
      </div>

      {isOpen ? (
        <div className="admin-soft-card grid gap-3 rounded-[1.5rem] p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm font-semibold">Medya kütüphanesinden seç</p>
            <MediaUploader onUploaded={onUploaded} />
          </div>
          {assets.length ? (
            <div className="grid max-h-96 gap-3 overflow-y-auto pr-1 sm:grid-cols-2 xl:grid-cols-3">
              {assets.map((asset) => {
                const isSelected = value === asset.url;
                return (
                  <button
                    key={asset.id}
                    type="button"
                    className={cn(
                      "grid gap-3 rounded-2xl border p-3 text-left transition",
                      isSelected ?
                         "border-[var(--primary)] bg-[color-mix(in_srgb,var(--primary)_8%,var(--surface)_92%)] shadow-[0_18px_36px_-28px_color-mix(in_srgb,var(--primary)_55%,transparent)]"
                        : "border-[var(--border)] bg-[var(--background)]/75 hover:border-[var(--primary)] hover:bg-[var(--surface)]",
                    )}
                    onClick={() => {
                      onChange(asset.url);
                      setIsOpen(false);
                    }}
                  >
                    <div className="relative flex h-28 items-center justify-center overflow-hidden rounded-xl border border-[var(--border)] bg-[color-mix(in_srgb,var(--surface)_80%,transparent)] p-3">
                      <Image
                        src={asset.url}
                        alt={asset.originalName}
                        width={180}
                        height={120}
                        unoptimized
                        className="max-h-full w-auto object-contain"
                      />
                    </div>
                    <div className="grid gap-1">
                      <p className="truncate text-sm font-semibold">{asset.originalName}</p>
                      <p className="truncate text-xs text-[var(--muted)]">{asset.url}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          ) : (
            <EmptyState text="Henüz yüklenmiş görsel yok. Önce buradan dosya yükleyebilirsin." />
          )}
        </div>
      ) : null}
    </section>
  );
}

function MediaUploader({ onUploaded }: { onUploaded: () => void }) {
  const [files, setFiles] = useState<File[]>([]);
  const [loading, setLoading] = useState(false);

  return (
    <div className="admin-empty flex flex-wrap items-center gap-2 rounded-[1.25rem] p-3">
      <input
        type="file"
        multiple
        className="text-sm text-[var(--muted)] file:mr-3 file:rounded-xl file:border file:border-[var(--border)] file:bg-[var(--surface)] file:px-3 file:py-2 file:text-xs file:font-semibold"
        onChange={(event) => setFiles(Array.from(event.target.files ?? []))}
      />
      <Button
        disabled={!files.length || loading}
        onClick={async () => {
          if (!files.length) return;
          setLoading(true);
          const formData = new FormData();
          for (const file of files) {
            formData.append("file", file);
          }
          const response = await fetch("/api/admin/media", { method: "POST", body: formData });
          setLoading(false);
          if (!response.ok) {
            const payload = await readJsonResponse<{ message: string }>(response);
            throw new Error(payload.message ?? "Yükleme başarısız.");
          }
          setFiles([]);
          onUploaded();
        }}
      >
        {loading ? "Yükleniyor..." : "Dosya Yükle"}
      </Button>
    </div>
  );
}
function QuickStat({
  icon: Icon,
  label,
  value,
}: {
  icon: ComponentType<{ className: string }>;
  label: string;
  value: string;
}) {
  return (
    <article className="admin-metric">
      <div className="mb-3 inline-flex h-11 w-11 items-center justify-center rounded-[1rem] bg-[color-mix(in_srgb,var(--primary)_12%,var(--surface-strong)_88%)] text-[var(--secondary)]">
        <Icon className="h-4.5 w-4.5" />
      </div>
      <p className="text-[0.68rem] font-extrabold uppercase tracking-[0.18em] text-[var(--muted)]">
        {label}
      </p>
      <p className="mt-2 text-2xl font-bold tracking-[-0.03em]">{value}</p>
    </article>
  );
}

function SearchInput({
  value,
  onChange,
  placeholder,
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
}) {
  return (
    <label className="relative min-w-64 flex-1">
      <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--muted)]" />
      <input
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className={cn(fieldClass, "w-full rounded-[1rem] pl-10")}
      />
    </label>
  );
}

function PaginationControls({
  page,
  totalPages,
  onChange,
}: {
  page: number;
  totalPages: number;
  onChange: (page: number) => void;
}) {
  if (totalPages <= 1) return null;

  return (
    <div className="admin-soft-card flex items-center justify-end gap-2 rounded-[1rem] px-3 py-2">
      <Button variant="ghost" size="sm" onClick={() => onChange(page - 1)} disabled={page <= 1}>
        <ChevronLeft className="h-4 w-4" />
      </Button>
      <span className="text-sm text-[var(--muted)]">
        {page} / {totalPages}
      </span>
      <Button
        variant="ghost"
        size="sm"
        onClick={() => onChange(page + 1)}
        disabled={page >= totalPages}
      >
        <ChevronRight className="h-4 w-4" />
      </Button>
    </div>
  );
}

function StatusPill({ status }: { status: PublishStatus }) {
  return (
    <span
      className={cn(
        "inline-flex rounded-full px-2.5 py-1 text-xs font-bold uppercase tracking-[0.1em]",
        status === "DRAFT" && "bg-amber-100 text-amber-700",
        status === "IN_REVIEW" && "bg-sky-100 text-sky-700",
        status === "APPROVED" && "bg-violet-100 text-violet-700",
        status === "PUBLISHED" && "bg-emerald-100 text-emerald-700",
      )}
    >
      {statusLabel(status)}
    </span>
  );
}

function MessageStatusPill({ status }: { status: ContactMessageStatus }) {
  return (
    <span
      className={cn(
        "inline-flex rounded-full px-2.5 py-1 text-xs font-bold uppercase tracking-[0.1em]",
        status === "NEW" && "bg-sky-100 text-sky-700",
        status === "READ" && "bg-emerald-100 text-emerald-700",
        status === "ARCHIVED" && "bg-slate-200 text-slate-700",
      )}
    >
      {status}
    </span>
  );
}

function EmptyState({ text }: { text: string }) {
  return (
    <p className="admin-empty rounded-[1.35rem] p-4 text-sm leading-7 text-[var(--muted)]">
      {text}
    </p>
  );
}

function paginate<T>(items: T[], page: number, pageSize: number) {
  const totalPages = Math.max(1, Math.ceil(items.length / pageSize));
  const safePage = Math.min(Math.max(page, 1), totalPages);
  const start = (safePage - 1) * pageSize;
  return {
    items: items.slice(start, start + pageSize),
    totalPages,
    page: safePage,
  };
}

function formatDate(value: Date | string | null | undefined) {
  if (!value) return "-";
  return new Intl.DateTimeFormat("tr-TR", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

function toDateTimeLocalValue(value: Date | string | null | undefined) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60_000);
  return local.toISOString().slice(0, 16);
}

function formatDateTimeLocal(value: Date | string | null | undefined) {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "-";
  return new Intl.DateTimeFormat("tr-TR", {
    dateStyle: "short",
    timeStyle: "short",
    timeZone: "Europe/Istanbul",
  }).format(date);
}

function formatBytes(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function truncate(value: string, maxLength: number) {
  if (value.length <= maxLength) return value;
  return `${value.slice(0, maxLength)}...`;
}

function normalizePublishStatus(value: string): PublishStatus {
  if (value === "IN_REVIEW" || value === "APPROVED" || value === "PUBLISHED") {
    return value;
  }

  return "DRAFT";
}

function statusLabel(status: PublishStatus) {
  if (status === "IN_REVIEW") return "İncelemede";
  if (status === "APPROVED") return "Onaylı";
  if (status === "PUBLISHED") return "Yayında";
  return "Taslak";
}

function getWorkflowActions(status: PublishStatus) {
  if (status === "DRAFT") {
    return [{ label: "İncelemeye Gönder", nextStatus: "IN_REVIEW" as PublishStatus, variant: "accent" as const }];
  }

  if (status === "IN_REVIEW") {
    return [
      { label: "Taslağa Dön", nextStatus: "DRAFT" as PublishStatus, variant: "ghost" as const },
      { label: "Onayla", nextStatus: "APPROVED" as PublishStatus, variant: "accent" as const },
    ];
  }

  if (status === "APPROVED") {
    return [
      { label: "Tekrar Taslak Yap", nextStatus: "DRAFT" as PublishStatus, variant: "ghost" as const },
      { label: "Hemen Yayınla", nextStatus: "PUBLISHED" as PublishStatus, variant: "primary" as const },
    ];
  }

  return [{ label: "Taslağa Dön", nextStatus: "DRAFT" as PublishStatus, variant: "ghost" as const }];
}

function getWorkflowSuccessMessage(contentType: ScheduleContentType, status: PublishStatus) {
  const label = contentTypeLabel(contentType);
  if (status === "IN_REVIEW") return `${label} incelemeye gönderildi.`;
  if (status === "APPROVED") return `${label} onaylandı.`;
  if (status === "PUBLISHED") return `${label} yayına alındı.`;
  return `${label} taslağa alındı.`;
}

function revisionOperationLabel(operation: ContentRevisionItem["operation"]) {
  if (operation === "CREATE") return "Oluşturma";
  if (operation === "SUBMIT_REVIEW") return "İnceleme";
  if (operation === "APPROVE") return "Onay";
  if (operation === "PUBLISH") return "Yayın";
  if (operation === "UNPUBLISH") return "Geri Alma";
  if (operation === "ROLLBACK") return "Revizyona Dön";
  if (operation === "AUTO_PUBLISH") return "Otomatik Yayın";
  return "Güncelleme";
}
