import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

// Determine if we should run in mock/simulation mode
export const isSupabaseConfigured = !!(supabaseUrl && supabaseAnonKey && supabaseUrl !== 'https://[project-ref].supabase.co');

// Instantiate client if configured, otherwise create a mock helper
export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey)
  : (null as any);

// Dev warning in client console
if (typeof window !== 'undefined') {
  if (isSupabaseConfigured) {
    console.log('AssetFlow: Supabase Auth client successfully initialized.');
  } else {
    console.warn(
      'AssetFlow: Supabase environment variables missing or placeholders. Running in Simulated Auth Provider mode.'
    );
  }
}
