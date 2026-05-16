import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function GET() {
  try {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const supabase = createClient() as any;
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { data: matches, error } = await supabase
      .from('matches')
      .select(`
        id,
        created_at,
        interest_id,
        user1_id,
        user2_id,
        interests (id, name, emoji),
        user1:profiles!matches_user1_id_fkey (id, username, display_name, avatar_url, location_city),
        user2:profiles!matches_user2_id_fkey (id, username, display_name, avatar_url, location_city)
      `)
      .or(`user1_id.eq.${user.id},user2_id.eq.${user.id}`)
      .order('created_at', { ascending: false });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    // Normalize so the "other" user is always the match partner
    const normalized = matches?.map((m: Record<string, unknown>) => {
      const isUser1 = m.user1_id === user.id;
      const partner = isUser1 ? m.user2 : m.user1;
      return {
        id: m.id,
        created_at: m.created_at,
        interest: m.interests,
        partner,
      };
    });

    return NextResponse.json({ matches: normalized });
  } catch (error) {
    console.error('Match API error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const supabase = createClient() as any;
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { match_id } = await request.json();

    const { error } = await supabase
      .from('matches')
      .delete()
      .eq('id', match_id)
      .or(`user1_id.eq.${user.id},user2_id.eq.${user.id}`);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Match DELETE error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
