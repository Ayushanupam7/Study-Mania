import { useState, useEffect } from 'react';
import { Link } from 'wouter';
import { useStudyContext } from '@/context/StudyContext';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  format,
  differenceInSeconds,
  isToday,
  isTomorrow,
  isPast
} from 'date-fns';
import {
  Clock,
  BookOpen,
  FileText,
  Calendar,
  Timer,
  ChevronRight,
  Activity,
  CheckCircle,
  BarChart4
} from 'lucide-react';
import { formatStudyTime } from '@/lib/utils';
import { Progress } from '@/components/ui/progress';

const DAILY_GOAL_SECONDS = 2 * 60 * 60; // 2 hours

// Update the DAILY_GOAL_SECONDS to be dynamic
const getDailyGoalSeconds = () => {
  const savedGoal = localStorage.getItem('dailyGoalHours');
  return (savedGoal ? parseFloat(savedGoal) : 2) * 60 * 60;
};

const calculateStreak = (plannerItems, todayStudyTime) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  // Get daily goal from localStorage
  const dailyGoalSeconds = getDailyGoalSeconds();
  
  // Check if today's goal is completed
  const isTodayGoalCompleted = todayStudyTime >= dailyGoalSeconds;

  // Get completed items and sort by date
  const dates = plannerItems
    .filter(item => item.isCompleted)
    .map(item => {
      const date = new Date(item.date);
      date.setHours(0, 0, 0, 0);
      return date;
    })
    .sort((a, b) => b.getTime() - a.getTime()); // Sort descending

  if (dates.length === 0 && !isTodayGoalCompleted) return 0;

  let streak = isTodayGoalCompleted ? 1 : 0;
  let currentDate = today;

  // If today's goal is not completed, start checking from yesterday
  if (!isTodayGoalCompleted) {
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    currentDate = yesterday;
  }

  // Count consecutive days
  for (let i = 0; i < dates.length; i++) {
    const expectedDate = new Date(currentDate);
    expectedDate.setDate(expectedDate.getDate() - i);
    
    if (dates.some(date => date.getTime() === expectedDate.getTime())) {
      streak++;
    } else {
      break;
    }
  }

  return streak;
};

const Dashboard = () => {
  const [currentTime, setCurrentTime] = useState(new Date());
  const [countdown, setCountdown] = useState('');
  const [studyStreak, setStudyStreak] = useState(0);
  const [dailyGoalSeconds, setDailyGoalSeconds] = useState(getDailyGoalSeconds());

  const {
    subjects,
    flashcards,
    plannerItems,
    getTotalStudyTime,
    getTotalStudyTimeForToday
  } = useStudyContext();

  const totalStudyTime = getTotalStudyTime();
  const formattedTotalStudyTime = formatStudyTime(totalStudyTime);

  const todayStudyTime = getTotalStudyTimeForToday();
  const formattedTodayStudyTime = formatStudyTime(todayStudyTime);

  const completedTasks = plannerItems.filter(task => task.isCompleted);
  const pendingTasks = plannerItems.filter(task => !task.isCompleted);

  const totalTasksCount = plannerItems.length;
  const completedTasksCount = completedTasks.length;
  const pendingTasksCount = pendingTasks.length;

  const tasksProgress = totalTasksCount > 0 ? (completedTasksCount / totalTasksCount) * 100 : 0;

  const upcomingTasks = plannerItems
    .filter(item => !item.isCompleted && new Date(item.date) > new Date())
    .sort((a, b) => new Date(a.date) - new Date(b.date))
    .slice(0, 3);

  const todayTasks = plannerItems.filter(task => isToday(new Date(task.date)));
  const tomorrowTasks = plannerItems.filter(task => isTomorrow(new Date(task.date)));
  const pastTasks = plannerItems.filter(task => isPast(new Date(task.date)) && !isToday(new Date(task.date)));

  useEffect(() => {
    const timer = setInterval(() => {
      const now = new Date();
      setCurrentTime(now);

      if (upcomingTasks.length > 0) {
        const nearestTask = upcomingTasks[0];
        const taskDate = new Date(nearestTask.date);
        const diff = differenceInSeconds(taskDate, now);

        if (diff > 0) {
          const days = Math.floor(diff / (24 * 60 * 60));
          const hours = Math.floor((diff % (24 * 60 * 60)) / (60 * 60));
          const minutes = Math.floor((diff % (60 * 60)) / 60);
          const seconds = diff % 60;
          setCountdown(`${days}d ${hours}h ${minutes}m ${seconds}s`);
        } else {
          setCountdown('Task due!');
        }
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [upcomingTasks]);

  // Update the useEffect that calculates streak
  useEffect(() => {
    const streak = calculateStreak(plannerItems, todayStudyTime);
    setStudyStreak(streak);
  }, [plannerItems, todayStudyTime]);

  // Add effect to update daily goal when localStorage changes
  useEffect(() => {
    const handleStorageChange = () => {
      setDailyGoalSeconds(getDailyGoalSeconds());
    };

    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h1 className="text-4xl font-extrabold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            Welcome to Study Mania 
          </h1>
          <p className="text-slate-600 text-lg">
            {format(currentTime, 'EEEE, MMMM d, yyyy • hh:mm:ss a')}
          </p>
        </div>
        <div className="flex flex-col items-end p-5 rounded-2xl shadow-md bg-gradient-to-br from-white to-slate-100 dark:from-zinc-900 dark:to-zinc-800 border border-slate-200 dark:border-zinc-700 transition-colors duration-300">
  <div className="text-xl font-bold mb-1 text-blue-600 dark:text-blue-400">
    Total Study Time: {formattedTotalStudyTime}
  </div>
  <div className="text-sm font-medium text-slate-600 dark:text-zinc-300 flex items-center">
    <Clock className="h-4 w-4 mr-1 text-slate-500 dark:text-zinc-400" />
    Today: {formattedTodayStudyTime}
  </div>
</div>

      </div>

      {/* Daily Goal Progress and Streak Cards - Moved here */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
      <Card className="bg-gradient-to-br from-green-50 to-white dark:from-green-900 dark:to-slate-800 shadow-sm hover:shadow-md transition-shadow">
  <CardHeader className="pb-2">
    <CardTitle className="text-green-600 dark:text-green-400 text-lg flex items-center gap-2">
      <Clock className="h-5 w-5" /> Daily Goal Progress
    </CardTitle>
  </CardHeader>
  <CardContent>
    <div className="space-y-4">
      <div className="flex justify-between items-baseline">
        <p className="text-2xl font-bold text-slate-800 dark:text-white">
          {formattedTodayStudyTime}
        </p>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Goal: {formatStudyTime(dailyGoalSeconds)}
        </p>
      </div>
      <div className="space-y-2">
        <Progress 
          value={(todayStudyTime / dailyGoalSeconds) * 100} 
          className={`h-2 ${todayStudyTime >= dailyGoalSeconds ? 'bg-green-200' : 'bg-green-100'}`}
        />
        <div className="flex justify-between items-center">
          <p className="text-xs text-slate-600 dark:text-slate-300">
            {Math.round((todayStudyTime / dailyGoalSeconds) * 100)}% completed
          </p>
          {todayStudyTime >= dailyGoalSeconds ? (
            <span className="text-green-600 dark:text-green-400 text-xs font-medium flex items-center gap-1">
              <CheckCircle className="h-4 w-4" /> Goal Completed!
            </span>
          ) : (
            <span className="text-xs text-slate-600 dark:text-slate-300">
              {formatStudyTime(dailyGoalSeconds - todayStudyTime)} remaining
            </span>
          )}
        </div>
      </div>
    </div>
  </CardContent>
</Card>

<Card className="bg-gradient-to-br from-orange-50 to-white dark:from-orange-900 dark:to-slate-800 shadow-sm hover:shadow-md transition-shadow">
  <CardHeader className="pb-2">
    <CardTitle className="text-orange-600 dark:text-orange-400 text-lg flex items-center gap-2">
      <Activity className="h-5 w-5" /> Study Streak
    </CardTitle>
  </CardHeader>
  <CardContent>
    <div className="space-y-4">
      <div className="flex items-baseline gap-2">
        <span className="text-3xl font-bold text-slate-800 dark:text-white">{studyStreak}</span>
        <span className="text-slate-600 dark:text-slate-300">days</span>
        {studyStreak > 0 && <span className="text-xl">🔥</span>}
      </div>
      <div className="flex gap-1">
        {[...Array(7)].map((_, i) => (
          <div
            key={i}
            className={`h-2 flex-1 rounded-full ${
              i < (studyStreak % 7) ? 'bg-orange-400' : 'bg-orange-100 dark:bg-orange-700'
            }`}
          />
        ))}
      </div>
      <p className="text-sm text-slate-600 dark:text-slate-300">
        {studyStreak > 0 
          ? `Keep going! You're on a ${studyStreak}-day streak!` 
          : "Start your streak by completing today's goal!"}
      </p>
    </div>
  </CardContent>
</Card>

      </div>
      
      {/* Upcoming Tasks Card */}
      {upcomingTasks.length > 0 && (
        <Card className="mb-8 bg-gradient-to-r from-blue-100 to-purple-100 border-none">
          <CardContent className="pt-6">
            <div className="flex flex-col gap-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-semibold">Next Task: {upcomingTasks[0].title}</h3>
                  <p className="text-slate-600">{format(new Date(upcomingTasks[0].date), 'MMM d, h:mm a')}</p>
                </div>
                <div className="flex items-center gap-2">
                  <Timer className="h-5 w-5 text-blue-600" />
                  <span className="text-lg font-bold text-blue-600">{countdown}</span>
                </div>
              </div>
              <Progress value={tasksProgress} className="h-2" />
              <div className="mt-2 text-sm text-slate-600 flex justify-between">
                <span className="font-medium text-green-600">{completedTasksCount} Completed</span>
                <span className="font-medium text-yellow-600">{pendingTasksCount} Pending</span>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        {[{
          label: 'Subjects',
          count: subjects.length,
          description: subjects.length === 0 ? 'No subjects added yet' : 'Active subjects',
          icon: <BookOpen className="h-4 w-4 text-blue-600" />,
          progress: (subjects.length / 10) * 100
        }, {
          label: 'Flashcards',
          count: flashcards.length,
          description: flashcards.length === 0 ? 'No flashcards created yet' : 'Cards to review',
          icon: <FileText className="h-4 w-4 text-green-600" />,
          progress: (flashcards.length / 50) * 100
        }, {
          label: 'Upcoming Tasks',
          count: totalTasksCount,
          description: totalTasksCount === 0 ? 'No tasks planned' : 'Tasks to complete',
          icon: <Calendar className="h-4 w-4 text-purple-600" />,
          progress: tasksProgress
        }].map(({ label, count, description, icon, progress }) => (
          <Card key={label} className="transform transition-all hover:scale-105">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">{label}</CardTitle>
              {icon}
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{count}</div>
              <p className="text-sm text-slate-600">{description}</p>
              <Progress value={progress} className="h-1 mt-2" />
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <Card className="hover:shadow-lg transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Activity className="h-5 w-5 text-blue-600" /> Recent Activity
            </CardTitle>
          </CardHeader>
          <CardContent className="max-h-[300px] overflow-y-auto space-y-6">
            {plannerItems.length === 0 ? (
              <p className="text-slate-500 text-sm">No recent activity to display</p>
            ) : (
              [
                { label: 'Today', color: 'blue', items: todayTasks },
                { label: 'Tomorrow', color: 'purple', items: tomorrowTasks },
                { label: 'Past', color: 'red', items: pastTasks }
              ].map(({ label, color, items }) => (
                items.length > 0 && (
                  <div key={label}>
                    <h4 className={`text-md font-semibold mb-2 text-${color}-600`}>{label}</h4>
                    {items.map(task => (
                      <div key={task.id} className="flex items-start group hover:bg-slate-50 p-2 rounded-lg transition-colors">
                        <div className={`w-2 h-2 mt-2 rounded-full bg-${color}-500 mr-3`}></div>
                        <div className="flex-1">
                          <p className="font-medium text-sm">{task.title}</p>
                          <p className="text-xs text-slate-500">{format(new Date(task.date), 'MMM d, h:mm a')}</p>
                        </div>
                        {task.isCompleted && <CheckCircle className="h-5 w-5 text-green-600" />}
                        <ChevronRight className="h-5 w-5 text-slate-400 opacity-0 group-hover:opacity-100 transition-opacity" />
                      </div>
                    ))}
                  </div>
                )
              ))
            )}
          </CardContent>
        </Card>

        {/* Replace the duplicate cards with just the Quick Actions card */}
        <Card className="hover:shadow-lg transition-shadow">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart4 className="h-5 w-5 text-fuchsia-600" /> Quick Actions
            </CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-2 gap-4">
            {[{
              href: '/study-time',
              icon: <Clock className="h-6 w-6 mb-2" />,
              label: 'Study Timer',
              bg: 'hover:bg-blue-50 hover:text-blue-600'
            }, {
              href: '/subjects',
              icon: <BookOpen className="h-6 w-6 mb-2" />,
              label: 'Add Subject',
              bg: 'hover:bg-green-50 hover:text-green-600'
            }, {
              href: '/flashbook',
              icon: <FileText className="h-6 w-6 mb-2" />,
              label: 'Add Flashcard',
              bg: 'hover:bg-yellow-50 hover:text-yellow-600'
            }, {
              href: '/planner',
              icon: <Calendar className="h-6 w-6 mb-2" />,
              label: 'Add Task',
              bg: 'hover:bg-purple-50 hover:text-purple-600'
            }].map(({ href, icon, label, bg }) => (
              <Button asChild variant="outline" className={`h-24 flex flex-col justify-center items-center ${bg} transition-colors`} key={label}>
                <Link href={href}>
                  {icon}
                  <span>{label}</span>
                </Link>
              </Button>
            ))}
          </CardContent>
        </Card>
        
      </div>
      {/* Footer */}
      <div className="text-center text-sm text-muted-foreground pt-8 border-t border-border">
        Developed by Ayush Anupam © {new Date().getFullYear()}
      </div>
    </div>
    
  );
};

export default Dashboard;
