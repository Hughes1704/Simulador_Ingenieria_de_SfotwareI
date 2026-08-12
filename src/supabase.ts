import { createClient } from "@supabase/supabase-js";

const supabaseUrl = "https://anyffnwwyuyudohmvrze.supabase.co";
const supabaseKey =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFueWZmbnd3eXV5dWRvaG12cnplIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODU5NjIxNTAsImV4cCI6MjEwMTUzODE1MH0.3Qo6bIObqcA86MlYxvCOHJl5JIy1UGrSz8reNVl6iDM";

export const supabase = createClient(supabaseUrl, supabaseKey);
