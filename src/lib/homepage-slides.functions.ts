import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { homepageSlideInput, slideImageUrl, type HomepageSlide } from "./homepage-slides";
import { validateProductImage } from "./product-image-upload";

export const listHomepageSlides = createServerFn({ method: "GET" }).handler(async (): Promise<HomepageSlide[]> => {
  const { slidePublicClient } = await import("./homepage-slides.server");
  const { data, error } = await slidePublicClient().from("homepage_slides").select("*").eq("enabled", true).order("display_order").order("id");
  if (error) throw new Error("Could not load homepage slides.");
  return data ?? [];
});

export const listAdminSlides = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  const { data: admin, error: roleError } = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
  if (roleError || !admin) throw new Error("Forbidden");
  const { data, error } = await context.supabase.from("homepage_slides").select("*").order("display_order").order("id");
  if (error) throw new Error("Could not load slides.");
  return data ?? [];
});

export const saveHomepageSlide = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth])
  .inputValidator((value: unknown) => z.object({ id: z.string().uuid().nullable(), slide: homepageSlideInput }).parse(value))
  .handler(async ({ data, context }) => {
    const { data: admin, error: roleError } = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
    if (roleError || !admin) throw new Error("Forbidden");
    const query = data.id ? context.supabase.from("homepage_slides").update(data.slide).eq("id", data.id) : context.supabase.from("homepage_slides").insert(data.slide);
    const { data: slide, error } = await query.select("id").single();
    if (error || !slide) throw new Error("Could not save slide. Please try again.");
    return slide;
  });

export const deleteHomepageSlide = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth])
  .inputValidator((value: unknown) => z.object({ id: z.string().uuid() }).parse(value))
  .handler(async ({ data, context }) => {
    const { data: admin, error: roleError } = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
    if (roleError || !admin) throw new Error("Forbidden");
    const { data: slide, error } = await context.supabase.from("homepage_slides").delete().eq("id", data.id).select("id").single();
    if (error || !slide) throw new Error("Could not delete slide. Please try again.");
    return { ok: true };
  });

export const prepareSlideImageUpload = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth])
  .inputValidator((value: unknown) => {
    const input = z.object({ type: z.string(), size: z.number() }).parse(value);
    return { extension: validateProductImage(input.type, input.size) };
  })
  .handler(async ({ data, context }) => {
    const { data: admin, error: roleError } = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
    if (roleError || !admin) throw new Error("Forbidden");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const path = `homepage-slides/${crypto.randomUUID()}.${data.extension}`;
    const { data: upload, error } = await supabaseAdmin.storage.from("product-images").createSignedUploadUrl(path);
    if (error || !upload) throw new Error("Could not prepare banner upload.");
    return { path, token: upload.token, url: slideImageUrl(path) };
  });
