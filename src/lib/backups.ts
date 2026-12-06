import { cp, mkdir, readFile, readdir, rm, stat, writeFile } from "node:fs/promises";
import path from "node:path";

import { env } from "@/lib/env";
import type { BackupRestoreResult, BackupSnapshot } from "@/types/admin";

const BACKUP_MANIFEST_FILE = "manifest.json";

function getBackupsDir() {
  return path.resolve(/* turbopackIgnore: true */ process.cwd(), env.BACKUP_DIR);
}

function parseSqlitePath(databaseUrl: string) {
  if (!databaseUrl.startsWith("file:")) {
    throw new Error("Sadece SQLite dosya URL yedeklenebilir.");
  }

  const raw = databaseUrl.slice(5);
  if (raw.startsWith("/")) {
    return raw;
  }

  return path.resolve(/* turbopackIgnore: true */ process.cwd(), raw);
}

function getUploadsDir() {
  return path.resolve(/* turbopackIgnore: true */ process.cwd(), "public", "uploads");
}

function toSnapshotId(date = new Date()) {
  const safe = date.toISOString().replace(/[:.]/g, "-");
  return safe;
}

async function getDirectorySize(dir: string): Promise<number> {
  let total = 0;
  const entries = await readdir(dir, { withFileTypes: true }).catch(() => []);

  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      total += await getDirectorySize(fullPath);
      continue;
    }

    const info = await stat(fullPath);
    total += info.size;
  }

  return total;
}

export async function createBackupSnapshot() {
  const snapshotsDir = getBackupsDir();
  await mkdir(snapshotsDir, { recursive: true });

  const snapshotId = toSnapshotId();
  const snapshotDir = path.join(snapshotsDir, snapshotId);
  await mkdir(snapshotDir, { recursive: true });

  const dbSource = parseSqlitePath(env.DATABASE_URL);
  const dbTarget = path.join(snapshotDir, "database.sqlite");
  await cp(dbSource, dbTarget);

  const uploadsSource = getUploadsDir();
  const uploadsTarget = path.join(snapshotDir, "uploads");
  await mkdir(uploadsTarget, { recursive: true });
  await cp(uploadsSource, uploadsTarget, { recursive: true, force: true }).catch(() => undefined);

  const sizeBytes = await getDirectorySize(snapshotDir);
  const manifest = {
    id: snapshotId,
    createdAt: new Date().toISOString(),
    dbFile: "database.sqlite",
    mediaDir: "uploads",
    sizeBytes,
  } satisfies BackupSnapshot;

  await writeFile(
    path.join(snapshotDir, BACKUP_MANIFEST_FILE),
    JSON.stringify(manifest, null, 2),
    "utf8",
  );

  await applyBackupRetention();
  return manifest;
}

export async function listBackupSnapshots() {
  const snapshotsDir = getBackupsDir();
  await mkdir(snapshotsDir, { recursive: true });
  const entries = await readdir(snapshotsDir, { withFileTypes: true });

  const snapshots = await Promise.all(
    entries
      .filter((entry) => entry.isDirectory())
      .map(async (entry) => {
        const manifestPath = path.join(snapshotsDir, entry.name, BACKUP_MANIFEST_FILE);
        const content = await readFile(manifestPath, "utf8").catch(() => "");
        if (!content) return null;
        return JSON.parse(content) as BackupSnapshot;
      }),
  );

  return snapshots
    .filter((snapshot): snapshot is BackupSnapshot => Boolean(snapshot))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function restoreBackupSnapshot(snapshotId: string): Promise<BackupRestoreResult> {
  const snapshotsDir = getBackupsDir();
  const snapshotDir = path.join(snapshotsDir, snapshotId);
  const dbSource = path.join(snapshotDir, "database.sqlite");
  const uploadsSource = path.join(snapshotDir, "uploads");

  const dbTarget = parseSqlitePath(env.DATABASE_URL);
  const uploadsTarget = getUploadsDir();

  await cp(dbSource, dbTarget, { force: true });
  await rm(uploadsTarget, { recursive: true, force: true });
  await mkdir(uploadsTarget, { recursive: true });
  await cp(uploadsSource, uploadsTarget, { recursive: true, force: true }).catch(() => undefined);

  return {
    restoredSnapshotId: snapshotId,
    restoredAt: new Date().toISOString(),
    dbRestored: true,
    mediaRestored: true,
    notes: ["Snapshot başarıyla geri yüklendi."],
  };
}

export async function applyBackupRetention() {
  const snapshots = await listBackupSnapshots();
  const extras = snapshots.slice(env.BACKUP_RETENTION_COUNT);

  if (!extras.length) return;

  const snapshotsDir = getBackupsDir();
  await Promise.all(
    extras.map((snapshot) => rm(path.join(snapshotsDir, snapshot.id), { recursive: true, force: true })),
  );
}
