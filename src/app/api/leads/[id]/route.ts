
import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";
import { isAuthorized } from "@/lib/auth";
import { updateLeadSchema } from "@/lib/validation";

const uuidRegex =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

// GET /api/leads/:id
// Retrieve one lead and its notes
export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    if (!isAuthorized(request)) {
      return NextResponse.json(
        { error: "Unauthorized. Invalid or missing API key." },
        { status: 401 }
      );
    }

    const { id } = await context.params;

    if (!uuidRegex.test(id)) {
      return NextResponse.json(
        { error: "Invalid lead ID." },
        { status: 400 }
      );
    }

    const { data, error } = await supabase
      .from("leads")
      .select("*, lead_notes(*)")
      .eq("id", id)
      .maybeSingle();

    if (error) {
      console.error("Fetch lead error:", error);

      return NextResponse.json(
        { error: "Unable to retrieve lead." },
        { status: 500 }
      );
    }

    if (!data) {
      return NextResponse.json(
        { error: "Lead not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({ lead: data });
  } catch (error) {
    console.error("Get lead error:", error);

    return NextResponse.json(
      { error: "Internal server error." },
      { status: 500 }
    );
  }
}

// PATCH /api/leads/:id
// Atomically update lead status and/or append a note
export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    // 1. Authenticate
    if (!isAuthorized(request)) {
      return NextResponse.json(
        { error: "Unauthorized. Invalid or missing API key." },
        { status: 401 }
      );
    }

    // 2. Validate lead ID
    const { id } = await context.params;

    if (!uuidRegex.test(id)) {
      return NextResponse.json(
        { error: "Invalid lead ID." },
        { status: 400 }
      );
    }

    // 3. Parse JSON
    let body;

    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { error: "Invalid JSON request body." },
        { status: 400 }
      );
    }

    // 4. Validate update data
    const validation = updateLeadSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        {
          error: "Validation failed.",
          details: validation.error.issues,
        },
        { status: 400 }
      );
    }

    const { status, note } = validation.data;

    // 5. Perform status update and note insertion in one transaction
    const { error: updateError } = await supabase.rpc(
      "update_lead_with_note",
      {
        p_lead_id: id,
        p_status: status ?? null,
        p_note: note ?? null,
      }
    );

    if (updateError) {
      console.error("Atomic lead update error:", updateError);

      if (updateError.code === "P0002") {
        return NextResponse.json(
          { error: "Lead not found." },
          { status: 404 }
        );
      }

      if (updateError.code === "23514") {
        return NextResponse.json(
          { error: updateError.message },
          { status: 409 }
        );
      }

      return NextResponse.json(
        { error: "Unable to update lead." },
        { status: 500 }
      );
    }

    // 6. Fetch the updated lead with its notes
    const { data: updatedLead, error: fetchError } = await supabase
      .from("leads")
      .select("*, lead_notes(*)")
      .eq("id", id)
      .single();

    if (fetchError) {
      console.error("Fetch updated lead error:", fetchError);

      return NextResponse.json(
        { error: "Unable to retrieve updated lead." },
        { status: 500 }
      );
    }

    return NextResponse.json({
      message: "Lead updated successfully.",
      lead: updatedLead,
    });
  } catch (error) {
    console.error("Patch lead error:", error);

    return NextResponse.json(
      { error: "Internal server error." },
      { status: 500 }
    );
  }
}
