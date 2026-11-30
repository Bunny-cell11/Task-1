
import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";
import { isAuthorized } from "@/lib/auth";
import { createLeadSchema } from "@/lib/validation";

// POST /api/leads
export async function POST(request: NextRequest) {
  try {
    // 1. Authenticate the request
    if (!isAuthorized(request)) {
      return NextResponse.json(
        { error: "Unauthorized. Invalid or missing API key." },
        { status: 401 }
      );
    }

    // 2. Read the request body
    const body = await request.json();

    // 3. Validate the submitted data
    const validation = createLeadSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        {
          error: "Validation failed",
          details: validation.error.issues,
        },
        { status: 400 }
      );
    }

    const leadData = validation.data;

    // 4. Save the lead in Supabase
    const { data, error } = await supabase
      .from("leads")
      .insert({
        ...leadData,
        email: leadData.email || null,
      })
      .select()
      .single();

    // 5. Handle duplicate phone numbers
    if (error?.code === "23505") {
      return NextResponse.json(
        { error: "A lead with this phone number already exists." },
        { status: 409 }
      );
    }

    // 6. Handle other database errors
    if (error) {
      console.error("Database error:", error);

      return NextResponse.json(
        { error: "Unable to create lead." },
        { status: 500 }
      );
    }

    // 7. Return the created lead
    return NextResponse.json(
      {
        message: "Lead created successfully",
        lead: data,
      },
      { status: 201 }
    );

  } catch (error) {
    console.error("Create lead error:", error);

    return NextResponse.json(
      { error: "Invalid request or internal server error." },
      { status: 400 }
    );
  }
}

import { leadSources, leadStatuses } from "@/lib/validation";

// GET /api/leads
export async function GET(request: NextRequest) {
  try {
    // 1. Authenticate the request
    if (!isAuthorized(request)) {
      return NextResponse.json(
        { error: "Unauthorized. Invalid or missing API key." },
        { status: 401 }
      );
    }

    // 2. Read query parameters
    const { searchParams } = new URL(request.url);

    const status = searchParams.get("status");
    const source = searchParams.get("source");

    const page = Number(searchParams.get("page") || 1);
    const limit = Number(searchParams.get("limit") || 20);

    // 3. Validate pagination
    if (
      !Number.isInteger(page) ||
      !Number.isInteger(limit) ||
      page < 1 ||
      limit < 1 ||
      limit > 100
    ) {
      return NextResponse.json(
        { error: "Page must be positive and limit must be between 1 and 100." },
        { status: 400 }
      );
    }

    // 4. Validate filters
    if (
      status &&
      !leadStatuses.includes(status as (typeof leadStatuses)[number])
    ) {
      return NextResponse.json(
        { error: "Invalid status filter." },
        { status: 400 }
      );
    }

    if (
      source &&
      !leadSources.includes(source as (typeof leadSources)[number])
    ) {
      return NextResponse.json(
        { error: "Invalid source filter." },
        { status: 400 }
      );
    }

    // 5. Calculate pagination range
    const from = (page - 1) * limit;
    const to = from + limit - 1;

    // 6. Query Supabase
    let query = supabase
      .from("leads")
      .select("*", { count: "exact" });

    if (status) {
      query = query.eq("status", status);
    }

    if (source) {
      query = query.eq("source", source);
    }

    const { data, error, count } = await query
      .order("created_at", { ascending: false })
      .range(from, to);

    if (error) {
      console.error("Fetch leads error:", error);

      return NextResponse.json(
        { error: "Unable to retrieve leads." },
        { status: 500 }
      );
    }

    // 7. Return paginated results
    return NextResponse.json({
      leads: data,
      pagination: {
        page,
        limit,
        total: count ?? 0,
        totalPages: Math.ceil((count ?? 0) / limit),
      },
    });

  } catch (error) {
    console.error("List leads error:", error);

    return NextResponse.json(
      { error: "Internal server error." },
      { status: 500 }
    );
  }
}