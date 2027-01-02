import type { CategoryId } from "@/lib/catalog";

export function CategoryIllustration({
  id,
  className,
}: {
  id: CategoryId;
  className?: string;
}) {
  return (
    // Local SVG illustrations are served as static files.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={`/images/categories/${id}.svg`}
      alt=""
      className={className ?? "size-8"}
    />
  );
}
