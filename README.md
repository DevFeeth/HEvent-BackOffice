# HEvent BackOffice

Back-office (React + Vite) de HEvent, réservé aux administrateurs. Il utilise l'API `HEvent-api`.

## Ce qu'il faut avoir

- **Node.js 24**
- **Docker Desktop**, pour lancer l'API

## 1. Lancer l'API

Le back-office ne marche pas sans l'API. Dans le dossier `HEvent-api` (voir son README), avec son fichier `.env` :

```bash
docker compose up --build
```

L'API doit répondre sur http://localhost:3001/api/v1/health.

## 2. Lancer le back-office

Dans ce dossier :

```bash
npm install
npm run dev
```

Puis ouvrir http://localhost:5173.

Par défaut, le back-office appelle l'API sur `http://localhost:3001/api/v1`. Si l'API tourne ailleurs, copier `.env.example` en `.env` et changer `VITE_API_URL`.

## 3. Se connecter

Avec le compte administrateur de [login.txt](login.txt) : `admin@mail.com` / `password`.

Les autres comptes (utilisateur, organisateur) sont refusés : le back-office est réservé aux admins.
