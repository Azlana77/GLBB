import { isSupabaseConfigured, supabase } from '../lib/supabaseClient'

const TABLE_NAME = 'glbb_experiments'

export const getExperiments = async () => {
  if (!isSupabaseConfigured) return []

  const { data, error } = await supabase
    .from(TABLE_NAME)
    .select('*')
    .order('created_at', { ascending: false })
    .limit(100)

  if (error) throw error
  return data ?? []
}

export const addExperiment = async (experiment) => {
  if (!isSupabaseConfigured) return experiment

  const { data, error } = await supabase
    .from(TABLE_NAME)
    .insert(experiment)
    .select()
    .single()

  if (error) throw error
  return data
}

export const subscribeToExperiments = (onInsert) => {
  if (!isSupabaseConfigured) return () => {}

  const channel = supabase
    .channel('glbb-experiment-inserts')
    .on(
      'postgres_changes',
      { event: 'INSERT', schema: 'public', table: TABLE_NAME },
      ({ new: experiment }) => onInsert(experiment),
    )
    .subscribe()

  return () => {
    supabase.removeChannel(channel)
  }
}
