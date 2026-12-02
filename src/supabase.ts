import { createClient } from '@supabase/supabase-js'

// one client for the whole app, it keeps the login in localStorage so a reload stays signed in
export const supabase = createClient(import.meta.env.VITE_SUPABASE_URL, import.meta.env.VITE_SUPABASE_KEY)
