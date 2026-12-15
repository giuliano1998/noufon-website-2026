import Link from 'next/link';
import CtaLink from '@/components/CtaLink';
import AppMockup from '@/components/AppMockup';
import { Icon } from '@/components/Icons';
import { getApp, getSite, whatsappConTexto } from '@/lib/content';
import { APP_PATH } from '@/lib/site';

/**
 * Sección de la portada que anticipa la app NOUFON para clases.
 * Todo el texto sale de content/app.json (editable desde /admin).
 */
export default function AppTeaser() {
  const app = getApp();
  const site = getSite();
  const wa = whatsappConTexto(site.whatsapp, app.mensajeWhatsapp);

  return (
    <section className="section section-dark on-dark app-teaser" id="app">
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

          <div className="hero-ctas">
            <CtaLink href="/contacto/?interes=app" vertical="app" label={app.ctaPrimario}>
              {app.ctaPrimario}
            </CtaLink>
            <CtaLink href={wa} vertical="app" label={app.ctaWhatsapp} className="btn btn-outline" external>
              {app.ctaWhatsapp}
            </CtaLink>
          </div>
          <p className="app-note">
            {app.nota}{' '}
            <Link href={APP_PATH}>Conocé más sobre la app →</Link>
          </p>
        </div>

        <AppMockup mockup={app.mockup} />
      </div>
    </section>
  );
}
