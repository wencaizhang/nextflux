/**
 * 计算图片加载失败时要展示的诊断信息。
 *
 * 失败占位里展示的地址来自事件发生时的 DOM 节点，因为节点会被占位替换掉；
 * 只有浏览器实际请求的地址与原地址不同时才值得展示，否则没有排查价值。
 * 地址可能带有签名参数，因此只在开发构建下返回。
 *
 * @param {string} src 图片节点声明的地址。
 * @param {string} currentSrc 浏览器实际选中的地址。
 * @param {boolean} [isDev] 是否为开发构建。
 * @return {string} 需要展示的地址，不需要展示时为空字符串。
 */
export function resolveFailureUrl(src, currentSrc, isDev) {
  if (!isDev) return "";
  const requested = currentSrc || "";
  if (!requested || requested === src) return "";
  return requested;
}

/**
 * 判断失败信息是否仍属于当前图片地址。
 *
 * 图片地址变化后应恢复渲染，而不是停留在旧的失败占位。
 *
 * @param {{src: string}|null} failure 已记录的失败信息。
 * @param {string} src 当前图片地址。
 * @return {boolean} 是否需要渲染失败占位。
 */
export function matchesFailure(failure, src) {
  return Boolean(failure) && failure.src === src;
}
