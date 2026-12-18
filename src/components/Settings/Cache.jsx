/** 提供设置页的文章缓存清理入口、二次确认和结果反馈。 */

import { useState } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { Database, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { ItemWrapper } from "@/components/ui/settingItem.jsx";
import SettingIcon from "@/components/ui/SettingIcon";
import CustomAlertDialog from "@/components/ui/CustomAlertDialog";
import { clearCachedArticles } from "@/services/articleCache.js";
import { settingsModalOpen } from "@/stores/modalStore.js";
import { reportError } from "@/lib/errors.js";

/**
 * 渲染文章缓存设置分组。
 *
 * @return {import("react").ReactElement} 带有清理按钮和确认弹窗的设置分组
 */
export default function Cache() {
  const { t } = useTranslation();
  const [confirming, setConfirming] = useState(false);
  const [clearing, setClearing] = useState(false);

  /**
   * 拼接当前设置分组的翻译键。
   *
   * @param {string} name 文案键名
   * @return {string} 完整的翻译键
   */
  const key = (name) => `settings.cache.${name}`;

  /**
   * 启动异步清理，更新按钮状态并展示结果。成功后关闭设置面板。
   *
   * @return {void} 确认弹窗可以立即关闭
   */
  const clear = () => {
    // 等待同步锁和写库可能耗时，让清理进度留在设置面板。
    setClearing(true);
    clearCachedArticles()
      .then(({ removed, online }) => {
        if (online) {
          toast.success(t(key("clearSuccess"), { count: removed }));
        } else {
          toast.message(t(key("clearOffline")));
        }
        settingsModalOpen.set(false);
      })
      .catch((error) => {
        reportError(error, "cache.clearArticles");
        toast.error(t(key("clearFailed")));
      })
      .finally(() => setClearing(false));
  };

  return (
    <>
      <ItemWrapper title={t(key("title"))}>
        <div className="flex flex-col gap-3 bg-secondary/60 dark:bg-secondary/30 px-2.5 py-3">
          <div className="flex items-start gap-2">
            <SettingIcon variant="red" className="mt-0.5">
              <Database className="size-3" />
            </SettingIcon>
            <p className="text-sm leading-relaxed text-muted-foreground">
              {t(key("description"))}
            </p>
          </div>
          <Button
            variant="destructive"
            size="sm"
            className="self-start"
            disabled={clearing}
            aria-busy={clearing}
            onClick={() => setConfirming(true)}
          >
            {clearing ? (
              <Spinner data-icon="inline-start" />
            ) : (
              <Trash2 data-icon="inline-start" />
            )}
            {t(key("clear"))}
          </Button>
          {clearing && (
            <p role="status" className="text-xs text-muted-foreground">
              {t(key("clearing"))}
            </p>
          )}
        </div>
      </ItemWrapper>
      <CustomAlertDialog
        isOpen={confirming}
        title={t(key("clear"))}
        content={t(key("clearConfirm"))}
        onConfirm={clear}
        onClose={() => setConfirming(false)}
        cancelText={t("common.cancel")}
        confirmText={t(key("clear"))}
      />
    </>
  );
}
