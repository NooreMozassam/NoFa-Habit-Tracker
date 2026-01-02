import { useState } from 'react';
import { Header } from '@/components/Header';
import { BottomNav } from '@/components/BottomNav';
import { useJournal } from '@/hooks/useJournal';
import { format, parseISO } from 'date-fns';
import { Calendar, Save, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { toast } from 'sonner';

const Journal = () => {
  const [selectedDate, setSelectedDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const { entries, getEntryForDate, saveEntry, deleteEntry } = useJournal();
  
  const currentEntry = getEntryForDate(selectedDate);
  const [content, setContent] = useState(currentEntry?.content || '');

  const handleDateChange = (date: string) => {
    setSelectedDate(date);
    const entry = entries.find(e => e.date === date);
    setContent(entry?.content || '');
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
    <div className="min-h-screen bg-background pb-20">
      <Header />
      
      <main className="container mx-auto px-4 py-8 space-y-6">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-foreground mb-2">Daily Journal</h1>
          <p className="text-muted-foreground">Write your thoughts for the day</p>
        </div>

        <div className="bg-card rounded-2xl border border-border p-6 space-y-4">
          <div className="flex items-center gap-4">
            <Calendar className="w-5 h-5 text-primary" />
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => handleDateChange(e.target.value)}
              className="bg-secondary border border-border rounded-lg px-4 py-2 text-foreground"
            />
            <span className="text-muted-foreground">
              {format(parseISO(selectedDate), 'EEEE, MMMM d, yyyy')}
            </span>
          </div>

          <Textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="How was your day? What did you learn? What are you grateful for?"
            className="min-h-[300px] resize-none"
          />

          <div className="flex gap-3 justify-end">
            {currentEntry && (
              <Button variant="destructive" onClick={handleDelete}>
                <Trash2 className="w-4 h-4 mr-2" />
                Delete
              </Button>
            )}
            <Button onClick={handleSave} className="bg-primary hover:bg-primary/90">
              <Save className="w-4 h-4 mr-2" />
              Save Entry
            </Button>
          </div>
        </div>

        {/* Previous entries */}
        <div className="space-y-4">
          <h2 className="text-xl font-semibold text-foreground">Previous Entries</h2>
          {entries.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <BookOpen className="w-12 h-12 mx-auto mb-3 opacity-50" />
              <p>No journal entries yet. Start writing!</p>
            </div>
          ) : (
            <div className="grid gap-4">
              {entries
                .sort((a, b) => b.date.localeCompare(a.date))
                .slice(0, 5)
                .map((entry) => (
                  <div
                    key={entry.id}
                    onClick={() => handleDateChange(entry.date)}
                    className="bg-card border border-border rounded-xl p-4 cursor-pointer hover:bg-secondary/30 transition-colors"
                  >
                    <div className="flex justify-between items-center mb-2">
                      <span className="font-medium text-foreground">
                        {format(parseISO(entry.date), 'MMMM d, yyyy')}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        {format(parseISO(entry.date), 'EEEE')}
                      </span>
                    </div>
                    <p className="text-muted-foreground text-sm line-clamp-2">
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

// Import for icon display
import { BookOpen } from 'lucide-react';

export default Journal;
