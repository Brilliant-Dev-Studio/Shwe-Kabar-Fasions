"use client";

export function customerInitial(name: string, email: string) {
  const source = name.trim() || email.trim() || "C";
  return source.charAt(0).toUpperCase();
}

export function CustomerAvatar({
  name,
  email,
  avatar,
  size = 40,
}: {
  name: string;
  email: string;
  avatar?: string | null;
  size?: number;
}) {
  const initial = customerInitial(name, email);
  if (avatar) {
    return (
      // Customer photos can be data URLs or a Google profile image.
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={avatar}
        alt=""
        width={size}
        height={size}
        className="rounded-full object-cover"
        style={{ width: size, height: size }}
      />
    );
  }
  return (
    <span
      aria-hidden
      className="grid place-items-center rounded-full bg-sky-deep text-sm font-semibold text-white"
      style={{ width: size, height: size }}
    >
      {initial}
    </span>
  );
}
