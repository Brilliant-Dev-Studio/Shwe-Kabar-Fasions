import type { ReactNode } from "react";
import type { CategoryId } from "@/lib/catalog";

const categoryPaths: Record<CategoryId, ReactNode> = {
  adult: (
    <>
      <circle cx="12" cy="7" r="3" />
      <path d="M6 21v-2a6 6 0 0 1 12 0v2" />
    </>
  ),
  men: <path d="M8 3 3 6l2 5 2-1v11h10V10l2 1 2-5-5-3a4 4 0 0 1-8 0Z" />,
  women: <path d="M9 3h6l-1 5 5 13H5l5-13-1-5Zm1 5h4" />,
  boys: (
    <>
      <path d="M8 3 4 5.5l1.5 4L8 8.5V13h8V8.5l2.5 1L20 5.5 16 3a4 4 0 0 1-8 0Z" />
      <path d="M8 15h8l1 6h-4l-1-3-1 3H7l1-6Z" />
    </>
  ),
  girls: <path d="M9 3 5 5l1.5 4L9 8l-4 13h14L15 8l2.5 1L19 5l-4-2a3 3 0 0 1-6 0ZM9 11h6" />,
  umbrella: <path d="M2 12a10 10 0 0 1 20 0H2Zm10-10v18a2 2 0 0 0 4 0" />,
  raincoat: (
    <>
      <path d="M8 8a4 4 0 0 1 8 0l4 3v8h-3v2H7v-2H4v-8l4-3Z" />
      <path d="M12 10v11M9 7a3 3 0 0 0 6 0" />
    </>
  ),
  blanket: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="M3 10h18M8 10v9M14 10v9" />
    </>
  ),
  "mosquito-net": <path d="M9 3h6M12 3v3M12 6C7 8 4 13 3 21h18c-1-8-4-13-9-15Zm0 0v15M8 10l-1 11m9-11 1 11" />,
  towel: <path d="M3 4h18M6 4v16h12V4M6 16h12M6 18h12" />,
  underwear: <path d="M4 6h16v3l1 10h-7l-2-5-2 5H3l1-10V6Zm0 3h16" />,
  gloves: <path d="M7 21v-4l-3-5a1.5 1.5 0 0 1 2.5-1.5L8 12V5a1.3 1.3 0 0 1 2.6 0v5-7a1.3 1.3 0 0 1 2.6 0v7-6a1.3 1.3 0 0 1 2.6 0v6-4a1.3 1.3 0 0 1 2.6 0v9l-2 3v3H7Z" />,
  socks: <path d="M9 3h7v10l4 4a3 3 0 0 1-4 4l-6-5a3 3 0 0 1-1-2V3Zm0 4h7" />,
};

const uiPaths = {
  search: (
    <>
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-4-4" />
    </>
  ),
  cart: (
    <>
      <path d="M3 4h2l2.5 11h11L21 7H6" />
      <circle cx="9" cy="19.5" r="1.3" />
      <circle cx="17" cy="19.5" r="1.3" />
    </>
  ),
  heart: <path d="M12 20s-8-4.8-8-10.5A4.5 4.5 0 0 1 12 7a4.5 4.5 0 0 1 8 2.5C20 15.2 12 20 12 20Z" />,
  menu: <path d="M4 6h16M4 12h16M4 18h16" />,
  close: <path d="m6 6 12 12M18 6 6 18" />,
  chevron: <path d="m9 6 6 6-6 6" />,
  back: <path d="m15 6-6 6 6 6" />,
  grid: (
    <>
      <rect x="4" y="4" width="6" height="6" rx="1" />
      <rect x="14" y="4" width="6" height="6" rx="1" />
      <rect x="4" y="14" width="6" height="6" rx="1" />
      <rect x="14" y="14" width="6" height="6" rx="1" />
    </>
  ),
  plus: <path d="M12 5v14M5 12h14" />,
  minus: <path d="M5 12h14" />,
  check: <path d="m5 12 5 5 9-10" />,
  truck: (
    <>
      <path d="M2 6h12v10H2zM14 10h4l3 3v3h-7" />
      <circle cx="6" cy="18" r="2" />
      <circle cx="17" cy="18" r="2" />
    </>
  ),
  cash: (
    <>
      <rect x="2" y="6" width="20" height="12" rx="2" />
      <circle cx="12" cy="12" r="2.5" />
    </>
  ),
  swap: <path d="M4 8h14l-3-3M20 16H6l3 3" />,
  user: (
    <>
      <circle cx="12" cy="8" r="3.2" />
      <path d="M5 19.5a7 7 0 0 1 14 0" />
    </>
  ),
};

function Svg({ children, className, filled }: { children: ReactNode; className?: string; filled?: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill={filled ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className ?? "size-5"}
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}

export function Icon({ name, className, filled }: { name: keyof typeof uiPaths; className?: string; filled?: boolean }) {
  return (
    <Svg className={className} filled={filled}>
      {uiPaths[name]}
    </Svg>
  );
}

export function CategoryIcon({ id, className }: { id: CategoryId; className?: string }) {
  return <Svg className={className ?? "size-6"}>{categoryPaths[id]}</Svg>;
}
