import { useState, useEffect } from 'react';
import { Link } from 'wouter';
import { motion, AnimatePresence } from "framer-motion"
import { useStudyContext } from '@/context/StudyContext';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  format,
  differenceInSeconds,
  isToday,
  isTomorrow,
  isPast,
  subDays,
  isSameDay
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
  BarChart4,
  PieChart,
  Flame,
  Target,
  TrendingUp,
  Rocket
} from 'lucide-react';
import { formatStudyTime } from '@/lib/utils';
import { Progress } from '@/components/ui/progress';
import { Bar, Pie } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
} from 'chart.js';

// Register ChartJS components
ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
);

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
  const [countdowns, setCountdowns] = useState({});
  const [studyStreak, setStudyStreak] = useState(0);
  const [dailyGoalSeconds, setDailyGoalSeconds] = useState(getDailyGoalSeconds());
  const [currentTaskIndex, setCurrentTaskIndex] = useState(0);
  const [isHoveringTask, setIsHoveringTask] = useState(false);

  const {
    subjects,
    flashcards,
    plannerItems,
    studySessions,
    getTotalStudyTime,
    getTotalStudyTimeForToday,
    updatePlannerItem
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
    .sort((a, b) => new Date(a.date) - new Date(b.date));

  const todayTasks = plannerItems.filter(task => isToday(new Date(task.date)));
  const tomorrowTasks = plannerItems.filter(task => isTomorrow(new Date(task.date)));
  const pastTasks = plannerItems.filter(task => isPast(new Date(task.date)) && !isToday(new Date(task.date)));

  // Get last 7 days
  const last7Days = Array.from({ length: 7 }, (_, i) => {
    const date = new Date();
    date.setDate(date.getDate() - (6 - i)); // Get dates from today to 6 days ago
    return date;
  });

  // Prepare daily data
  const dailyData = last7Days.map(date => {
    const sessionsForDay = studySessions.filter(session =>
      isSameDay(new Date(session.date), date)
    );
    return {
      date: format(date, 'EEE'),
      fullDate: format(date, 'MMM d'),
      duration: sessionsForDay.reduce((sum, session) => sum + session.duration, 0) / 60, // Convert to minutes
    };
  });

  // Prepare subject data with enhanced color handling
  const subjectData = subjects.map((subject, index) => {
    const totalDuration = studySessions
      .filter(session => session.subjectId === subject.id)
      .reduce((sum, session) => sum + session.duration, 0) / 60; // Convert to minutes

    // Vibrant color palette with good contrast
    const defaultColors = [
      '#3b82f6', // blue-500
      '#ef4444', // red-500
      '#10b981', // green-500
      '#f59e0b', // yellow-500
      '#8b5cf6', // purple-500
      '#ec4899', // pink-500
      '#14b8a6', // teal-500
      '#f97316', // orange-500
      '#64748b', // slate-500
      '#84cc16', // lime-500
    ];

    return {
      subject: subject.name,
      duration: totalDuration,
      color: subject.color || defaultColors[index % defaultColors.length]
    };
  }).filter(subject => subject.duration > 0); // Only show subjects with study time

  const dailyChartData = {
    labels: dailyData.map(d => d.date),
    datasets: [{
      label: 'Study Duration (minutes)',
      data: dailyData.map(d => d.duration),
      backgroundColor: 'rgba(99, 102, 241, 0.7)',
      borderColor: 'rgb(99, 102, 241)',
      borderWidth: 2,
      borderRadius: 6,
      hoverBackgroundColor: 'rgba(79, 70, 229, 0.9)',
    }],
  };

  const subjectChartData = {
    labels: subjectData.map(d => d.subject),
    datasets: [{
      label: 'Study Time (minutes)',
      data: subjectData.map(d => d.duration),
      backgroundColor: subjectData.map(d => `${d.color}80`), // 50% opacity
      borderColor: subjectData.map(d => d.color),
      borderWidth: 2,
      hoverBackgroundColor: subjectData.map(d => d.color),
      hoverBorderWidth: 3,
    }],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom',
        labels: {
          usePointStyle: true,
          pointStyle: 'circle',
          padding: 20,
          color: '#64748b',
          font: {
            size: 10
          }
        }
      },
      tooltip: {
        callbacks: {
          label: function (context) {
            const label = context.label || '';
            const value = context.raw as number;
            const total = context.dataset.data.reduce((a: number, b: number) => a + b, 0);
            const percentage = Math.round((value / total) * 100);
            return `${label}: ${value.toFixed(1)} mins (${percentage}%)`;
          }
        }
      }
    },
    scales: {

      y: {
        beginAtZero: true,
        title: {
          display: true,
          text: 'Minutes',
          color: '#64748b',
        },
        grid: {
          color: 'rgba(100, 116, 139, 0.1)',
        },
        ticks: {
          color: '#64748b',
        }
      },
      x: {
        grid: {
          display: false,
        },
        ticks: {
          color: '#64748b',
        }
      }
    },
  };

  useEffect(() => {
    const timer = setInterval(() => {
      const now = new Date();
      setCurrentTime(now);

      // Update countdowns for all upcoming tasks
      const newCountdowns = {};
      upcomingTasks.forEach(task => {
        const taskDate = new Date(task.date);
        const diff = differenceInSeconds(taskDate, now);

        if (diff > 0) {
          const days = Math.floor(diff / (24 * 60 * 60));
          const hours = Math.floor((diff % (24 * 60 * 60)) / (60 * 60));
          const minutes = Math.floor((diff % (60 * 60)) / 60);
          const seconds = diff % 60;
          newCountdowns[task.id] = `${days > 0 ? `${days}d ` : ''}${hours}h ${minutes}m ${seconds}s`;
        } else {
          newCountdowns[task.id] = 'Due now!';
        }
      });
      setCountdowns(newCountdowns);
    }, 1000);

    return () => clearInterval(timer);
  }, [upcomingTasks]);

  // Auto-rotate tasks in the slider every 5 seconds
  useEffect(() => {
    if (upcomingTasks.length > 1 && !isHoveringTask) {
      const interval = setInterval(() => {
        setCurrentTaskIndex(prev => (prev + 1) % upcomingTasks.length);
      }, 5000);
      return () => clearInterval(interval);
    }
  }, [upcomingTasks.length, isHoveringTask]);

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
    <div className="p-4 md:p-6 max-w-7xl mx-auto space-y-6">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <motion.h1
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="text-3xl md:text-4xl font-extrabold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent"
          >
            Welcome to Study Mania
          </motion.h1>
          <p className="text-slate-600 dark:text-slate-400 text-sm md:text-base">
            {format(currentTime, 'EEEE, MMMM d, yyyy • hh:mm:ss a')}
          </p>
        </div>
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2, duration: 0.5 }}
          className="flex flex-col items-end p-4 rounded-xl shadow-sm bg-gradient-to-br from-white to-slate-50 dark:from-zinc-900 dark:to-zinc-800 border border-slate-200 dark:border-zinc-700 transition-colors duration-300"
        >
          <div className="text-lg md:text-xl font-bold mb-1 text-indigo-600 dark:text-indigo-400">
            Total Study Time: {formattedTotalStudyTime}
          </div>
          <div className="text-xs md:text-sm font-medium text-slate-600 dark:text-zinc-300 flex items-center">
            <Clock className="h-4 w-4 mr-1 text-slate-500 dark:text-zinc-400" />
            Today: {formattedTodayStudyTime}
          </div>
        </motion.div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Daily Goal Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <Card className="h-full border-indigo-100 dark:border-indigo-900/50 bg-indigo-50/50 dark:bg-indigo-900/10 hover:shadow-md transition-shadow">
            <CardHeader className="pb-2">
              <CardTitle className="text-indigo-600 dark:text-indigo-400 text-lg flex items-center gap-2">
                <Target className="h-5 w-5" /> Daily Goal
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex justify-between items-baseline">
                  <p className="text-2xl font-bold text-slate-800 dark:text-white">
                    {Math.round((todayStudyTime / dailyGoalSeconds) * 100)}%
                  </p>
                  <p className="text-sm text-slate-500 dark:text-slate-400">
                    {formattedTodayStudyTime} / {formatStudyTime(dailyGoalSeconds)}
                  </p>
                </div>
                <Progress
                  value={(todayStudyTime / dailyGoalSeconds) * 100}
                  className={`h-2 ${todayStudyTime >= dailyGoalSeconds ? 'bg-green-500' : 'bg-indigo-300'}`}
                />
                {todayStudyTime >= dailyGoalSeconds ? (
                  <p className="text-xs font-medium text-green-600 dark:text-green-400 flex items-center gap-1">
                    <CheckCircle className="h-4 w-4" /> Goal achieved!
                  </p>
                ) : (
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {formatStudyTime(dailyGoalSeconds - todayStudyTime)} remaining
                  </p>
                )}
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Study Streak Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <Card className="h-full border-orange-100 dark:border-orange-900/50 bg-orange-50/50 dark:bg-orange-900/10 hover:shadow-md transition-shadow">
            <CardHeader className="pb-2">
              <CardTitle className="text-orange-600 dark:text-orange-400 text-lg flex items-center gap-2">
                <Flame className="h-5 w-5" /> Study Streak
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex items-baseline gap-2">
                  <span className="text-3xl font-bold text-slate-800 dark:text-white">{studyStreak}</span>
                  <span className="text-slate-600 dark:text-slate-300">days</span>
                  {studyStreak > 0 && <span className="text-xl">🔥</span>}
                </div>
                <div className="flex gap-1">
                  {[...Array(7)].map((_, i) => (
                    <div
                      key={i}
                      className={`h-2 flex-1 rounded-full ${i < (studyStreak % 7) ? 'bg-orange-500' : 'bg-orange-200 dark:bg-orange-700/50'
                        }`}
                    />
                  ))}
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300">
                  {studyStreak > 0
                    ? `Keep going! You're on a ${studyStreak}-day streak!`
                    : "Start your streak by completing today's goal!"}
                </p>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Tasks Progress Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <Card className="h-full border-blue-100 dark:border-blue-900/50 bg-blue-50/50 dark:bg-blue-900/10 hover:shadow-md transition-shadow">
            <CardHeader className="pb-2">
              <CardTitle className="text-blue-600 dark:text-blue-400 text-lg flex items-center gap-2">
                <CheckCircle className="h-5 w-5" /> Tasks Progress
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex justify-between items-baseline">
                  <p className="text-2xl font-bold text-slate-800 dark:text-white">
                    {completedTasksCount}/{totalTasksCount}
                  </p>
                  <p className="text-sm text-slate-500 dark:text-slate-400">
                    {Math.round(tasksProgress)}% complete
                  </p>
                </div>
                <Progress
                  value={tasksProgress}
                  className="h-2 bg-blue-300 dark:bg-blue-700"
                />
                <div className="flex justify-between text-xs">
                  <span className="text-blue-600 dark:text-blue-400">{completedTasksCount} done</span>
                  <span className="text-slate-500 dark:text-slate-400">{pendingTasksCount} remaining</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Flashcard Stats Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <Card className="h-full border-purple-100 dark:border-purple-900/50 bg-purple-50/50 dark:bg-purple-900/10 hover:shadow-md transition-shadow">
            <CardHeader className="pb-2">
              <CardTitle className="text-purple-600 dark:text-purple-400 text-lg flex items-center gap-2">
                <FileText className="h-5 w-5" /> Flashcards
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <p className="text-2xl font-bold text-slate-800 dark:text-white">
                  {flashcards.length}
                </p>
                <p className="text-sm text-slate-600 dark:text-slate-300">
                  {subjects.length} subjects
                </p>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" className="text-xs h-7" asChild>
                    <Link href="/flashbook?new=true">
                      Create New
                    </Link>
                  </Button>
                  <Button variant="outline" size="sm" className="text-xs h-7" asChild>
                    <Link href="/flashbook">
                      View All
                    </Link>
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Weekly Study Time Chart */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
        >
          <Card className="h-full hover:shadow-lg transition-shadow border-slate-100 dark:border-zinc-700">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-indigo-600" /> Weekly Study Time
              </CardTitle>
            </CardHeader>
            <CardContent className="h-64">
              <Bar
                data={dailyChartData}
                options={chartOptions}
              />
            </CardContent>
          </Card>
        </motion.div>

        {/* Subject Distribution Chart */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.3 }}
        >
          <Card className="h-full hover:shadow-lg transition-shadow border-slate-100 dark:border-zinc-700">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <PieChart className="h-5 w-5 text-purple-600" /> Subject Distribution
              </CardTitle>
            </CardHeader>
            <CardContent className="h-64">
              {subjectData.length > 0 ? (
                <Pie
                  data={subjectChartData}
                  options={chartOptions}
                />
              ) : (
                <div className="h-full flex items-center justify-center text-slate-400">
                  No study data available for subjects
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Upcoming Tasks Section */}
      {upcomingTasks.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <Card className="border-indigo-100 dark:border-indigo-900/50 bg-indigo-50/30 dark:bg-indigo-900/10 shadow-sm hover:shadow-md transition-shadow">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Rocket className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
                Upcoming Tasks
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div
                className="relative h-48"
                onMouseEnter={() => setIsHoveringTask(true)}
                onMouseLeave={() => setIsHoveringTask(false)}
              >
                <AnimatePresence mode="wait">
                  <motion.div
                    key={currentTaskIndex}
                    initial={{ opacity: 0, x: 50 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -50 }}
                    transition={{ duration: 0.3 }}
                    className="absolute inset-0 p-4"
                  >
                    <div className="flex flex-col gap-4 p-4 rounded-lg bg-white dark:bg-zinc-800 shadow-sm h-full border border-slate-200 dark:border-zinc-700">
                      <div className="flex justify-between items-center">
                        <h3 className="text-lg font-semibold text-slate-800 dark:text-white">
                          {upcomingTasks[currentTaskIndex].title}
                        </h3>
                        <div className="flex items-center gap-2">
                          <Calendar className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
                          <span className="text-sm text-slate-600 dark:text-slate-300">
                            {format(new Date(upcomingTasks[currentTaskIndex].date), 'MMM d, h:mm a')}
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Timer className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
                        <span className="text-lg font-bold text-indigo-600 dark:text-indigo-400">
                          {countdowns[upcomingTasks[currentTaskIndex].id] || 'Calculating...'}
                        </span>
                      </div>
                      <div className="text-sm text-slate-600 dark:text-slate-300 flex-grow">
                        {upcomingTasks[currentTaskIndex].description || 'No description provided'}
                      </div>
                      <div className="flex gap-2 mt-auto self-end">
                        {/* <Button 
                          variant="outline" 
                          size="sm" 
                          className="w-fit"
                          onClick={() => {
                            const taskId = upcomingTasks[currentTaskIndex].id;
                            updatePlannerItem(taskId, { isCompleted: true });
                          }}
                        >
                          Mark Complete
                        </Button> */}
                        <Button
                          variant="outline" 
                          size="sm"
                          className="w-60 h-8 p-0 rounded-full bg-green-500 hover:bg-green-600 text-white"
                          onClick={() => {
                            const taskId = upcomingTasks[currentTaskIndex].id;
                            updatePlannerItem(taskId, { isCompleted: true });
                          }}
                        >
                          ✓ Marks Completed
                        </Button>
                      </div>
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>
              <div className="flex justify-center mt-4 gap-2">
                {upcomingTasks.map((_, index) => (
                  <motion.button
                    key={index}
                    whileHover={{ scale: 1.2 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={() => setCurrentTaskIndex(index)}
                    className={`w-3 h-3 rounded-full transition-colors ${index === currentTaskIndex
                        ? 'bg-indigo-600 w-6'
                        : 'bg-slate-300 hover:bg-slate-400 dark:bg-zinc-600 dark:hover:bg-zinc-500'
                      }`}
                    aria-label={`Go to task ${index + 1}`}
                  />
                ))}
              </div>
            </CardContent>
          </Card>
        </motion.div>
      )}

      {/* Bottom Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Recent Activity */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
        >
          <Card className="h-full hover:shadow-lg transition-shadow border-slate-100 dark:border-zinc-700">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <Activity className="h-5 w-5 text-blue-600" /> Recent Activity
              </CardTitle>
              <Button variant="ghost" size="sm" asChild>
                <Link href="/planner">
                  View All
                </Link>
              </Button>
            </CardHeader>
            <CardContent className="max-h-[300px] overflow-y-auto space-y-6">
              {plannerItems.length === 0 ? (
                <div className="h-32 flex items-center justify-center text-slate-400">
                  No recent activity to display
                </div>
              ) : (
                [
                  { label: 'Today', color: 'blue', items: todayTasks },
                  { label: 'Tomorrow', color: 'purple', items: tomorrowTasks },
                  { label: 'Past Due', color: 'red', items: pastTasks }
                ].map(({ label, color, items }) => (
                  items.length > 0 && (
                    <div key={label}>
                      <h4 className={`text-md font-semibold mb-2 text-${color}-600`}>{label}</h4>
                      {items.map(task => (
                        <motion.div
                          key={task.id}
                          whileHover={{ x: 5 }}
                          className="flex items-start group hover:bg-slate-50 dark:hover:bg-zinc-800 p-2 rounded-lg transition-colors"
                        >
                          <div className={`w-2 h-2 mt-2 rounded-full bg-${color}-500 mr-3`}></div>
                          <div className="flex-1">
                            <p className="font-medium text-sm text-slate-800 dark:text-slate-200">{task.title}</p>
                            <p className="text-xs text-slate-500 dark:text-slate-400">
                              {format(new Date(task.date), 'MMM d, h:mm a')}
                            </p>
                          </div>
                          {task.isCompleted ? (
                            <CheckCircle className="h-5 w-5 text-green-600 dark:text-green-400" />
                          ) : (
                            <ChevronRight className="h-5 w-5 text-slate-400 opacity-0 group-hover:opacity-100 transition-opacity" />
                          )}
                        </motion.div>
                      ))}
                    </div>
                  )
                ))
              )}
            </CardContent>
          </Card>
        </motion.div>

        {/* Quick Actions */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
        >
          <Card className="h-full hover:shadow-lg transition-shadow border-slate-100 dark:border-zinc-700">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart4 className="h-5 w-5 text-fuchsia-600" /> Quick Actions
              </CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-2 gap-4">
              {[{
                href: '/study-time',
                icon: <Clock className="h-6 w-6 mb-2 text-indigo-600" />,
                label: 'Study Timer',
                bg: 'hover:bg-indigo-50 hover:text-indigo-600 dark:hover:bg-indigo-900/20'
              }, {
                href: '/subjects',
                icon: <BookOpen className="h-6 w-6 mb-2 text-green-600" />,
                label: 'Add Subject',
                bg: 'hover:bg-green-50 hover:text-green-600 dark:hover:bg-green-900/20'
              }, {
                href: '/flashbook',
                icon: <FileText className="h-6 w-6 mb-2 text-yellow-600" />,
                label: 'Add Flashcard',
                bg: 'hover:bg-yellow-50 hover:text-yellow-600 dark:hover:bg-yellow-900/20'
              }, {
                href: '/planner',
                icon: <Calendar className="h-6 w-6 mb-2 text-purple-600" />,
                label: 'Add Task',
                bg: 'hover:bg-purple-50 hover:text-purple-600 dark:hover:bg-purple-900/20'
              }].map(({ href, icon, label, bg }) => (
                <motion.div
                  key={label}
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <Button
                    asChild
                    variant="outline"
                    className={`h-24 flex flex-col justify-center items-center ${bg} transition-colors border-slate-200 dark:border-zinc-700`}
                  >
                    <Link href={href}>
                      {icon}
                      <span>{label}</span>
                    </Link>
                  </Button>
                </motion.div>
              ))}
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Footer */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.8 }}
        className="text-center text-sm text-muted-foreground pt-8 border-t border-border"
      >
        Developed by Ayush Anupam © {new Date().getFullYear()}
      </motion.div>
    </div>
  );
};

export default Dashboard;