import { createContext, useContext, ReactNode, useState, useEffect } from 'react';
import { apiRequest } from '@/lib/queryClient';
import { useToast } from '@/hooks/use-toast';
import { format } from 'date-fns';
import { useLocation } from 'wouter';
import { formatStudyTime } from '@/lib/utils';

// Types
type User = {
  id: number;
  name: string;
  photoUrl?: string;
};

type Subject = {
  id: number;
  name: string;
  description: string;
  colorClass: string;
  totalStudyTime: number;
};

type Flashcard = {
  id: number;
  question: string;
  answer: string;
  subjectId: number;
};

type PlannerItem = {
  id: number;
  title: string;
  description: string;
  date: Date;
  isCompleted: boolean;
  subjectId: number | null;
};

type StudySession = {
  id: number;
  subjectId: number;
  date: Date;
  duration: number;
  comments: string | null;
};

type StudyContextType = {
  // User
  user: User | null;
  updateUser: (userData: { name: string }) => void;
  
  // Subjects
  subjects: Subject[];
  subjectsCount: number;
  createSubject: (subjectData: Omit<Subject, 'id' | 'totalStudyTime'>) => void;
  updateSubject: (id: number, subjectData: { name: string; description: string }) => void;
  deleteSubject: (id: number) => void;
  
  // Flashcards
  flashcards: Flashcard[];
  flashcardsCount: number;
  createFlashcard: (flashcardData: Omit<Flashcard, 'id'>) => void;
  updateFlashcard: (id: number, flashcardData: Omit<Flashcard, 'id'>) => void;
  deleteFlashcard: (id: number) => void;
  
  // Planner
  plannerItems: PlannerItem[];
  plannerItemsCount: number;
  createPlannerItem: (plannerItemData: Omit<PlannerItem, 'id'>) => void;
  updatePlannerItem: (id: number, plannerItemData: Partial<Omit<PlannerItem, 'id' | 'date'>>) => void;
  deletePlannerItem: (id: number) => void;
  
  // Study Sessions
  studySessions: StudySession[];
  recordStudySession: (subjectId: number, duration: number, comments?: string) => void;
  updateStudySession: (id: number, sessionData: Partial<Omit<StudySession, 'id'>>) => void;
  deleteStudySession: (id: number) => void;
  getTotalStudyTime: () => number;
  getTotalStudyTimeForToday: () => number;
  getCurrentDate: () => string;
  
  // App Settings
  appColor: string;
  setAppColor: (color: string) => void;
  isDarkMode: boolean;
  setIsDarkMode: (isDark: boolean) => void;
  
  // Utility functions for the floating action button
  createTimer: () => void;
  createStopwatch: () => void;
  createCountdown: () => void;
  createFlashcardFromFAB: () => void;
  createSubjectFromFAB: () => void;
  createPlannerItemFromFAB: () => void;
};

// Create context
const StudyContext = createContext<StudyContextType | undefined>(undefined);

// Provider component
export const StudyProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>({ id: 1, name: 'Ayush' });
  const [subjects, setSubjects] = useState<Subject[]>([
    { id: 1, name: 'Mathematics', description: 'Algebra, Calculus, and Geometry', colorClass: 'border-blue-500', totalStudyTime: 5 },
    { id: 2, name: 'Physics', description: 'Mechanics, Electricity, and Thermodynamics', colorClass: 'border-yellow-500', totalStudyTime: 0 },
    { id: 3, name: 'Computer Science', description: 'Programming, Algorithms, and Data Structures', colorClass: 'border-green-500', totalStudyTime: 0 }
  ]);
  
  const [flashcards, setFlashcards] = useState<Flashcard[]>([
    { id: 1, question: 'What is the quadratic formula?', answer: 'x = (-b ± √(b² - 4ac)) / 2a', subjectId: 1 },
    { id: 2, question: 'What is Newton\'s Second Law?', answer: 'F = ma', subjectId: 2 }
  ]);
  
  const [plannerItems, setPlannerItems] = useState<PlannerItem[]>([
    { 
      id: 1, 
      title: 'Complete Math Homework', 
      description: 'Problems 1-10 from Chapter 5', 
      date: new Date(), 
      isCompleted: false,
      subjectId: 1
    },
    { 
      id: 2, 
      title: 'Study Session - Mathematics', 
      description: 'Completed 0h 0m 5s of study', 
      date: new Date(), 
      isCompleted: true,
      subjectId: 1
    }
  ]);
  
  const [studySessions, setStudySessions] = useState<StudySession[]>([
    { id: 1, subjectId: 1, date: new Date(), duration: 5, comments: null }
  ]);
  
  const [appColor, setAppColor] = useState('blue');
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();
  const [, setLocation] = useLocation();

  // Helper function to get current date and time in ISO format
  const getCurrentDate = () => {
    return new Date().toISOString();
  };

  // Update app color theme
  useEffect(() => {
    const hueValues = {
      blue: '221.2',
      purple: '270',
      green: '142.4',
      red: '0',
      orange: '24.6'
    };
    document.documentElement.style.setProperty('--theme-hue', hueValues[appColor] || '221.2');
  }, [appColor]);

  // Fetch data from API on component mount
  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true);
        // Fetch user data
        const userResponse = await apiRequest('GET', '/api/user');
        const userData = await userResponse.json();
        if (userData) setUser(userData);

        // Fetch subjects
        const subjectsResponse = await apiRequest('GET', '/api/subjects');
        const subjectsData = await subjectsResponse.json();
        if (subjectsData) setSubjects(subjectsData);

        // Fetch flashcards
        const flashcardsResponse = await apiRequest('GET', '/api/flashcards');
        const flashcardsData = await flashcardsResponse.json();
        if (flashcardsData) setFlashcards(flashcardsData);

        // Fetch planner items
        const plannerResponse = await apiRequest('GET', '/api/planner');
        const plannerData = await plannerResponse.json();
        if (plannerData) {
          setPlannerItems(plannerData.map((item: any) => ({
            ...item,
            date: new Date(item.date)
          })));
        }

        // Fetch study sessions
        const sessionsResponse = await apiRequest('GET', '/api/study-sessions');
        const sessionsData = await sessionsResponse.json();
        if (sessionsData) {
          setStudySessions(sessionsData.map((session: any) => ({
            ...session,
            date: new Date(session.date)
          })));
        }
      } catch (error) {
        console.error('Error fetching data:', error);
        setError('Failed to fetch data');
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, []);

  // User functions
  const updateUser = async (userData: { name: string }) => {
    try {
      setIsLoading(true);
      const response = await apiRequest('PATCH', '/api/user', userData);
      const updatedUser = await response.json();
      setUser(prev => prev ? { ...prev, ...updatedUser } : updatedUser);
    } catch (error) {
      console.error('Error updating user:', error);
      setError('Failed to update user');
      // Still update the user in the UI to maintain consistency
      setUser(prev => prev ? { ...prev, ...userData } : null);
    } finally {
      setIsLoading(false);
    }
  };

  // Subject functions
  const createSubject = async (subjectData: Omit<Subject, 'id' | 'totalStudyTime'>) => {
    try {
      setIsLoading(true);
      // Add the user ID to the subject data
      const dataWithUserId = {
        ...subjectData,
        userId: user?.id || 1 // Add the user ID, default to 1 if not available
      };
      const response = await apiRequest('POST', '/api/subjects', dataWithUserId);
      const newSubject = await response.json();
      setSubjects(prev => [...prev, newSubject]);
      toast({
        title: "Subject created",
        description: `Subject "${subjectData.name}" has been created successfully.`
      });
    } catch (error) {
      console.error('Error creating subject:', error);
      setError('Failed to create subject');
      // Still add the subject to the UI to maintain consistency
      const newId = Math.max(0, ...subjects.map(s => s.id)) + 1;
      const newSubject = { ...subjectData, id: newId, totalStudyTime: 0 };
      setSubjects(prev => [...prev, newSubject]);
    } finally {
      setIsLoading(false);
    }
  };

  const updateSubject = async (id: number, subjectData: { name: string; description: string }) => {
    try {
      setIsLoading(true);
      const response = await apiRequest('PATCH', `/api/subjects/${id}`, subjectData);
      const updatedSubject = await response.json();
      setSubjects(prev => prev.map(subject => 
        subject.id === id ? { ...subject, ...updatedSubject } : subject
      ));
      toast({
        title: "Subject updated",
        description: `Subject "${subjectData.name}" has been updated successfully.`
      });
    } catch (error) {
      console.error('Error updating subject:', error);
      setError('Failed to update subject');
      // Still update the subject in the UI to maintain consistency
      setSubjects(prev => prev.map(subject => 
        subject.id === id ? { ...subject, ...subjectData } : subject
      ));
    } finally {
      setIsLoading(false);
    }
  };

  const deleteSubject = async (id: number) => {
    try {
      setIsLoading(true);
      await apiRequest('DELETE', `/api/subjects/${id}`);
      setSubjects(prev => prev.filter(subject => subject.id !== id));
      setFlashcards(prev => prev.filter(flashcard => flashcard.subjectId !== id));
      setPlannerItems(prev => prev.filter(item => item.subjectId !== id));
      setStudySessions(prev => prev.filter(session => session.subjectId !== id));
      toast({
        title: "Subject deleted",
        description: "The subject has been deleted successfully."
      });
    } catch (error) {
      console.error('Error deleting subject:', error);
      setError('Failed to delete subject');
      // Still remove the subject from the UI to maintain consistency
      setSubjects(prev => prev.filter(subject => subject.id !== id));
    } finally {
      setIsLoading(false);
    }
  };

  // Flashcard functions
  const createFlashcard = async (flashcardData: Omit<Flashcard, 'id'>) => {
    try {
      setIsLoading(true);
      const response = await apiRequest('POST', '/api/flashcards', flashcardData);
      const newFlashcard = await response.json();
      setFlashcards(prev => [...prev, newFlashcard]);
      toast({
        title: "Flashcard created",
        description: "Your flashcard has been created successfully."
      });
    } catch (error) {
      console.error('Error creating flashcard:', error);
      setError('Failed to create flashcard');
      // Still add the flashcard to the UI to maintain consistency
      const newId = Math.max(0, ...flashcards.map(f => f.id)) + 1;
      const newFlashcard = { ...flashcardData, id: newId };
      setFlashcards(prev => [...prev, newFlashcard]);
    } finally {
      setIsLoading(false);
    }
  };

  const updateFlashcard = async (id: number, flashcardData: Omit<Flashcard, 'id'>) => {
    try {
      setIsLoading(true);
      const response = await apiRequest('PATCH', `/api/flashcards/${id}`, flashcardData);
      const updatedFlashcard = await response.json();
      setFlashcards(prev => prev.map(flashcard => 
        flashcard.id === id ? { ...flashcard, ...updatedFlashcard } : flashcard
      ));
      toast({
        title: "Flashcard updated",
        description: "Your flashcard has been updated successfully."
      });
    } catch (error) {
      console.error('Error updating flashcard:', error);
      setError('Failed to update flashcard');
      // Still update the flashcard in the UI to maintain consistency
      setFlashcards(prev => prev.map(flashcard => 
        flashcard.id === id ? { ...flashcard, ...flashcardData } : flashcard
      ));
    } finally {
      setIsLoading(false);
    }
  };

  const deleteFlashcard = async (id: number) => {
    try {
      setIsLoading(true);
      await apiRequest('DELETE', `/api/flashcards/${id}`);
      setFlashcards(prev => prev.filter(flashcard => flashcard.id !== id));
      toast({
        title: "Flashcard deleted",
        description: "The flashcard has been deleted successfully."
      });
    } catch (error) {
      console.error('Error deleting flashcard:', error);
      setError('Failed to delete flashcard');
      // Still remove the flashcard from the UI to maintain consistency
      setFlashcards(prev => prev.filter(flashcard => flashcard.id !== id));
    } finally {
      setIsLoading(false);
    }
  };

  // Planner functions
  const createPlannerItem = async (plannerItemData: Omit<PlannerItem, 'id'>) => {
    try {
      setIsLoading(true);
      // Serialize the date to ISO string and add user_id
      const serializedData = {
        ...plannerItemData,
        date: plannerItemData.date.toISOString(),
        userId: user?.id // Add the user ID from the current user
      };
      const response = await apiRequest('POST', '/api/planner', serializedData);
      const responseData = await response.json();
      
      // Convert the date string back to a Date object
      const newPlannerItem = {
        ...responseData,
        date: new Date(responseData.date)
      };
      
      setPlannerItems(prevItems => [...prevItems, newPlannerItem]);
      
      toast({
        title: "Task created",
        description: "The task has been created successfully."
      });
    } catch (error) {
      console.error('Error creating planner item:', error);
      setError('Failed to create planner item');
    } finally {
      setIsLoading(false);
    }
  };

  const updatePlannerItem = async (id: number, plannerItemData: Partial<Omit<PlannerItem, 'id' | 'date'>>) => {
    try {
      setIsLoading(true);
      // If date is being updated, serialize it
      const serializedData = {
        ...plannerItemData,
        date: plannerItemData.date ? plannerItemData.date.toISOString() : undefined
      };
      
      const response = await apiRequest('PATCH', `/api/planner/${id}`, serializedData);
      const updatedItem = await response.json();
      
      // Convert the date string back to a Date object if it exists
      const processedItem = {
        ...updatedItem,
        date: updatedItem.date ? new Date(updatedItem.date) : undefined
      };
      
      setPlannerItems(prevItems => 
        prevItems.map(item => 
          item.id === id ? { ...item, ...processedItem } : item
        )
      );
      
      toast({
        title: "Task updated",
        description: "The task has been updated successfully."
      });
    } catch (error) {
      console.error('Error updating planner item:', error);
      setError('Failed to update planner item');
    } finally {
      setIsLoading(false);
    }
  };

  const deletePlannerItem = async (id: number) => {
    try {
      setIsLoading(true);
      await apiRequest('DELETE', `/api/planner/${id}`);
      setPlannerItems(prev => prev.filter(item => item.id !== id));
      toast({
        title: "Task deleted",
        description: "The task has been deleted successfully."
      });
    } catch (error) {
      console.error('Error deleting planner item:', error);
      setError('Failed to delete planner item');
      // Still remove the item from the UI to maintain consistency
      setPlannerItems(prev => prev.filter(item => item.id !== id));
    } finally {
      setIsLoading(false);
    }
  };

  // Study session functions
  const recordStudySession = async (subjectId: number, duration: number, comments?: string) => {
    const sessionData = {
      subjectId,
      duration,
      date: getCurrentDate(),
      comments: comments || null,
      userId: user?.id || 1 // Add the user ID, default to 1 if not available
    };
    
    try {
      setIsLoading(true);
      const response = await apiRequest('POST', '/api/study-sessions', sessionData);
      const newSession = await response.json();
      
      setStudySessions(prev => [...prev, {
        ...newSession,
        date: new Date(newSession.date)
      }]);
      
      setSubjects(prev => prev.map(subject => 
        subject.id === subjectId
          ? { ...subject, totalStudyTime: subject.totalStudyTime + duration }
          : subject
      ));
      
      toast({
        title: "Study session recorded",
        description: `You studied for ${formatStudyTime(duration)}.`
      });
    } catch (error) {
      console.error('Error recording study session:', error);
      setError('Failed to record study session');
      // Still add the session to the UI to maintain consistency
      const newId = Math.max(0, ...studySessions.map(s => s.id)) + 1;
      setStudySessions(prev => [...prev, { 
        ...sessionData, 
        id: newId,
        date: new Date()
      }]);
      
      setSubjects(prev => prev.map(subject => 
        subject.id === subjectId
          ? { ...subject, totalStudyTime: subject.totalStudyTime + duration }
          : subject
      ));
      
      toast({
        title: "Study session recorded locally",
        description: `You studied for ${formatStudyTime(duration)}. The server couldn't be reached, but the session was saved locally.`
      });
    } finally {
      setIsLoading(false);
    }
  };

  const updateStudySession = async (id: number, sessionData: Partial<Omit<StudySession, 'id'>>) => {
    try {
      const currentSession = studySessions.find(session => session.id === id);
      if (!currentSession) {
        toast({
          title: "Error",
          description: "Study session not found",
          variant: "destructive"
        });
        return;
      }

      const serializedData: any = { ...sessionData };
      if (serializedData.date) {
        // Keep the full ISO timestamp
        serializedData.date = serializedData.date.toISOString();
      }
      
      const response = await apiRequest('PATCH', `/api/study-sessions/${id}`, serializedData);
      const updatedSession = await response.json();
      
      setStudySessions(prev => prev.map(session => 
        session.id === id ? { 
          ...session, 
          ...updatedSession,
          date: new Date(updatedSession.date) 
        } : session
      ));
      
      if (sessionData.duration && sessionData.duration !== currentSession.duration) {
        const durationDifference = sessionData.duration - currentSession.duration;
        setSubjects(prev => prev.map(subject => 
          subject.id === currentSession.subjectId
            ? { ...subject, totalStudyTime: subject.totalStudyTime + durationDifference }
            : subject
        ));
      }
      
      toast({
        title: "Study session updated",
        description: "Your study session has been updated successfully."
      });
    } catch (error) {
      console.error('Error updating study session:', error);
      setStudySessions(prev => prev.map(session => 
        session.id === id ? { ...session, ...sessionData } : session
      ));
    }
  };

  const deleteStudySession = async (id: number) => {
    try {
      const sessionToDelete = studySessions.find(session => session.id === id);
      if (!sessionToDelete) {
        toast({
          title: "Error",
          description: "Study session not found",
          variant: "destructive"
        });
        return;
      }
      
      await apiRequest('DELETE', `/api/study-sessions/${id}`);
      setStudySessions(prev => prev.filter(session => session.id !== id));
      setSubjects(prev => prev.map(subject => 
        subject.id === sessionToDelete.subjectId
          ? { ...subject, totalStudyTime: Math.max(0, subject.totalStudyTime - sessionToDelete.duration) }
          : subject
      ));
      
      toast({
        title: "Study session deleted",
        description: "The study session has been deleted successfully."
      });
    } catch (error) {
      console.error('Error deleting study session:', error);
      setStudySessions(prev => prev.filter(session => session.id !== id));
    }
  };

  // Utility functions
  const getTotalStudyTime = () => {
    return studySessions.reduce((total, session) => total + session.duration, 0);
  };

  const getTotalStudyTimeForToday = () => {
    const today = getCurrentDate().split('T')[0]; // Extract just the date part for comparison
    return studySessions.reduce((total, session) => {
      const sessionDate = session.date instanceof Date ? session.date : new Date(session.date);
      const sessionDateStr = sessionDate.toISOString().split('T')[0];
      return sessionDateStr === today ? total + session.duration : total;
    }, 0);
  };

  // FAB Actions
  const createTimer = () => setLocation('/study-time');
  const createStopwatch = () => setLocation('/study-time');
  const createCountdown = () => setLocation('/study-time');
  const createFlashcardFromFAB = () => setLocation('/flashbook');
  const createSubjectFromFAB = () => setLocation('/subjects');
  const createPlannerItemFromFAB = () => setLocation('/planner');

  const contextValue: StudyContextType = {
    user,
    updateUser,
    subjects,
    subjectsCount: subjects.length,
    createSubject,
    updateSubject,
    deleteSubject,
    flashcards,
    flashcardsCount: flashcards.length,
    createFlashcard,
    updateFlashcard,
    deleteFlashcard,
    plannerItems,
    plannerItemsCount: plannerItems.length,
    createPlannerItem,
    updatePlannerItem,
    deletePlannerItem,
    studySessions,
    recordStudySession,
    updateStudySession,
    deleteStudySession,
    getTotalStudyTime,
    getTotalStudyTimeForToday,
    getCurrentDate,
    appColor,
    setAppColor,
    isDarkMode,
    setIsDarkMode,
    createTimer,
    createStopwatch,
    createCountdown,
    createFlashcardFromFAB,
    createSubjectFromFAB,
    createPlannerItemFromFAB
  };

  return (
    <StudyContext.Provider value={contextValue}>
      {children}
    </StudyContext.Provider>
  );
};

// Hook for using the context
export const useStudyContext = () => {
  const context = useContext(StudyContext);
  if (context === undefined) {
    throw new Error('useStudyContext must be used within a StudyProvider');
  }
  return context;
};