import { useState, useCallback, useEffect } from "react";
import { CommandPalette } from "@/components/kratos/ui/CommandPalette";

export function useCommandPalette() {
  const [open, setOpen] = useState(false);

  const toggle = useCallback(() => setOpen((p) => !p), []);
  const close = useCallback(() => setOpen(false), []);
  const openPalette = useCallback(() => setOpen(true), []);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "k" || e.key === "K") {
        if (e.ctrlKey || e.metaKey) {
          e.preventDefault();
          toggle();
        }
      }
    };

    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [toggle]);

  // Escuta evento customizado disparado por useKeyboardShortcuts
  useEffect(() => {
    const handler = () => openPalette();
    window.addEventListener("kratos:open-command-palette", handler);
    return () => window.removeEventListener("kratos:open-command-palette", handler);
  }, [openPalette]);

  const CommandPaletteComponent = useCallback(
    () => <CommandPalette open={open} onClose={close} />,
    [open, close],
  );

  return {
    open,
    toggle,
    close,
    openPalette,
    CommandPalette: CommandPaletteComponent,
  };
}
