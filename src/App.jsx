import { useEffect } from 'react';
import { useSpotifyAuth } from './hooks/useSpotifyAuth';
import { useSpotifyPlayer } from './hooks/useSpotifyPlayer';
import { Vinyl } from './components/Vinyl';
import { TrackInfo } from './components/TrackInfo';
import { LoginButton } from './components/LoginButton';

function App() {
  const {
    accessToken,
    isAuthenticated,
    isLoading: authLoading,
    error: authError,
    login,
    logout,
    getValidToken,
  } = useSpotifyAuth();

  const {
    track,
    bpm,
    isPlaying,
    progress,
    error: playerError,
    isLoading: playerLoading,
  } = useSpotifyPlayer(accessToken, isAuthenticated);

  // Gère le refresh automatique du token si nécessaire
  useEffect(() => {
    if (isAuthenticated && accessToken) {
      const checkAndRefreshToken = async () => {
        await getValidToken();
      };
      // Vérifie toutes les 5 minutes
      const interval = setInterval(checkAndRefreshToken, 5 * 60 * 1000);
      return () => clearInterval(interval);
    }
  }, [isAuthenticated, accessToken, getValidToken]);

  // Affiche l'écran de connexion si non authentifié
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-900 via-black to-gray-900">
        <div className="text-center px-4">
          <div className="mb-8">
            <h1 className="text-5xl md:text-6xl font-bold text-white mb-4">
              Spotify Live Vinyl
            </h1>
            <p className="text-xl text-gray-400">
              Visualisez votre musique en temps réel avec un vinyle animé
            </p>
          </div>
          
          {authError && (
            <div className="mb-6 p-4 bg-red-500/20 border border-red-500/50 rounded-lg text-red-300">
              {authError}
            </div>
          )}

          <LoginButton onLogin={login} isLoading={authLoading} />
          
          <p className="mt-8 text-sm text-gray-500 max-w-md mx-auto">
            Connectez-vous avec votre compte Spotify pour commencer.
            L'application nécessite l'accès à votre lecture en cours.
          </p>
        </div>
      </div>
    );
  }

  // Affiche l'interface principale
  return (
    <div className="min-h-screen relative overflow-hidden bg-gradient-to-br from-gray-900 via-black to-gray-900">
      {/* Pochette en arrière-plan (floue) */}
      {track?.albumImage && (
        <div
          className="fixed inset-0 z-0 transition-opacity duration-500"
          style={{
            backgroundImage: `url(${track.albumImage})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            filter: 'blur(80px)',
            opacity: 0.2,
            transform: 'scale(1.1)',
          }}
        />
      )}

      {/* Contenu principal */}
      <div className="relative z-10 min-h-screen flex flex-col items-center justify-center py-12 px-4">
        {/* Bouton de déconnexion */}
        <button
          onClick={logout}
          className="absolute top-4 right-4 md:top-8 md:right-8 px-4 py-2 text-sm text-gray-400 hover:text-white bg-gray-800/50 hover:bg-gray-800 rounded-full transition-colors"
        >
          Déconnexion
        </button>

        {/* Message d'erreur */}
        {(authError || playerError) && (
          <div className="mb-6 p-4 bg-red-500/20 border border-red-500/50 rounded-lg text-red-300 max-w-md mx-auto">
            {authError || playerError}
          </div>
        )}

        {/* Vinyle */}
        <div className="mb-12 flex-shrink-0">
          <Vinyl
            albumImage={track?.albumImage}
            bpm={bpm}
            isPlaying={isPlaying && !!track}
          />
        </div>

        {/* Informations du morceau */}
        <div className="w-full flex-shrink-0">
          <TrackInfo track={track} bpm={bpm} progress={progress} />
        </div>

        {/* Indicateur de chargement */}
        {playerLoading && !track && (
          <div className="mt-8 text-gray-400">
            <p>Chargement des informations...</p>
          </div>
        )}

        {/* Indicateur si aucune musique */}
        {!playerLoading && !track && (
          <div className="mt-8 text-center">
            <div className="inline-block p-4 bg-gray-800/50 rounded-full mb-4">
              <svg
                className="w-12 h-12 text-gray-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3"
                />
              </svg>
            </div>
            <p className="text-gray-400">Aucune musique en cours de lecture</p>
            <p className="text-sm text-gray-500 mt-2">
              Lancez une musique sur Spotify pour voir le vinyle tourner
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;

