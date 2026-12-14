/**
 * Worker de secours du portfolio (pierredegboevi.com).
 *
 * Il se place devant GitHub Pages :
 *  - quand GitHub répond normalement, il renvoie la page telle quelle
 *    et en garde une copie dans le cache de Cloudflare ;
 *  - quand GitHub est en panne (erreur 5xx, pas de réponse, délai dépassé),
 *    il renvoie la dernière copie connue de la page si elle existe,
 *    sinon la page « site en maintenance ».
 *
 * Fichier généré par _secours/build.py : ne pas modifier worker.js à la main.
 */

const DELAI_MAX_MS = 8000; // au-delà, on considère que GitHub ne répond plus
const COPIE_MAX_S = 7 * 24 * 3600; // durée de vie de la copie de secours

const PAGE_MAINTENANCE = __PAGE__;

function pageMaintenance() {
  return new Response(PAGE_MAINTENANCE, {
    status: 503,
    headers: {
      "content-type": "text/html; charset=utf-8",
      "retry-after": "300",
      "cache-control": "no-store",
      "x-robots-tag": "noindex",
    },
  });
}

function cleDeCache(url) {
  // Une seule copie par page, sans les paramètres d'URL (utm, etc.).
  const u = new URL(url);
  u.search = "";
  u.hash = "";
  return new Request("https://secours.cache" + "/" + u.host + u.pathname);
}

export default {
  async fetch(request, env, ctx) {
    // On ne protège que les lectures (GET/HEAD) ; le reste passe tel quel.
    if (request.method !== "GET" && request.method !== "HEAD") {
      return fetch(request);
    }

    const cache = caches.default;
    const cle = cleDeCache(request.url);

    let reponse;
    try {
      reponse = await fetch(request, {
        signal: AbortSignal.timeout(DELAI_MAX_MS),
      });
    } catch (e) {
      reponse = null; // GitHub ne répond pas
    }

    if (reponse && reponse.status < 500) {
      if (reponse.status === 200 && request.method === "GET") {
        const copie = new Response(reponse.clone().body, reponse);
        copie.headers.set("cache-control", "public, max-age=" + COPIE_MAX_S);
        copie.headers.delete("set-cookie");
        ctx.waitUntil(cache.put(cle, copie).catch(() => {}));
      }
      return reponse;
    }

    // Panne : dernière copie connue, sinon page de maintenance.
    const copie = await cache.match(cle);
    if (copie) {
      const r = new Response(copie.body, copie);
      r.headers.set("cache-control", "no-store");
      r.headers.set("x-secours", "copie");
      return r;
    }
    return pageMaintenance();
  },
};
