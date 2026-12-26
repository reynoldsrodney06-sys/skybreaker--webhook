CREATE TABLE IF NOT EXISTS public.utm_hits (
  id BIGSERIAL PRIMARY KEY,
  ts_utc TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  route TEXT NOT NULL DEFAULT '/api/utm',
  utm_source TEXT NOT NULL DEFAULT '',
  utm_medium TEXT NOT NULL DEFAULT '',
  utm_campaign TEXT NOT NULL DEFAULT '',
  utm_content TEXT NOT NULL DEFAULT '',
  utm_term TEXT NOT NULL DEFAULT '',
  target TEXT NOT NULL DEFAULT '',
  source_host TEXT NOT NULL DEFAULT 'vercel'
);

CREATE INDEX IF NOT EXISTS idx_utm_hits_ts_utc ON public.utm_hits (ts_utc DESC);
CREATE INDEX IF NOT EXISTS idx_utm_hits_campaign ON public.utm_hits (utm_campaign);

ALTER TABLE public.utm_hits ENABLE ROW LEVEL SECURITY;

-- Service role bypasses RLS; keep anon reads closed unless you add an explicit policy.
