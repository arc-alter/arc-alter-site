/**
 * Build-time site settings.
 * Preview defaults stay on the Grok Build host and are not indexed.
 * Production: SITE_URL=https://arcalter.com SITE_INDEXING=true
 */
const rawSiteUrl = process.env.SITE_URL || "https://arcalter.apps.grok.bot";

export const SITE_URL = rawSiteUrl.replace(/\/$/, "");
export const SITE_INDEXING = process.env.SITE_INDEXING === "true";
