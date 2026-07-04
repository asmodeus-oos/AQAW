// ============================================
// AQA Reply Creator Edge Function
// ============================================
// Creates replies to questions with proper validation
// ============================================

import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/functions-js@2.1.0";

interface ReplyRequest {
  questionId: string;
  reply: string;
  isDraft?: boolean;
  visibility?: "public" | "private" | "unlisted";
}

serve(async (req) => {
  // Only allow POST
  if (req.method !== "POST") {
    return new Response(
      JSON.stringify({ error: "Method not allowed" }),
      { status: 405, headers: { "Content-Type": "application/json" } }
    );
  }

  // Prevent DoS by checking payload size before parsing
  const contentLength = req.headers.get("content-length");
  if (contentLength && parseInt(contentLength) > 10000) {
    return new Response(
      JSON.stringify({ error: "Payload too large" }),
      { status: 413, headers: { "Content-Type": "application/json" } }
    );
  }

  // Parse request
  let body: ReplyRequest;
  try {
    body = await req.json();
  } catch (error) {
    return new Response(
      JSON.stringify({ error: "Invalid JSON in request body" }),
      { status: 400, headers: { "Content-Type": "application/json" } }
    );
  }

  // Validate required fields
  if (!body.questionId || !body.reply) {
    return new Response(
      JSON.stringify({ error: "questionId and reply are required" }),
      { status: 400, headers: { "Content-Type": "application/json" } }
    );
  }

  const message = body.reply.trim();

  if (message.length === 0) {
    return new Response(
      JSON.stringify({ error: "Reply cannot be empty" }),
      { status: 400, headers: { "Content-Type": "application/json" } }
    );
  }

  if (message.length > 5000) {
    return new Response(
      JSON.stringify({ error: "Reply exceeds 5000 character limit" }),
      { status: 400, headers: { "Content-Type": "application/json" } }
    );
  }

  // Validate visibility
  const visibility = ["public", "private", "unlisted"].includes(body.visibility || "")
    ? body.visibility
    : "public";

  const supabase = createClient(
    Deno.env.get("SUPABASE_URL") || "",
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || ""
  );

  // Get user from auth token
  const authHeader = req.headers.get("Authorization") || "";
  const token = authHeader.replace("Bearer ", "");

  const { data: { user }, error: authError } = await supabase.auth.getUser(token);

  if (authError || !user) {
    return new Response(
      JSON.stringify({ error: "Authentication required" }),
      { status: 401, headers: { "Content-Type": "application/json" } }
    );
  }

  // Verify question belongs to user
  const { data: question, error: questionError } = await supabase
    .from("questions")
    .select("id, receiver_id, status")
    .eq("id", body.questionId)
    .single();

  if (questionError || !question) {
    return new Response(
      JSON.stringify({ error: "Question not found" }),
      { status: 404, headers: { "Content-Type": "application/json" } }
    );
  }

  if (question.receiver_id !== user.id) {
    return new Response(
      JSON.stringify({ error: "Cannot reply to this question" }),
      { status: 403, headers: { "Content-Type": "application/json" } }
    );
  }

  if (question.status !== "approved") {
    return new Response(
      JSON.stringify({ error: "Question is not approved" }),
      { status: 400, headers: { "Content-Type": "application/json" } }
    );
  }

  // Check if reply already exists
  const { data: existingReply } = await supabase
    .from("replies")
    .select("id")
    .eq("question_id", body.questionId)
    .single();

  if (existingReply && !body.isDraft) {
    return new Response(
      JSON.stringify({ error: "Reply already exists for this question" }),
      { status: 409, headers: { "Content-Type": "application/json" } }
    );
  }

  const replyData: Partial<ReplyRequest> = {
    question_id: body.questionId,
    reply: message,
    reply_hash: body.questionId + message, // Simple hash for duplicate detection
    is_draft: body.isDraft || false,
    visibility: visibility,
  };

  let result;
  let status;

  if (existingReply) {
    // Update existing reply
    const { data: updatedReply, error: updateError } = await supabase
      .from("replies")
      .update({
        reply: message,
        updated_at: new Date().toISOString(),
      })
      .eq("question_id", body.questionId)
      .select()
      .single();

    if (updateError) {
      console.error("Failed to update reply:", updateError);
      return new Response(
        JSON.stringify({ error: "Failed to update reply" }),
        { status: 500, headers: { "Content-Type": "application/json" } }
      );
    }

    result = updatedReply;
    status = "updated";
  } else {
    // Create new reply
    const { data: newReply, error: insertError } = await supabase
      .from("replies")
      .insert([replyData])
      .select()
      .single();

    if (insertError) {
      console.error("Failed to insert reply:", insertError);
      return new Response(
        JSON.stringify({ error: "Failed to create reply" }),
        { status: 500, headers: { "Content-Type": "application/json" } }
      );
    }

    result = newReply;
    status = "created";
  }

  // Update question replied_at timestamp
  await supabase
    .from("questions")
    .update({ replied_at: new Date().toISOString() })
    .eq("id", body.questionId);

  return new Response(
    JSON.stringify({
      success: true,
      status,
      data: result,
    }),
    { status: 200, headers: { "Content-Type": "application/json" } }
  );
});
