import { createFileRoute } from "@tanstack/react-router";

// Serves product images from private storage.
export const Route = createFileRoute("/api/public/img/$")({
  server: {
    handlers: {
      GET: async ({ params, request }) => {
        const path = params._splat ?? "";
        if (!/^[\w\-./]+$/.test(path) || path.includes("..")) return new Response("Bad path", { status: 400 });
        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        const banner = path.startsWith("homepage-slides/");
        if (banner) {
          const { isSlideImagePath, slideImageUrl } = await import("@/lib/homepage-slides");
          if (!isSlideImagePath(path)) return new Response("Not found", { status: 404, headers: { "cache-control": "no-store" } });
          const { slidePublicClient } = await import("@/lib/homepage-slides.server");
          const { data: slides, error: slideError } = await slidePublicClient().from("homepage_slides").select("id").eq("enabled", true).eq("image_url", slideImageUrl(path)).limit(1);
          if (slideError) return new Response("Unavailable", { status: 503, headers: { "cache-control": "no-store" } });
          if (!slides?.length) {
            const auth = request.headers.get("authorization") ?? "";
            if (!auth.startsWith("Bearer ")) return new Response("Not found", { status: 404, headers: { "cache-control": "no-store" } });
            const token = auth.slice(7);
            const client = slidePublicClient(token);
            const { data: claims, error: authError } = await client.auth.getClaims(token);
            if (authError || !claims?.claims?.sub) return new Response("Not found", { status: 404, headers: { "cache-control": "no-store" } });
            const { data: admin, error: roleError } = await client.rpc("has_role", { _user_id: claims.claims.sub, _role: "admin" });
            if (roleError || !admin) return new Response("Not found", { status: 404, headers: { "cache-control": "no-store" } });
          }
        }
        const { data, error } = await supabaseAdmin.storage.from("product-images").download(path);
        if (error || !data) return new Response("Not found", { status: 404, ...(banner ? { headers: { "cache-control": "no-store" } } : {}) });
        return new Response(data, {
          headers: { "content-type": data.type || "image/jpeg", "cache-control": banner ? "no-store" : "public, max-age=86400", ...(banner ? { "x-content-type-options": "nosniff" } : {}) },
        });
      },
    },
  },
});
