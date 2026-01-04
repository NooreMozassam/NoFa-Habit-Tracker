import { useState, useRef } from 'react';
import { Header } from '@/components/Header';
import { BottomNav } from '@/components/BottomNav';
import { useProfile } from '@/hooks/useProfile';
import { useAuth } from '@/hooks/useAuth';
import HabitStats from '@/components/HabitStats';
import { Camera, Plus, Save, Trash2, User, Sparkles, Heart, Music, Star, BarChart3, LogOut } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { toast } from 'sonner';

const Profile = () => {
  const {
    profile,
    updateProfile,
    setProfilePicture,
    addCustomSection,
    updateCustomSection,
    deleteCustomSection,
  } = useProfile();
  const { signOut } = useAuth();

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [newSectionLabel, setNewSectionLabel] = useState('');
  const [newSectionValue, setNewSectionValue] = useState('');
  const [showAddSection, setShowAddSection] = useState(false);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        toast.error('Image must be less than 5MB');
        return;
      }

      const reader = new FileReader();
      reader.onload = (event) => {
        setProfilePicture(event.target?.result as string);
        toast.success('Profile picture updated!');
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAddSection = () => {
    if (!newSectionLabel.trim()) {
      toast.error('Please enter a section label');
      return;
    }
    addCustomSection(newSectionLabel, newSectionValue);
    setNewSectionLabel('');
    setNewSectionValue('');
    setShowAddSection(false);
    toast.success('Section added!');
  };

  const handleSave = () => {
    toast.success('Profile saved!');
  };

  const sectionIcons = [Music, Heart, Star, Sparkles];

  return (
    <div className="min-h-screen bg-background pb-24">
      <Header />
      
      <main className="container mx-auto px-4 py-8 space-y-8 max-w-2xl page-enter">
        {/* Page Header */}
        <div className="text-center space-y-2">
          <h1 className="text-4xl font-bold text-foreground">Your Profile</h1>
          <p className="text-muted-foreground text-lg">Express yourself ✨</p>
        </div>

        {/* Profile Picture */}
        <div className="flex flex-col items-center gap-4">
          <div 
            className="relative w-36 h-36 rounded-full border-4 border-primary overflow-hidden bg-secondary cursor-pointer group shadow-xl transition-all duration-300 hover:scale-105"
            onClick={() => fileInputRef.current?.click()}
            style={{ boxShadow: '0 0 30px hsl(var(--primary) / 0.3)' }}
          >
            {profile.profilePicture ? (
              <img 
                src={profile.profilePicture} 
                alt="Profile" 
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-primary/20 to-secondary">
                <User className="w-16 h-16 text-muted-foreground" />
              </div>
            )}
            <div className="absolute inset-0 bg-black/60 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300">
              <Camera className="w-10 h-10 text-white" />
            </div>
          </div>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleImageUpload}
            className="hidden"
          />
          <p className="text-sm text-muted-foreground">Click to upload profile picture</p>
        </div>

        {/* Basic Info */}
        <div className="bg-card rounded-2xl border border-border p-6 space-y-5 card-hover shadow-xl">
          <h2 className="text-xl font-bold text-foreground flex items-center gap-2">
            <User className="w-5 h-5 text-primary" />
            Basic Information
          </h2>
          
          <div className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-muted-foreground">Name</label>
              <Input
                placeholder="Enter your name"
                value={profile.name}
                onChange={(e) => updateProfile({ name: e.target.value })}
                className="border-2 focus:border-primary transition-all text-lg"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-muted-foreground">Age</label>
              <Input
                placeholder="Enter your age"
                type="number"
                value={profile.age}
                onChange={(e) => updateProfile({ age: e.target.value })}
                className="border-2 focus:border-primary transition-all"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-muted-foreground">Bio</label>
              <Textarea
                placeholder="Tell us about yourself... What makes you unique? 🌟"
                value={profile.bio}
                onChange={(e) => updateProfile({ bio: e.target.value })}
                className="resize-none border-2 focus:border-primary transition-all"
                rows={4}
              />
            </div>
          </div>
        </div>

        {/* Habit Statistics */}
        <div className="bg-card rounded-2xl border border-border p-6 space-y-5 card-hover shadow-xl">
          <h2 className="text-xl font-bold text-foreground flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-primary" />
            Habit Statistics
          </h2>
          <HabitStats />
        </div>

        {/* Custom Sections */}
        <div className="bg-card rounded-2xl border border-border p-6 space-y-5 card-hover shadow-xl">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-foreground flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-primary" />
              Custom Sections
            </h2>
            <Button 
              variant="outline" 
              size="sm"
              onClick={() => setShowAddSection(true)}
              className="transition-all duration-300 hover:scale-105 hover:border-primary"
            >
              <Plus className="w-4 h-4 mr-1" />
              Add Section
            </Button>
          </div>

          {profile.customSections.length === 0 && !showAddSection && (
            <div className="text-center py-8 border-2 border-dashed border-border rounded-xl">
              <div className="text-4xl mb-3">💫</div>
              <p className="text-muted-foreground">
                Add custom sections like "Favorite Song", "Crush Name", etc.
              </p>
            </div>
          )}

          <div className="space-y-4 stagger-fade-in">
            {profile.customSections.map((section, index) => {
              const IconComponent = sectionIcons[index % sectionIcons.length];
              return (
                <div key={section.id} className="flex gap-3 items-start bg-secondary/30 rounded-xl p-4 group">
                  <div className="w-10 h-10 rounded-lg bg-primary/20 flex items-center justify-center shrink-0">
                    <IconComponent className="w-5 h-5 text-primary" />
                  </div>
                  <div className="flex-1 space-y-2">
                    <Input
                      placeholder="Label"
                      value={section.label}
                      onChange={(e) => updateCustomSection(section.id, e.target.value, section.value)}
                      className="font-semibold border-2 focus:border-primary transition-all"
                    />
                    <Input
                      placeholder="Value"
                      value={section.value}
                      onChange={(e) => updateCustomSection(section.id, section.label, e.target.value)}
                      className="border-2 focus:border-primary transition-all"
                    />
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => deleteCustomSection(section.id)}
                    className="text-destructive hover:bg-destructive/20 opacity-0 group-hover:opacity-100 transition-all"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              );
            })}
          </div>

          {showAddSection && (
            <div className="border-2 border-primary/30 rounded-xl p-5 space-y-4 bg-primary/5">
              <h3 className="font-semibold text-foreground flex items-center gap-2">
                <Plus className="w-4 h-4 text-primary" />
                Add New Section
              </h3>
              <Input
                placeholder="Section label (e.g., Favorite Song)"
                value={newSectionLabel}
                onChange={(e) => setNewSectionLabel(e.target.value)}
                className="border-2 focus:border-primary transition-all"
              />
              <Input
                placeholder="Section value"
                value={newSectionValue}
                onChange={(e) => setNewSectionValue(e.target.value)}
                className="border-2 focus:border-primary transition-all"
              />
              <div className="flex gap-2">
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={() => setShowAddSection(false)}
                  className="transition-all duration-300 hover:scale-105"
                >
                  Cancel
                </Button>
                <Button 
                  size="sm" 
                  onClick={handleAddSection} 
                  className="bg-primary hover:bg-primary/90 btn-glow transition-all duration-300 hover:scale-105"
                >
                  <Plus className="w-4 h-4 mr-1" />
                  Add
                </Button>
              </div>
            </div>
          )}
        </div>

        <Button 
          onClick={handleSave} 
          className="w-full bg-primary hover:bg-primary/90 btn-glow text-lg py-6 transition-all duration-300 hover:scale-[1.02]"
        >
          <Save className="w-5 h-5 mr-2" />
          Save Profile
        </Button>

        <Button 
          onClick={() => {
            signOut();
            toast.success('Logged out successfully');
          }} 
          variant="outline"
          className="w-full text-lg py-6 border-destructive/30 text-destructive hover:bg-destructive/10 transition-all duration-300"
        >
          <LogOut className="w-5 h-5 mr-2" />
          Logout
        </Button>
      </main>

      <BottomNav />
    </div>
  );
};

export default Profile;
