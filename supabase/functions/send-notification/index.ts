// ============================================
// AQA Notification Sender Edge Function
// ============================================
// Sends notifications to users via Supabase
// ============================================

import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/functions-js@2.1.0";

interface NotificationRequest {
  userId: string;
  type: string;
  category?: string;
  title?: string;
  body?: string;
  data?: Record<string, unknown>;
  priority?: "low" | "normal" | "high" | "urgent";
  actionUrl?: string;
}

serve(async (req) => {
  // Only allow POST
  if (req.method !== "POST") {
    return new Response(
      JSON.stringify({ error: "Method not allowed" }),
      { status: 405, headers: { "Content-Type": "application/json" } }
    );
  }

  // Parse request
  let body: NotificationRequest;
  try {
    body = await req.json();
  } catch (error) {
    return new Response(
      JSON.stringify({ error: "Invalid JSON in request body" }),
      { status: 400, headers: { "Content-Type": "application/json" } }
    );
  }

  // Validate required fields
  if (!body.userId || !body.type) {
    return new Response(
      JSON.stringify({ error: "userId and type are required" }),
      { status: 400, headers: { "Content-Type": "application/json" } }
    );
  }

  const supabase = createClient(
    Deno.env.get("SUPABASE_URL") || "",
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || ""
  );

  // Check if user exists and has notifications enabled
  const { data: user, error: userError } = await supabase
    .from("profiles")
    .select("id, notification_settings")
    .eq("id", body.userId)
    .single();

  if (userError || !user) {
    return new Response(
      JSON.stringify({ error: "User not found" }),
      { status: 404, headers: { "Content-Type": "application/json" } }
    );
  }

  // Check notification preferences
  const settings = user.notification_settings || {};
  const emailEnabled = settings.email !== false;
  const pushEnabled = settings.push !== false;

  // Insert notification
  const notificationData: Partial<NotificationRequest> = {
    type: body.type,
    category: body.category || "general",
    title: body.title,
    body: body.body,
    data: body.data || {},
    priority: body.priority || "normal",
    action_url: body.actionUrl,
  };

  // Only include email-specific data if email enabled
  if (emailEnabled) {
    notificationData.data = {
      ...notificationData.data,
      send_email: true,
    };
  }

  const { error: insertError } = await supabase
    .from("notifications")
    .insert([notificationData]);

  if (insertError) {
    console.error("Failed to insert notification:", insertError);
    return new Response(
      JSON.stringify({ error: "Failed to create notification" }),
      { status: 500, headers: { "Content-Type": "application/json" } }
    );
  }

  // If push enabled, trigger push notification via Realtime
  if (pushEnabled) {
    const { error: realtimeError } = await supabase
      .channel("notification-changes")
      .send({
        type: "broadcast",
        event: "new_notification",
        payload: {
          type: body.type,
          category: body.category,
          title: body.title,
          body: body.body,
        },
      });

    if (realtimeError) {
      console.error("Failed to broadcast notification:", realtimeError);
    }
  }

  return new Response(
    JSON.stringify({
      success: true,
      notificationId: body.type,
      sent: {
        email: emailEnabled,
        push: pushEnabled,
      },
    }),
    { status: 200, headers: { "Content-Type": "application/json" } }
  );
});
