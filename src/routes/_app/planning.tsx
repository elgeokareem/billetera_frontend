import { createFileRoute } from "@tanstack/react-router";
import { PlanningPage } from "../../modules/planning/PlanningPage";

export const Route = createFileRoute("/_app/planning")({
  component: PlanningPage,
});
