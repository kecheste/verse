import { useNavigate } from "@tanstack/react-router";

/**
 * Navigate to a runtime string path (mock API hrefs, notification deep links).
 * Prefer typed <Link to=... params=...> whenever the route is known statically.
 */
export function useStringNavigate() {
  const navigate = useNavigate();
  return (to: string) => {
    void navigate({ to: to as never });
  };
}
