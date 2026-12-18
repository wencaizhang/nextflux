/** 将文章缓存清理接入当前账号的存储、同步与界面状态。 */

import { clearArticles, invalidateArticleSyncMetadata } from "@/db/storage.js";
import { resetArticleState } from "@/stores/articlesStore.js";
import {
  cancelRunningSync,
  isOnline,
  sync,
  withSyncLock,
} from "@/stores/syncStore.js";
import { noteArticleCacheCleared } from "@/services/syncService.js";
import { createArticleCache } from "@/services/articleCacheFactory.js";

/**
 * 异步清理当前账号的文章缓存，并在联网时启动后台回填。
 *
 * @type {() => Promise<{removed: number, online: boolean}>} 返回删除条数和清理完成时的网络状态
 */
export const clearCachedArticles = createArticleCache({
  clear: clearArticles,
  invalidateSyncMetadata: invalidateArticleSyncMetadata,
  cancelSync: cancelRunningSync,
  withSyncLock,
  isOnline: () => isOnline.get(),
  startSync: sync,
  onCleared: resetArticleState,
  onEpoch: noteArticleCacheCleared,
});
