import { siClaude, siCursor, siGithub, siGithubactions, siGithubcopilot, siGooglecloud, siOpentofu, siTerraform } from "simple-icons";
import { Frame, Guides } from "@/components/ui/primitives";

const LOGOS = [
  { icon: siGithub, name: "GitHub" },
  { icon: siTerraform, name: "Terraform" },
  { icon: siOpentofu, name: "OpenTofu" },
  { icon: siGithubactions, name: "GitHub Actions" },
  { icon: siGooglecloud, name: "Google Cloud" },
  { icon: siGithubcopilot, name: "Copilot" },
  { icon: siClaude, name: "Claude Code" },
  { icon: siCursor, name: "Cursor" },
  { icon: null, name: "AWS" },
  { icon: null, name: "Azure" },
];

export function WorksWith() {
  return (
    <section data-theme="paper" className="relative bg-bg py-[34px]">
      <Guides />
      <Frame>
        <div data-reveal-group className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <p data-reveal className="mono-label max-w-[150px] leading-[1.5] text-subtle">
            Works with what you already run
          </p>
          <ul className="flex flex-wrap items-center gap-x-6 gap-y-3 text-muted">
            {LOGOS.map((l) => (
              <li data-reveal key={l.name} className="flex items-center gap-2 text-[14px] transition-colors duration-300 hover:text-fg">
                {l.icon && (
                  <svg viewBox="0 0 24 24" width={16} height={16} aria-hidden fill="currentColor">
                    <path d={l.icon.path} />
                  </svg>
                )}
                {l.name}
              </li>
            ))}
          </ul>
        </div>
      </Frame>
    </section>
  );
}
