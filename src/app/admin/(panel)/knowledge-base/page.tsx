import KnowledgeBaseView from "./knowledge-base-view";

// Client-only view gated by the admin session; opt out of instant-navigation validation.
export const instant = false;

export default function Page() {
  return <KnowledgeBaseView />;
}
