import Image from "next/image";
import Link from "next/link";

export function EmptyState({
  title,
  body,
  href,
  cta,
}: {
  title: string;
  body: string;
  href?: string;
  cta?: string;
}) {
  return (
    <div className="parchment flex flex-col items-center gap-3 p-6 text-center">
      <Image
        src="/assets/pirate/mascot-pirate-waving.webp"
        alt=""
        width={140}
        height={140}
      />
      <h2 className="font-display text-2xl text-ink-900">{title}</h2>
      <p className="max-w-md text-ink-600">{body}</p>
      {href && cta ? (
        <Link href={href} className="btn btn-gold">
          {cta}
        </Link>
      ) : null}
    </div>
  );
}
