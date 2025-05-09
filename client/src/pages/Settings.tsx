'use client';

import { useState } from 'react';
import { useStudyContext } from '@/context/StudyContext';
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

  const [profileFormData, setProfileFormData] = useState({
    name: user?.name || 'Ayush',
    photoUrl: user?.photoUrl || '',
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
              <Label htmlFor="email">Name</Label>
              <Input value={user?.name || ''} disabled />
            </div>

            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input value={user?.email || ''} disabled />
            </div>

            <Button variant="outline" onClick={() => setIsProfileDialogOpen(true)}>
              Edit Profile
            </Button>

            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input id="password" type="password" placeholder="••••••••" disabled />
              <Button variant="outline" disabled>
                Change Password (coming soon)
              </Button>
            </div>

            <div className="space-y-2 pt-4">
              <h3 className="text-md font-semibold text-destructive">Danger Zone</h3>
              <p className="text-sm text-muted-foreground">
                Permanently delete your account and all associated data.
              </p>
              <Button variant="destructive" disabled>
                Delete Account (coming soon)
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
      <strong>Study Mania</strong> is a sleek and intuitive productivity dashboard crafted to empower students in organizing and optimizing their academic journey. From planning and tracking study sessions to mastering concepts with flashcards, it’s your all-in-one companion for focused, consistent, and effective learning.
      <br />
      Designed with care and precision by <strong>Ayush Anupam</strong>, Study Mania provides a distraction-free space to help you stay on track, reach your goals, and develop smart study habits.
    </p>

    <ul className="text-sm text-muted-foreground space-y-1">
      <li><strong>Version:</strong> 1.0.0</li>
      <li><strong>Release Date:</strong> April 2025</li>
      <li><strong>Technologies:</strong> Next.js, React, Tailwind CSS, Zustand</li>
      <li><strong>GitHub:</strong> <a href="https://github.com/your-repo" target="_blank" className="text-blue-600 hover:underline">View Source</a></li>
    </ul>

    <div className="pt-4">
      <h3 className="text-base font-semibold">🚀 Key Features</h3>
      <ul className="list-disc pl-5 text-sm text-muted-foreground space-y-1">
        <li><strong>Smart Study Tracker:</strong> Log every session with detailed timestamps and review your total focus time.</li>
        <li><strong>Subject Organizer:</strong> Categorize and manage all your subjects in one place.</li>
        <li><strong>Flashbook System:</strong> Create, edit, and study digital flashcards to boost retention.</li>
        <li><strong>Study Planner:</strong> Schedule tasks, assignments, and goals with ease.</li>
        <li><strong>Insightful History:</strong> View and export your study logs for self-assessment and progress tracking.</li>
        <li><strong>Custom Themes:</strong> Personalize your workspace with multiple theme colors and dark/light modes.</li>
        <li><strong>Modern UI:</strong> Responsive and minimal design tailored for a seamless student experience.</li>
      </ul>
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
