import { useState, useEffect } from 'react';
import { useTraderNotes } from '@/hooks/useTraderNotes';
import { format, parseISO } from 'date-fns';
import { Plus, Save, Trash2, FileText, BookMarked, Edit3 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { ConfirmDeleteDialog } from '@/components/ConfirmDeleteDialog';
import { useDraft } from '@/hooks/useDraft';

const noteColors = [
  'from-primary/20 to-primary/5',
  'from-amber-500/20 to-amber-500/5',
  'from-purple-500/20 to-purple-500/5',
  'from-cyan-500/20 to-cyan-500/5',
];

export function TraderNotes() {
  const { notes, loading, addNote, updateNote, deleteNote } = useTraderNotes();
  const [isOpen, setIsOpen] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [title, setTitle, clearTitleDraft] = useDraft('trader-note-title', '');
  const [content, setContent, clearContentDraft] = useDraft('trader-note-content', '');
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const clearDrafts = () => { clearTitleDraft(); clearContentDraft(); };
  const openNew = () => { setEditId(null); setTitle(''); setContent(''); setIsOpen(true); };
  const openEdit = (note: { id: string; title: string; content: string }) => {
    setEditId(note.id); setTitle(note.title); setContent(note.content); setIsOpen(true);
  };

  const openNew = () => { setEditId(null); setTitle(''); setContent(''); setIsOpen(true); };
  const openEdit = (note: { id: string; title: string; content: string }) => {
    setEditId(note.id); setTitle(note.title); setContent(note.content); setIsOpen(true);
  };

  const handleSave = () => {
    if (!title.trim()) return;
    if (editId) { updateNote(editId, title, content); } else { addNote(title, content); }
    clearDrafts();
    setIsOpen(false);
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-primary/20">
            <BookMarked className="w-6 h-6 text-primary" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-foreground">Strategy Notebook</h1>
            <p className="text-muted-foreground">Trading strategies, backtests & observations</p>
          </div>
        </div>
        <Button onClick={openNew} className="bg-primary hover:bg-primary/90 btn-glow">
          <Plus className="w-5 h-5 mr-2" /> New Note
        </Button>
      </div>

      {loading ? (
        <div className="text-center py-16 text-muted-foreground">Loading...</div>
      ) : notes.length === 0 ? (
        <div className="text-center py-20 bg-card rounded-2xl border border-border">
          <div className="text-6xl mb-6">📓</div>
          <p className="text-xl text-foreground font-semibold mb-2">No strategy notes yet</p>
          <p className="text-muted-foreground mb-6">Document your trading strategies and ideas</p>
          <Button onClick={openNew} className="bg-primary hover:bg-primary/90 btn-glow">
            <Plus className="w-4 h-4 mr-2" /> Create Note
          </Button>
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3 stagger-fade-in">
          {notes.map((note, i) => (
            <div key={note.id} className={`bg-gradient-to-br ${noteColors[i % noteColors.length]} border border-border rounded-2xl p-5 hover:shadow-xl transition-all duration-300 card-hover group`}>
              <div className="flex justify-between items-start mb-4">
                <h3 className="font-bold text-lg text-foreground pr-2">{note.title}</h3>
                <div className="flex gap-1">
                  <button onClick={() => openEdit(note)} className="p-2 rounded-lg hover:bg-primary/20 text-primary transition-all"><Edit3 className="w-4 h-4" /></button>
                  <button onClick={() => setDeleteId(note.id)} className="p-2 rounded-lg hover:bg-destructive/20 text-destructive transition-all"><Trash2 className="w-4 h-4" /></button>
                </div>
              </div>
              <p className="text-muted-foreground line-clamp-4 mb-4 whitespace-pre-wrap">{note.content || 'No content...'}</p>
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <FileText className="w-3 h-3" /> {format(parseISO(note.updatedAt), 'MMM d, yyyy')}
              </div>
            </div>
          ))}
        </div>
      )}

      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="sm:max-w-[600px] bg-card border-border">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold flex items-center gap-2">
              {editId ? <><Edit3 className="w-5 h-5 text-primary" />Edit Note</> : <><Plus className="w-5 h-5 text-primary" />New Strategy Note</>}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 pt-4">
            <Input placeholder="e.g. Breakout Strategy" value={title} onChange={e => setTitle(e.target.value)} className="text-lg font-medium border-2 focus:border-primary" />
            <Textarea placeholder="Document rules, observations, backtesting results..." value={content} onChange={e => setContent(e.target.value)} className="min-h-[200px] resize-none border-2 focus:border-primary" />
            <div className="flex gap-3 justify-end pt-2">
              <Button variant="outline" onClick={() => setIsOpen(false)}>Cancel</Button>
              <Button onClick={handleSave} disabled={!title.trim()} className="bg-primary hover:bg-primary/90 btn-glow">
                <Save className="w-4 h-4 mr-2" /> {editId ? 'Update' : 'Save'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <ConfirmDeleteDialog
        open={!!deleteId}
        onOpenChange={() => setDeleteId(null)}
        onConfirm={() => { if (deleteId) { deleteNote(deleteId); setDeleteId(null); } }}
        title="Delete Note"
        description="Are you sure you want to delete this strategy note?"
      />
    </div>
  );
}
