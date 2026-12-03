-- rulmansecim.com.tr joins the owned sites (2026-12-03). Analytics events from it must pass the site_host check.
alter table private.site_events drop constraint site_events_site_host_check;
alter table private.site_events add constraint site_events_site_host_check check(site_host is null or site_host in (
 'rulmanteklif.com','rulmanteklif.com.tr','rulmanteklif.online','rulmanteknik.com','rulmanteknik.com.tr',
 'rulmanasistan.com','rulmanasistan.com.tr','rulmankodu.com','rulmankodu.com.tr','rulmansecim.com','rulmansecim.com.tr',
 'rulman-teklif-admin.vercel.app','kestrturkiye-rgb.github.io'
));
