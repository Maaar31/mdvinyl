/**
 * Module API Spotify
 * Gère toutes les interactions avec l'API Spotify
 * Utilise le flux OAuth 2.0 avec PKCE pour la sécurité
 */

const SPOTIFY_AUTH_URL = 'https://accounts.spotify.com/authorize';
const SPOTIFY_TOKEN_URL = 'https://accounts.spotify.com/api/token';
const SPOTIFY_API_BASE = 'https://api.spotify.com/v1';

/**
 * Génère un code verifier et challenge pour PKCE
 */
const generatePKCE = () => {
  // Génère un code verifier aléatoire (43-128 caractères)
  const array = new Uint8Array(32);
  crypto.getRandomValues(array);
  const codeVerifier = btoa(String.fromCharCode(...array))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=/g, '');

  // Génère le code challenge (SHA256 hash du verifier, encodé en base64url)
  return crypto.subtle
    .digest('SHA-256', new TextEncoder().encode(codeVerifier))
    .then((hash) => {
      const codeChallenge = btoa(String.fromCharCode(...new Uint8Array(hash)))
        .replace(/\+/g, '-')
        .replace(/\//g, '_')
        .replace(/=/g, '');
      return { codeVerifier, codeChallenge };
    });
};

/**
 * Génère l'URL d'authentification OAuth avec PKCE
 */
export const getAuthUrl = async () => {
  const clientId = import.meta.env.VITE_SPOTIFY_CLIENT_ID;
  
  if (!clientId || clientId === 'your_client_id_here') {
    throw new Error('VITE_SPOTIFY_CLIENT_ID n\'est pas défini. Veuillez créer un fichier .env avec votre Client ID Spotify.');
  }
  
  const redirectUri = encodeURIComponent(import.meta.env.VITE_SPOTIFY_REDIRECT_URI || window.location.origin);
  const scopes = encodeURIComponent('user-read-currently-playing user-read-playback-state');
  
  // Génère PKCE
  const { codeVerifier, codeChallenge } = await generatePKCE();
  
  // Stocke le code verifier pour l'utiliser lors de l'échange du token
  sessionStorage.setItem('spotify_code_verifier', codeVerifier);
  
  return {
    url: `${SPOTIFY_AUTH_URL}?client_id=${clientId}&response_type=code&redirect_uri=${redirectUri}&scope=${scopes}&code_challenge_method=S256&code_challenge=${codeChallenge}`,
    codeVerifier,
  };
};

/**
 * Échange le code OAuth contre un access token et refresh token avec PKCE
 */
export const getAccessToken = async (code) => {
  const clientId = import.meta.env.VITE_SPOTIFY_CLIENT_ID;
  const redirectUri = import.meta.env.VITE_SPOTIFY_REDIRECT_URI || window.location.origin;
  
  // Récupère le code verifier depuis sessionStorage
  const codeVerifier = sessionStorage.getItem('spotify_code_verifier');
  if (!codeVerifier) {
    throw new Error('Code verifier non trouvé. Veuillez réessayer la connexion.');
  }

  try {
    const response = await fetch(SPOTIFY_TOKEN_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams({
        grant_type: 'authorization_code',
        code: code,
        redirect_uri: redirectUri,
        client_id: clientId,
        code_verifier: codeVerifier,
      }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error_description || 'Erreur lors de l\'authentification');
    }

    const data = await response.json();
    
    // Nettoie le code verifier après utilisation
    sessionStorage.removeItem('spotify_code_verifier');
    
    return {
      accessToken: data.access_token,
      refreshToken: data.refresh_token,
      expiresIn: data.expires_in,
      expiresAt: Date.now() + data.expires_in * 1000,
    };
  } catch (error) {
    console.error('Erreur getAccessToken:', error);
    sessionStorage.removeItem('spotify_code_verifier');
    throw error;
  }
};

/**
 * Rafraîchit l'access token en utilisant le refresh token
 */
export const refreshAccessToken = async (refreshToken) => {
  const clientId = import.meta.env.VITE_SPOTIFY_CLIENT_ID;

  try {
    const response = await fetch(SPOTIFY_TOKEN_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams({
        grant_type: 'refresh_token',
        refresh_token: refreshToken,
        client_id: clientId,
      }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error_description || 'Erreur lors du refresh du token');
    }

    const data = await response.json();
    return {
      accessToken: data.access_token,
      refreshToken: data.refresh_token || refreshToken, // Spotify peut renvoyer un nouveau refresh token
      expiresIn: data.expires_in,
      expiresAt: Date.now() + data.expires_in * 1000,
    };
  } catch (error) {
    console.error('Erreur refreshAccessToken:', error);
    throw error;
  }
};

/**
 * Récupère la musique actuellement en cours de lecture
 */
export const getCurrentTrack = async (accessToken) => {
  try {
    const response = await fetch(`${SPOTIFY_API_BASE}/me/player/currently-playing`, {
      headers: {
        'Authorization': `Bearer ${accessToken}`,
      },
    });

    if (response.status === 204) {
      // Aucune musique en cours
      return null;
    }

    if (!response.ok) {
      if (response.status === 401) {
        throw new Error('Token expiré');
      }
      const error = await response.json();
      throw new Error(error.error?.message || 'Erreur lors de la récupération du morceau');
    }

    const data = await response.json();
    
    if (!data.item) {
      return null;
    }

    return {
      id: data.item.id,
      name: data.item.name,
      artists: data.item.artists.map(artist => artist.name).join(', '),
      albumImage: data.item.album?.images?.[0]?.url || null,
      albumName: data.item.album?.name || '',
      duration: data.item.duration_ms,
      progress: data.progress_ms || 0,
      isPlaying: data.is_playing || false,
    };
  } catch (error) {
    console.error('Erreur getCurrentTrack:', error);
    throw error;
  }
};

/**
 * Récupère les audio-features d'un morceau (notamment le BPM/tempo)
 */
export const getAudioFeatures = async (accessToken, trackId) => {
  try {
    const response = await fetch(`${SPOTIFY_API_BASE}/audio-features/${trackId}`, {
      headers: {
        'Authorization': `Bearer ${accessToken}`,
      },
    });

    if (!response.ok) {
      if (response.status === 401) {
        throw new Error('Token expiré');
      }
      const error = await response.json();
      throw new Error(error.error?.message || 'Erreur lors de la récupération des audio-features');
    }

    const data = await response.json();
    return {
      tempo: data.tempo || 120, // BPM par défaut si non disponible
      key: data.key,
      mode: data.mode,
      timeSignature: data.time_signature,
      energy: data.energy,
      danceability: data.danceability,
    };
  } catch (error) {
    console.error('Erreur getAudioFeatures:', error);
    throw error;
  }
};

