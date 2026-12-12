
import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";

const SUPABASE_URL = "https://swvdnvedjdmhjvzdjwml.supabase.co/rest/v1/";
const SUPABASE_KEY = "sb_publishable_5n4UCd1Ndch38xowIcgb9Q_3Dk-sOBC";

export const supabase = createClient(
    SUPABASE_URL,
    SUPABASE_KEY
);
