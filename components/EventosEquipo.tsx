import CtaLink from '@/components/CtaLink';
import ShortsCarousel from '@/components/ShortsCarousel';
import { getEventosEquipo, getSite, whatsappConTexto } from '@/lib/content';

/**
 * Sección de la portada: fundas y equipamiento para eventos, con alquiler o
 * venta, los shorts de eventos reales y el pedido de cotización.
 * Todo el texto sale de content/eventos-equipo.json (editable desde /admin).
 */
export default function EventosEquipo() {
  const ev = getEventosEquipo();
  const site = getSite();
  const wa = whatsappConTexto(site.whatsapp, ev.mensajeWhatsapp);
  const cotizar = '/contacto/?vertical=eventos&interes=cotizacion';

  return (
    <section className="section section-dark on-dark eventos-equipo" id="eventos">
      <div className="container">
        <div className="eq-split">
          <div data-reveal>
            <span className="kicker">{ev.kicker}</span>
            <h2 className="h2">{ev.titulo}</h2>
            <p className="lead" style={{ marginTop: '1rem' }}>{ev.bajada}</p>

            <div className="eq-modos">
              {ev.modalidades.map((m) => (
                <div className="eq-modo" key={m.titulo}>
                  <h3 className="h3">{m.titulo}</h3>
                  <p>{m.texto}</p>
                </div>
              ))}
            </div>

            <div className="hero-ctas">
              <CtaLink href={cotizar} vertical="eventos" label={ev.ctaPrimario}>
                {ev.ctaPrimario}
              </CtaLink>
              <CtaLink href={wa} vertical="eventos" label={ev.ctaWhatsapp} className="btn btn-outline" external>
                {ev.ctaWhatsapp}
              </CtaLink>
            </div>
            <p className="app-note">{ev.nota}</p>
          </div>

          <div data-reveal>
            <span className="kicker">{ev.videosKicker}</span>
            <ShortsCarousel videos={ev.videos} />
          </div>
        </div>

        <div className="eq-grid" data-reveal="stagger">
          {ev.equipos.map((e) => (
            <div className="eq-card" key={e.titulo}>
              <img src={e.imagen} alt={e.titulo} loading="lazy" />
              <div className="eq-card-body">
                <h3 className="h3">{e.titulo}</h3>
                <p>{e.texto}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
