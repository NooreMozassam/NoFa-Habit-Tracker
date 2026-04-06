import { useState } from 'react';
import { Header } from '@/components/Header';
import { BottomNav } from '@/components/BottomNav';
import { useDraft } from '@/hooks/useDraft';
import { useNotes } from '@/hooks/useNotes';
import { useAppMode } from '@/hooks/useAppMode';
import { TraderNotes } from '@/components/trader/TraderNotes';
import { format, parseISO } from 'date-fns';
import { Plus, Save, Trash2, FileText, StickyNote, Edit3, GripVertical } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { toast } from 'sonner';
import { ConfirmDeleteDialog } from '@/components/ConfirmDeleteDialog';
import { cn } from '@/lib/utils';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

const Notes = () => {
  const { mode } = useAppMode();
  const { notes, addNote, updateNote, deleteNote, reorderNotes } = useNotes();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingNote, setEditingNote] = useState<string | null>(null);
  const [title, setTitle, clearTitleDraft] = useDraft('note-title', '');
  const [content, setContent, clearContentDraft] = useDraft('note-content', '');
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [deletingNoteId, setDeletingNoteId] = useState<string | null>(null);
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);

  const handleOpenNew = () => {
    setEditingNote(null);
    setTitle('');
    setContent('');
    setIsDialogOpen(true);
  };

  const handleEdit = (note: { id: string; title: string; content: string }) => {
    setEditingNote(note.id);
    setTitle(note.title);
    setContent(note.content);
    setIsDialogOpen(true);
  };

  const handleSave = () => {
    if (!title.trim()) {
      toast.error('Please enter a title');
      return;
    }

    if (editingNote) {
      updateNote(editingNote, title, content);
      toast.success('Note saved!');
    } else {
      addNote(title, content);
      toast.success('Note created!');
    }

    setIsDialogOpen(false);
    clearTitleDraft();
    clearContentDraft();
    setTitle('');
    setContent('');
    setEditingNote(null);
  };

  const confirmDelete = (id: string) => {
    setDeletingNoteId(id);
    setDeleteConfirmOpen(true);
  };

  const handleConfirmDelete = () => {
    if (deletingNoteId) {
      deleteNote(deletingNoteId);
      toast.success('Note deleted!');
      setDeletingNoteId(null);
      setDeleteConfirmOpen(false);
    }
  };

  // Drag handlers
  const handleDragStart = (e: React.DragEvent, index: number) => {
    setDraggedIndex(index);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    if (draggedIndex === null || draggedIndex === index) return;
    setDragOverIndex(index);
  };

  const handleDrop = (e: React.DragEvent, dropIndex: number) => {
    e.preventDefault();
    if (draggedIndex === null || draggedIndex === dropIndex) {
      setDraggedIndex(null);
      setDragOverIndex(null);
      return;
    }
    const newNotes = [...notes];
    const [dragged] = newNotes.splice(draggedIndex, 1);
    newNotes.splice(dropIndex, 0, dragged);
    reorderNotes(newNotes);
    setDraggedIndex(null);
    setDragOverIndex(null);
  };

  const handleDragEnd = () => {
    setDraggedIndex(null);
    setDragOverIndex(null);
  };

  const noteColors = [
    'from-primary/20 to-primary/5',
    'from-warning/20 to-warning/5',
    'from-destructive/20 to-destructive/5',
    'from-secondary to-secondary/50',
  ];

  if (mode === 'trader') {
    return (
      <div className="min-h-screen pb-24">
        <Header />
        <main className="container mx-auto px-4 py-8 page-enter"><TraderNotes /></main>
        <BottomNav />
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-24">
      <Header />
      
      <main className="container mx-auto px-4 py-8 space-y-8 page-enter">
        {/* Page Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="space-y-2">
            <div className="flex items-center gap-3">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-primary/20">
                <StickyNote className="w-6 h-6 text-primary" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-foreground">Notes</h1>
                <p className="text-muted-foreground">Capture and organize your ideas</p>
              </div>
            </div>
          </div>
          <Button onClick={handleOpenNew} className="bg-primary hover:bg-primary/90 btn-glow transition-all duration-300 hover:scale-105">
            <Plus className="w-5 h-5 mr-2" />
            New Note
          </Button>
        </div>

        {notes.length === 0 ? (
          <div className="text-center py-20 bg-card rounded-2xl border border-border">
            <div className="text-6xl mb-6">📝</div>
            <p className="text-xl text-foreground font-semibold mb-2">No notes yet</p>
            <p className="text-muted-foreground mb-6">Create your first note to get started</p>
            <Button onClick={handleOpenNew} className="bg-primary hover:bg-primary/90 btn-glow">
              <Plus className="w-4 h-4 mr-2" />
              Create Note
            </Button>
          </div>
        ) : (
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3 stagger-fade-in">
            {notes.map((note, index) => (
              <div
                key={note.id}
                draggable
                onDragStart={(e) => handleDragStart(e, index)}
                onDragOver={(e) => handleDragOver(e, index)}
                onDrop={(e) => handleDrop(e, index)}
                onDragEnd={handleDragEnd}
                className={cn(
                  `bg-gradient-to-br ${noteColors[index % noteColors.length]} border border-border rounded-2xl p-5 hover:shadow-xl transition-all duration-300 card-hover group cursor-grab active:cursor-grabbing`,
                  draggedIndex === index && 'opacity-50 scale-[0.98]',
                  dragOverIndex === index && 'ring-2 ring-primary'
                )}
              >
                <div className="flex justify-between items-start mb-4">
                  <div className="flex items-center gap-2 flex-1">
                    <GripVertical className="w-4 h-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity shrink-0" />
                    <h3 className="font-bold text-lg text-foreground pr-2">{note.title}</h3>
                  </div>
                  <div className="flex gap-1">
                    <button onClick={() => handleEdit(note)} className="p-2 rounded-lg hover:bg-primary/20 text-primary transition-all" title="Edit note">
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button onClick={() => confirmDelete(note.id)} className="p-2 rounded-lg hover:bg-destructive/20 text-destructive transition-all" title="Delete note">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                <p className="text-muted-foreground line-clamp-4 mb-4">{note.content || 'No content...'}</p>
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <FileText className="w-3 h-3" />
                  {format(parseISO(note.updatedAt), 'MMM d, yyyy')}
                </div>
              </div>
            ))}
          </div>
        )}

        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogContent className="sm:max-w-[600px] bg-card border-border">
            <DialogHeader>
              <DialogTitle className="text-xl font-bold flex items-center gap-2">
                {editingNote ? (<><Edit3 className="w-5 h-5 text-primary" />Edit Note</>) : (<><Plus className="w-5 h-5 text-primary" />New Note</>)}
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-4 pt-4">
              <Input placeholder="Give your note a title..." value={title} onChange={(e) => setTitle(e.target.value)} className="text-lg font-medium border-2 focus:border-primary transition-all" />
              <Textarea placeholder="Write your thoughts..." value={content} onChange={(e) => setContent(e.target.value)} className="min-h-[200px] resize-none border-2 focus:border-primary transition-all" />
              <div className="flex gap-3 justify-end pt-2">
                <Button variant="outline" onClick={() => setIsDialogOpen(false)} className="transition-all duration-300 hover:scale-105">Cancel</Button>
                <Button onClick={handleSave} className="bg-primary hover:bg-primary/90 btn-glow transition-all duration-300 hover:scale-105">
                  <Save className="w-4 h-4 mr-2" />
                  {editingNote ? 'Update' : 'Save'}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>

        <ConfirmDeleteDialog
          open={deleteConfirmOpen}
          onOpenChange={setDeleteConfirmOpen}
          onConfirm={handleConfirmDelete}
          title="Delete Note"
          description="Are you sure you want to delete this note? This action cannot be undone."
        />
      </main>

      <BottomNav />
    </div>
  );
};

export default Notes;
