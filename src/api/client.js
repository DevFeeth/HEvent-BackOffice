import axios from 'axios';
import {clearToken, getToken} from '@/utils/tokenStorage.js';

export const AUTH_EXPIRED_EVENT = 'auth:expired';

const MAX_RETRIES = 3;
const BASE_DELAY_MS = 500;
// On ne relance que les lectures : relancer un POST pourrait créer deux fois la même chose
const RETRYABLE_METHODS = new Set(['get', 'head', 'options']);

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// Mention IA : code réalisé avec l'aide de Claude
function shouldRetry(error) {
    const {config, response} = error;
    if (!config || !RETRYABLE_METHODS.has(config.method)) return false;
    if ((config.retryCount ?? 0) >= MAX_RETRIES) return false;
    // Pas de réponse = problème réseau, ça vaut le coup de réessayer
    if (!response) return true;
    return response.status >= 500 || response.status === 429;
}
// Fin du code réalisé avec l'aide de l'IA

const client = axios.create({
    baseURL: import.meta.env.VITE_API_URL ?? 'http://localhost:3001/api/v1',
    timeout: 10_000,
});

client.interceptors.request.use((config) => {
    const token = getToken();
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

// Mention IA : code réalisé avec l'aide de Claude
client.interceptors.response.use(
    (response) => response,
    async (error) => {
        if (shouldRetry(error)) {
            const {config} = error;
            config.retryCount = (config.retryCount ?? 0) + 1;
            // 500 ms, 1 s, 2 s + un peu d'aléatoire pour que les requêtes ratées ne repartent pas toutes au même moment
            await wait(BASE_DELAY_MS * 2 ** (config.retryCount - 1) + Math.random() * 100);
            return client(config);
        }

        // Seulement si on avait envoyé un token : un 401 au login (mauvais mot de passe) ne doit pas déconnecter
        if (error.response?.status === 401 && error.config?.headers?.Authorization) {
            clearToken();
            // client.js n'est pas un composant, il prévient AuthProvider par un événement
            window.dispatchEvent(new Event(AUTH_EXPIRED_EVENT));
        }
        return Promise.reject(error);
    }
);
// Fin du code réalisé avec l'aide de l'IA

// Liste paginée : le corps contient la page demandée, le header X-Total-Count le nombre total d'éléments
export async function getList(url, params) {
    const {data, headers} = await client.get(url, {params});
    return {items: data, total: Number(headers['x-total-count'] ?? data.length)};
}

export default client;
