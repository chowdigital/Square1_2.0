import { createClient } from "@sanity/client";

export const sanityClient = createClient({
  projectId: import.meta.env.SANITY_PROJECT_ID,
  dataset: import.meta.env.SANITY_DATASET,
  apiVersion: import.meta.env.SANITY_API_VERSION || "2023-10-01",
  useCdn: true, // set to false to always fetch fresh data (slow)
  // token: import.meta.env.SANITY_READ_TOKEN, // optional: only if you need to read drafts
});
