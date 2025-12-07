# Spotify Live Vinyl 🎵

Une application web React moderne qui affiche un vinyle animé qui tourne en fonction du BPM de la musique Spotify en cours de lecture.

![Spotify Live Vinyl](https://img.shields.io/badge/React-18.2.0-blue) ![TailwindCSS](https://img.shields.io/badge/TailwindCSS-3.4.0-38bdf8) ![Vite](https://img.shields.io/badge/Vite-5.0.8-646cff)

## ✨ Fonctionnalités

- 🔐 **Authentification Spotify OAuth 2.0** - Connexion sécurisée avec votre compte Spotify
- 🎵 **Lecture en temps réel** - Récupération automatique de la musique en cours toutes les 2 secondes
- 🎚️ **Détection du BPM** - Calcul automatique du tempo via l'API Spotify
- 🎨 **Vinyle animé** - Animation fluide qui tourne à la vitesse du BPM
- 🎭 **Transitions smooth** - Changements de morceau avec fade-in/fade-out
- 📱 **Responsive** - Interface adaptée pour PC, tablette et mobile
- 🌙 **Thème dark** - Design moderne avec fond dégradé et pochette en arrière-plan

## 🚀 Installation

### Prérequis

- Node.js (version 18 ou supérieure)
- npm ou yarn
- Un compte Spotify (gratuit ou Premium)
- Un compte développeur Spotify (gratuit)

### 1. Cloner le projet

```bash
git clone <url-du-repo>
cd mdvinyl
```

### 2. Installer les dépendances

```bash
npm install
```

### 3. Configuration Spotify

#### Étape 1 : Créer une application sur le Dashboard Spotify

1. Allez sur [Spotify Developer Dashboard](https://developer.spotify.com/dashboard)
2. Connectez-vous avec votre compte Spotify
3. Cliquez sur **"Create app"**
4. Remplissez le formulaire :
   - **App name** : `Spotify Live Vinyl` (ou le nom de votre choix)
   - **App description** : Description de votre choix
   - **Website** : `http://localhost:5173` (pour le développement)
   - **Redirect URI** : `http://localhost:5173` (important !)
   - Cochez les cases pour accepter les conditions
5. Cliquez sur **"Save"**

#### Étape 2 : Récupérer les credentials

1. Sur la page de votre application, vous verrez :
   - **Client ID** : Copiez cette valeur
   - **Note** : Le Client Secret n'est pas nécessaire car l'application utilise PKCE (Proof Key for Code Exchange) pour la sécurité

#### Étape 3 : Configurer les variables d'environnement

1. Créez un fichier `.env` à la racine du projet :

```bash
cp .env.example .env
```

2. Ouvrez le fichier `.env` et remplissez les valeurs :

```env
VITE_SPOTIFY_CLIENT_ID=votre_client_id_ici
VITE_SPOTIFY_REDIRECT_URI=http://localhost:5173
```

**Important** : 
- Remplacez `votre_client_id_ici` par votre Client ID récupéré
- Le `REDIRECT_URI` doit correspondre exactement à celui configuré dans le Dashboard Spotify
- Pour la production, vous devrez ajouter l'URL de production dans le Dashboard Spotify

### 4. Lancer l'application

```bash
npm run dev
```

L'application sera accessible sur `http://localhost:5173`

## 📖 Utilisation

1. **Connexion** : Cliquez sur "Se connecter avec Spotify" et autorisez l'application
2. **Lecture** : Lancez une musique sur Spotify (n'importe quel appareil)
3. **Visualisation** : Le vinyle commence à tourner automatiquement à la vitesse du BPM
4. **Changement de morceau** : Le vinyle s'adapte automatiquement avec une transition fluide

## 🛠️ Technologies utilisées

- **React 18.2.0** - Bibliothèque UI
- **Vite 5.0.8** - Build tool et serveur de développement
- **TailwindCSS 3.4.0** - Framework CSS utility-first
- **Spotify Web API** - API officielle Spotify

## 📁 Structure du projet

```
mdvinyl/
├── public/
│   └── index.html          # Template HTML
├── src/
│   ├── components/
│   │   ├── Vinyl.jsx       # Composant vinyle animé
│   │   ├── TrackInfo.jsx   # Affichage infos morceau
│   │   └── LoginButton.jsx # Bouton authentification
│   ├── hooks/
│   │   ├── useSpotifyAuth.js  # Gestion OAuth + tokens
│   │   └── useSpotifyPlayer.js # Polling + audio-features
│   ├── api/
│   │   └── spotify.js      # Fonctions API Spotify
│   ├── App.jsx             # Composant principal
│   ├── index.js            # Point d'entrée
│   └── index.css           # Styles globaux + Tailwind
├── .env.example            # Exemple de variables d'environnement
├── package.json
├── tailwind.config.js
├── postcss.config.js
├── vite.config.js
└── README.md
```

## 🔧 Scripts disponibles

- `npm run dev` - Lance le serveur de développement
- `npm run build` - Construit l'application pour la production
- `npm run preview` - Prévisualise le build de production

## 🐛 Dépannage

### Erreur "Invalid client" ou "Invalid redirect URI"

- Vérifiez que le `REDIRECT_URI` dans `.env` correspond exactement à celui du Dashboard Spotify
- Assurez-vous que l'URL est bien ajoutée dans les "Redirect URIs" du Dashboard

### Le vinyle ne tourne pas

- Vérifiez qu'une musique est bien en cours de lecture sur Spotify
- Vérifiez la console du navigateur pour d'éventuelles erreurs
- Assurez-vous que les permissions `user-read-currently-playing` et `user-read-playback-state` sont bien accordées

### Token expiré

- L'application gère automatiquement le refresh du token
- Si le problème persiste, déconnectez-vous et reconnectez-vous

### Le BPM n'est pas correct

- Certains morceaux peuvent ne pas avoir d'audio-features dans la base Spotify
- Dans ce cas, un BPM par défaut de 120 est utilisé

## 🔒 Permissions requises

L'application demande les permissions suivantes :
- `user-read-currently-playing` : Pour lire la musique en cours
- `user-read-playback-state` : Pour connaître l'état de lecture

Ces permissions sont nécessaires au fonctionnement de l'application.

## 📝 Notes

- L'application fonctionne avec un compte Spotify gratuit ou Premium
- Le polling se fait toutes les 2 secondes pour limiter les appels API
- Les tokens sont stockés dans le localStorage du navigateur
- Le refresh token est géré automatiquement

## 🚀 Déploiement

Pour déployer l'application en production :

1. Ajoutez votre URL de production dans le Dashboard Spotify (Redirect URIs)
2. Mettez à jour le `.env` avec l'URL de production
3. Construisez l'application : `npm run build`
4. Déployez le dossier `dist` sur votre hébergeur (Vercel, Netlify, etc.)

## 📄 Licence

Ce projet est fourni à titre éducatif et de démonstration.

## 🙏 Remerciements

- [Spotify Web API](https://developer.spotify.com/documentation/web-api) pour l'API
- [React](https://react.dev/) pour le framework
- [TailwindCSS](https://tailwindcss.com/) pour le styling
- [Vite](https://vitejs.dev/) pour le build tool

---

Créé avec ❤️ pour les amateurs de musique et de vinyle

