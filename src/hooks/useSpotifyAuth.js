import { useState, useEffect } from 'react';
import { getAuthUrl, getAccessToken, refreshAccessToken } from '../api/spotify';

const STORAGE_KEYS = {
  ACCESS_TOKEN: 'spotify_access_token',
  REFRESH_TOKEN: 'spotify_refresh_token',
  EXPIRES_AT: 'spotify_expires_at',
};

/**
 * Hook personnalisé pour gérer l'authentification Spotify
 * Gère le flux OAuth complet, le stockage des tokens et le refresh automatique
 */
export const useSpotifyAuth = () => {
  const [accessToken, setAccessToken] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  // Vérifie si le token est expiré ou va expirer dans moins de 1 minute
  const isTokenExpired = (expiresAt) => {
    if (!expiresAt) return true;
    return Date.now() >= expiresAt - 60000; // 1 minute de marge
  };

  // Charge les tokens depuis le localStorage
  const loadTokens = () => {
    try {
      const storedAccessToken = localStorage.getItem(STORAGE_KEYS.ACCESS_TOKEN);
      const storedRefreshToken = localStorage.getItem(STORAGE_KEYS.REFRESH_TOKEN);
      const storedExpiresAt = localStorage.getItem(STORAGE_KEYS.EXPIRES_AT);

      if (storedAccessToken && storedRefreshToken && storedExpiresAt) {
        const expiresAt = parseInt(storedExpiresAt, 10);
        
        if (!isTokenExpired(expiresAt)) {
          setAccessToken(storedAccessToken);
          setIsAuthenticated(true);
          return { accessToken: storedAccessToken, refreshToken: storedRefreshToken, expiresAt };
        } else {
          // Token expiré, on va le rafraîchir
          return { accessToken: null, refreshToken: storedRefreshToken, expiresAt: null };
        }
      }
    } catch (err) {
      console.error('Erreur lors du chargement des tokens:', err);
    }
    return { accessToken: null, refreshToken: null, expiresAt: null };
  };

  // Sauvegarde les tokens dans le localStorage
  const saveTokens = (tokens) => {
    try {
      localStorage.setItem(STORAGE_KEYS.ACCESS_TOKEN, tokens.accessToken);
      localStorage.setItem(STORAGE_KEYS.REFRESH_TOKEN, tokens.refreshToken);
      localStorage.setItem(STORAGE_KEYS.EXPIRES_AT, tokens.expiresAt.toString());
    } catch (err) {
      console.error('Erreur lors de la sauvegarde des tokens:', err);
    }
  };

  // Supprime les tokens du localStorage
  const clearTokens = () => {
    try {
      localStorage.removeItem(STORAGE_KEYS.ACCESS_TOKEN);
      localStorage.removeItem(STORAGE_KEYS.REFRESH_TOKEN);
      localStorage.removeItem(STORAGE_KEYS.EXPIRES_AT);
    } catch (err) {
      console.error('Erreur lors de la suppression des tokens:', err);
    }
  };

  // Rafraîchit le token si nécessaire
  const refreshTokenIfNeeded = async (refreshToken) => {
    if (!refreshToken) return null;

    try {
      const newTokens = await refreshAccessToken(refreshToken);
      saveTokens(newTokens);
      setAccessToken(newTokens.accessToken);
      setIsAuthenticated(true);
      setError(null);
      return newTokens.accessToken;
    } catch (err) {
      console.error('Erreur lors du refresh du token:', err);
      setError('Erreur lors du rafraîchissement du token. Veuillez vous reconnecter.');
      clearTokens();
      setIsAuthenticated(false);
      setAccessToken(null);
      return null;
    }
  };

  // Initialisation : vérifie le callback OAuth ou charge les tokens
  useEffect(() => {
    const initializeAuth = async () => {
      setIsLoading(true);
      setError(null);

      // Vérifie si on revient d'un callback OAuth
      const urlParams = new URLSearchParams(window.location.search);
      const code = urlParams.get('code');
      const errorParam = urlParams.get('error');

      if (errorParam) {
        setError('Authentification annulée ou échouée');
        setIsLoading(false);
        // Nettoie l'URL
        window.history.replaceState({}, document.title, window.location.pathname);
        return;
      }

      if (code) {
        // On a un code OAuth, on l'échange contre un token
        try {
          const tokens = await getAccessToken(code);
          saveTokens(tokens);
          setAccessToken(tokens.accessToken);
          setIsAuthenticated(true);
          setError(null);
          // Nettoie l'URL
          window.history.replaceState({}, document.title, window.location.pathname);
        } catch (err) {
          console.error('Erreur lors de l\'échange du code:', err);
          setError(err.message || 'Erreur lors de l\'authentification');
          setIsAuthenticated(false);
        } finally {
          setIsLoading(false);
        }
        return;
      }

      // Pas de code, on charge les tokens existants
      const { accessToken: storedToken, refreshToken, expiresAt } = loadTokens();

      if (storedToken && !isTokenExpired(expiresAt)) {
        setAccessToken(storedToken);
        setIsAuthenticated(true);
        setIsLoading(false);
      } else if (refreshToken) {
        // Token expiré, on le rafraîchit
        await refreshTokenIfNeeded(refreshToken);
        setIsLoading(false);
      } else {
        // Pas de tokens, pas authentifié
        setIsAuthenticated(false);
        setIsLoading(false);
      }
    };

    initializeAuth();
  }, []);

  // Vérifie périodiquement si le token doit être rafraîchi
  useEffect(() => {
    if (!isAuthenticated) return;

    const checkTokenExpiry = async () => {
      const storedExpiresAt = localStorage.getItem(STORAGE_KEYS.EXPIRES_AT);
      const storedRefreshToken = localStorage.getItem(STORAGE_KEYS.REFRESH_TOKEN);

      if (storedExpiresAt && isTokenExpired(parseInt(storedExpiresAt, 10))) {
        if (storedRefreshToken) {
          await refreshTokenIfNeeded(storedRefreshToken);
        }
      }
    };

    // Vérifie toutes les minutes
    const interval = setInterval(checkTokenExpiry, 60000);
    return () => clearInterval(interval);
  }, [isAuthenticated]);

  // Fonction pour initier l'authentification
  const login = async () => {
    try {
      const { url } = await getAuthUrl();
      window.location.href = url;
    } catch (err) {
      console.error('Erreur lors de la génération de l\'URL d\'authentification:', err);
      setError('Erreur lors de la connexion. Veuillez réessayer.');
    }
  };

  // Fonction pour se déconnecter
  const logout = () => {
    clearTokens();
    setAccessToken(null);
    setIsAuthenticated(false);
    setError(null);
  };

  // Fonction pour obtenir un token valide (rafraîchit si nécessaire)
  const getValidToken = async () => {
    if (!isAuthenticated) return null;

    const storedExpiresAt = localStorage.getItem(STORAGE_KEYS.EXPIRES_AT);
    const storedRefreshToken = localStorage.getItem(STORAGE_KEYS.REFRESH_TOKEN);

    if (storedExpiresAt && isTokenExpired(parseInt(storedExpiresAt, 10))) {
      if (storedRefreshToken) {
        const newToken = await refreshTokenIfNeeded(storedRefreshToken);
        return newToken;
      }
      return null;
    }

    return accessToken;
  };

  return {
    accessToken,
    isAuthenticated,
    isLoading,
    error,
    login,
    logout,
    getValidToken,
  };
};

