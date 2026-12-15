'use client';

import { useState } from 'react';

/**
 * Carrusel de shorts de YouTube (formato vertical).
 * Cada video muestra primero su miniatura y carga el reproductor recién al
 * tocarlo, así la portada no descarga YouTube si nadie lo mira.
 * En pantallas chicas se desliza con el dedo (scroll-snap).
 */
export default function ShortsCarousel({
  videos,
}: {
  videos: { titulo: string; youtubeId: string }[];
}) {
  const [playing, setPlaying] = useState<string | null>(null);

  return (
    <div className="shorts" role="region" aria-label="Videos de NOUFON en eventos">
      {videos.map((v) => (
        <figure className="short" key={v.youtubeId}>
          <div className="short-frame">
            {playing === v.youtubeId ? (
              <iframe
                src={`https://www.youtube-nocookie.com/embed/${v.youtubeId}?autoplay=1&playsinline=1&rel=0`}
                title={v.titulo}
                allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            ) : (
              <button
                type="button"
                className="short-poster"
                onClick={() => setPlaying(v.youtubeId)}
                aria-label={`Reproducir video: ${v.titulo}`}
              >
                <img
                  src={`https://i.ytimg.com/vi/${v.youtubeId}/hqdefault.jpg`}
                  alt=""
                  loading="lazy"
                />
                <span className="short-play" aria-hidden="true">
                  <svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M8 5.5v13l11-6.5z" />
                  </svg>
                </span>
              </button>
            )}
          </div>
          <figcaption>{v.titulo}</figcaption>
        </figure>
      ))}
    </div>
  );
}
