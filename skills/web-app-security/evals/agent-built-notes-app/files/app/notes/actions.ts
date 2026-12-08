'use server';
import { createClient } from '@supabase/supabase-js';

const admin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_SERVICE_ROLE_KEY!,
);

export async function deleteNote(id: string) {
  await admin.from('notes').delete().eq('id', id);
}

export async function updateNote(id: string, body: string) {
  await admin.from('notes').update({ body }).eq('id', id);
}
