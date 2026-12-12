import { createServerFn } from "@tanstack/react-start";

import { createPublicDb, type PublicDb } from "./public-db";
import type { CatalogueOverrides } from "./catalogue-live";

export async function fetchCatalogueOverrides(db: PublicDb): Promise<CatalogueOverrides> {
  const [p, c] = await Promise.all([
    db.from("products").select("*").limit(2000),
    db.from("collection_settings").select("*"),
  ]);
  if (p.error || c.error) {
    console.error("Catalogue overrides failed", p.error?.message ?? c.error?.message);
    return { products: [], collections: [] };
  }
  return { products: p.data, collections: c.data };
}

// Public read. Visitors cannot read hidden collection rows directly, so the server reads
// only slug + status (slugs are already public in the catalogue) to keep hidden collections off the site.
// On failure the site falls back to the printed catalogue rather than going blank.
export const getCatalogueOverrides = createServerFn({ method: "GET" }).handler(async () => {
  const db = createPublicDb();
  if (!db) return { products: [], collections: [] } satisfies CatalogueOverrides;
  const base = await fetchCatalogueOverrides(db);
  try {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data } = await supabaseAdmin.from("collection_settings").select("slug, status, updated_at");
    if (data) base.collections = data;
  } catch (e) {
    console.error("Collection status read failed", e);
  }
  return base;
});
