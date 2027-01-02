import Image from "next/image";
import Link from "next/link";

const phones = ["02-4073 445", "02-4000 418", "09-511 8862", "09-76 511 8862"];

const columns = [
  {
    title: "Our Service",
    links: [
      { label: "About Us", href: "#" },
      { label: "Contact Us", href: "#" },
      { label: "Delivery", href: "#" },
      { label: "Bank Account", href: "#" },
    ],
  },
  {
    title: "Useful Info",
    links: [
      { label: "Recently Viewed Products", href: "#" },
      { label: "Privacy Policy", href: "#" },
      { label: "Refund And Returns Policy", href: "#" },
      { label: "Terms Of Use", href: "#" },
    ],
  },
  {
    title: "Customer Area",
    links: [
      { label: "My Account", href: "#" },
      { label: "Cart", href: "/cart" },
      { label: "Orders", href: "#" },
      { label: "Address", href: "#" },
    ],
  },
];

const social = [
  {
    label: "Facebook",
    href: "https://www.facebook.com/GoldenWorldFashion/",
    path: "M14 9h3V6h-3c-2.2 0-4 1.8-4 4v2H8v3h2v7h3v-7h2.6L16 12h-3V10c0-.6.4-1 1-1Z",
  },
  {
    label: "TikTok",
    href: "https://www.tiktok.com/@goldenworldfashion",
    path: "M14.5 3c.4 2.6 1.9 4.4 4.5 4.7v3.1c-1.5 0-2.9-.5-4.1-1.3v6.2A6.3 6.3 0 1 1 8.2 9.6v3.2a3.2 3.2 0 1 0 2.3 3.1V3h4Z",
  },
  {
    label: "WhatsApp",
    href: "https://wa.me/959765118862",
    path: "M12 3.2A8.3 8.3 0 0 0 4.8 16.7L4 20.8l4.2-.8A8.3 8.3 0 1 0 12 3.2Zm4.7 11.8c-.2.6-1.2 1.1-1.7 1.1-.4 0-.9.2-3-.9-2.5-1.3-4.1-3.8-4.2-4-.1-.2-1-1.3-1-2.5s.6-1.8.9-2c.2-.2.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.8 1.9c.1.2.1.4 0 .6l-.4.5c-.1.2-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.2 1 2.1 1.4 2.4 1.5.3.1.5.1.7-.1l.8-1c.2-.2.4-.2.6-.1l1.8.9c.2.1.4.2.4.3 0 .2 0 .8-.2 1.4Z",
  },
  {
    label: "Instagram",
    href: "https://www.instagram.com/goldenworldfashionwholesale",
    path: "M8 4h8a4 4 0 0 1 4 4v8a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4V8a4 4 0 0 1 4-4Zm8 1.8H8A2.2 2.2 0 0 0 5.8 8v8A2.2 2.2 0 0 0 8 18.2h8A2.2 2.2 0 0 0 18.2 16V8A2.2 2.2 0 0 0 16 5.8ZM12 8.4A3.6 3.6 0 1 1 8.4 12 3.6 3.6 0 0 1 12 8.4Zm0 1.6A2 2 0 1 0 14 12a2 2 0 0 0-2-2Zm4.3-3.1a.9.9 0 1 1-.9.9.9.9 0 0 1 .9-.9Z",
  },
  {
    label: "Telegram",
    href: "https://t.me/GoldenWorldFashionWholesale",
    path: "M20.7 4.4 3.9 10.8c-1.1.4-1.1 1.1-.2 1.4l4.3 1.3 1.6 5.1c.2.6.1.8.8.8.5 0 .7-.2 1-.5l2.4-2.3 4.9 3.6c.9.5 1.5.2 1.8-.8l3.2-15c.3-1.3-.5-1.8-1.5-1.4ZM9.3 13.6l8.6-5.4c.4-.3.8-.1.5.2l-7 6.3-.3 2.9-1.8-4Z",
  },
  {
    label: "YouTube",
    href: "#",
    path: "M21.6 7.2a2.7 2.7 0 0 0-1.9-1.9C18 5 12 5 12 5s-6 0-7.7.3A2.7 2.7 0 0 0 2.4 7.2 28 28 0 0 0 2 12a28 28 0 0 0 .4 4.8 2.7 2.7 0 0 0 1.9 1.9C6 19 12 19 12 19s6 0 7.7-.3a2.7 2.7 0 0 0 1.9-1.9A28 28 0 0 0 22 12a28 28 0 0 0-.4-4.8ZM10 15.2V8.8L15.5 12 10 15.2Z",
  },
];

function FooterLink({ href, label }: { href: string; label: string }) {
  const className = "text-sm text-ink hover:text-brand-red";
  if (href.startsWith("/")) {
    return (
      <Link href={href} className={className}>
        {label}
      </Link>
    );
  }
  return (
    <a href={href} className={className}>
      {label}
    </a>
  );
}

export function Footer() {
  return (
    <footer className="bg-white text-ink">
      <div className="wrap grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-5">
        <div>
          <Image src="/logo.png" alt="Golden World ရွှေကမ္ဘာ အထည်ဆိုင် logo" width={96} height={96} className="mb-4 size-24" />
          <p className="text-lg font-bold text-brand-red">09 - 76 511 8862</p>
          <ul className="mt-3 space-y-1 text-sm">
            {phones.map((phone) => (
              <li key={phone}>
                <a href={`tel:${phone.replace(/\s+/g, "")}`} className="hover:text-brand-red">
                  {phone}
                </a>
              </li>
            ))}
          </ul>
          <p className="mt-4 font-myanmar text-sm leading-relaxed">
            အမှတ်(N-11)၊ 27 လမ်း (အပြင်သံတံတား)၊ 84 x 85 လမ်းကြား၊ မန္တလေး၊ မြန်မာ
          </p>
          <a href="mailto:info@goldenworldfashion.com" className="mt-3 inline-block text-sm hover:text-brand-red">
            info@goldenworldfashion.com
          </a>
        </div>

        {columns.map((column) => (
          <div key={column.title}>
            <h2 className="text-base font-bold text-brand-red">{column.title}</h2>
            <ul className="mt-4 space-y-2.5">
              {column.links.map((link) => (
                <li key={link.label}>
                  <FooterLink href={link.href} label={link.label} />
                </li>
              ))}
            </ul>
          </div>
        ))}

        <div>
          <h2 className="text-base font-bold text-brand-red">Get The App</h2>
          <div className="mt-4 flex flex-col gap-2.5">
            <a
              href="#"
              className="inline-flex h-[46px] w-[168px] items-center gap-2.5 rounded-[8px] border border-[#a6a6a6] bg-black px-2.5 text-white"
              aria-label="GET IT ON Google Play"
            >
              <svg viewBox="0 0 24 24" className="size-7 shrink-0" aria-hidden="true">
                <path fill="#00d2ff" d="M3.6 2.3c-.4.3-.6.8-.6 1.5v16.4c0 .7.2 1.2.6 1.5l9.2-9.7L3.6 2.3Z" />
                <path fill="#00f076" d="m13.8 12.1 2.7-2.8-11.3-6.5c-.4-.2-.8-.2-1.1 0l9.7 9.3Z" />
                <path fill="#ffce00" d="m16.5 14.8-2.7-2.7-9.7 9.3c.3.2.7.2 1.1 0l11.3-6.6Z" />
                <path fill="#ff3a44" d="m20.7 10.7-3.3-1.9-3 3.2 3 3.2 3.3-1.9c1-.6 1-2 0-2.6Z" />
              </svg>
              <span className="leading-none">
                <span className="block text-[9px] font-medium tracking-[0.08em]">GET IT ON</span>
                <span className="mt-0.5 block text-[17px] font-semibold tracking-tight">Google Play</span>
              </span>
            </a>
            <a
              href="#"
              className="inline-flex h-[46px] w-[168px] items-center gap-2.5 rounded-[8px] border border-[#a6a6a6] bg-black px-2.5 text-white"
              aria-label="Available on the App Store"
            >
              <svg viewBox="0 0 24 24" className="size-7 shrink-0" aria-hidden="true">
                <path fill="currentColor" d="M16.4 12.7c0-2.3 1.9-3.4 2-3.5-1.1-1.6-2.8-1.8-3.4-1.8-1.4-.2-2.8.9-3.5.9s-1.8-.8-3-.8c-1.5 0-3 .9-3.8 2.3-1.6 2.8-.4 7 1.2 9.3.8 1.1 1.7 2.4 3 2.3 1.2 0 1.6-.8 3.1-.8s1.8.8 3.1.7c1.3 0 2.1-1.1 2.9-2.3.9-1.3 1.3-2.6 1.3-2.6s-2.5-1-2.5-3.7ZM14.7 6.3c.6-.8 1.1-1.9.9-3-1 .1-2.1.7-2.8 1.5-.6.7-1.2 1.8-1 2.9 1.1.1 2.2-.5 2.9-1.4Z" />
              </svg>
              <span className="leading-none">
                <span className="block text-[9px] font-medium">Available on the</span>
                <span className="mt-0.5 block text-[17px] font-semibold tracking-tight">App Store</span>
              </span>
            </a>
          </div>

          <h2 className="mt-8 text-base font-bold text-brand-red">Follow on Social</h2>
          <ul className="mt-4 flex flex-wrap gap-2">
            {social.map((item) => (
              <li key={item.label}>
                <a
                  href={item.href}
                  aria-label={item.label}
                  className="grid size-10 place-items-center rounded-full bg-[#f6f0e4] text-ink hover:bg-brand-red hover:text-white"
                >
                  <svg viewBox="0 0 24 24" className="size-5" aria-hidden="true">
                    <path fill="currentColor" d={item.path} />
                  </svg>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  );
}
