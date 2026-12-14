import type { Metadata } from 'next';
import CtaLink from '@/components/CtaLink';
import AppMockup from '@/components/AppMockup';
import Faq from '@/components/Faq';
import { Icon } from '@/components/Icons';
import { getApp, getSite, whatsappConTexto } from '@/lib/content';
import { APP_PATH, SITE } from '@/lib/site';

const app = getApp();
const url = `${SITE.url}${APP_PATH}`;

export const metadata: Metadata = {
  title: app.seoTitulo,
  description: app.seoDescripcion,
  alternates: { canonical: url },
  openGraph: { title: app.seoTitulo, description: app.seoDescripcion, url },
};

export default function AppPage() {
  const site = getSite();
  const wa = whatsappConTexto(site.whatsapp, app.mensajeWhatsapp);

  const schema: Record<string, unknown>[] = [
    {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      '@id': `${url}#webpage`,
      url,
      name: app.seoTitulo,
      description: app.seoDescripcion,
      inLanguage: 'es',
      isPartOf: { '@id': `${SITE.url}/#website` },
      about: { '@id': `${SITE.url}/#organization` },
    },
  ];
  if (app.faqs?.length) {
    schema.push({
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      '@id': `${url}#faq`,
      mainEntity: app.faqs.map((f) => ({
        '@type': 'Question',
        name: f.q,
        acceptedAnswer: { '@type': 'Answer', text: f.a },
      })),
    });
  }

  return (
    <main>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />

      {/* ── HERO ── */}
      <section className="hero" style={{ minHeight: '70vh' }}>
        <div className="hero-mesh" />
        <div className="hero-inner container on-dark">
          <span className="app-badge">{app.estado}</span>
          <h1 className="display" style={{ maxWidth: '17ch', marginTop: '1.2rem' }}>{app.heroTitulo}</h1>
          <p className="hero-sub">{app.heroBajada}</p>
          <div className="hero-ctas">
            <CtaLink href="/contacto/?interes=app" vertical="app" label={app.ctaPrimario}>
              {app.ctaPrimario}
            </CtaLink>
            <CtaLink href={wa} vertical="app" label={app.ctaWhatsapp} className="btn btn-outline" external>
              {app.ctaWhatsapp}
            </CtaLink>
          </div>
        </div>
      </section>

      {/* ── QUÉ HACE: split texto + ilustración ── */}
      <section className="section">
        <div className="container split">
          <div data-reveal>
            <span className="kicker">{app.kicker}</span>
            <h2 className="h2">{app.titulo}</h2>
            <p className="lead" style={{ marginTop: '1rem' }}>{app.bajada}</p>
            <ul className="app-points">
              {app.puntos.map((p) => (
                <li key={p.titulo}>
                  <Icon name={p.icon} size={22} />
                  <div>
                    <h3 className="h3">{p.titulo}</h3>
                    <p>{p.texto}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
          <AppMockup mockup={app.mockup} />
        </div>
      </section>

      {/* ── CÓMO VA A FUNCIONAR ── */}
      <section className="section section-dark on-dark">
        <div className="container">
          <div data-reveal style={{ maxWidth: 680 }}>
            <span className="kicker">{app.pasosKicker}</span>
            <h2 className="h2">{app.pasosTitulo}</h2>
          </div>
          <div className="steps" data-reveal="stagger">
            {app.pasos.map((paso, i) => (
              <div className="step" key={paso.titulo}>
                <span className="step-num">Paso {i + 1}</span>
                <h3 className="h3">{paso.titulo}</h3>
                <p>{paso.texto}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── FUNDAS + APP: editorial a una columna ── */}
      <section className="section section-gray">
        <div className="container" style={{ maxWidth: 820 }} data-reveal>
          <span className="kicker">{app.complementoKicker}</span>
          <h2 className="h2" style={{ marginBottom: '1.4rem' }}>{app.complementoTitulo}</h2>
          <p className="lead">{app.complementoTexto}</p>
          <div style={{ marginTop: '2rem' }}>
            <CtaLink href="/colegios/" vertical="app" label="Ver fundas para colegios" className="btn btn-outline-dark">
              Ver fundas para colegios
            </CtaLink>
          </div>
        </div>
      </section>

      {/* ── FAQ ── */}
      {app.faqs?.length > 0 && (
        <section className="section">
          <div className="container">
            <div data-reveal style={{ maxWidth: 760, margin: '0 auto' }}>
              <span className="kicker">Preguntas frecuentes</span>
              <h2 className="h2">Lo que nos preguntan sobre la app.</h2>
            </div>
            <Faq items={app.faqs} />
          </div>
        </section>
      )}

      {/* ── CTA FINAL ── */}
      <section className="section section-dark on-dark cta-final">
        <div className="container" data-reveal>
          <span className="kicker">{app.ctaKicker}</span>
          <h2 className="display" style={{ fontSize: 'clamp(2rem, 4.6vw, 3.4rem)' }}>{app.ctaTitulo}</h2>
          <p className="lead">{app.ctaBajada}</p>
          <div className="hero-ctas" style={{ justifyContent: 'center' }}>
            <CtaLink href="/contacto/?interes=app" vertical="app" label={app.ctaPrimario}>
              {app.ctaPrimario}
            </CtaLink>
            <CtaLink href={wa} vertical="app" label={app.ctaWhatsapp} className="btn btn-outline" external>
              {app.ctaWhatsapp}
            </CtaLink>
          </div>
        </div>
      </section>
    </main>
  );
}
