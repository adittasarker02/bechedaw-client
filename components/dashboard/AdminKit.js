"use client";

import { useState } from "react";
import { toast } from "sonner";
import { ConfirmDialog } from "@/components/ui";

// Runs an admin request behind a confirmation dialog.
export function useConfirmAction(reload) {
  const [pending, setPending] = useState(null);
  const [busy, setBusy] = useState(false);

  async function run() {
    setBusy(true);
    try {
      await pending.run();
      toast.success(pending.success);
      setPending(null);
      reload();
    } catch (e) { toast.error(e.message); } finally { setBusy(false); }
  }

  return {
    ask: setPending,
    dialog: <ConfirmDialog open={!!pending} busy={busy} danger={pending?.danger} title={pending?.title || ""} message={pending?.message} confirmLabel={pending?.label || "Confirm"} onClose={() => setPending(null)} onConfirm={run} />,
  };
}
