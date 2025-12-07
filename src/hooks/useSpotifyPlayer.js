import { useState, useEffect, useRef } from 'react';
import { getCurrentTrack, getAudioFeatures } from '../api/spotify';

/**
 * Hook personnalisé pour gérer la lecture Spotify
 * Fait un polling toutes les 2 secondes pour récupérer les infos du morceau et le BPM
 */
export const useSpotifyPlayer = (accessToken, isAuthenticated) => {
  const [track, setTrack] = useState(null);
  const [bpm, setBpm] = useState(120); // BPM par défaut
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  const previousTrackIdRef = useRef(null);
  const intervalRef = useRef(null);

  // Fonction pour récupérer les infos du morceau et le BPM
  const fetchTrackData = async (token) => {
    if (!token) return;

    try {
      setError(null);
      const currentTrack = await getCurrentTrack(token);

      if (!currentTrack) {
        // Aucune musique en cours
        setTrack(null);
        setIsPlaying(false);
        setProgress(0);
        previousTrackIdRef.current = null;
        return;
      }

      // Vérifie si c'est un nouveau morceau
      const isNewTrack = currentTrack.id !== previousTrackIdRef.current;

      if (isNewTrack) {
        // Nouveau morceau, on récupère les audio-features pour le BPM
        try {
          const audioFeatures = await getAudioFeatures(token, currentTrack.id);
          setBpm(audioFeatures.tempo || 120);
        } catch (err) {
          console.error('Erreur lors de la récupération du BPM:', err);
          // On garde le BPM précédent ou la valeur par défaut
        }
        previousTrackIdRef.current = currentTrack.id;
      }

      setTrack(currentTrack);
      setIsPlaying(currentTrack.isPlaying);
      setProgress(currentTrack.progress);
    } catch (err) {
      console.error('Erreur lors de la récupération du morceau:', err);
      
      // Si c'est une erreur de token expiré, on la propage
      if (err.message.includes('Token expiré') || err.message.includes('401')) {
        setError('Token expiré. Veuillez vous reconnecter.');
      } else {
        setError(err.message || 'Erreur lors de la récupération du morceau');
      }
    }
  };

  // Polling toutes les 2 secondes
  useEffect(() => {
    if (!isAuthenticated || !accessToken) {
      // Réinitialise l'état si non authentifié
      setTrack(null);
      setIsPlaying(false);
      setProgress(0);
      setBpm(120);
      previousTrackIdRef.current = null;
      return;
    }

    setIsLoading(true);

    // Première récupération immédiate
    fetchTrackData(accessToken);

    // Puis polling toutes les 2 secondes
    intervalRef.current = setInterval(() => {
      fetchTrackData(accessToken);
    }, 2000);

    // Cleanup
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      setIsLoading(false);
    };
  }, [isAuthenticated, accessToken]);

  // Met à jour la progression toutes les secondes si le morceau est en lecture
  useEffect(() => {
    if (!isPlaying || !track) return;

    const progressInterval = setInterval(() => {
      setProgress((prev) => {
        const newProgress = prev + 1000; // +1 seconde
        // Ne dépasse pas la durée totale
        if (track.duration && newProgress >= track.duration) {
          return track.duration;
        }
        return newProgress;
      });
    }, 1000);

    return () => clearInterval(progressInterval);
  }, [isPlaying, track]);

  return {
    track,
    bpm,
    isPlaying,
    progress,
    error,
    isLoading,
  };
};

