-- Enable Row Level Security
-- ALTER DATABASE postgres SET "app.jwt_secret" TO 'your-jwt-secret-key'; -- Removed: Causes permission error in Supabase and is not required

-- Users table (extends Supabase auth.users)
CREATE TABLE public.profiles (
    id UUID REFERENCES auth.users(id) PRIMARY KEY,
    email TEXT NOT NULL,
    full_name TEXT,
    avatar_url TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Projects table
CREATE TABLE public.projects (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    name TEXT NOT NULL,
    description TEXT,
    repository_url TEXT,
    repository_type TEXT CHECK (repository_type IN ('github', 'upload', 'local')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    last_analyzed_at TIMESTAMP WITH TIME ZONE
);

-- Analysis results table
CREATE TABLE public.analyses (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    project_id UUID REFERENCES public.projects(id) ON DELETE CASCADE NOT NULL,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    analysis_type TEXT NOT NULL CHECK (analysis_type IN ('blueprint', 'security', 'insights', 'quality', 'documentation', 'architecture')),
    status TEXT DEFAULT 'completed' CHECK (status IN ('pending', 'processing', 'completed', 'failed')),
    results JSONB NOT NULL,
    metrics JSONB, -- Store extracted metrics for analytics
    file_count INTEGER,
    lines_of_code INTEGER,
    token_usage INTEGER,
    processing_time_ms INTEGER,
    version_tag TEXT, -- For tracking versions
    commit_hash TEXT, -- Git commit if available
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Analysis metrics view for analytics
CREATE VIEW public.analysis_metrics AS
SELECT 
    a.id,
    a.project_id,
    a.user_id,
    a.analysis_type,
    a.created_at,
    a.version_tag,
    -- Extract common metrics from JSONB
    (a.metrics->>'security_issues')::INTEGER as security_issues,
    (a.metrics->>'code_quality_score')::FLOAT as code_quality_score,
    (a.metrics->>'complexity_score')::FLOAT as complexity_score,
    (a.metrics->>'maintainability_score')::FLOAT as maintainability_score,
    (a.metrics->>'test_coverage')::FLOAT as test_coverage,
    a.file_count,
    a.lines_of_code
FROM public.analyses a
WHERE a.status = 'completed';

-- Project analytics view
CREATE VIEW public.project_analytics AS
SELECT 
    p.id as project_id,
    p.name as project_name,
    p.user_id,
    COUNT(a.id) as total_analyses,
    MAX(a.created_at) as last_analysis,
    MIN(a.created_at) as first_analysis,
    -- Latest metrics
    (SELECT metrics FROM analyses WHERE project_id = p.id ORDER BY created_at DESC LIMIT 1) as latest_metrics,
    -- First metrics for comparison
    (SELECT metrics FROM analyses WHERE project_id = p.id ORDER BY created_at ASC LIMIT 1) as first_metrics
FROM public.projects p
LEFT JOIN public.analyses a ON p.id = a.project_id
GROUP BY p.id, p.name, p.user_id;

-- Indexes for performance
CREATE INDEX idx_analyses_project_id ON public.analyses(project_id);
CREATE INDEX idx_analyses_user_id ON public.analyses(user_id);
CREATE INDEX idx_analyses_type_date ON public.analyses(analysis_type, created_at DESC);
CREATE INDEX idx_analyses_metrics ON public.analyses USING GIN(metrics);
CREATE INDEX idx_projects_user_id ON public.projects(user_id);

-- Row Level Security Policies
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.analyses ENABLE ROW LEVEL SECURITY;

-- Profiles policies
CREATE POLICY "Users can view own profile" ON public.profiles
    FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update own profile" ON public.profiles
    FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile" ON public.profiles
    FOR INSERT WITH CHECK (auth.uid() = id);

-- Projects policies
CREATE POLICY "Users can view own projects" ON public.projects
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can create own projects" ON public.projects
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own projects" ON public.projects
    FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own projects" ON public.projects
    FOR DELETE USING (auth.uid() = user_id);

-- Analyses policies
CREATE POLICY "Users can view own analyses" ON public.analyses
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can create own analyses" ON public.analyses
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own analyses" ON public.analyses
    FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own analyses" ON public.analyses
    FOR DELETE USING (auth.uid() = user_id);

-- Functions for analytics
CREATE OR REPLACE FUNCTION get_project_trends(project_uuid UUID)
RETURNS TABLE (
    analysis_date DATE,
    security_issues INTEGER,
    code_quality_score FLOAT,
    complexity_score FLOAT
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        a.created_at::DATE as analysis_date,
        (a.metrics->>'security_issues')::INTEGER as security_issues,
        (a.metrics->>'code_quality_score')::FLOAT as code_quality_score,
        (a.metrics->>'complexity_score')::FLOAT as complexity_score
    FROM public.analyses a
    WHERE a.project_id = project_uuid 
    AND a.status = 'completed'
    ORDER BY a.created_at;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to compare first vs latest analysis
CREATE OR REPLACE FUNCTION compare_project_progress(project_uuid UUID)
RETURNS TABLE (
    metric_name TEXT,
    first_value FLOAT,
    latest_value FLOAT,
    improvement FLOAT,
    improvement_percentage FLOAT
) AS $$
BEGIN
    RETURN QUERY
    WITH first_analysis AS (
        SELECT metrics FROM analyses 
        WHERE project_id = project_uuid AND status = 'completed'
        ORDER BY created_at ASC LIMIT 1
    ),
    latest_analysis AS (
        SELECT metrics FROM analyses 
        WHERE project_id = project_uuid AND status = 'completed'
        ORDER BY created_at DESC LIMIT 1
    )
    SELECT 
        'Security Issues'::TEXT,
        (f.metrics->>'security_issues')::FLOAT,
        (l.metrics->>'security_issues')::FLOAT,
        (f.metrics->>'security_issues')::FLOAT - (l.metrics->>'security_issues')::FLOAT,
        CASE 
            WHEN (f.metrics->>'security_issues')::FLOAT > 0 
            THEN ((f.metrics->>'security_issues')::FLOAT - (l.metrics->>'security_issues')::FLOAT) / (f.metrics->>'security_issues')::FLOAT * 100
            ELSE 0 
        END
    FROM first_analysis f, latest_analysis l
    UNION ALL
    SELECT 
        'Code Quality'::TEXT,
        (f.metrics->>'code_quality_score')::FLOAT,
        (l.metrics->>'code_quality_score')::FLOAT,
        (l.metrics->>'code_quality_score')::FLOAT - (f.metrics->>'code_quality_score')::FLOAT,
        CASE 
            WHEN (f.metrics->>'code_quality_score')::FLOAT > 0 
            THEN ((l.metrics->>'code_quality_score')::FLOAT - (f.metrics->>'code_quality_score')::FLOAT) / (f.metrics->>'code_quality_score')::FLOAT * 100
            ELSE 0 
        END
    FROM first_analysis f, latest_analysis l;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to update project last_analyzed_at
CREATE OR REPLACE FUNCTION update_project_last_analyzed()
RETURNS TRIGGER AS $$
BEGIN
    UPDATE public.projects 
    SET last_analyzed_at = NEW.created_at,
        updated_at = NOW()
    WHERE id = NEW.project_id;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_update_project_last_analyzed
    AFTER INSERT ON public.analyses
    FOR EACH ROW
    EXECUTE FUNCTION update_project_last_analyzed();

-- Enable realtime for live updates
ALTER PUBLICATION supabase_realtime ADD TABLE public.analyses;
ALTER PUBLICATION supabase_realtime ADD TABLE public.projects;