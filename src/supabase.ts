import { createClient } from '@supabase/supabase-js';

// Public browser configuration. The publishable key is intended for frontend use;
// database access must still be protected by Supabase Row Level Security policies.
const supabaseUrl: string = 'https://boroytbohktoelzsaefh.supabase.co';
const supabaseKey: string = 'sb_publishable_2S0Wvkp_Y-7vI3r_wmnPWQ_4aUo11GM';

export const supabase = createClient(supabaseUrl, supabaseKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true
  }
});
