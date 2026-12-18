/** 验证同步元数据的读写和账号隔离。 */

import test from "node:test";
import assert from "node:assert/strict";

import {
  createSyncMetadataRepository,
  getLastSyncTime,
  setLastSyncTime,
} from "../../src/db/repositories/syncMetadataRepository.js";

test("round-trips the last synchronization timestamp", () => {
  const values = new Map();
  globalThis.localStorage = {
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
  };

  const timestamp = new Date("2026-09-29T12:00:00Z");
  setLastSyncTime(timestamp);
  assert.equal(getLastSyncTime().toISOString(), timestamp.toISOString());

  delete globalThis.localStorage;
});

test("invalidates only the sync metadata for the selected account", (context) => {
  const values = new Map([
    ["alice:mediaProgress:v1:42", "120"],
    ["bob:lastSyncTime", "2026-09-29T12:00:00.000Z"],
  ]);
  globalThis.localStorage = {
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
    removeItem: (key) => values.delete(key),
  };
  context.after(() => delete globalThis.localStorage);

  const metadata = createSyncMetadataRepository((key) => `alice:${key}`);
  const lastSyncTime = new Date("2026-09-30T12:00:00Z");
  metadata.setLastSyncTime(lastSyncTime);
  metadata.setSyncBootstrap({
    startedAt: lastSyncTime.toISOString(),
    entries: {},
  });
  metadata.setHistorySyncComplete();

  metadata.invalidateArticleSyncMetadata();

  assert.equal(metadata.getLastSyncTime(), null);
  assert.equal(metadata.getSyncBootstrap(), null);
  assert.equal(metadata.isHistorySyncComplete(), false);
  assert.deepEqual(
    [...values.keys()],
    ["alice:mediaProgress:v1:42", "bob:lastSyncTime"],
  );
});
