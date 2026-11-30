import { COPY } from "@/content/copy";
import { CHROME } from "@/content/site/chrome";
import { DEMO } from "@/content/site/pages";
import { Assistant } from "@/components/Assistant";
import { Library } from "@/components/Library";
import { Orrery } from "@/components/Orrery";
import { CtaPanel, Method, SectionHead } from "@/components/Sections";
import { Shell } from "@/components/Shell";
import { Workflow } from "@/components/Workflow";
import { href } from "@/lib/routes";
import { localeOf, pageMetadata } from "@/lib/meta";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props) {
  return pageMetadata(await localeOf(params), "demo");
}

/** The interactive sandbox (previously the whole site at /{locale}/). Old #section and ?q= links are forwarded here. */
export default async function DemoPage({ params }: Props) {
  const locale = await localeOf(params);
  const C = COPY[locale];
  const D = DEMO[locale];
  return (
    <Shell locale={locale} page="demo" skipTo="assistant" skipLabel={C.skip}>
      <section className="hero hero-demo" aria-labelledby="hero-title">
        <div className="wrap hero-grid">
          <div className="hero-copy">
            <p className="kicker mono">{D.eyebrow}</p>
            <h1 id="hero-title" className="hero-title">
              {C.hero.title}
            </h1>
            <p className="hero-lede">{C.hero.lede}</p>
            <div className="hero-actions">
              <a className="btn-ink btn-lg" href="#assistant">
                {C.hero.primary}
              </a>
              <a className="btn-quiet btn-lg" href="#workflow">
                {C.hero.secondary}
              </a>
            </div>
            <dl className="facts">
              {C.hero.facts.map((f) => (
                <div key={f.k}>
                  <dt>{f.k}</dt>
                  <dd>{f.v}</dd>
                </div>
              ))}
            </dl>
          </div>
          <figure className="hero-map">
            <Orrery locale={locale} />
            <figcaption>
              <span className="mono">{C.hero.mapLabel}</span> — {C.hero.mapHint}
            </figcaption>
          </figure>
        </div>
      </section>

      <nav className="demo-subnav" aria-label={D.subnavLabel}>
        <div className="wrap">
          <ul>
            <li><a href="#assistant">{C.nav.assistant}</a></li>
            <li><a href="#workflow">{C.nav.workflow}</a></li>
            <li><a href="#method">{C.nav.method}</a></li>
            <li><a href="#library">{C.nav.library}</a></li>
          </ul>
        </div>
      </nav>

      <section id="assistant" className="section section-assistant" aria-labelledby="assistant-title">
        <div className="wrap">
          <SectionHead
            id="assistant"
            kicker={C.assistant.kicker}
            title={C.assistant.title}
            lede={C.assistant.lede}
            extra={<p className="engine-badge mono">{C.assistant.engine}</p>}
          />
          <Assistant locale={locale} />
        </div>
      </section>

      <section id="workflow" className="section" aria-labelledby="workflow-title">
        <div className="wrap">
          <SectionHead id="workflow" kicker={C.workflow.kicker} title={C.workflow.title} lede={C.workflow.lede} />
          <Workflow locale={locale} />
        </div>
      </section>

      <Method locale={locale} />

      <section id="library" className="section" aria-labelledby="library-title">
        <div className="wrap">
          <SectionHead id="library" kicker={C.library.kicker} title={C.library.title} lede={C.library.lede} />
          <Library locale={locale} />
        </div>
      </section>

      <section className="section section-tight" aria-label={D.nextLabel}>
        <div className="wrap">
          <ul className="next-links">
            <li><a className="link-arrow" href={href(locale, "docs")}>{CHROME[locale].nav.docs}</a></li>
            <li><a className="link-arrow" href={href(locale, "use-cases")}>{CHROME[locale].nav["use-cases"]}</a></li>
            <li><a className="link-arrow" href={href(locale, "security")}>{CHROME[locale].nav.security}</a></li>
          </ul>
          <CtaPanel locale={locale} title={C.business.ctaTitle} text={C.business.ctaText} />
        </div>
      </section>
    </Shell>
  );
}
