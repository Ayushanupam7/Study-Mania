import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Moon, Sun, LogOut, Settings, User } from "lucide-react";
import { useStudyContext } from "@/context/StudyContext";
import { useLocation } from "wouter";

const Header = () => {
  const { user, isDarkMode, setIsDarkMode } = useStudyContext();
  const [openMenu, setOpenMenu] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const [, setLocation] = useLocation();

  // Toggle dark mode function
  const toggleDarkMode = () => {
    setIsDarkMode(!isDarkMode);
  };

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpenMenu(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);

    // Add keyboard shortcut for dark mode toggle (Ctrl+T or Cmd+T)
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'o') {
        e.preventDefault();
        toggleDarkMode();
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isDarkMode, setIsDarkMode]);

  const toggleMenu = () => setOpenMenu(!openMenu);

  return (
    <header className="sticky top-0 z-50 w-full flex justify-between items-center px-6 py-3 border-b border-border bg-background backdrop-blur-md shadow-sm">
      <div />

      <div className="flex items-center gap-3 relative" ref={menuRef}>
        <Button
          variant="ghost"
          size="icon"
          title={isDarkMode ? "Switch to light mode" : "Switch to dark mode"}
          onClick={toggleDarkMode}
          className="text-muted-foreground hover:text-foreground"
        >
          {isDarkMode ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
        </Button>

        <button
          onClick={toggleMenu}
          className="flex items-center gap-2 focus:outline-none"
        >
          <Avatar className="h-9 w-9 bg-primary text-white">
            {user?.photoUrl ? (
              <AvatarImage
                src={user.photoUrl}
                alt={user.name || "User"}
                className="object-cover"
              />
            ) : (
              <AvatarFallback className="bg-primary text-white">
                {user?.name?.charAt(0).toUpperCase() || "A"}
              </AvatarFallback>
            )}
          </Avatar>
          <span className="font-medium text-sm truncate max-w-[140px] text-foreground hidden sm:block">
            {user?.name || "Ayush"}
          </span>
        </button>

        {openMenu && (
          <div className="absolute right-0 top-14 w-48 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg py-2 z-50 animate-fade-in">
            <button className="w-full px-4 py-2 hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300">
              <User className="h-4 w-4" />
              Profile
            </button>
            <button
              onClick={() => {
                setOpenMenu(false);
                setLocation("/settings");
              }}
              className="w-full px-4 py-2 hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300"
            >
              <Settings className="h-4 w-4" />
              Settings
            </button>
            <button className="w-full px-4 py-2 hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center gap-2 text-sm text-red-500 dark:text-red-400">
              <LogOut className="h-4 w-4" />
              Logout
            </button>
          </div>
        )}
      </div>
    </header>
  );
};

export default Header;