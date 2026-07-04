import { ImageResponse } from 'next/og';
import { createClient } from '@supabase/supabase-js';

export const runtime = 'edge';

// Initialize Supabase directly for edge runtime
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://placeholder.supabase.co';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'placeholder';
const supabase = createClient(supabaseUrl, supabaseAnonKey);

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const username = searchParams.get('username');

    if (!username) {
      return new Response('Username is required', { status: 400 });
    }

    // Fetch the profile
    const { data: profile } = await supabase
      .from('profiles')
      .select('username, display_name, avatar_url')
      .eq('username', username)
      .single();

    if (!profile) {
      return new Response('Profile not found', { status: 404 });
    }

    const displayName = profile.display_name || profile.username;
    
    // We construct the OG Image layout using Tailwind classes (supported by satori)
    return new ImageResponse(
      (
        <div
          style={{
            display: 'flex',
            height: '100%',
            width: '100%',
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: '#0F172A',
            backgroundImage: 'radial-gradient(circle at 20% 0%, #3B82F633 0%, transparent 50%), radial-gradient(circle at 80% 100%, #8B5CF633 0%, transparent 50%)',
          }}
        >
          {/* Glassmorphic Card */}
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: 'rgba(30, 41, 59, 0.7)',
              borderRadius: '48px',
              padding: '60px 80px',
              border: '1px solid rgba(255, 255, 255, 0.1)',
              boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)',
            }}
          >
            {/* Avatar */}
            {profile.avatar_url ? (
              <img
                src={profile.avatar_url}
                alt={displayName}
                style={{
                  width: 160,
                  height: 160,
                  borderRadius: '100%',
                  border: '4px solid white',
                  boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.3)',
                  marginBottom: '32px',
                  objectFit: 'cover'
                }}
              />
            ) : (
              <div
                style={{
                  width: 160,
                  height: 160,
                  borderRadius: '100%',
                  border: '4px solid white',
                  backgroundColor: '#3B82F6',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 72,
                  fontWeight: 'bold',
                  color: 'white',
                  marginBottom: '32px',
                  boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.3)',
                }}
              >
                {displayName[0].toUpperCase()}
              </div>
            )}

            {/* User Info */}
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
              }}
            >
              <h1
                style={{
                  fontSize: 64,
                  fontWeight: 900,
                  color: 'white',
                  margin: 0,
                  marginBottom: '8px',
                  lineHeight: 1.1,
                  letterSpacing: '-0.02em',
                }}
              >
                {displayName}
              </h1>
              <p
                style={{
                  fontSize: 32,
                  fontWeight: 600,
                  color: '#94A3B8',
                  margin: 0,
                  marginBottom: '40px',
                  letterSpacing: '-0.01em',
                }}
              >
                @{profile.username}
              </p>
            </div>

            {/* Call to action */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: 'white',
                padding: '16px 40px',
                borderRadius: '100px',
              }}
            >
              <span
                style={{
                  fontSize: 28,
                  fontWeight: 800,
                  color: '#0F172A',
                  letterSpacing: '-0.01em',
                }}
              >
                Ask me anything anonymously
              </span>
            </div>
            
            {/* Logo Watermark */}
            <div
              style={{
                position: 'absolute',
                top: 40,
                left: 40,
                display: 'flex',
                alignItems: 'center',
              }}
            >
              <div style={{ 
                width: 48, 
                height: 48, 
                backgroundColor: 'white', 
                borderRadius: 12, 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'center',
                marginRight: 16
              }}>
                <span style={{ color: '#0F172A', fontSize: 24, fontWeight: 'bold' }}>A</span>
              </div>
              <span style={{ color: 'white', fontSize: 28, fontWeight: 'bold', letterSpacing: '-0.02em' }}>AQA</span>
            </div>
            
          </div>
        </div>
      ),
      {
        width: 1200,
        height: 630,
      }
    );
  } catch (e: any) {
    console.error(e);
    return new Response('Failed to generate image', { status: 500 });
  }
}
