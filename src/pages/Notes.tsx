import { useState } from 'react';
import { Header } from '@/components/Header';
import { BottomNav } from '@/components/BottomNav';
import { useNotes } from '@/hooks/useNotes';
import { format, parseISO } from 'date-fns';
import { Plus, Save, Trash2, FileText, StickyNote, Edit3 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { toast } from 'sonner';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

const Notes = () => {
  const { notes, addNote, updateNote, deleteNote } = useNotes();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingNote, setEditingNote] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');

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
      toast.success('Note updated!');
    } else {
      addNote(title, content);
      toast.success('Note created!');
    }

    setIsDialogOpen(false);
    setTitle('');
    setContent('');
    setEditingNote(null);
  };

  const handleDelete = (id: string) => {
    deleteNote(id);
    toast.success('Note deleted');
  };

  const noteColors = [
    'from-primary/20 to-primary/5',
    'from-warning/20 to-warning/5',
    'from-destructive/20 to-destructive/5',
    'from-secondary to-secondary/50',
  ];

  return (
    <div className="min-h-screen bg-background pb-24">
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
          <Button 
            onClick={handleOpenNew} 
            className="bg-primary hover:bg-primary/90 btn-glow transition-all duration-300 hover:scale-105"
          >
            <Plus className="w-5 h-5 mr-2" />
            New Note
          </Button>
        </div>

        {notes.length === 0 ? (
          <div className="text-center py-20 bg-card rounded-2xl border border-border">
            <div className="text-6xl mb-6">📝</div>
            <p className="text-xl text-foreground font-semibold mb-2">No notes yet</p>
            <p className="text-muted-foreground mb-6">Create your first note to get started</p>
            <Button 
              onClick={handleOpenNew} 
              className="bg-primary hover:bg-primary/90 btn-glow"
            >
              <Plus className="w-4 h-4 mr-2" />
              Create Note
            </Button>
          </div>
        ) : (
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3 stagger-fade-in">
            {notes.map((note, index) => (
              <div
                key={note.id}
                className={`bg-gradient-to-br ${noteColors[index % noteColors.length]} border border-border rounded-2xl p-5 hover:shadow-xl transition-all duration-300 card-hover group`}
              >
                <div className="flex justify-between items-start mb-4">
                  <h3 
                    className="font-bold text-lg text-foreground cursor-pointer hover:text-primary transition-colors flex-1 pr-2"
                    onClick={() => handleEdit(note)}
                  >
                    {note.title}
                  </h3>
                  <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-all duration-300">
                    <button
                      onClick={() => handleEdit(note)}
                      className="p-2 rounded-lg hover:bg-primary/20 text-primary transition-all"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(note.id)}
                      className="p-2 rounded-lg hover:bg-destructive/20 text-destructive transition-all"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                <p 
                  className="text-muted-foreground line-clamp-4 cursor-pointer mb-4"
                  onClick={() => handleEdit(note)}
                >
                  {note.content || 'No content...'}
                </p>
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
                {editingNote ? (
                  <>
                    <Edit3 className="w-5 h-5 text-primary" />
                    Edit Note
                  </>
                ) : (
                  <>
                    <Plus className="w-5 h-5 text-primary" />
                    New Note
                  </>
                )}
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-4 pt-4">
              <Input
                placeholder="Give your note a title..."
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="text-lg font-medium border-2 focus:border-primary transition-all"
              />
              <Textarea
                placeholder="Write your thoughts..."
                value={content}
                onChange={(e) => setContent(e.target.value)}
                className="min-h-[200px] resize-none border-2 focus:border-primary transition-all"
              />
              <div className="flex gap-3 justify-end pt-2">
                <Button 
                  variant="outline" 
                  onClick={() => setIsDialogOpen(false)}
                  className="transition-all duration-300 hover:scale-105"
                >
                  Cancel
                </Button>
                <Button 
                  onClick={handleSave} 
                  className="bg-primary hover:bg-primary/90 btn-glow transition-all duration-300 hover:scale-105"
                >
                  <Save className="w-4 h-4 mr-2" />
                  {editingNote ? 'Update' : 'Save'}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </main>

      <BottomNav />
    </div>
  );
};

export default Notes;
