import { createFileRoute } from "@tanstack/react-router";
import { MissionDeskView } from "@/components/kratos/views/MissionDeskView";
import { RouteErrorBoundary } from "@/components/kratos/base/RouteErrorBoundary";

export const Route = createFileRoute("/mission-desk")({
  head: () => ({
    meta: [
      { title: "Mission Desk · KRATOS" },
      {
        name: "description",
        content: "Mesa de decisão — classifique missões, visualize status e gere comandos.",
      },
    ],
  }),
  component: () => <MissionDeskView />,
  errorComponent: RouteErrorBoundary,
});
