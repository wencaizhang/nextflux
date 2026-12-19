// 渲染文章图片，并在加载失败后保留浏览器请求的地址供排查。
import { PhotoView } from "react-photo-view";
import { memo, useState } from "react";
import { ImageOff } from "lucide-react";
import { useTranslation } from "react-i18next";
import { cn } from "@/lib/utils.js";
import { Image } from "@/components/ui/Image.jsx";
import {
  matchesFailure,
  resolveFailureUrl,
} from "@/domain/articles/imageFailure.js";

/**
 * 渲染文章图片或可展开的失败详情。
 *
 * @param {object} props - 图片渲染参数。
 * @param {object} props.imgNode - 包含图片地址和替代文字的 HTML 节点。
 * @param {string} [props.type="article"] - 正文图片或附件图片的布局类型。
 * @return {import("react").ReactElement} 图片或失败占位。
 */
function ArticleImage({ imgNode, type = "article" }) {
  const { t } = useTranslation();
  const [failure, setFailure] = useState(null);

  const { src, alt = "" } = imgNode.attribs;

  if (matchesFailure(failure, src)) {
    return (
      <div
        className={cn(
          "h-full min-h-[200px] flex items-center justify-center",
          type === "article"
            ? "max-w-[calc(100%+2.5rem)]! -mx-5 bg-background"
            : "",
          type === "enclosure"
            ? "rounded-lg shadow-custom! mx-auto overflow-hidden w-fit bg-background"
            : "",
        )}
      >
        <details className="w-full min-w-0 px-4 text-center text-muted-foreground">
          <summary className="cursor-pointer text-sm">
            <ImageOff aria-hidden="true" className="mr-2 inline size-5" />
            {t("articleView.imageError")}
          </summary>
          {alt && <p className="my-2 text-sm">{alt}</p>}
          {failure.url && (
            <code className="mt-2 block select-all break-all text-left text-xs">
              {failure.url}
            </code>
          )}
        </details>
      </div>
    );
  }

  return (
    <PhotoView key={src} src={src}>
      <div>
        <div
          className={cn(
            "flex justify-center my-1",
            type === "article" ? "max-w-[calc(100%+2.5rem)]! -mx-5" : "",
            type === "enclosure"
              ? "rounded-lg shadow-custom! mx-auto overflow-hidden w-fit"
              : "",
          )}
        >
          <Image
            src={src}
            alt={alt}
            loading="eager"
            className="h-auto object-cover m-0"
            onError={(event) => {
              // 图片节点会被占位替换，先保存浏览器选中的地址。
              const currentSrc = event.currentTarget.currentSrc;
              setFailure({
                src,
                url: resolveFailureUrl(src, currentSrc, import.meta.env.DEV),
              });
            }}
          />
        </div>
      </div>
    </PhotoView>
  );
}

const arePropsEqual = (prevProps, nextProps) => {
  return (
    prevProps.imgNode.attribs.src === nextProps.imgNode.attribs.src &&
    prevProps.type === nextProps.type
  );
};

export default memo(ArticleImage, arePropsEqual);
