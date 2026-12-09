import { siX, siYcombinator } from "simple-icons";

// LinkedIn is not in simple-icons; this is Phosphor's LinkedinLogo (fill weight, MIT), the icon family of Icon.tsx.
const LINKEDIN =
  "M216,24H40A16,16,0,0,0,24,40V216a16,16,0,0,0,16,16H216a16,16,0,0,0,16-16V40A16,16,0,0,0,216,24ZM96,176a8,8,0,0,1-16,0V112a8,8,0,0,1,16,0ZM88,96a12,12,0,1,1,12-12A12,12,0,0,1,88,96Zm96,80a8,8,0,0,1-16,0V140a20,20,0,0,0-40,0v36a8,8,0,0,1-16,0V112a8,8,0,0,1,15.79-1.78A36,36,0,0,1,184,140Z";

/** Share the article on X, LinkedIn and Hacker News. */
export function ShareLinks({ url, title, className = "" }: { url: string; title: string; className?: string }) {
  const u = encodeURIComponent(url);
  const t = encodeURIComponent(title);
  const links = [
    { label: "Share on X", href: `https://x.com/intent/post?text=${t}&url=${u}`, path: siX.path, box: "0 0 24 24", size: 15 },
    { label: "Share on LinkedIn", href: `https://www.linkedin.com/sharing/share-offsite/?url=${u}`, path: LINKEDIN, box: "0 0 256 256", size: 19 },
    { label: "Share on Hacker News", href: `https://news.ycombinator.com/submitlink?u=${u}&t=${t}`, path: siYcombinator.path, box: "0 0 24 24", size: 16 },
  ];
  return (
    <div className={`flex items-center gap-4 ${className}`}>
      {links.map((l) => (
        <a
          key={l.label}
          href={l.href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={l.label}
          title={l.label}
          className="grid size-6 place-items-center text-subtle transition-colors duration-300 hover:text-fg"
        >
          <svg viewBox={l.box} width={l.size} height={l.size} aria-hidden="true" focusable="false">
            <path d={l.path} fill="currentColor" />
          </svg>
        </a>
      ))}
    </div>
  );
}
