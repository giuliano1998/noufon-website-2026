import { Icon } from '@/components/Icons';
import type { AppContent } from '@/lib/types';

/**
 * Pantalla ilustrativa de la app en "modo clase". Es un dibujo hecho con
 * HTML/CSS (no una captura real), para anticipar la idea sin depender de
 * imágenes. Componente de servidor: recibe el contenido por props.
 */
export default function AppMockup({ mockup }: { mockup: AppContent['mockup'] }) {
  return (
    <div className="phone-frame app-mock" data-reveal aria-label={`Ilustración de la app en ${mockup.titulo.toLowerCase()}`} role="img">
      <div className="app-mock-screen">
        <div className="app-mock-head">
          <span className="app-mock-dot" aria-hidden="true" />
          <span className="app-mock-title">{mockup.titulo}</span>
          <span className="app-mock-sub">{mockup.subtitulo}</span>
        </div>

        <p className="app-mock-label">En pausa durante la clase</p>
        <ul className="app-mock-list">
          {mockup.bloqueadas.map((a) => (
            <li key={a} className="is-off">
              <span>{a}</span>
              <Icon name="lock" size={16} />
            </li>
          ))}
        </ul>

        <p className="app-mock-label">Disponibles</p>
        <ul className="app-mock-list">
          {mockup.permitidas.map((a) => (
            <li key={a} className="is-on">
              <span>{a}</span>
              <span className="app-mock-ok" aria-hidden="true" />
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
