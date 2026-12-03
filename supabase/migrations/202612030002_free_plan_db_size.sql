-- 2026-12-03: the database passed the Free plan's 500 MB limit (486 MiB -> 462 MiB after this).
-- These two trigram indexes had 0 scans since stats reset on 2026-10-02; search uses private.catalog_search instead.
-- Restore: CREATE INDEX products_name_search ON public.products USING gin (name gin_trgm_ops);
--          CREATE INDEX products_sku_search ON public.products USING gin (normalized_code gin_trgm_ops);
drop index if exists public.products_name_search;
drop index if exists public.products_sku_search;
-- The every-minute cache job filled cron.job_run_details (21k rows). Keep 3 days.
select cron.schedule('cleanup-cron-history','17 3 * * *',$$delete from cron.job_run_details where end_time < now() - interval '3 days'$$);
