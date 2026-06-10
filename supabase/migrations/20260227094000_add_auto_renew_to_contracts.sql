ALTER TABLE public.contracts ADD COLUMN IF NOT EXISTS auto_renew BOOLEAN DEFAULT false;
ALTER TABLE public.contracts ADD COLUMN IF NOT EXISTS expiry_date DATE;
ALTER TABLE public.contracts ADD COLUMN IF NOT EXISTS reminder_days INTEGER DEFAULT 30;
ALTER TABLE public.contracts ADD COLUMN IF NOT EXISTS reminder_sent_30 BOOLEAN DEFAULT false;
ALTER TABLE public.contracts ADD COLUMN IF NOT EXISTS reminder_sent_7 BOOLEAN DEFAULT false;
ALTER TABLE public.contracts ADD COLUMN IF NOT EXISTS reminder_sent_1 BOOLEAN DEFAULT false;
ALTER TABLE public.contracts ADD COLUMN IF NOT EXISTS value NUMERIC;
ALTER TABLE public.contracts ADD COLUMN IF NOT EXISTS party_a TEXT;
ALTER TABLE public.contracts ADD COLUMN IF NOT EXISTS party_b TEXT;

