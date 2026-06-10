
-- Notifications table
CREATE TABLE public.notifications (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  contract_id UUID REFERENCES public.contracts(id) ON DELETE CASCADE,
  message TEXT NOT NULL,
  type VARCHAR(20) DEFAULT 'success',
  is_read BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW()
);
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users see own notifications" ON public.notifications FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users insert own notifications" ON public.notifications FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users update own notifications" ON public.notifications FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users delete own notifications" ON public.notifications FOR DELETE USING (auth.uid() = user_id);

-- Templates table
CREATE TABLE public.templates (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID,
  name VARCHAR(200) NOT NULL,
  industry VARCHAR(100),
  contract_type VARCHAR(100),
  description TEXT,
  standard_clauses JSONB DEFAULT '{}',
  is_default BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW()
);
ALTER TABLE public.templates ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users see own and default templates" ON public.templates FOR SELECT USING (auth.uid() = user_id OR is_default = true);
CREATE POLICY "Users insert own templates" ON public.templates FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users update own templates" ON public.templates FOR UPDATE USING (auth.uid() = user_id AND is_default = false);
CREATE POLICY "Users delete own templates" ON public.templates FOR DELETE USING (auth.uid() = user_id AND is_default = false);

-- Contract Comments table
CREATE TABLE public.contract_comments (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  contract_id UUID NOT NULL REFERENCES public.contracts(id) ON DELETE CASCADE,
  user_id UUID NOT NULL,
  comment_text TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);
ALTER TABLE public.contract_comments ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users see comments on own contracts" ON public.contract_comments FOR SELECT USING (public.is_contract_owner(contract_id));
CREATE POLICY "Users insert comments on own contracts" ON public.contract_comments FOR INSERT WITH CHECK (auth.uid() = user_id AND public.is_contract_owner(contract_id));
CREATE POLICY "Users update own comments" ON public.contract_comments FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users delete own comments" ON public.contract_comments FOR DELETE USING (auth.uid() = user_id);

-- Contract Shares table
CREATE TABLE public.contract_shares (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  contract_id UUID NOT NULL REFERENCES public.contracts(id) ON DELETE CASCADE,
  share_token VARCHAR(64) UNIQUE NOT NULL,
  expires_at TIMESTAMPTZ,
  view_count INTEGER DEFAULT 0,
  created_by UUID,
  created_at TIMESTAMPTZ DEFAULT NOW()
);
ALTER TABLE public.contract_shares ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can view valid shares" ON public.contract_shares FOR SELECT USING (true);
CREATE POLICY "Users create shares for own contracts" ON public.contract_shares FOR INSERT WITH CHECK (public.is_contract_owner(contract_id));
CREATE POLICY "Users delete own shares" ON public.contract_shares FOR DELETE USING (public.is_contract_owner(contract_id));

-- Update profiles table with new columns
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS onboarding_complete BOOLEAN DEFAULT false;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS risk_preferences JSONB DEFAULT '{}';
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS notification_preferences JSONB DEFAULT '{"email_analysis_complete": true, "email_high_risk": true, "email_weekly_digest": false, "email_new_features": false, "inapp_analysis_complete": true, "inapp_high_risk": true}';
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS avatar_url TEXT;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS job_title VARCHAR(100);
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS phone VARCHAR(20);

-- Add progress tracking to contracts
ALTER TABLE public.contracts ADD COLUMN IF NOT EXISTS progress INTEGER DEFAULT 0;
ALTER TABLE public.contracts ADD COLUMN IF NOT EXISTS stage VARCHAR(100) DEFAULT '';

-- Enable realtime on new tables
ALTER PUBLICATION supabase_realtime ADD TABLE public.notifications;
ALTER PUBLICATION supabase_realtime ADD TABLE public.contract_comments;

-- Seed default templates
INSERT INTO public.templates (name, industry, contract_type, description, is_default, standard_clauses) VALUES
('IT Services MSA', 'Technology', 'Master Service Agreement', 'Standard master service agreement for IT services engagements', true, '{"clauses": [{"name": "Scope of Services", "text": "Provider shall deliver the services described in each Statement of Work."}, {"name": "Payment Terms", "text": "Client shall pay invoices within 30 days of receipt."}, {"name": "Intellectual Property", "text": "All IP created during engagement belongs to Client."}, {"name": "Confidentiality", "text": "Both parties shall maintain confidentiality of proprietary information."}, {"name": "Limitation of Liability", "text": "Neither party liable for indirect, consequential damages."}, {"name": "Termination", "text": "Either party may terminate with 30 days written notice."}, {"name": "Indemnification", "text": "Provider indemnifies Client against third-party IP claims."}, {"name": "Data Protection", "text": "Provider shall comply with applicable data protection laws."}, {"name": "Force Majeure", "text": "Neither party liable for delays due to force majeure events."}, {"name": "Dispute Resolution", "text": "Disputes resolved through arbitration."}]}'),
('NDA Agreement', 'Legal', 'Non-Disclosure Agreement', 'Standard non-disclosure agreement for protecting confidential information', true, '{"clauses": [{"name": "Definition of Confidential Information", "text": "Confidential Information includes all non-public information disclosed."}, {"name": "Obligations of Receiving Party", "text": "Receiving party shall protect confidential information with reasonable care."}, {"name": "Exclusions", "text": "Excludes publicly available information and independently developed info."}, {"name": "Term", "text": "This agreement remains in effect for 2 years from the date of execution."}, {"name": "Return of Materials", "text": "Upon termination, all confidential materials must be returned or destroyed."}, {"name": "Remedies", "text": "Disclosing party entitled to injunctive relief for breaches."}]}'),
('Vendor SOW', 'Business Services', 'Statement of Work', 'Standard statement of work template for vendor engagements', true, '{"clauses": [{"name": "Project Scope", "text": "Vendor shall deliver deliverables as specified in Exhibit A."}, {"name": "Timeline", "text": "Project milestones and deadlines as outlined in the project schedule."}, {"name": "Acceptance Criteria", "text": "Deliverables subject to Client acceptance within 10 business days."}, {"name": "Change Management", "text": "Changes require written change order signed by both parties."}, {"name": "Warranties", "text": "Vendor warrants deliverables free from material defects for 90 days."}]}'),
('Employment Contract', 'Human Resources', 'Employment Agreement', 'Standard employment terms and conditions', true, '{"clauses": [{"name": "Position and Duties", "text": "Employee shall perform duties as described in the job description."}, {"name": "Compensation", "text": "Employee shall receive base salary paid on a monthly basis."}, {"name": "Benefits", "text": "Employee eligible for standard company benefits package."}, {"name": "Non-Compete", "text": "Employee agrees not to compete for 12 months post-termination."}, {"name": "Termination", "text": "Employment may be terminated by either party with notice."}, {"name": "Confidentiality", "text": "Employee shall maintain confidentiality during and after employment."}]}'),
('SaaS Subscription', 'Technology', 'Software License Agreement', 'Standard SaaS subscription agreement', true, '{"clauses": [{"name": "License Grant", "text": "Provider grants non-exclusive license to use the software."}, {"name": "Subscription Fees", "text": "Customer shall pay subscription fees as outlined in the order form."}, {"name": "Service Level Agreement", "text": "Provider guarantees 99.9% uptime availability."}, {"name": "Data Ownership", "text": "Customer retains all rights to their data."}, {"name": "Security", "text": "Provider implements industry-standard security measures."}, {"name": "Termination", "text": "Either party may terminate with 30 days notice at end of term."}]}');
