import Link from "next/link";

type Variant = "horizontal" | "stacked" | "symbol";

const ASSETS: Record<Variant, { src: string; width: number; height: number }> = {
  horizontal: { src: "/brand/arroba-real-horizontal.svg", width: 896, height: 256 },
  stacked: { src: "/brand/arroba-real-stacked.svg", width: 480, height: 360 },
  symbol: { src: "/brand/arroba-real-symbol.svg", width: 256, height: 256 },
};

export function BrandLogo({
  variant = "horizontal",
  className = "h-10 w-auto",
  href,
}: {
  variant?: Variant;
  className?: string;
  href?: string;
}) {
  const asset = ASSETS[variant];
  const img = (
    <img
      src={asset.src}
      width={asset.width}
      height={asset.height}
      alt="Arroba Real"
      className={className}
      decoding="async"
    />
  );

  if (href) {
    return (
      <Link href={href} className="inline-flex items-center focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent rounded-lg" aria-label="Arroba Real — Início">
        {img}
      </Link>
    );
  }

  return img;
}
