import { access, rename, rm } from "node:fs/promises";

export interface SnapshotPaths {
  outputPath: string;
  temporaryPath: string;
  backupPath: string;
}

function isMissingFile(error: unknown): boolean {
  return error instanceof Error && "code" in error && error.code === "ENOENT";
}

async function fileExists(filePath: string): Promise<boolean> {
  try {
    await access(filePath);
    return true;
  } catch (error) {
    if (isMissingFile(error)) return false;
    throw error;
  }
}

/** Returns the disclosure calendar day, independent of the CI runner timezone. */
export function localDateIso(date = new Date(), timeZone = "Asia/Shanghai"): string {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit"
  }).formatToParts(date);
  const value = (type: "year" | "month" | "day") =>
    parts.find((part) => part.type === type)?.value;
  return `${value("year")}-${value("month")}-${value("day")}`;
}

export function validateIsoDate(value: string, label: string): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    throw new Error(`${label} must use YYYY-MM-DD: ${value}`);
  }

  const parsed = new Date(`${value}T00:00:00.000Z`);
  if (Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== value) {
    throw new Error(`${label} is not a real calendar date: ${value}`);
  }
  return value;
}

export function validateNotFutureDate(
  value: string,
  label: string,
  runDate: string
): string {
  validateIsoDate(runDate, "run date");
  const validValue = validateIsoDate(value, label);
  if (validValue > runDate) {
    throw new Error(`${label} cannot be in the future: ${validValue} (run date ${runDate})`);
  }
  return validValue;
}

export function validateConsistentSnapshotDates(dates: string[]): string {
  if (dates.length === 0) throw new Error("Snapshot does not contain any snapshot_date values");
  const validDates = dates.map((date, index) =>
    validateIsoDate(date, `snapshot_date at record ${index + 1}`)
  );
  const expected = validDates[0];
  const different = validDates.find((date) => date !== expected);
  if (different) {
    throw new Error(`All snapshot_date values must match: found ${expected} and ${different}`);
  }
  return expected;
}

/**
 * Repairs the interruption window after output was renamed to .previous but
 * before the validated candidate became output. The backup is never removed
 * until a usable output is present again.
 */
export async function recoverInterruptedSnapshot(
  paths: Pick<SnapshotPaths, "outputPath" | "backupPath">
): Promise<boolean> {
  const outputExists = await fileExists(paths.outputPath);
  if (outputExists || !(await fileExists(paths.backupPath))) return false;
  await rename(paths.backupPath, paths.outputPath);
  return true;
}

export async function replaceLastGoodSnapshot(paths: SnapshotPaths): Promise<void> {
  await recoverInterruptedSnapshot(paths);

  // If both files exist, output is the current last-good snapshot and .previous
  // is only debris from a completed publish.
  await rm(paths.backupPath, { force: true });
  let backedUp = false;
  try {
    await rename(paths.outputPath, paths.backupPath);
    backedUp = true;
  } catch (error) {
    if (!isMissingFile(error)) throw error;
  }

  try {
    await rename(paths.temporaryPath, paths.outputPath);
    if (backedUp) await rm(paths.backupPath, { force: true });
  } catch (error) {
    if (backedUp) {
      await rm(paths.outputPath, { force: true });
      await rename(paths.backupPath, paths.outputPath);
    }
    throw error;
  }
}
