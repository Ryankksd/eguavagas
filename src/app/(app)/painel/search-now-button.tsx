"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui";
import { searchNowAction } from "./actions";

export function SearchNowButton() {
  const [state, action, pending] = useActionState(searchNowAction, {});
  return (
    <form action={action} className="flex flex-col items-start gap-2">
      <Button type="submit" variant="secondary" disabled={pending}>
        {pending ? "Buscando vagas... (pode levar 1 min)" : "🔄 Buscar agora"}
      </Button>
      {state.message && (
        <p role="status" className="text-sm text-muted">
          {state.message}
        </p>
      )}
    </form>
  );
}
