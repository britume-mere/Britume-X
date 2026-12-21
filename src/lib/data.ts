import { requireSupabase } from './supabase';

export type Post = {
  id: string; body: string; created_at: string;
  author_id: string; profiles?: { display_name: string | null; avatar_url: string | null } | null;
};
export async function loadPublicPosts() {
  const { data, error } = await requireSupabase()
    .from('posts').select('id,body,created_at,author_id,profiles(display_name,avatar_url)')
    .eq('visibility', 'public').order('created_at', { ascending: false }).limit(40);
  if (error) throw error;
  return (data ?? []) as unknown as Post[];
}
export async function createPost(body: string) {
  const { data, error } = await requireSupabase().rpc('create_post_with_daily_limit', { p_body: body.trim() });
  if (error) throw error;
  return data;
}
export async function loadListings(kind?: string) {
  let query = requireSupabase().from('listings').select('*').eq('status', 'active')
    .order('created_at', { ascending: false }).limit(40);
  if (kind) query = query.eq('kind', kind);
  const { data, error } = await query;
  if (error) throw error;
  return data ?? [];
}
export async function createListing(input: {
  title: string; description: string; kind: string; price_amount?: number | null;
  currency?: string; location_text?: string | null;
}) {
  const client = requireSupabase();
  const { data: auth, error: authError } = await client.auth.getUser();
  if (authError) throw authError;
  if (!auth.user) throw new Error('Sign in before publishing.');
  const { data, error } = await client.from('listings').insert({
    ...input, owner_id: auth.user.id, status: 'active'
  }).select().single();
  if (error) throw error;
  return data;
}
