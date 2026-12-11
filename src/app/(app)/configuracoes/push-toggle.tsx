"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui";
import { deletePushSubscriptionAction, savePushSubscriptionAction } from "./actions";

type Status = "carregando" | "sem-suporte" | "bloqueado" | "ativo" | "inativo";

/** A chave VAPID pública vem em base64url; o navegador quer os bytes. */
function base64UrlToBytes(base64Url: string): Uint8Array<ArrayBuffer> {
  const base64 = (base64Url + "=".repeat((4 - (base64Url.length % 4)) % 4)).replace(/-/g, "+").replace(/_/g, "/");
  const raw = atob(base64);
  const bytes = new Uint8Array(new ArrayBuffer(raw.length));
  for (let i = 0; i < raw.length; i++) bytes[i] = raw.charCodeAt(i);
  return bytes;
}

/**
 * Botão "Ativar notificações".
 * Fluxo: pede permissão -> o service worker cria uma inscrição no serviço de
 * push do navegador -> mandamos essa inscrição para o servidor guardar.
 */
export function PushToggle({ vapidPublicKey }: { vapidPublicKey: string | null }) {
  const [status, setStatus] = useState<Status>("carregando");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function check() {
      if (!("serviceWorker" in navigator) || !("PushManager" in window) || !("Notification" in window)) {
        setStatus("sem-suporte");
        return;
      }
      if (Notification.permission === "denied") {
        setStatus("bloqueado");
        return;
      }
      const registration = await navigator.serviceWorker.ready;
      const subscription = await registration.pushManager.getSubscription();
      setStatus(subscription ? "ativo" : "inativo");
    }
    check().catch(() => setStatus("sem-suporte"));
  }, []);

  async function enable() {
    if (!vapidPublicKey) return;
    setBusy(true);
    setError(null);
    try {
      const permission = await Notification.requestPermission();
      if (permission !== "granted") {
        setStatus(permission === "denied" ? "bloqueado" : "inativo");
        return;
      }
      const registration = await navigator.serviceWorker.ready;
      const subscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: base64UrlToBytes(vapidPublicKey),
      });
      const result = await savePushSubscriptionAction(subscription.toJSON());
      if (!result.ok) throw new Error("O servidor recusou a inscrição.");
      setStatus("ativo");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Não foi possível ativar.");
    } finally {
      setBusy(false);
    }
  }

  async function disable() {
    setBusy(true);
    try {
      const registration = await navigator.serviceWorker.ready;
      const subscription = await registration.pushManager.getSubscription();
      if (subscription) {
        await deletePushSubscriptionAction(subscription.endpoint);
        await subscription.unsubscribe();
      }
      setStatus("inativo");
    } finally {
      setBusy(false);
    }
  }

  const description: Record<Status, string> = {
    carregando: "Verificando...",
    "sem-suporte":
      "Este navegador não suporta notificações. Use o Chrome, o Edge ou o Firefox. Você continua recebendo as vagas por e-mail e na aba “Novas hoje”.",
    bloqueado: "As notificações estão bloqueadas. Libere nas configurações do navegador para este site.",
    ativo: "Ativadas neste aparelho. Você recebe um aviso quando chegarem vagas novas.",
    inativo: "Receba um aviso neste navegador quando chegarem vagas novas.",
  };

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <p className="font-medium">🔔 Notificações no navegador</p>
        <p className="text-sm text-muted">
          {vapidPublicKey ? description[status] : "As notificações push não estão configuradas neste servidor."}
        </p>
        {error && <p className="text-sm text-red-600 dark:text-red-400">{error}</p>}
      </div>
      {vapidPublicKey && status === "inativo" && (
        <Button type="button" onClick={enable} disabled={busy} className="shrink-0">
          {busy ? "Ativando..." : "Ativar notificações"}
        </Button>
      )}
      {vapidPublicKey && status === "ativo" && (
        <Button type="button" variant="secondary" onClick={disable} disabled={busy} className="shrink-0">
          Desativar
        </Button>
      )}
    </div>
  );
}
