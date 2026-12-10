import DashboardView from "./dashboard-view";

// Client-only view gated by the admin session; opt out of instant-navigation validation.
export const instant = false;

export default function Page() {
  return <DashboardView />;
}
