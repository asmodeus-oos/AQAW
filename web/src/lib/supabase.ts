import { createClientComponentClient } from '@supabase/auth-helpers-nextjs';

export const createClient = () => {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseAnonKey) {
    // Return a dummy client or throw a more helpful error during build
    // This allows Next.js to finish the build even if env vars aren't present in the CI environment
    if (process.env.NODE_ENV === 'production') {
       console.warn('Supabase environment variables are missing during build.');
    }
  }

  return createClientComponentClient();
};
