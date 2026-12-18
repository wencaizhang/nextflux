/** 验证缓存清理的执行顺序、网络状态切换和错误处理。 */

import test from "node:test";
import assert from "node:assert/strict";
import { createArticleCache } from "../../src/services/articleCacheFactory.js";

/**
 * 创建带执行顺序记录的清理服务。
 *
 * @param {object} [overrides] 当前场景需要替换的服务依赖
 * @return {{clearCachedArticles: Function, steps: string[]}} 清理入口及已执行步骤
 */
function fixture(overrides = {}) {
  const steps = [];
  const clearCachedArticles = createArticleCache({
    clear: async () => {
      steps.push("clear");
      return 42;
    },
    invalidateSyncMetadata: () => steps.push("invalidate"),
    cancelSync: async () => steps.push("cancel"),
    startSync: async () => steps.push("sync"),
    onCleared: () => steps.push("reset"),
    onEpoch: () => steps.push("epoch"),
    ...overrides,
  });

  return { clearCachedArticles, steps };
}

test("invalidates sync metadata before clearing articles and refills online", async () => {
  const f = fixture({
    withSyncLock: async (task) => {
      f.steps.push("lock");
      const removed = await task();
      f.steps.push("unlock");
      return removed;
    },
  });

  assert.deepEqual(await f.clearCachedArticles(), {
    removed: 42,
    online: true,
  });
  assert.deepEqual(f.steps, [
    "cancel",
    "lock",
    "invalidate",
    "clear",
    "epoch",
    "reset",
    "unlock",
    "sync",
  ]);
});

test("does not clear articles when invalidating sync metadata fails", async () => {
  const f = fixture({
    invalidateSyncMetadata: () => {
      throw new Error("storage unavailable");
    },
  });

  await assert.rejects(f.clearCachedArticles(), /storage unavailable/);
  assert.deepEqual(f.steps, ["cancel"]);
});

test("uses the network state after waiting for the sync lock", async () => {
  let online = false;
  let entered;
  let release;
  const waitingForLock = new Promise((resolve) => {
    entered = resolve;
  });
  const lockAvailable = new Promise((resolve) => {
    release = resolve;
  });
  const f = fixture({
    isOnline: () => online,
    withSyncLock: async (task) => {
      entered();
      await lockAvailable;
      return task();
    },
  });

  const clearing = f.clearCachedArticles();
  await waitingForLock;
  online = true;
  release();

  assert.deepEqual(await clearing, { removed: 42, online: true });
  assert.equal(f.steps.at(-1), "sync");
});

test("does not start the refill if the connection drops during clearing", async () => {
  let online = true;
  const f = fixture({
    isOnline: () => online,
    clear: async () => {
      online = false;
      return 42;
    },
  });

  assert.deepEqual(await f.clearCachedArticles(), {
    removed: 42,
    online: false,
  });
  assert.ok(!f.steps.includes("sync"));
});

test("does not await the background refill before resolving", async () => {
  // 模拟一直未完成的回填，验证清理和界面反馈可以独立完成。
  let syncStarted;
  const started = new Promise((resolve) => {
    syncStarted = resolve;
  });
  const f = fixture({
    startSync: () => {
      syncStarted();
      return new Promise(() => {});
    },
  });

  assert.deepEqual(await f.clearCachedArticles(), {
    removed: 42,
    online: true,
  });
  await started;
});

test("propagates clear failures and leaves the old sync metadata invalid", async () => {
  const f = fixture({
    clear: async () => {
      throw new Error("indexeddb unavailable");
    },
  });

  await assert.rejects(f.clearCachedArticles(), /indexeddb unavailable/);
  assert.deepEqual(f.steps, ["cancel", "invalidate"]);
});
