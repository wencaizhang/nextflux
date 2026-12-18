/** 编排文章缓存清理，并按清理完成时的网络状态回填历史文章。 */

/**
 * 创建可注入存储与同步依赖的异步清理操作。
 *
 * @param {object} dependencies 缓存清理依赖
 * @param {() => Promise<number>} dependencies.clear 清空文章表并返回删除条数
 * @param {() => void} dependencies.invalidateSyncMetadata 清除当前账号的同步水位、历史游标与完成标记
 * @param {() => Promise<void>} [dependencies.cancelSync] 取消并等待进行中的同步
 * @param {(task: () => Promise<number>) => Promise<number>} [dependencies.withSyncLock] 在同步锁内执行清理
 * @param {() => boolean} [dependencies.isOnline] 读取当前网络状态
 * @param {() => Promise<unknown>} [dependencies.startSync] 启动后台回填
 * @param {() => void} [dependencies.onCleared] 重置内存中的文章状态
 * @param {() => void} [dependencies.onEpoch] 更新缓存版本，使旧同步结果失效
 * @return {() => Promise<{removed: number, online: boolean}>} 清理操作，返回删除条数和完成时的网络状态
 */
export function createArticleCache({
  clear,
  invalidateSyncMetadata,
  cancelSync = async () => {},
  withSyncLock = (task) => task(),
  isOnline = () => true,
  startSync = async () => {},
  onCleared = () => {},
  onEpoch = () => {},
}) {
  /**
   * 异步清理本地文章缓存，在线时启动后台回填。
   *
   * @return {Promise<{removed: number, online: boolean}>} 删除条数和清理完成时的网络状态
   * @throws {Error} 取消同步、获取锁或清理失败时，返回的 Promise 会拒绝
   */
  return async function clearCachedArticles() {
    await cancelSync();
    const removed = await withSyncLock(async () => {
      // 先使同步元数据失效。即使之后页面终止或数据库事务失败，下次同步也会重新遍历历史。
      invalidateSyncMetadata();
      const removed = await clear();
      onEpoch();
      onCleared();
      return removed;
    });

    // 等锁和写库期间网络可能变化，回填和界面提示共用清理完成时的状态。
    const online = isOnline();
    if (online) {
      // 回填独立于清理结果，长时间同步不会阻塞设置面板关闭。
      Promise.resolve()
        .then(startSync)
        .catch(() => {});
    }
    return { removed, online };
  };
}
