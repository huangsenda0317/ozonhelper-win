interface NavSubProps {
  title: string;
  links?: { label: string; href: string }[];
  cta?: { label: string; href: string };
}

export function NavSub({ title, links, cta }: NavSubProps) {
  return (
    <nav className="bg-canvas-parchment/80 backdrop-blur-xl h-[52px] flex items-center px-8 border-b border-divider-soft sticky top-11 z-10">
      <div className="max-w-[1440px] mx-auto w-full flex items-center justify-between">
        <h1 className="font-display text-[21px] font-semibold tracking-[0.231px]">{title}</h1>
        <div className="flex items-center gap-6">
          {links?.map((link) => (
            <a key={link.href} href={link.href} className="text-sm text-ink-muted-80 hover:text-ink transition-colors">
              {link.label}
            </a>
          ))}
          {cta && (
            <a
              href={cta.href}
              className="bg-primary text-on-primary rounded-pill px-[22px] py-[11px] text-[17px]"
            >
              {cta.label}
            </a>
          )}
        </div>
      </div>
    </nav>
  );
}
