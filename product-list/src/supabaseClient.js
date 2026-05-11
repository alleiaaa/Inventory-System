import { createClient } from "@supabase/supabase-js";

const SUPABASE_URL = 'https://eusfglxwhdghblqaqzep.supabase.co'
const SUPABASE_ANON_KEY = 'sb_publishable_s9wtr9MW32cvY7Kd00OTdw_9xr0JvRu'

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
