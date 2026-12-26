import { QueryClient } from "@tanstack/react-query";
import { createRouter } from "@tanstack/react-router";
import { routeTree } from "./routeTree.gen";

export const getRouter = () => {
  const queryClient = new QueryClient();

  const router = createRouter({
    routeTree,
    context: { queryClient },
    scrollRestoration: true,
    scrollRestorationBehavior: "instant",
    defaultViewTransition: {
      types: ({ fromLocation, toLocation }) => {
        const isCatalog = (path: string) => path === "/" || path === "/shop" || path === "/educational-toys" || path === "/wishlist" || path.startsWith("/products/");
        return fromLocation && isCatalog(fromLocation.pathname) && isCatalog(toLocation.pathname)
          && (fromLocation.pathname.startsWith("/products/") || toLocation.pathname.startsWith("/products/"))
          ? ["product-navigation"] : false;
      },
    },
    defaultPreloadStaleTime: 0,
  });

  return router;
};
