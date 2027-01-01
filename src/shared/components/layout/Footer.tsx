import {
  Facebook,
  HeartHandshake,
  Instagram,
  Linkedin,
  MapPin,
  ShieldCheck,
  Twitter,
} from "lucide-react";

import { Link } from "react-router-dom";

const LINK_SECTIONS = [
  {
    title: "Explore",
    links: [
      { label: "Browse Requirements", to: "/explore" },
      { label: "Post a Requirement", to: "/create-post" },
      { label: "Find Helpers", to: "/helpers" },
      { label: "Become a Helper", to: "/become-a-helper" },
      { label: "Cities We Cover", to: "/local" },
    ],
  },
  {
    title: "Community",
    links: [
      { label: "How It Works", to: "/how-it-works" },
      { label: "Trust Score", to: "/trust#score" },
      { label: "Badges & Verification", to: "/trust#badges" },
      { label: "Community Guidelines", to: "/safety#guidelines" },
      { label: "Safety Tips", to: "/safety#safety-tips" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About", to: "/about" },
      { label: "Pricing", to: "/pricing" },
      { label: "Help Center", to: "/help" },
      { label: "Contact Us", to: "/contact" },
      { label: "Privacy Policy", to: "/legal#privacy" },
      { label: "Terms & Conditions", to: "/legal#terms" },
    ],
  },
];

const socialLinks = [
  { label: "Facebook", href: "https://www.facebook.com/huntintown", icon: Facebook },
  { label: "LinkedIn", href: "https://www.linkedin.com/company/hunt-in-town", icon: Linkedin },
  { label: "Twitter", href: "https://twitter.com/huntintown", icon: Twitter },
  { label: "Instagram", href: "https://www.instagram.com/huntintown", icon: Instagram },
];

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="relative overflow-hidden border-t theme-divider">
      <div className="hero-glow pointer-events-none absolute inset-x-0 top-0 h-72" aria-hidden="true" />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-(--app-accent) to-transparent opacity-60" />

      <div className="relative px-4 pt-6 pb-6">
        <div className="grid gap-6 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-5">
            <h2 className="text-4xl font-black tracking-tight theme-text-primary">
              Hunt<span className="landing-eyebrow">InTown</span>
            </h2>

            <p className="mt-3 max-w-md text-sm leading-7 theme-text-muted lg:mt-5">
              A local-first network where neighbours ask for help, people
              nearby offer it, and reputation grows through real work.
            </p>

            <div className="mt-4 space-y-3 lg:mt-7">
              {[
                { icon: ShieldCheck, text: "No platform commission", color: "text-emerald-400" },
                { icon: HeartHandshake, text: "Community-driven reputation", color: "text-sky-400" },
                { icon: MapPin, text: "Built for local communities", color: "text-[#FF3F3F]" },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.text} className="flex items-center gap-3 text-sm theme-text-secondary">
                    <div className="landing-icon-box flex h-8 w-8 items-center justify-center rounded-lg">
                      <Icon className={`h-4 w-4 ${item.color}`} />
                    </div>
                    {item.text}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-7 grid grid-cols-2 gap-8 sm:grid-cols-3">
            {LINK_SECTIONS.map((section) => (
              <div key={section.title}>
                <h3 className="mb-3 text-sm font-bold theme-text-primary">
                  {section.title}
                </h3>
                <div>
                  {section.links.map((link) => (
                    <Link
                      key={link.label}
                      to={link.to}
                      className="block py-1.5 text-sm text-zinc-400 transition hover:text-[#FF3F3F]"
                    >
                      {link.label}
                    </Link>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-5 border-t theme-divider pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm theme-text-muted">
            © {currentYear} HuntInTown. Built with community in mind.
          </p>

          <div className="flex items-center gap-3">
            {socialLinks.map((item) => {
              const Icon = item.icon;
              return (
                <a
                  key={item.label}
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={item.label}
                  className="landing-btn-secondary flex h-10 w-10 items-center justify-center rounded-xl theme-text-muted hover:text-(--app-accent)"
                >
                  <Icon className="h-5 w-5" />
                </a>
              );
            })}
          </div>
        </div>
      </div>
    </footer>
  );
}
