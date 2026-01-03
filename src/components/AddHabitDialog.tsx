import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Plus, Sparkles } from 'lucide-react';

interface AddHabitDialogProps {
  onAdd: (name: string, emoji: string) => void;
}

const emojiOptions = ['⏰', '💪', '📚', '🧘', '💧', '🥗', '🚿', '📵', '🎯', '✍️', '🏃', '😴', '🧠', '💰', '🎨', '🎵', '🔥', '⭐', '💎', '🌟'];

export function AddHabitDialog({ onAdd }: AddHabitDialogProps) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const [selectedEmoji, setSelectedEmoji] = useState('🎯');
  const [customEmoji, setCustomEmoji] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim()) {
      const finalEmoji = customEmoji.trim() || selectedEmoji;
      onAdd(name.trim(), finalEmoji);
      setName('');
      setSelectedEmoji('🎯');
      setCustomEmoji('');
      setOpen(false);
    }
  };

  const handleCustomEmojiChange = (value: string) => {
    setCustomEmoji(value);
    if (value.trim()) {
      setSelectedEmoji('');
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="gradient-success text-primary-foreground font-semibold shadow-lg hover:shadow-xl transition-all duration-300 btn-glow group">
          <Plus className="w-4 h-4 mr-2 group-hover:rotate-90 transition-transform duration-300" />
          Add Habit
          <Sparkles className="w-4 h-4 ml-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
        </Button>
      </DialogTrigger>
      <DialogContent className="bg-card border-border animate-scale-in">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold flex items-center gap-2">
            ✨ Add New Habit
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-6 mt-4">
          <div className="space-y-2">
            <label className="text-sm font-medium text-muted-foreground block">
              Habit Name
            </label>
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Read 10 pages"
              className="bg-secondary border-border input-glow"
              autoFocus
            />
          </div>
          
          <div className="space-y-3">
            <label className="text-sm font-medium text-muted-foreground block">
              Choose an Emoji
            </label>
            <div className="flex flex-wrap gap-2">
              {emojiOptions.map((emoji) => (
                <button
                  key={emoji}
                  type="button"
                  onClick={() => {
                    setSelectedEmoji(emoji);
                    setCustomEmoji('');
                  }}
                  className={`w-10 h-10 text-xl rounded-lg transition-all duration-200 hover:scale-110 ${
                    selectedEmoji === emoji && !customEmoji
                      ? 'bg-primary/20 ring-2 ring-primary scale-110'
                      : 'bg-secondary hover:bg-muted'
                  }`}
                >
                  {emoji}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-muted-foreground block">
              Or Enter Custom Emoji
            </label>
            <Input
              value={customEmoji}
              onChange={(e) => handleCustomEmojiChange(e.target.value)}
              placeholder="Paste any emoji here..."
              className="bg-secondary border-border input-glow text-center text-2xl"
              maxLength={2}
            />
          </div>

          <div className="flex gap-3 pt-2">
            <Button type="button" variant="outline" className="flex-1 hover:bg-destructive/10" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" className="flex-1 gradient-success text-primary-foreground btn-glow">
              Add Habit
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
