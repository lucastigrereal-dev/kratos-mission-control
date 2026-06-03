import { useEffect } from "react";
import { useNavigate } from "@tanstack/react-router";

function isEditableElement(target: EventTarget | null): boolean {
  if (!target || !(target instanceof HTMLElement)) return false;
  const tag = target.tagName.toLowerCase();
  if (tag === "input" || tag === "textarea" || tag === "select") return true;
  if (target.isContentEditable) return true;
  return false;
}

export function useKeyboardShortcuts(): void {
  const navigate = useNavigate();

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (isEditableElement(document.activeElement)) return;

      const mod = e.ctrlKey || e.metaKey;
      if (!mod) return;

      switch (e.key.toLowerCase()) {
        case "k": {
          e.preventDefault();
          window.dispatchEvent(new CustomEvent("kratos:open-command-palette"));
          break;
        }
        case "m": {
          e.preventDefault();
          navigate({ to: "/agora" });
          break;
        }
        case "h": {
          e.preventDefault();
          navigate({ to: "/sistema" });
          break;
        }
        case "f": {
          e.preventDefault();
          navigate({ to: "/ilhas/$islandId", params: { islandId: "omnis" } });
          break;
        }
        default:
          break;
      }
    };

    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [navigate]);
}
