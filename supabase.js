import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const SUPABASE_URL = "https://ishzkjkcukmxswoovgph.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_FODe2x0wtKUQrmN8oMxnTA__BDItuiy";

export const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);
