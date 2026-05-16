import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { createClient as createServiceClient } from '@supabase/supabase-js';
import type { SuggestionStatus } from '@/types';

const ADMIN_EMAIL = 'joserogelioteran@gmail.com';

// PATCH /api/admin/suggestions — update status, admin_notes, roadmap_priority
export async function PATCH(request: NextRequest) {
  try {
    // 1. Verify the requesting user is the admin
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const supabase = createClient() as any;
    const { data: { user } } = await supabase.auth.getUser();

    if (!user || user.email !== ADMIN_EMAIL) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    // 2. Parse body
    const body = await request.json();
    const { id, status, admin_notes, roadmap_priority } = body as {
      id: string;
      status?: SuggestionStatus;
      admin_notes?: string | null;
      roadmap_priority?: number | null;
    };

    if (!id) {
      return NextResponse.json({ error: 'id is required' }, { status: 400 });
    }

    // 3. Validate status if provided
    const validStatuses: SuggestionStatus[] = ['pending', 'reviewing', 'approved', 'rejected', 'launched', 'wontdo'];
    if (status && !validStatuses.includes(status)) {
      return NextResponse.json({ error: 'Invalid status' }, { status: 400 });
    }

    // 4. Use service role client to bypass RLS
    const serviceClient = createServiceClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    );

    const updatePayload: Record<string, unknown> = {};
    if (status !== undefined) updatePayload.status = status;
    if (admin_notes !== undefined) updatePayload.admin_notes = admin_notes;
    if (roadmap_priority !== undefined) updatePayload.roadmap_priority = roadmap_priority;

    const { data: suggestion, error } = await serviceClient
      .from('suggestions')
      .update(updatePayload)
      .eq('id', id)
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ suggestion });
  } catch (error) {
    console.error('Admin suggestions PATCH error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
