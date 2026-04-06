import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'sonner';

export interface TraderNote {
  id: string;
  userId: string;
  title: string;
  content: string;
  createdAt: string;
  updatedAt: string;
}

function mapNote(row: any): TraderNote {
  return {
    id: row.id,
    userId: row.user_id,
    title: row.title,
    content: row.content || '',
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function useTraderNotes() {
  const { user } = useAuth();
  const [notes, setNotes] = useState<TraderNote[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchNotes = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    const { data, error } = await supabase
      .from('trader_notes')
      .select('id, user_id, title, content, created_at, updated_at')
      .eq('user_id', user.id)
      .order('updated_at', { ascending: false });
    if (!error) setNotes((data || []).map(mapNote));
    setLoading(false);
  }, [user]);

  useEffect(() => { fetchNotes(); }, [fetchNotes]);

  const addNote = useCallback(async (title: string, content: string) => {
    if (!user) return;
    const { error } = await supabase.from('trader_notes').insert({
      user_id: user.id, title, content,
    });
    if (error) { toast.error('Failed to create note'); return; }
    toast.success('Note created!');
    await fetchNotes();
  }, [user, fetchNotes]);

  const updateNote = useCallback(async (id: string, title: string, content: string) => {
    const { error } = await supabase.from('trader_notes').update({
      title, content, updated_at: new Date().toISOString(),
    }).eq('id', id);
    if (error) { toast.error('Failed to update note'); return; }
    toast.success('Note saved!');
    await fetchNotes();
  }, [fetchNotes]);

  const deleteNote = useCallback(async (id: string) => {
    const { error } = await supabase.from('trader_notes').delete().eq('id', id);
    if (error) { toast.error('Failed to delete note'); return; }
    toast.success('Note deleted!');
    await fetchNotes();
  }, [fetchNotes]);

  return { notes, loading, addNote, updateNote, deleteNote };
}
