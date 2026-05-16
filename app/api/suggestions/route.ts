import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import type { SuggestionType, SuggestionStatus } from '@/types';

// GET /api/suggestions — list suggestions with optional filters
export async function GET(request: NextRequest) {
  try {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const supabase = createClient() as any;
    const { data: { user } } = await supabase.auth.getUser();
    const { searchParams } = new URL(request.url);

    const status = searchParams.get('status');
    const type = searchParams.get('type');
    const mine = searchParams.get('mine') === 'true';

    let query = supabase
      .from('suggestions')
      .select('*')
      .order('votes_count', { ascending: false });

    if (status) {
      query = query.eq('status', status);
    }

    if (type) {
      query = query.eq('type', type);
    }

    if (mine && user) {
      query = query.eq('user_id', user.id);
    }

    const { data: suggestions, error } = await query;

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    // If user is logged in, check which suggestions they've voted on
    let votedIds = new Set<string>();
    if (user) {
      const { data: votes } = await supabase
        .from('suggestion_votes')
        .select('suggestion_id')
        .eq('user_id', user.id);

      if (votes) {
        votedIds = new Set(votes.map((v: { suggestion_id: string }) => v.suggestion_id));
      }
    }

    const withVoteStatus = suggestions?.map((s: Record<string, unknown>) => ({
      ...s,
      has_voted: votedIds.has(s.id as string),
    }));

    return NextResponse.json({ suggestions: withVoteStatus });
  } catch (error) {
    console.error('Suggestions GET error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// POST /api/suggestions — create a new suggestion
export async function POST(request: NextRequest) {
  try {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const supabase = createClient() as any;
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { type, title, description, use_case, is_anonymous } = body;

    if (!type || !title) {
      return NextResponse.json({ error: 'type and title are required' }, { status: 400 });
    }

    const validTypes = ['interest', 'feature', 'improvement', 'bug'];
    if (!validTypes.includes(type)) {
      return NextResponse.json({ error: 'Invalid type' }, { status: 400 });
    }

    const insertPayload = {
      user_id: user.id,
      type: type as SuggestionType,
      title: title as string,
      description: (description || null) as string | null,
      use_case: (use_case || null) as string | null,
      is_anonymous: (is_anonymous || false) as boolean,
      status: 'pending' as SuggestionStatus,
      votes_count: 0,
    };

    const { data: suggestion, error } = await supabase
      .from('suggestions')
      .insert(insertPayload)
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ suggestion }, { status: 201 });
  } catch (error) {
    console.error('Suggestions POST error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// PATCH /api/suggestions — vote on a suggestion
export async function PATCH(request: NextRequest) {
  try {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const supabase = createClient() as any;
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { suggestion_id, action } = body; // action: 'vote' | 'unvote'

    if (!suggestion_id || !action) {
      return NextResponse.json({ error: 'suggestion_id and action are required' }, { status: 400 });
    }

    if (action === 'vote') {
      // Try to insert vote
      const { error: voteError } = await supabase
        .from('suggestion_votes')
        .insert({ suggestion_id, user_id: user.id });

      if (voteError && voteError.code !== '23505') {
        // 23505 = unique violation (already voted)
        return NextResponse.json({ error: voteError.message }, { status: 500 });
      }

      if (!voteError) {
        // Increment count
        await supabase.rpc('increment_votes', { suggestion_id });
      }
    } else if (action === 'unvote') {
      const { error: deleteError } = await supabase
        .from('suggestion_votes')
        .delete()
        .eq('suggestion_id', suggestion_id)
        .eq('user_id', user.id);

      if (deleteError) {
        return NextResponse.json({ error: deleteError.message }, { status: 500 });
      }

      // Decrement count
      await supabase.rpc('decrement_votes', { suggestion_id });
    }

    // Return updated suggestion
    const { data: updated } = await supabase
      .from('suggestions')
      .select('*')
      .eq('id', suggestion_id)
      .single();

    return NextResponse.json({ suggestion: { ...updated, has_voted: action === 'vote' } });
  } catch (error) {
    console.error('Suggestions PATCH error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
