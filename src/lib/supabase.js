import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://xebpueknngyfmnmbxjtk.supabase.co'
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InhlYnB1ZWtubmd5Zm1ubWJ4anRrIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzkzNjcxMjgsImV4cCI6MjA5NDk0MzEyOH0.2Fy1Cx_DpXCWT1_zHM8Lr91K5D8_eIrrh45CUqbkgaI'

export const supabase = createClient(supabaseUrl, supabaseAnonKey)