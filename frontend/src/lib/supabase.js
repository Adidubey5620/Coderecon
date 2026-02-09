import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

// Auth helpers
export const signUp = async (email, password) => {
  const { data, error } = await supabase.auth.signUp({ email, password })
  return { data, error }
}

export const signIn = async (email, password) => {
  const { data, error } = await supabase.auth.signInWithPassword({ email, password })
  return { data, error }
}

export const signOut = async () => {
  const { error } = await supabase.auth.signOut()
  return { error }
}

export const getCurrentUser = async () => {
  const { data: { user } } = await supabase.auth.getUser()
  return user
}

// Database helpers
export const createProject = async (projectData) => {
  const { data, error } = await supabase
    .from('projects')
    .insert(projectData)
    .select()
    .single()
  return { data, error }
}

export const getProjects = async () => {
  const { data, error } = await supabase
    .from('projects')
    .select('*')
    .order('created_at', { ascending: false })
  return { data, error }
}

export const saveAnalysis = async (analysisData) => {
  const { data, error } = await supabase
    .from('analyses')
    .insert(analysisData)
    .select()
    .single()
  return { data, error }
}

export const getAnalysisHistory = async (projectId, analysisType = null, limit = 50) => {
  let query = supabase
    .from('analyses')
    .select('*')
    .eq('project_id', projectId)
    .order('created_at', { ascending: false })
    .limit(limit)
  
  if (analysisType) {
    query = query.eq('analysis_type', analysisType)
  }
  
  const { data, error } = await query
  return { data, error }
}

export const getProjectTrends = async (projectId) => {
  const { data, error } = await supabase
    .rpc('get_project_trends', { project_uuid: projectId })
  return { data, error }
}

export const getProjectComparison = async (projectId) => {
  const { data, error } = await supabase
    .rpc('compare_project_progress', { project_uuid: projectId })
  return { data, error }
}

export const getProjectSummary = async (projectId) => {
  const { data, error } = await supabase
    .from('project_analytics')
    .select('*')
    .eq('project_id', projectId)
    .single()
  return { data, error }
}

export const getDashboardAnalytics = async () => {
  const [projectsRes, recentAnalysesRes] = await Promise.all([
    supabase.from('project_analytics').select('*'),
    supabase.from('analyses').select('id, project_id, analysis_type, created_at, metrics').order('created_at', { ascending: false }).limit(10)
  ])
  
  return {
    projects: projectsRes.data || [],
    recentAnalyses: recentAnalysesRes.data || [],
    totalProjects: projectsRes.data?.length || 0,
    totalAnalyses: projectsRes.data?.reduce((sum, p) => sum + (p.total_analyses || 0), 0) || 0
  }
}