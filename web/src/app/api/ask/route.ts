import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import crypto from 'crypto';

const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://placeholder.supabase.co',
  process.env.SUPABASE_SERVICE_ROLE_KEY || 'placeholder'
);

export async function POST(req: Request) {
  try {
    const ip = req.headers.get('x-forwarded-for') || req.headers.get('x-real-ip') || 'unknown';
    
    // 1. Prevent DoS by limiting payload size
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

    const sanitizedMessage = message.trim().replace(/<[^>]*>?/gm, '');

    if (!sanitizedMessage) {
      return NextResponse.json({ error: 'Invalid message' }, { status: 400 });
    }

    // 2. Hash IP to create anonymous sender_hash for blocks/tracking
    // In production, rotate salt daily to prevent deanonymization
    const salt = process.env.ANON_SALT || new Date().toISOString().split('T')[0]; 
    const senderHash = crypto.createHash('sha256').update(`${ip}-${salt}`).digest('hex');

    // 3. Check if sender_hash is blocked by receiver
    const { data: blockData } = await supabaseAdmin
      .from('blocks')
      .select('id')
      .eq('blocker_id', receiver_id)
      .eq('blocked_hash', senderHash)
      .single();

    if (blockData) {
      // Silently succeed for blocked users to prevent discovery
      return NextResponse.json({ success: true, fake_delivery: true });
    }

    // 4. Rate Limiting Check
    if (ip !== 'unknown') {
      const windowStart = new Date(Date.now() - 60 * 60 * 1000).toISOString();
      
      const { data: limitData } = await supabaseAdmin
        .from('rate_limits')
        .select('id, request_count, window_start')
        .eq('ip_address', ip)
        .eq('endpoint', 'api/ask')
        .single();

      if (limitData) {
        if (new Date(limitData.window_start) > new Date(windowStart)) {
          if (limitData.request_count >= 10) {
            return NextResponse.json({ error: 'Rate limit exceeded. Try again later.' }, { status: 429 });
          }
          await supabaseAdmin.from('rate_limits').update({ request_count: limitData.request_count + 1 }).eq('id', limitData.id);
        } else {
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

    // 5. AI Moderation (Pre-flight Check) via Edge Function
    let aiScore = {};
    let isFlagged = false;
    let flaggedReason = null;

    try {
      // Call Supabase Edge Function
      const modRes = await fetch(`${process.env.NEXT_PUBLIC_SUPABASE_URL}/functions/v1/moderate-question`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${process.env.SUPABASE_ANON_KEY}`
        },
        body: JSON.stringify({ message: sanitizedMessage })
      });

      if (modRes.ok || modRes.status === 403) {
        const modData = await modRes.json();
        
        if (modData.status === 'auto_rejected') {
          return NextResponse.json({ 
            error: 'Message rejected due to toxic or inappropriate content.', 
            isToxic: true 
          }, { status: 403 });
        }

        aiScore = modData.data || {};
        isFlagged = modData.status === 'pending_review';
        flaggedReason = modData.data?.reason || null;
      }
    } catch (err) {
      console.error('AI Moderation failed, proceeding without AI tags', err);
    }

    // 6. Generate Hints (Metadata)
    const userAgent = req.headers.get('user-agent') || '';
    let deviceType = 'Desktop';
    if (/mobile/i.test(userAgent)) deviceType = 'Mobile';
    if (/ipad|tablet/i.test(userAgent)) deviceType = 'Tablet';

    let os = 'Unknown OS';
    if (/mac os/i.test(userAgent)) os = 'macOS';
    if (/windows/i.test(userAgent)) os = 'Windows';
    if (/iphone os/i.test(userAgent)) os = 'iOS';
    if (/android/i.test(userAgent)) os = 'Android';

    const location = {
      country: req.headers.get('x-vercel-ip-country') || 'Unknown',
      city: req.headers.get('x-vercel-ip-city') || 'Unknown'
    };
    
    let locationString = 'Unknown location';
    if (location.city !== 'Unknown' && location.country !== 'Unknown') {
      locationString = `${location.city}, ${location.country}`;
    } else if (location.country !== 'Unknown') {
      locationString = location.country;
    }

    const metadata = {
      hints: {
        deviceType,
        os,
        location: locationString,
        timestamp: new Date().toISOString()
      }
    };

    // 7. Insert into Database
    const messageHash = crypto.randomUUID();

    const { error: insertError } = await supabaseAdmin
      .from('questions')
      .insert({
        receiver_id,
        message: sanitizedMessage,
        message_hash: messageHash,
        sender_hash: senderHash,
        ai_sentiment_score: aiScore,
        is_flagged: isFlagged,
        flagged_reason: flaggedReason,
        status: isFlagged ? 'flagged' : 'pending',
        metadata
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
