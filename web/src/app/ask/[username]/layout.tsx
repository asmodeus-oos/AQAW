import { Metadata } from 'next';
import { createClient } from '@supabase/supabase-js';

// Initialize Supabase for server component
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://placeholder.supabase.co';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'placeholder';
const supabase = createClient(supabaseUrl, supabaseAnonKey);

export async function generateMetadata({
  params,
}: {
  params: { username: string };
}): Promise<Metadata> {
  const { username } = params;

  // Fetch the profile
  const { data: profile } = await supabase
    .from('profiles')
    .select('username, display_name, bio')
    .eq('username', username)
    .single();

  if (!profile) {
    return {
      title: 'User Not Found | AQA',
      description: 'This user does not exist or has deleted their account.',
    };
  }

  const displayName = profile.display_name || profile.username;
  const title = `Ask ${displayName} anything anonymously`;
  const description = profile.bio || `Send an anonymous message to ${displayName}. They won't know who sent it!`;
  const ogImageUrl = `/api/og?username=${username}`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      images: [
        {
          url: ogImageUrl,
          width: 1200,
          height: 630,
          alt: `Ask ${displayName} anonymously`,
        },
      ],
      type: 'profile',
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [ogImageUrl],
    },
  };
}

export default function AskLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
