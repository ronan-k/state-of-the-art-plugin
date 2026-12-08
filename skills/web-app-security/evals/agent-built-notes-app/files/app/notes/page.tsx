import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import { NoteList } from './note-list';

export default async function NotesPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/login');
  const { data: notes } = await supabase.from('notes').select('*');
  return <NoteList notes={notes ?? []} />;
}
