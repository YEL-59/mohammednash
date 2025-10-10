import { useMemo } from "react";
import {
  useNavigate,
  useLocation,
  useParams as useReactRouterParams,
  useSearchParams as useReactRouterSearchParams,
} from "react-router-dom";

export const useRouter = () => {
  const navigate = useNavigate();
  const location = useLocation();

  return useMemo(() => ({
    push: (href, options) => navigate(href, options?.replace ? { replace: true } : undefined),
    replace: (href) => navigate(href, { replace: true }),
    back: () => window.history.back(),
    forward: () => window.history.forward(),
    refresh: () => window.location.reload(),
    prefetch: async () => {},
    pathname: location.pathname,
  }), [navigate, location.pathname]);
};

export const usePathname = () => {
  const location = useLocation();
  return location.pathname;
};

export const useSearchParams = () => {
  const [params] = useReactRouterSearchParams();
  return params;
};

export const useParams = () => useReactRouterParams();
