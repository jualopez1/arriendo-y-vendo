import { createClient } from '@supabase/supabase-js';

export const supabase = createClient(
  'https://gutgybjblgejwdaltufo.supabase.co',
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imd1dGd5YmpibGdlandkYWx0dWZvIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTYxNTEyNDYsImV4cCI6MjExMTcyNzI0Nn0.0fOCfbDXh2RUiceyCLTnEPmRxgph8xz7MlHbDEsygiA'
);

