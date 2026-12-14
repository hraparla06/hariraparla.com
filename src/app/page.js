import HeroEffect from "@/components/HeroEffect";
import ProjectIcon from "@/components/ProjectIcon";
import Hint from "@/components/Hint";
import { profile, about, experience, projects } from "@/data";
import { GitHubIcon, LinkedInIcon, EmailIcon } from "@/components/Icons";

const ease = "transition-colors duration-150 ease-in-out";
const textLink = `underline decoration-1 underline-offset-4 decoration-accent/60 hover:text-accent hover:decoration-accent ${ease}`;

function ext(href) {
  return href.startsWith("http") ? { target: "_blank", rel: "noreferrer" } : {};
}

// Section: label column on the left (matches the hero's 1.4fr / 1fr rhythm on the right side)
function Section({ id, title, children }) {
  return (
    <section id={id} className="scroll-mt-16 border-b border-rule">
      <div className="mx-auto max-w-[900px]">
        <header className="px-6 pb-2 pt-8 md:pt-10">
          <h2 className="font-serif text-3xl font-medium tracking-[-0.02em]">{title}</h2>
        </header>
        <div className="pb-2 md:pb-4">{children}</div>
      </div>
    </section>
  );
}

function Row({ children, href }) {
  const cls = `block border-b border-rule px-6 py-6 last:border-b-0 hover:bg-mist ${ease}`;
  return href ? <a href={href} className={`group ${cls}`} {...ext(href)}>{children}</a> : <div className={cls}>{children}</div>;
}

function Tech({ items }) {
  // each tag keeps its dot with it, so a wrapped line never starts with "·"
  return (
    <p className="mt-3 font-mono text-xs text-graphite">
      {items.map((t, i) => (
        <span key={t}><span className="whitespace-nowrap">{t}{i < items.length - 1 ? " ·" : ""}</span>{" "}</span>
      ))}
    </p>
  );
}

export default function Home() {
  return (
    <>
      <nav className="sticky top-0 z-10 border-b border-rule bg-stone/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-6xl items-center justify-center px-6 py-4">
          <div className="flex gap-6 text-sm text-graphite">
            {["Work", "Projects", "Contact"].map((l) => (
              <a key={l} href={`#${l.toLowerCase()}`} className={`hover:text-accent ${ease}`}>{l}</a>
            ))}
          </div>
        </div>
      </nav>

      <main>
        {/* Hero: asymmetric 1.4fr / 1fr with vertical hairline, interactive canvas behind */}
        <section className="relative overflow-hidden border-b border-rule">
          <HeroEffect />
          <div className="relative px-6 pb-2 pt-14 text-center sm:pt-20">
            <h1 className="mx-auto font-serif text-[clamp(3.25rem,12vw,9.5rem)] font-medium leading-none tracking-[-0.02em]">{profile.name}</h1>
            <p data-intro-label style={{ display: "none", opacity: 0 }} className="mt-3 font-mono text-xs uppercase tracking-[0.18em] text-graphite transition-opacity duration-500">
              <span className="hidden sm:inline">hover · click &amp; hold</span>
              <span className="sm:hidden">touch &amp; hold</span>
            </p>
          </div>
          <div className="relative mx-auto max-w-2xl px-6 pb-16 pt-8 text-center md:pb-20 md:pt-10">
            <p className="text-xl leading-snug">{profile.tagline}</p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-3">
              <a href={profile.linkedin} {...ext(profile.linkedin)} className={`inline-flex items-center gap-2 text-sm ${textLink}`}><LinkedInIcon />LinkedIn</a>
              <a href={profile.github} {...ext(profile.github)} className={`inline-flex items-center gap-2 text-sm ${textLink}`}><GitHubIcon />GitHub</a>
              <a href={`mailto:${profile.email}`} className={`inline-flex items-center gap-2 text-sm ${textLink}`}><EmailIcon />Email</a>
            </div>
          </div>
        </section>

        <Section id="currently" title="Currently">
          <div className="space-y-4 px-6 pb-8 pt-3">
            {about.map((p) => <p key={p} className="max-w-2xl leading-relaxed text-graphite">{p}</p>)}
          </div>
        </Section>

        <Section id="work" title="Work">
          {experience.map((job) => (
            <Row key={job.company + job.role}>
              <div>
                <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                  <h3 className="text-lg font-semibold">{job.role}</h3>
                  <span className="font-mono text-xs text-graphite">{job.dates}</span>
                </div>
                <p className="mt-1">{job.company}</p>
                {job.team && <p className="mt-0.5 text-graphite">{job.team}</p>}
              </div>
            </Row>
          ))}
        </Section>

        <Section id="projects" title="Projects">
          {projects.map((p) => (
            <Row key={p.name} href={p.link || undefined}>
              <div className="flex items-center gap-5 sm:gap-7">
                {p.icon && <ProjectIcon kind={p.icon} />}
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                    <h3 className="text-lg font-semibold">
                      {/* the name underlines when the row is hovered, so it reads as a link */}
                      <span className={p.link ? "underline decoration-transparent decoration-2 underline-offset-4 transition-colors duration-150 group-hover:decoration-accent group-focus-visible:decoration-accent" : ""}>{p.name}</span>
                      {p.link && <span className="ml-1 inline-block transition-transform duration-150 group-hover:-translate-y-0.5 group-hover:translate-x-0.5">↗</span>}
                    </h3>
                    {p.date && <span className="font-mono text-xs text-graphite">{p.date}</span>}
                  </div>
                  <p className="mt-2 max-w-2xl leading-relaxed">{p.description}</p>
                  <Tech items={p.tags} />
                </div>
              </div>
            </Row>
          ))}
        </Section>

        <Section id="contact" title="Contact">
          <div className="px-6 py-6">
            <p className="max-w-xl leading-relaxed text-graphite">
              Always happy to chat about AI agents, systems, or whatever you&apos;re building. Feel free to reach out on any of these.
            </p>
            <ul className="mt-5 space-y-3">
              {[
                { icon: <EmailIcon />, label: "Email", href: `mailto:${profile.email}`, text: profile.email },
                { icon: <LinkedInIcon />, label: "LinkedIn", href: profile.linkedin, text: profile.linkedin.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "") },
                { icon: <GitHubIcon />, label: "GitHub", href: profile.github, text: profile.github.replace(/^https?:\/\/(www\.)?/, "") },
              ].map((c) => (
                <li key={c.label} className="flex items-center gap-3">
                  <span className="shrink-0 text-ink">{c.icon}</span>
                  <span className="w-[4.75rem] shrink-0 font-medium">{c.label}:</span>
                  <a href={c.href} {...(c.href.startsWith("mailto:") ? {} : ext(c.href))} className={`min-w-0 break-all ${textLink}`}>{c.text}</a>
                </li>
              ))}
            </ul>
          </div>
        </Section>
      </main>

      <Hint />

      <footer className="mx-auto flex max-w-[900px] flex-wrap justify-between gap-2 px-6 py-8 font-mono text-xs text-graphite">
        <span>© {new Date().getFullYear()} {profile.fullName}</span>
      </footer>
    </>
  );
}
