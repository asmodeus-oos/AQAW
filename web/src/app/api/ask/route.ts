import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

export async function POST(req: Request) {
  try {
    const ip = req.headers.get('x-forwarded-for') || req.headers.get('x-real-ip') || 'unknown';
    
    // Prevent DoS by limiting payload size before parsing JSON
    const contentLength = req.headers.get('content-length');
    if (contentLength && parseInt(contentLength) > 5000) {
      return NextResponse.json({ error: 'Payload too large' }, { status: 413 });
    }

    const body = await req.json();
    const { receiver_id, message } = body;

    if (!receiver_id || !message) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    if (message.length > 500) {
      return NextResponse.json({ error: 'Message too long' }, { status: 400 });
    }

    // Very basic input sanitization
    const sanitizedMessage = message.trim().replace(/<[^>]*>?/gm, '');

    if (!sanitizedMessage) {
      return NextResponse.json({ error: 'Invalid message' }, { status: 400 });
    }

    // Rate Limiting Check
    if (ip !== 'unknown') {
      const windowStart = new Date(Date.now() - 60 * 60 * 1000).toISOString(); // 1 hour ago
      
      const { data: limitData, error: limitError } = await supabaseAdmin
        .from('rate_limits')
        .select('id, request_count, window_start')
        .eq('ip_address', ip)
        .eq('endpoint', 'api/ask')
        .single();

      if (limitData) {
        if (new Date(limitData.window_start) > new Date(windowStart)) {
          if (limitData.request_count >= 10) { // Max 10 questions per hour per IP
            return NextResponse.json({ error: 'Rate limit exceeded. Try again later.' }, { status: 429 });
          }
          await supabaseAdmin.from('rate_limits').update({ request_count: limitData.request_count + 1 }).eq('id', limitData.id);
        } else {
          // Reset window
          await supabaseAdmin.from('rate_limits').update({ request_count: 1, window_start: new Date().toISOString() }).eq('id', limitData.id);
        }
      } else {
        await supabaseAdmin.from('rate_limits').insert({
          ip_address: ip,
          endpoint: 'api/ask',
          request_count: 1,
          window_start: new Date().toISOString()
        });
      }
    }

    const messageHash = crypto.randomUUID();

    const { error: insertError } = await supabaseAdmin
      .from('questions')
      .insert({
        receiver_id,
        message: sanitizedMessage,
        message_hash: messageHash,
        status: 'pending'
      });

    if (insertError) {
      console.error(insertError);
      return NextResponse.json({ error: 'Database error' }, { status: 500 });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('API Ask Error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
