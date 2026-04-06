import { useState, useEffect, useCallback } from 'react';
import { Note } from '@/types/note';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './useAuth';

interface DbNote {
  id: string;
  title: string;
  content: string | null;
  color: string | null;
  created_at: string;
  updated_at: string;
  order_index: number | null;
}

export function useNotes() {
  const { user } = useAuth();
  const [notes, setNotes] = useState<Note[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      setNotes([]);
      setLoading(false);
      return;
    }

    const fetchNotes = async () => {
      setLoading(true);
      const { data } = await supabase
        .from('notes')
        .select('id, title, content, color, created_at, updated_at, order_index')
        .eq('user_id', user.id)
        .order('order_index', { ascending: true });

      if (data) {
        setNotes(data.map((n: DbNote) => ({
          id: n.id,
          title: n.title,
          content: n.content || '',
          color: n.color || 'blue',
          createdAt: n.created_at,
          updatedAt: n.updated_at,
          orderIndex: n.order_index ?? 0,
        })));
      }
      setLoading(false);
    };

    fetchNotes();
  }, [user]);

  const addNote = useCallback(async (title: string, content: string, color?: string) => {
    if (!user) return;

    const { data, error } = await supabase
      .from('notes')
      .insert({ user_id: user.id, title, content, color: color || 'blue', order_index: notes.length })
      .select()
      .single();

    if (data && !error) {
      setNotes(prev => [{
        id: data.id,
        title: data.title,
        content: data.content || '',
        color: data.color || 'blue',
        createdAt: data.created_at,
        updatedAt: data.updated_at,
        orderIndex: data.order_index ?? 0,
      }, ...prev]);
    }
  }, [user, notes.length]);

  const updateNote = useCallback(async (id: string, title: string, content: string) => {
    if (!user) return;
    await supabase.from('notes').update({ title, content, updated_at: new Date().toISOString() }).eq('id', id);
    setNotes(prev => prev.map(n => 
      n.id === id ? { ...n, title, content, updatedAt: new Date().toISOString() } : n
    ));
  }, [user]);

  const deleteNote = useCallback(async (id: string) => {
    if (!user) return;
    await supabase.from('notes').delete().eq('id', id);
    setNotes(prev => prev.filter(n => n.id !== id));
  }, [user]);

  const reorderNotes = useCallback(async (newNotes: Note[]) => {
    if (!user) return;
    setNotes(newNotes);
    await Promise.all(
      newNotes.map((n, index) =>
        supabase.from('notes').update({ order_index: index }).eq('id', n.id)
      )
    );
  }, [user]);

  return {
    notes,
    loading,
    addNote,
    updateNote,
    deleteNote,
    reorderNotes,
  };
}
