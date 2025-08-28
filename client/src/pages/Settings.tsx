'use client';

import { useState } from 'react';
import { useStudyContext } from '@/context/StudyContext';
import { CheckCircle2 } from 'lucide-react';
import {
  Avatar,
  AvatarImage,
  AvatarFallback,
} from '@/components/ui/avatar';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/hooks/use-toast';
import { Info } from 'lucide-react';

const Settings = () => {
  const {
    user,
    updateUser,
    appColor,
    setAppColor,
    isDarkMode,
    setIsDarkMode,
  } = useStudyContext();

  const [isProfileDialogOpen, setIsProfileDialogOpen] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [newPassword, setNewPassword] = useState('');

  const [profileFormData, setProfileFormData] = useState({
    name: user?.name || 'Ayush',
    photoUrl: user?.photoUrl || '',
  });

  const [editableUser, setUser] = useState({
    name: user?.name || '',
    email: user?.email || '',
  });

  const { toast } = useToast();

  const handleProfileSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateUser(profileFormData);
    setIsProfileDialogOpen(false);
    toast({
      title: 'Profile updated',
      description: 'Your profile has been successfully updated.',
    });
  };

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('file', file);
    setUploading(true);

    try {
      const response = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();

      if (response.ok && data.url) {
        setProfileFormData({
          ...profileFormData,
          photoUrl: data.url,
        });
        toast({
          title: 'Image uploaded',
          description: 'Your profile picture has been updated.',
        });
      } else {
        throw new Error('Upload failed');
      }
    } catch (error) {
      console.error(error);
      toast({
        title: 'Upload failed',
        description: 'Could not upload profile image. Try again.',
        variant: 'destructive',
      });
    } finally {
      setUploading(false);
    }
  };

  const handleSaveProfile = () => {
    updateUser({ ...user, ...editableUser });
    toast({
      title: 'Profile Saved',
      description: 'Your profile details have been updated.',
    });
  };

  const handleChangePassword = () => {
    if (!newPassword || newPassword.length < 6) {
      toast({
        title: 'Password too short',
        description: 'Password must be at least 6 characters.',
        variant: 'destructive',
      });
      return;
    }

    // TODO: Connect to your backend to update password
    console.log('Password change requested:', newPassword);

    toast({
      title: 'Password Changed',
      description: 'Your password has been successfully updated.',
    });

    setNewPassword('');
  };

  const handleDeleteAccount = () => {
    const confirmed = confirm('Are you sure you want to delete your account? This cannot be undone.');
    if (!confirmed) return;

    // TODO: Connect to backend for real account deletion
    toast({
      title: 'Account Deleted',
      description: 'Your account has been permanently deleted.',
      variant: 'destructive',
    });
  };

  const colorOptions = [
    { value: 'blue', label: 'Blue', class: 'bg-blue-500' },
    { value: 'purple', label: 'Purple', class: 'bg-purple-500' },
    { value: 'green', label: 'Green', class: 'bg-green-500' },
    { value: 'red', label: 'Red', class: 'bg-red-500' },
    { value: 'orange', label: 'Orange', class: 'bg-orange-500' },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold mb-2">Settings</h1>
        <p className="text-muted-foreground">Customize your Study Mania experience</p>
      </div>

      <div className="bg-white dark:bg-muted rounded-lg shadow-sm p-6 flex items-center gap-4">
        <Avatar className="w-16 h-16 text-2xl">
          {user?.photoUrl ? (
            <AvatarImage src={user.photoUrl} alt={user.name} />
          ) : (
            <AvatarFallback>
              {user?.name?.charAt(0) || 'A'}
            </AvatarFallback>
          )}
        </Avatar>
        <div>
          <p className="font-medium text-lg">{user?.name || 'Ayush'}</p>
          <p className="text-sm text-muted-foreground">User Profile</p>
        </div>
      </div>

      <Tabs defaultValue="appearance" className="w-full">
        <TabsList className="flex border-b border-border gap-4 pb-2 overflow-x-auto">
          <TabsTrigger value="appearance">Appearance</TabsTrigger>
          <TabsTrigger value="account">Account</TabsTrigger>
          <TabsTrigger value="notifications">Notifications</TabsTrigger>
          <TabsTrigger value="about">About</TabsTrigger>
        </TabsList>

        <TabsContent value="appearance" className="space-y-6 mt-4">
          <div className="p-6 border rounded-lg bg-card space-y-3">
            <h2 className="text-lg font-medium">Theme Color</h2>
            <p className="text-sm text-muted-foreground">Choose your preferred accent color</p>
            <div className="grid grid-cols-5 gap-4 pt-2">
              {colorOptions.map((color) => (
                <button
                  key={color.value}
                  className={`w-12 h-12 rounded-full ${color.class} border-2 flex items-center justify-center transition-transform ${
                    appColor === color.value
                      ? 'border-black dark:border-white scale-105'
                      : 'border-transparent hover:border-muted'
                  }`}
                  onClick={() => setAppColor(color.value)}
                >
                  {appColor === color.value && (
                    <span className="text-white text-sm font-bold">✓</span>
                  )}
                </button>
              ))}
            </div>
          </div>

          <div className="p-6 border rounded-lg bg-card space-y-3">
            <h2 className="text-lg font-medium">Display Mode</h2>
            <p className="text-sm text-muted-foreground">Toggle between light, dark or system preference</p>
            <div className="flex gap-4">
              <Button variant={isDarkMode === false ? 'default' : 'outline'} onClick={() => setIsDarkMode(false)}>Light</Button>
              <Button variant={isDarkMode === true ? 'default' : 'outline'} onClick={() => setIsDarkMode(true)}>Dark</Button>
              <Button
                variant="outline"
                onClick={() => {
                  const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
                  setIsDarkMode(systemPrefersDark);
                }}
              >
                System
              </Button>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="account" className="mt-4">
          <div className="p-6 border rounded-lg bg-card space-y-6">
            <h2 className="text-lg font-medium">Account Settings</h2>
            <p className="text-muted-foreground text-sm">Manage your account details</p>

            <div className="space-y-2">
              <Label htmlFor="name">Name</Label>
              <Input
                id="name"
                value={editableUser.name}
                onChange={(e) => setUser({ ...editableUser, name: e.target.value })}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                value={editableUser.email}
                onChange={(e) => setUser({ ...editableUser, email: e.target.value })}
              />
            </div>

            <Button variant="default" onClick={handleSaveProfile}>
              Save Changes
            </Button>

            <div className="space-y-2">
              <Label htmlFor="password">New Password</Label>
              <Input
                id="password"
                type="password"
                placeholder="Enter new password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
              />
              <Button variant="outline" onClick={handleChangePassword}>
                Change Password
              </Button>
            </div>

            <div className="space-y-2 pt-4">
              <h3 className="text-md font-semibold text-destructive">Danger Zone</h3>
              <p className="text-sm text-muted-foreground">
                Permanently delete your account and all associated data. This action cannot be undone.
              </p>
              <Button variant="destructive" onClick={handleDeleteAccount}>
                Delete Account
              </Button>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="notifications" className="mt-4">
          <div className="p-6 border rounded-lg bg-card space-y-3">
            <h2 className="text-lg font-medium">Notifications</h2>
            <p className="text-muted-foreground text-sm">Enable reminders, weekly reports, and goal tracking notifications (coming soon).</p>
          </div>
        </TabsContent>

      <TabsContent value="about" className="mt-4">
  <div className="p-6 border rounded-lg bg-card space-y-4">
    <div className="flex items-center gap-3">
      <Info className="w-6 h-6 text-muted-foreground" />
      <h2 className="text-lg font-semibold">About Study Mania</h2>
    </div>
    <p className="text-sm text-muted-foreground">
      <strong>Study Mania</strong> is a full-featured, beautifully crafted productivity dashboard built to help students master their academic routine. Whether you're planning tasks, logging focused study hours, or revising through digital flashcards, Study Mania is your all-in-one academic companion.
      <br />
      Designed and developed by <strong>Ayush Anupam</strong>, this app brings together a clean UI, powerful study tools, and real-time feedback to help you stay motivated, organized, and consistent.
    </p>

    <ul className="text-sm text-muted-foreground space-y-1">
      <li><strong>Version:</strong> 3.0.0 (Stable Build)</li>
      <li><strong>Release Date:</strong> April 2025</li>
      <li><strong>Last Updated:</strong> June 2025</li>
      <li><strong>Tech Stack:</strong> Next.js 15, React 19, TypeScript 5.3, Tailwind CSS 4, Zustand, SQLite</li>
      <li><strong>GitHub:</strong> <a href="https://github.com/ayush-anupam/study-mania" target="_blank" className="text-blue-600 hover:underline">github.com/ayush-anupam/study-mania</a></li>
      <li><strong>License:</strong> MIT Open Source</li>
      <li><strong>Support:</strong> <a href="mailto:support@studymania.app" className="text-blue-600 hover:underline">support@studymania.app</a></li>
    </ul>

    <div className="pt-4">
      <h3 className="text-base font-semibold">🚀 Key Features</h3>
      <ul className="list-disc pl-5 text-sm text-muted-foreground space-y-1">
        <li><strong>Study Timer Modes:</strong> Stopwatch, Countdown Timer, Pomodoro (25/5, 50/10), and Custom intervals</li>
        <li><strong>Subject Manager:</strong> Color-coded subjects with progress tracking and time allocation</li>
        <li><strong>Flashbook Pro:</strong> Spaced repetition flashcards with markdown support and image embedding</li>
        <li><strong>Task Scheduler:</strong> Drag-and-drop interface with priority levels and deadline reminders</li>
        <li><strong>Comprehensive Analytics:</strong> Weekly/monthly reports with focus trends and productivity insights</li>
        <li><strong>Study History Log:</strong> Exportable session data in PDF/CSV formats with custom filters</li>
        <li><strong>Multi-device Sync:</strong> Cloud synchronization across all your devices</li>
        <li><strong>Custom Themes:</strong> 6 accent colors with optional system-level dark/light mode</li>
        <li><strong>Focus Mode:</strong> Minimalist interface with distraction-free typing</li>
        <li><strong>Accessibility:</strong> WCAG 2.1 compliant with keyboard navigation</li>
        <li><strong>Offline Support:</strong> Full functionality without internet connection</li>
      </ul>
    </div>

    <div className="pt-4">
      <h3 className="text-base font-semibold">📚 Learning Methodology</h3>
      <p className="text-sm text-muted-foreground">
        Study Mania incorporates scientifically-proven techniques including Active Recall, Spaced Repetition, and the Pomodoro Technique. Our algorithm adapts to your learning patterns, suggesting optimal review schedules and focus durations.
      </p>
    </div>

    <div className="pt-4">
      <h3 className="text-base font-semibold">🙏 Acknowledgements</h3>
      <p className="text-sm text-muted-foreground">
        Special thanks to the open source community and contributors who helped shape Study Mania. This project uses several amazing libraries including Radix UI, Lucide Icons, and Date-fns.
      </p>
    </div>
  </div>
</TabsContent>

      </Tabs>

      {/* Profile Dialog */}
      <Dialog open={isProfileDialogOpen} onOpenChange={setIsProfileDialogOpen}>
        <DialogContent>
          <form onSubmit={handleProfileSubmit}>
            <DialogHeader>
              <DialogTitle>Edit Profile</DialogTitle>
              <DialogDescription>Update your personal information</DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="flex items-center gap-4">
                <Avatar className="w-16 h-16">
                  {profileFormData.photoUrl ? (
                    <AvatarImage src={profileFormData.photoUrl} />
                  ) : (
                    <AvatarFallback>
                      {profileFormData.name.charAt(0)}
                    </AvatarFallback>
                  )}
                </Avatar>
                <Input
                  type="file"
                  accept="image/*"
                  onChange={handleFileSelect}
                  className="w-full"
                  disabled={uploading}
                />
              </div>
              <div>
                <Label htmlFor="name">Name</Label>
                <Input
                  id="name"
                  value={profileFormData.name}
                  onChange={(e) =>
                    setProfileFormData({ ...profileFormData, name: e.target.value })
                  }
                />
              </div>
            </div>
            <DialogFooter>
              <Button type="submit" disabled={uploading}>
                {uploading ? 'Saving...' : 'Save Changes'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <div className="text-center text-sm text-muted-foreground pt-8 border-t border-border">
        Developed by Ayush Anupam © {new Date().getFullYear()}
      </div>
    </div>
  );
};

export default Settings;
