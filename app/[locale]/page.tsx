import { COPY } from "@/content/copy";
import type { Lang } from "@/content/kb";
import { Assistant } from "@/components/Assistant";
import { Library } from "@/components/Library";
import { Orrery } from "@/components/Orrery";
import { Business, Disclosure, Footer, Header, Method, SectionHead } from "@/components/Sections";
import { Workflow } from "@/components/Workflow";

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = (await params) as { locale: Lang };
  const C = COPY[locale];
  return (
    <>
      <a className="skip-link" href="#assistant">
        {C.skip}
      </a>
      <div id="top" />
      <Header locale={locale} />
      <Disclosure locale={locale} />
      <main>
        <section className="hero" aria-labelledby="hero-title">
          <div className="wrap hero-grid">
            <div className="hero-copy">
              <p className="kicker mono">{C.hero.eyebrow}</p>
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

        <Business locale={locale} />
      </main>
      <Footer locale={locale} />
    </>
  );
}
