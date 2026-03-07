import { useState, useRef, useEffect, useCallback, useMemo } from 'react';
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
  
  // Local state for inputs to prevent lag
  const [localName, setLocalName] = useState('');
  const [localAge, setLocalAge] = useState('');
  const [localBio, setLocalBio] = useState('');
  const [localSections, setLocalSections] = useState(profile.customSections);
  const initializedRef = useRef(false);
  const debounceTimers = useRef<Record<string, NodeJS.Timeout>>({});

  // Only sync from profile on initial load, not on every profile change
  useEffect(() => {
    if (!initializedRef.current && (profile.name || profile.age || profile.bio || profile.customSections.length > 0)) {
      setLocalName(profile.name);
      setLocalAge(profile.age);
      setLocalBio(profile.bio);
      setLocalSections(profile.customSections);
      initializedRef.current = true;
    }
  }, [profile]);

  // Reset initialized flag when profile is first loaded (e.g. page mount)
  useEffect(() => {
    initializedRef.current = false;
  }, []);

  // Also sync once profile loads from DB
  useEffect(() => {
    if (profile.name || profile.age || profile.bio) {
      setLocalName(profile.name);
      setLocalAge(profile.age);
      setLocalBio(profile.bio);
      setLocalSections(profile.customSections);
      initializedRef.current = true;
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profile.name, profile.age, profile.bio, profile.customSections.length]);

  const debouncedSave = useCallback((field: string, value: unknown) => {
    if (debounceTimers.current[field]) clearTimeout(debounceTimers.current[field]);
    debounceTimers.current[field] = setTimeout(() => {
      updateProfile({ [field]: value });
    }, 800);
  }, [updateProfile]);

  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setLocalName(e.target.value);
    debouncedSave('name', e.target.value);
  };

  const handleAgeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setLocalAge(e.target.value);
    debouncedSave('age', e.target.value);
  };

  const handleBioChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setLocalBio(e.target.value);
    debouncedSave('bio', e.target.value);
  };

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
    const newSection = { id: Date.now().toString(), label: newSectionLabel, value: newSectionValue };
    const newSections = [...localSections, newSection];
    setLocalSections(newSections);
    addCustomSection(newSectionLabel, newSectionValue);
    setNewSectionLabel('');
    setNewSectionValue('');
    setShowAddSection(false);
    toast.success('Section added!');
  };

  const handleSave = () => {
    if (debounceTimers.current) {
      Object.values(debounceTimers.current).forEach(t => clearTimeout(t));
      debounceTimers.current = {};
    }
    updateProfile({ name: localName, age: localAge, bio: localBio, customSections: localSections });
    toast.success('Profile saved!');
  };

  const sectionIcons = [Music, Heart, Star, Sparkles];

  return (
    <div className="min-h-screen bg-background pb-24">
      <Header />
      
      <main className="container mx-auto px-3 sm:px-4 py-4 sm:py-6 md:py-8 space-y-4 sm:space-y-6 md:space-y-8 max-w-2xl page-enter">
        {/* Page Header */}
        <div className="text-center space-y-1 sm:space-y-2">
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-foreground">Your Profile</h1>
          <p className="text-muted-foreground text-sm sm:text-base md:text-lg">Express yourself ✨</p>
        </div>

        {/* Profile Picture */}
        <div className="flex flex-col items-center gap-3 sm:gap-4">
          <div 
            className="relative w-24 h-24 sm:w-32 sm:h-32 md:w-36 md:h-36 rounded-full border-4 border-primary overflow-hidden bg-secondary cursor-pointer group shadow-xl transition-all duration-300 hover:scale-105"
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
                <User className="w-10 h-10 sm:w-14 sm:h-14 md:w-16 md:h-16 text-muted-foreground" />
              </div>
            )}
            <div className="absolute inset-0 bg-black/60 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300">
              <Camera className="w-8 h-8 sm:w-10 sm:h-10 text-white" />
            </div>
          </div>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleImageUpload}
            className="hidden"
          />
          <p className="text-xs sm:text-sm text-muted-foreground">Click to upload profile picture</p>
        </div>

        {/* Basic Info */}
        <div className="bg-card rounded-xl sm:rounded-2xl border border-border p-4 sm:p-5 md:p-6 space-y-4 sm:space-y-5 card-hover shadow-xl">
          <h2 className="text-lg sm:text-xl font-bold text-foreground flex items-center gap-2">
            <User className="w-4 h-4 sm:w-5 sm:h-5 text-primary" />
            Basic Information
          </h2>
          
          <div className="space-y-3 sm:space-y-4">
            <div className="space-y-1.5 sm:space-y-2">
              <label className="text-xs sm:text-sm font-medium text-muted-foreground">Name</label>
              <Input
                placeholder="Enter your name"
                value={localName}
                onChange={handleNameChange}
                className="border-2 focus:border-primary transition-all text-sm sm:text-base md:text-lg"
              />
            </div>

            <div className="space-y-1.5 sm:space-y-2">
              <label className="text-xs sm:text-sm font-medium text-muted-foreground">Age</label>
              <Input
                placeholder="Enter your age"
                type="number"
                value={localAge}
                onChange={handleAgeChange}
                className="border-2 focus:border-primary transition-all text-sm sm:text-base"
              />
            </div>

            <div className="space-y-1.5 sm:space-y-2">
              <label className="text-xs sm:text-sm font-medium text-muted-foreground">Bio</label>
              <Textarea
                placeholder="Tell us about yourself... What makes you unique? 🌟"
                value={localBio}
                onChange={handleBioChange}
                className="resize-none border-2 focus:border-primary transition-all text-sm sm:text-base min-h-[80px] sm:min-h-[100px]"
                rows={4}
              />
            </div>
          </div>
        </div>

        {/* Habit Statistics */}
        <div className="bg-card rounded-xl sm:rounded-2xl border border-border p-4 sm:p-5 md:p-6 space-y-4 sm:space-y-5 card-hover shadow-xl">
          <h2 className="text-lg sm:text-xl font-bold text-foreground flex items-center gap-2">
            <BarChart3 className="w-4 h-4 sm:w-5 sm:h-5 text-primary" />
            Habit Statistics
          </h2>
          <HabitStats />
        </div>

        {/* Custom Sections */}
        <div className="bg-card rounded-xl sm:rounded-2xl border border-border p-4 sm:p-5 md:p-6 space-y-4 sm:space-y-5 card-hover shadow-xl">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-lg sm:text-xl font-bold text-foreground flex items-center gap-2">
              <Sparkles className="w-4 h-4 sm:w-5 sm:h-5 text-primary" />
              Custom Sections
            </h2>
            <Button 
              variant="outline" 
              size="sm"
              onClick={() => setShowAddSection(true)}
              className="transition-all duration-300 hover:scale-105 hover:border-primary text-xs sm:text-sm"
            >
              <Plus className="w-3 h-3 sm:w-4 sm:h-4 mr-1" />
              Add
            </Button>
          </div>

          {localSections.length === 0 && !showAddSection && (
            <div className="text-center py-6 sm:py-8 border-2 border-dashed border-border rounded-xl">
              <div className="text-3xl sm:text-4xl mb-2 sm:mb-3">💫</div>
              <p className="text-xs sm:text-sm text-muted-foreground px-4">
                Add custom sections like "Favorite Song", "Crush Name", etc.
              </p>
            </div>
          )}

          <div className="space-y-3 sm:space-y-4 stagger-fade-in">
            {localSections.map((section, index) => {
              const IconComponent = sectionIcons[index % sectionIcons.length];
              return (
                <div key={section.id} className="flex gap-2 sm:gap-3 items-start bg-secondary/30 rounded-lg sm:rounded-xl p-3 sm:p-4 group">
                  <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg bg-primary/20 flex items-center justify-center shrink-0">
                    <IconComponent className="w-4 h-4 sm:w-5 sm:h-5 text-primary" />
                  </div>
                  <div className="flex-1 space-y-1.5 sm:space-y-2 min-w-0">
                    <Input
                      placeholder="Label"
                      value={section.label}
                      onChange={(e) => {
                        const newSections = localSections.map(s => s.id === section.id ? { ...s, label: e.target.value } : s);
                        setLocalSections(newSections);
                        debouncedSave('customSections', newSections);
                      }}
                      className="font-semibold border-2 focus:border-primary transition-all text-sm sm:text-base"
                    />
                    <Input
                      placeholder="Value"
                      value={section.value}
                      onChange={(e) => {
                        const newSections = localSections.map(s => s.id === section.id ? { ...s, value: e.target.value } : s);
                        setLocalSections(newSections);
                        debouncedSave('customSections', newSections);
                      }}
                      className="border-2 focus:border-primary transition-all text-sm sm:text-base"
                    />
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => {
                      const newSections = localSections.filter(s => s.id !== section.id);
                      setLocalSections(newSections);
                      deleteCustomSection(section.id);
                    }}
                    className="text-destructive hover:bg-destructive/20 opacity-0 group-hover:opacity-100 transition-all shrink-0 w-8 h-8 sm:w-10 sm:h-10"
                  >
                    <Trash2 className="w-3 h-3 sm:w-4 sm:h-4" />
                  </Button>
                </div>
              );
            })}
          </div>

          {showAddSection && (
            <div className="border-2 border-primary/30 rounded-lg sm:rounded-xl p-3 sm:p-5 space-y-3 sm:space-y-4 bg-primary/5">
              <h3 className="font-semibold text-foreground flex items-center gap-2 text-sm sm:text-base">
                <Plus className="w-3 h-3 sm:w-4 sm:h-4 text-primary" />
                Add New Section
              </h3>
              <Input
                placeholder="Section label (e.g., Favorite Song)"
                value={newSectionLabel}
                onChange={(e) => setNewSectionLabel(e.target.value)}
                className="border-2 focus:border-primary transition-all text-sm sm:text-base"
              />
              <Input
                placeholder="Section value"
                value={newSectionValue}
                onChange={(e) => setNewSectionValue(e.target.value)}
                className="border-2 focus:border-primary transition-all text-sm sm:text-base"
              />
              <div className="flex gap-2">
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={() => setShowAddSection(false)}
                  className="transition-all duration-300 hover:scale-105 text-xs sm:text-sm"
                >
                  Cancel
                </Button>
                <Button 
                  size="sm" 
                  onClick={handleAddSection} 
                  className="bg-primary hover:bg-primary/90 btn-glow transition-all duration-300 hover:scale-105 text-xs sm:text-sm"
                >
                  <Plus className="w-3 h-3 sm:w-4 sm:h-4 mr-1" />
                  Add
                </Button>
              </div>
            </div>
          )}
        </div>

        <Button 
          onClick={handleSave} 
          className="w-full bg-primary hover:bg-primary/90 btn-glow text-sm sm:text-base md:text-lg py-5 sm:py-6 transition-all duration-300 hover:scale-[1.02]"
        >
          <Save className="w-4 h-4 sm:w-5 sm:h-5 mr-2" />
          Save Profile
        </Button>

        <Button 
          onClick={() => {
            signOut();
            toast.success('Logged out successfully');
          }} 
          variant="outline"
          className="w-full text-sm sm:text-base md:text-lg py-5 sm:py-6 border-destructive/30 text-destructive hover:bg-destructive/10 transition-all duration-300"
        >
          <LogOut className="w-4 h-4 sm:w-5 sm:h-5 mr-2" />
          Logout
        </Button>
      </main>

      <BottomNav />
    </div>
  );
};

export default Profile;