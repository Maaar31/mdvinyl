/**
 * Composant TrackInfo
 * Affiche les informations du morceau : titre, artiste, BPM et barre de progression
 */
export const TrackInfo = ({ track, bpm, progress }) => {
  if (!track) {
    return (
      <div className="text-center text-gray-400 py-8">
        <p className="text-lg">Aucune musique en cours de lecture</p>
        <p className="text-sm mt-2">Lancez une musique sur Spotify pour voir le vinyle tourner</p>
      </div>
    );
  }

  // Calcule le pourcentage de progression
  const progressPercentage = track.duration
    ? Math.min((progress / track.duration) * 100, 100)
    : 0;

  // Formate le temps en mm:ss
  const formatTime = (ms) => {
    if (!ms) return '0:00';
    const totalSeconds = Math.floor(ms / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  return (
    <div className="w-full max-w-2xl mx-auto px-4">
      {/* Titre et Artiste */}
      <div className="text-center mb-6">
        <h2 className="text-2xl md:text-3xl font-bold text-white mb-2 line-clamp-2">
          {track.name}
        </h2>
        <p className="text-lg md:text-xl text-gray-300 line-clamp-1">
          {track.artists}
        </p>
      </div>

      {/* BPM */}
      <div className="text-center mb-6">
        <div className="inline-flex items-center gap-2 bg-gray-800/50 px-4 py-2 rounded-full">
          <span className="text-sm text-gray-400">BPM</span>
          <span className="text-xl font-bold text-white">{Math.round(bpm)}</span>
        </div>
      </div>

      {/* Barre de progression */}
      <div className="mb-4">
        <div className="flex items-center justify-between text-sm text-gray-400 mb-2">
          <span>{formatTime(progress)}</span>
          <span>{formatTime(track.duration)}</span>
        </div>
        <div className="w-full h-2 bg-gray-800 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-green-500 to-green-400 transition-all duration-1000 ease-linear"
            style={{ width: `${progressPercentage}%` }}
          />
        </div>
      </div>
    </div>
  );
};

