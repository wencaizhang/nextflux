/** 管理按账号隔离的同步水位、历史回填游标和完成标记。 */

/**
 * 创建同步元数据仓库，按调用方提供的规则生成存储键。
 *
 * @param {(key: string) => string} [keyFor] 将元数据键映射到实际的本地存储键
 * @return {object} 读写同步元数据及重置文章同步状态的方法
 */
export function createSyncMetadataRepository(keyFor = (key) => key) {
  const LAST_SYNC_KEY = "lastSyncTime";

  function setLastSyncTime(time) {
    localStorage.setItem(keyFor(LAST_SYNC_KEY), time.toISOString());
  }

  function getLastSyncTime() {
    const time = localStorage.getItem(keyFor(LAST_SYNC_KEY));
    const parsed = time ? new Date(time) : null;
    return parsed && Number.isFinite(parsed.getTime()) ? parsed : null;
  }

  const BOOTSTRAP_KEY = "syncBootstrap:v1";
  function getSyncBootstrap() {
    try {
      const state = JSON.parse(localStorage.getItem(keyFor(BOOTSTRAP_KEY)));
      return state &&
        (state.entries || (state.unread && state.starred)) &&
        Number.isFinite(new Date(state.startedAt).getTime())
        ? state
        : null;
    } catch {
      return null;
    }
  }
  function setSyncBootstrap(state) {
    if (state)
      localStorage.setItem(keyFor(BOOTSTRAP_KEY), JSON.stringify(state));
    else localStorage.removeItem(keyFor(BOOTSTRAP_KEY));
  }

  // A previous incremental watermark does not mean the read history was downloaded.
  const HISTORY_SYNC_KEY = "syncHistoryComplete:v1";
  function isHistorySyncComplete() {
    return localStorage.getItem(keyFor(HISTORY_SYNC_KEY)) === "true";
  }
  function setHistorySyncComplete() {
    localStorage.setItem(keyFor(HISTORY_SYNC_KEY), "true");
  }

  /**
   * 移除文章增量同步与历史回填的元数据，使下次同步从完整历史开始。
   *
   * @return {void}
   * @throws {DOMException} 浏览器拒绝访问本地存储时抛出异常
   */
  function invalidateArticleSyncMetadata() {
    localStorage.removeItem(keyFor(LAST_SYNC_KEY));
    setSyncBootstrap(null);
    localStorage.removeItem(keyFor(HISTORY_SYNC_KEY));
  }

  return {
    invalidateArticleSyncMetadata,
    setLastSyncTime,
    getLastSyncTime,
    getSyncBootstrap,
    setSyncBootstrap,
    isHistorySyncComplete,
    setHistorySyncComplete,
  };
}

export const {
  setLastSyncTime,
  getLastSyncTime,
  getSyncBootstrap,
  setSyncBootstrap,
  isHistorySyncComplete,
  setHistorySyncComplete,
} = createSyncMetadataRepository();
