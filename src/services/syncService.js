/** 装配 Miniflux 同步服务，并跟踪当前页面的文章缓存版本。 */

import minifluxApi from "@/api/miniflux.js";
import * as repository from "@/db/storage.js";
import { mapEntryToArticle } from "@/domain/articles/mapEntryToArticle.js";
import { createSyncService } from "@/services/syncServiceFactory.js";

let articleCacheEpoch = 0;

/**
 * 递增文章缓存版本，阻止旧版本的同步任务提交历史完成标记。
 *
 * @return {void} 更新当前页面的内存版本
 */
export function noteArticleCacheCleared() {
  articleCacheEpoch += 1;
}

export const syncService = createSyncService({
  api: minifluxApi,
  repository: {
    ...repository,
    cacheEpoch: () => articleCacheEpoch,
    wasCacheCleared: (startedEpoch) => startedEpoch !== articleCacheEpoch,
  },
  mapEntry: mapEntryToArticle,
});
