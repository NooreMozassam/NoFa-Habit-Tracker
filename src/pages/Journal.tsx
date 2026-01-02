import { useState, useEffect } from 'react';
import { Header } from '@/components/Header';
import { BottomNav } from '@/components/BottomNav';
import { useJournal } from '@/hooks/useJournal';
import { format, parseISO } from 'date-fns';
import { Calendar, Save, Trash2, BookOpen, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { toast } from 'sonner';

const Journal = () => {
  const [selectedDate, setSelectedDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const { entries, getEntryForDate, saveEntry, deleteEntry } = useJournal();
  
  const currentEntry = getEntryForDate(selectedDate);
  const [content, setContent] = useState(currentEntry?.content || '');

  useEffect(() => {
    const entry = entries.find(e => e.date === selectedDate);
    setContent(entry?.content || '');
  }, [selectedDate, entries]);

  const handleDateChange = (date: string) => {
    setSelectedDate(date);
  };

  const handleSave = () => {
    if (content.trim()) {
      saveEntry(selectedDate, content);
      toast.success('Journal entry saved!');
    }
  };

  const handleDelete = () => {
    if (currentEntry) {
      deleteEntry(currentEntry.id);
      setContent('');
      toast.success('Journal entry deleted');
    }
  };

  return (
    <div className="min-h-screen bg-background pb-24">
      <Header />
      
      <main className="container mx-auto px-4 py-8 space-y-8 page-enter">
        {/* Page Header */}
        <div className="text-center space-y-3">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-primary/20 mb-4">
            <BookOpen className="w-8 h-8 text-primary" />
          </div>
          <h1 className="text-4xl font-bold text-foreground">Daily Journal</h1>
          <p className="text-muted-foreground text-lg">Capture your thoughts, feelings, and memories</p>
        </div>

        {/* Journal Editor */}
        <div className="bg-card rounded-2xl border border-border p-6 space-y-6 card-hover shadow-xl">
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-3 bg-secondary/50 rounded-xl px-4 py-2">
              <Calendar className="w-5 h-5 text-primary" />
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => handleDateChange(e.target.value)}
                className="bg-transparent border-none text-foreground focus:outline-none cursor-pointer"
              />
            </div>
            <div className="flex items-center gap-2 text-muted-foreground">
              <Sparkles className="w-4 h-4 text-primary" />
              <span className="font-medium">
                {format(parseISO(selectedDate), 'EEEE, MMMM d, yyyy')}
              </span>
            </div>
          </div>

          <Textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="How was your day? What did you learn? What are you grateful for? ✨"
            className="min-h-[300px] resize-none text-lg border-2 border-border focus:border-primary transition-all duration-300 input-glow"
          />

          <div className="flex gap-3 justify-end">
            {currentEntry && (
              <Button 
                variant="destructive" 
                onClick={handleDelete}
                className="transition-all duration-300 hover:scale-105"
              >
                <Trash2 className="w-4 h-4 mr-2" />
                Delete
              </Button>
            )}
            <Button 
              onClick={handleSave} 
              className="bg-primary hover:bg-primary/90 btn-glow transition-all duration-300 hover:scale-105"
            >
              <Save className="w-4 h-4 mr-2" />
              Save Entry
            </Button>
          </div>
        </div>

        {/* Previous Entries */}
        <div className="space-y-4">
          <h2 className="text-2xl font-bold text-foreground flex items-center gap-2">
            📚 Previous Entries
          </h2>
          {entries.length === 0 ? (
            <div className="text-center py-16 bg-card rounded-2xl border border-border">
              <div className="text-6xl mb-4">📝</div>
              <p className="text-lg text-foreground font-medium">No journal entries yet</p>
              <p className="text-muted-foreground">Start writing your first entry above!</p>
            </div>
          ) : (
            <div className="grid gap-4 stagger-fade-in">
              {entries
                .sort((a, b) => b.date.localeCompare(a.date))
                .slice(0, 5)
                .map((entry) => (
                  <div
                    key={entry.id}
                    onClick={() => handleDateChange(entry.date)}
                    className="bg-card border border-border rounded-xl p-5 cursor-pointer hover:bg-secondary/40 transition-all duration-300 card-hover group"
                  >
                    <div className="flex justify-between items-center mb-3">
                      <span className="font-bold text-foreground text-lg group-hover:text-primary transition-colors">
                        {format(parseISO(entry.date), 'MMMM d, yyyy')}
                      </span>
                      <span className="text-sm text-muted-foreground bg-secondary/50 px-3 py-1 rounded-full">
                        {format(parseISO(entry.date), 'EEEE')}
                      </span>
                    </div>
                    <p className="text-muted-foreground line-clamp-2">
                      {entry.content}
                    </p>
                  </div>
                ))}
            </div>
          )}
        </div>
      </main>

      <BottomNav />
    </div>
  );
};

export default Journal;
