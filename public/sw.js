/*
 * Service worker do ÉguaVagas.
 *
 * Um service worker é um script que o navegador roda "por trás" do site,
 * mesmo com a aba fechada. Aqui ele faz duas coisas:
 *  1. recebe as notificações push e mostra na tela;
 *  2. mostra uma página "sem internet" quando o site é aberto sem internet.
 */

const CACHE = "eguavagas-v1";
const OFFLINE_URL = "/offline.html";

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.add(OFFLINE_URL)));
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  // Remove caches de versões antigas.
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key))))
      .then(() => self.clients.claim()),
  );
});

// Navegação: tenta a rede; se não houver internet, mostra a página offline.
self.addEventListener("fetch", (event) => {
  if (event.request.mode !== "navigate") return;
  event.respondWith(fetch(event.request).catch(() => caches.match(OFFLINE_URL)));
});

// Chegou um push do servidor: mostra a notificação.
self.addEventListener("push", (event) => {
  let data = { title: "ÉguaVagas", body: "Tem vaga nova pra você!", url: "/vagas" };
  try {
    data = { ...data, ...event.data.json() };
  } catch {
    // payload vazio ou inválido: usa o texto padrão
  }
  event.waitUntil(
    self.registration.showNotification(data.title, {
      body: data.body,
      icon: "/icons/icon-192.png",
      badge: "/icons/badge-96.png",
      tag: "vagas-novas", // substitui a notificação anterior em vez de empilhar
      data: { url: data.url },
    }),
  );
});

// Tocou na notificação: abre (ou foca) o site na página de vagas.
self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const url = new URL(event.notification.data?.url ?? "/vagas", self.location.origin).href;
  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((windows) => {
      const existing = windows.find((w) => w.url.startsWith(self.location.origin));
      if (existing) {
        existing.navigate(url);
        return existing.focus();
      }
      return self.clients.openWindow(url);
    }),
  );
});
