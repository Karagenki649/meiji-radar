import { access, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import {
  localDateIso,
  recoverInterruptedSnapshot,
  replaceLastGoodSnapshot,
  validateConsistentSnapshotDates,
  validateIsoDate,
  validateNotFutureDate
} from "./data-build-core";

const temporaryDirectories: string[] = [];

async function makeSnapshotPaths() {
  const directory = await mkdtemp(path.join(os.tmpdir(), "meiji-radar-data-"));
  temporaryDirectories.push(directory);
  const outputPath = path.join(directory, "funds.json");
  return {
    outputPath,
    temporaryPath: `${outputPath}.tmp`,
    backupPath: `${outputPath}.previous`
  };
}

async function exists(filePath: string): Promise<boolean> {
  try {
    await access(filePath);
    return true;
  } catch {
    return false;
  }
}

afterEach(async () => {
  await Promise.all(
    temporaryDirectories.splice(0).map((directory) =>
      rm(directory, { recursive: true, force: true })
    )
  );
});

describe("CSV date validation", () => {
  it("uses the China disclosure day regardless of the CI runner timezone", () => {
    expect(localDateIso(new Date("2026-07-12T16:30:00.000Z"))).toBe("2026-07-13");
  });

  it("accepts only strict, real YYYY-MM-DD calendar dates", () => {
    expect(validateIsoDate("2024-02-29", "nav_date")).toBe("2024-02-29");
    expect(() => validateIsoDate("2026-7-04", "nav_date")).toThrow(/YYYY-MM-DD/);
    expect(() => validateIsoDate("2025-02-29", "nav_date")).toThrow(/real calendar date/);
    expect(() => validateIsoDate("2026-04-31", "nav_date")).toThrow(/real calendar date/);
  });

  it("rejects source, snapshot, and NAV dates after the run day", () => {
    const runDate = "2026-07-12";
    expect(validateNotFutureDate("2026-07-12", "checked_at", runDate)).toBe(
      "2026-07-12"
    );
    expect(() => validateNotFutureDate("2026-07-13", "checked_at", runDate)).toThrow(
      /cannot be in the future/
    );
    expect(() => validateNotFutureDate("2026-08-01", "published_at", runDate)).toThrow(
      /cannot be in the future/
    );
    expect(() => validateNotFutureDate("2027-01-01", "effective_from", runDate)).toThrow(
      /cannot be in the future/
    );
    expect(() => validateNotFutureDate("2026-07-13", "snapshot_date", runDate)).toThrow(
      /cannot be in the future/
    );
    expect(() => validateNotFutureDate("2026-07-13", "nav_date", runDate)).toThrow(
      /cannot be in the future/
    );
  });

  it("requires every metadata row to use one snapshot_date", () => {
    expect(validateConsistentSnapshotDates(["2026-07-04", "2026-07-04"])).toBe(
      "2026-07-04"
    );
    expect(() =>
      validateConsistentSnapshotDates(["2026-07-04", "2026-07-05"])
    ).toThrow(/must match/);
  });
});

describe("last-good snapshot replacement", () => {
  it("restores .previous first when an interruption left output missing", async () => {
    const paths = await makeSnapshotPaths();
    await writeFile(paths.backupPath, "old-good", "utf8");

    await expect(recoverInterruptedSnapshot(paths)).resolves.toBe(true);

    await expect(readFile(paths.outputPath, "utf8")).resolves.toBe("old-good");
    await expect(exists(paths.backupPath)).resolves.toBe(false);
  });

  it("publishes a validated candidate after recovering the last-good backup", async () => {
    const paths = await makeSnapshotPaths();
    await writeFile(paths.backupPath, "old-good", "utf8");
    await writeFile(paths.temporaryPath, "new-valid", "utf8");

    await replaceLastGoodSnapshot(paths);

    await expect(readFile(paths.outputPath, "utf8")).resolves.toBe("new-valid");
    await expect(exists(paths.backupPath)).resolves.toBe(false);
    await expect(exists(paths.temporaryPath)).resolves.toBe(false);
  });

  it("keeps the recovered last-good snapshot if candidate publication fails", async () => {
    const paths = await makeSnapshotPaths();
    await writeFile(paths.backupPath, "old-good", "utf8");

    await expect(replaceLastGoodSnapshot(paths)).rejects.toMatchObject({ code: "ENOENT" });

    await expect(readFile(paths.outputPath, "utf8")).resolves.toBe("old-good");
    await expect(exists(paths.backupPath)).resolves.toBe(false);
  });

  it("discards an obsolete backup only after confirming output exists", async () => {
    const paths = await makeSnapshotPaths();
    await writeFile(paths.outputPath, "current-good", "utf8");
    await writeFile(paths.backupPath, "obsolete", "utf8");
    await writeFile(paths.temporaryPath, "new-valid", "utf8");

    await replaceLastGoodSnapshot(paths);

    await expect(readFile(paths.outputPath, "utf8")).resolves.toBe("new-valid");
    await expect(exists(paths.backupPath)).resolves.toBe(false);
  });
});
