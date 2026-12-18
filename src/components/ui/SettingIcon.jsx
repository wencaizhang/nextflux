/** 为设置项提供统一的图标底板、颜色和尺寸。 */

import { cn } from "@/lib/utils";

/**
 * 渲染设置项图标及其彩色底板。
 *
 * @param {object} props 图标属性
 * @param {string} [props.variant="default"] 底板配色
 * @param {string} [props.className] 底板附加样式类
 * @param {import("react").ReactNode} props.children 底板内的图标
 * @return {import("react").ReactElement} 设置项图标
 */
export default function SettingIcon({
  variant = "default",
  className,
  children,
}) {
  const colorVariants = {
    default: "bg-gray-500",
    blue: "bg-blue-500",
    purple: "bg-purple-500",
    green: "bg-green-500",
    red: "bg-red-500",
    pink: "bg-pink-500",
    amber: "bg-amber-500",
    orange: "bg-orange-500",
    cyan: "bg-cyan-500",
  };

  return (
    <div
      className={cn(
        "relative flex items-center justify-center shrink-0 size-6 rounded-[6px] shadow-sm",
        colorVariants[variant],
        className,
        "before:content-[''] before:absolute before:inset-0 before:rounded-[inherit] before:pointer-events-none before:bg-gradient-to-b before:from-white/40 before:to-transparent",
      )}
    >
      <div className="flex items-center justify-center shrink-0 size-4 text-primary-foreground">
        {children}
      </div>
    </div>
  );
}
