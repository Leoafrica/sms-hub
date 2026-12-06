import { createClient } from '@supabase/supabase-js';

// Public browser configuration for the MRLEO DIGITAL Supabase project.
// Publishable keys are designed to be included in frontend applications.
const supabaseUrl = 'https://boroytbohktoelzsaefh.supabase.co';
const supabaseKey = 'sb_publishable_2S0Wvkp_Y-7vI3r_wmnPWQ_4aUo11GM';

export const supabase = createClient(supabaseUrl, supabaseKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true
  }
});
