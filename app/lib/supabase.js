import { createClient } from "@supabase/supabase-js";

const supabaseUrl = "https://supabase.co";
const supabaseKey = "sb_publishable_Lgxi8x9tV9O0womiEnz98A_AKADoDhP";

export const supabase = createClient(supabaseUrl, supabaseKey);
