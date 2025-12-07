import { useState, useEffect, useRef } from 'react';

/**
 * Composant Vinyle animé
 * Affiche un vinyle SVG qui tourne à une vitesse basée sur le BPM
 */
export const Vinyl = ({ albumImage, bpm = 120, isPlaying = false }) => {
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [displayImage, setDisplayImage] = useState(albumImage);
  const previousImageRef = useRef(null);

  // Gère les transitions entre morceaux
  useEffect(() => {
    if (albumImage !== previousImageRef.current && previousImageRef.current !== null) {
      // Changement de morceau
      setIsTransitioning(true);
      
      // Fade-out puis fade-in
      setTimeout(() => {
        setDisplayImage(albumImage);
        setTimeout(() => {
          setIsTransitioning(false);
        }, 300);
      }, 300);
    } else {
      setDisplayImage(albumImage);
    }
    
    previousImageRef.current = albumImage;
  }, [albumImage]);

  // Calcule la durée d'une rotation complète en secondes
  // BPM = battements par minute
  // rotations par seconde = BPM / 60
  // durée d'une rotation = 60 / BPM secondes
  const rotationDuration = bpm > 0 ? 60 / bpm : 4; // Par défaut 4 secondes si BPM invalide

  // Taille du vinyle (responsive)
  const vinylSize = 400; // Taille de base en px
  const centerHoleSize = 60; // Taille du trou central
  const labelSize = 120; // Taille du label central

  return (
    <div className="relative flex items-center justify-center">
      <div
        className={`vinyl-container ${!isPlaying ? 'paused' : ''} ${isTransitioning ? 'transitioning' : ''}`}
        style={{
          width: `${vinylSize}px`,
          height: `${vinylSize}px`,
          animation: `spin ${rotationDuration}s linear infinite`,
          animationPlayState: isPlaying ? 'running' : 'paused',
          transition: 'opacity 0.3s ease-in-out',
          opacity: isTransitioning ? 0.3 : 1,
        }}
      >
        <svg
          width={vinylSize}
          height={vinylSize}
          viewBox={`0 0 ${vinylSize} ${vinylSize}`}
          className="vinyl-svg"
        >
          {/* Cercle principal du vinyle (noir) */}
          <circle
            cx={vinylSize / 2}
            cy={vinylSize / 2}
            r={vinylSize / 2}
            fill="#1a1a1a"
            stroke="#0a0a0a"
            strokeWidth="2"
          />
          
          {/* Cercles concentriques (rainures) */}
          {[0.3, 0.5, 0.7, 0.85].map((ratio, index) => (
            <circle
              key={index}
              cx={vinylSize / 2}
              cy={vinylSize / 2}
              r={(vinylSize / 2) * ratio}
              fill="none"
              stroke="#2a2a2a"
              strokeWidth="0.5"
              opacity="0.6"
            />
          ))}

          {/* Label central (cercle pour la pochette) */}
          <circle
            cx={vinylSize / 2}
            cy={vinylSize / 2}
            r={labelSize / 2}
            fill="#0a0a0a"
            stroke="#2a2a2a"
            strokeWidth="1"
          />

          {/* Trou central */}
          <circle
            cx={vinylSize / 2}
            cy={vinylSize / 2}
            r={centerHoleSize / 2}
            fill="#0a0a0a"
          />
        </svg>

        {/* Pochette de l'album au centre */}
        {displayImage && (
          <div
            className="absolute inset-0 flex items-center justify-center"
            style={{
              transition: 'opacity 0.3s ease-in-out',
              opacity: isTransitioning ? 0 : 1,
            }}
          >
            <div
              className="rounded-full overflow-hidden"
              style={{
                width: `${labelSize}px`,
                height: `${labelSize}px`,
                border: '2px solid #2a2a2a',
              }}
            >
              <img
                src={displayImage}
                alt="Album cover"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

