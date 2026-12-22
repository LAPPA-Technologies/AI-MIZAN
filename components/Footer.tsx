import Link from "next/link";

type FooterProps = {
  labels: Record<string, string>;
};

// Compact footer: one row of links, one line of legal text.
const Footer = ({ labels }: FooterProps) => {
  const year = new Date().getFullYear();
  const links: [string, string | undefined][] = [
    ["/simulateurs", labels.navSimulators],
    ["/guides", labels.navGuides],
    ["/laws", labels.navLaws],
    ["/about", labels.navAbout],
    ["/confidentialite", labels.footerPrivacy],
    ["/conditions", labels.footerTerms],
  ];

  return (
    <footer className="border-t border-slate-200 bg-slate-50">
      <div className="container py-5 space-y-3 text-center">
        <nav className="flex flex-wrap justify-center gap-x-5 gap-y-2 text-sm">
          {links.filter(([, label]) => label).map(([href, label]) => (
            <Link key={label} href={href} className="text-slate-600 hover:text-green-700 transition-colors">{label}</Link>
          ))}
        </nav>
        <p className="text-xs text-slate-500">
          © {year} AI-Mizan · {labels.footerDisclaimer} · {labels.footerContact}
        </p>
      </div>
    </footer>
  );
};

export default Footer;
