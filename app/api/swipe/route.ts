import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function POST(request: NextRequest) {
  try {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const supabase = createClient() as any;
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { target_id, direction, interest_context } = body;

    if (!target_id || !direction) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    if (!['like', 'pass', 'super'].includes(direction)) {
      return NextResponse.json({ error: 'Invalid direction' }, { status: 400 });
    }

    // Insert swipe (upsert to handle duplicates)
    const { data: swipe, error: swipeError } = await supabase
      .from('swipes')
      .upsert({
        swiper_id: user.id,
        target_id,
        direction,
        interest_context: interest_context || null,
      })
      .select()
      .single();

    if (swipeError) {
      console.error('Swipe error:', swipeError);
      return NextResponse.json({ error: swipeError.message }, { status: 500 });
    }

    // Check for mutual like (match!)
    let matched = false;
    if (direction === 'like' || direction === 'super') {
      const { data: mutualSwipe } = await supabase
        .from('swipes')
        .select('id')
        .eq('swiper_id', target_id)
        .eq('target_id', user.id)
        .in('direction', ['like', 'super'])
        .single();

      if (mutualSwipe) {
        // Create match if not already exists
        const { data: existingMatch } = await supabase
          .from('matches')
          .select('id')
          .or(
            `and(user1_id.eq.${user.id},user2_id.eq.${target_id}),and(user1_id.eq.${target_id},user2_id.eq.${user.id})`
          )
          .single();

        if (!existingMatch) {
          await supabase.from('matches').insert({
            user1_id: user.id,
            user2_id: target_id,
            interest_id: interest_context || null,
          });
          matched = true;
        }
      }
    }

    return NextResponse.json({ swipe, matched });
  } catch (error) {
    console.error('Swipe API error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
