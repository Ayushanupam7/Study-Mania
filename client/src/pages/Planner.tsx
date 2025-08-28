import { useState } from "react";
import { useStudyContext } from "@/context/StudyContext";
import { Button } from "@/components/ui/button";
import {
  Plus,
  Calendar as CalendarIcon,
  Clock,
  BookOpen,
  Check,
  Timer,
  AlertCircle,
} from "lucide-react";
import { format, startOfWeek, addDays, isSameDay, isToday, isAfter } from "date-fns";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import PlannerItem from "@/components/ui/PlannerItem";

const Planner = () => {
  const {
    plannerItems,
    subjects,
    createPlannerItem,
    recordStudySession,
    studySessions,
  } = useStudyContext();

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isSessionDialogOpen, setIsSessionDialogOpen] = useState(false);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [isCalendarOpen, setIsCalendarOpen] = useState(false);
  const [viewMode, setViewMode] = useState<"week" | "list">("week");
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    date: new Date(),
    isCompleted: false,
    subjectId: null as number | null,
  });

  const [sessionData, setSessionData] = useState({
    subjectId: subjects.length > 0 ? subjects[0].id : 1,
    duration: 30,
    comments: "",
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createPlannerItem(formData);
    setFormData({
      title: "",
      description: "",
      date: new Date(),
      isCompleted: false,
      subjectId: null,
    });
    setIsDialogOpen(false);
  };

  // Calculate the start of the week
  const weekStart = startOfWeek(currentDate, { weekStartsOn: 0 });

  // Group tasks by day of the week
  const tasksByDay: Record<string, typeof plannerItems> = {};

  // Initialize days of the week
  for (let i = 0; i < 7; i++) {
    const day = addDays(weekStart, i);
    const dayStr = format(day, "yyyy-MM-dd");
    tasksByDay[dayStr] = [];
  }

  // Populate tasks for each day
  plannerItems.forEach((item) => {
    try {
      // Handle invalid date values gracefully
      let itemDate: Date;

      if (item.date === null || item.date === undefined) {
        console.warn("Found item with null/undefined date:", item);
        itemDate = new Date(); // Default to today if date is invalid
      } else {
        itemDate = new Date(item.date);

        // Check if date is valid
        if (isNaN(itemDate.getTime())) {
          console.warn("Invalid date format encountered:", item.date);
          itemDate = new Date(); // Default to today if date is invalid
        }
      }

      const dayStr = format(itemDate, "yyyy-MM-dd");

      if (viewMode === "week") {
        // Only include tasks from current week
        const itemWeekStart = startOfWeek(itemDate, { weekStartsOn: 0 });
        const currentWeekStart = startOfWeek(currentDate, { weekStartsOn: 0 });

        if (
          format(itemWeekStart, "yyyy-MM-dd") ===
          format(currentWeekStart, "yyyy-MM-dd")
        ) {
          if (!tasksByDay[dayStr]) {
            tasksByDay[dayStr] = [];
          }
          tasksByDay[dayStr].push(item);
        }
      } else {
        // In list view, show all tasks sorted by date
        if (!tasksByDay[dayStr]) {
          tasksByDay[dayStr] = [];
        }
        tasksByDay[dayStr].push(item);
      }
    } catch (error) {
      console.error("Error processing planner item:", item, error);
    }
  });

  // Get upcoming tasks (not completed and due in the future)
  const upcomingTasks = plannerItems
    .filter(item => !item.isCompleted)
    .filter(item => {
      try {
        const itemDate = new Date(item.date);
        return isAfter(itemDate, new Date()) || isToday(itemDate);
      } catch (error) {
        console.error("Error processing date for upcoming task:", item.date, error);
        return false;
      }
    })
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
    .slice(0, 8); // Limit to 8 tasks

  return (
    <div>
      <div className="flex justify-between items-center mb-2">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900 dark:text-zinc-100">
            Planner<span className="dot-animate text-blue-600">.</span>
            <span className="dot-animate dot-delay-1 text-purple-500">.</span>
            <span className="dot-animate dot-delay-2 text-green-500">.</span>
          </h1>

          <style jsx>{`
            @keyframes blink {
              0%, 20% { opacity: 0; }
              50% { opacity: 1; }
              100% { opacity: 0; }
            }
            .dot-animate {
              animation: blink 1.5s infinite;
            }
            .dot-delay-1 {
              animation-delay: 0.3s;
            }
            .dot-delay-2 {
              animation-delay: 0.6s;
            }
          `}</style>

          <p className="text-slate-600 dark:text-zinc-400">
            Organize your study tasks and deadlines
          </p>
        </div>
        <div className="flex space-x-2">
          <div className="flex rounded-xl border border-slate-200 dark:border-zinc-700 overflow-hidden shadow-sm">
            <button
              className={`px-4 py-1.5 font-medium transition-colors duration-200 focus:outline-none ${viewMode === "week"
                ? "bg-white text-slate-900 dark:bg-zinc-800 dark:text-zinc-100"
                : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-600"
                }`}
              onClick={() => setViewMode("week")}
            >
              Week View
            </button>
            <button
              className={`px-4 py-1.5 font-medium transition-colors duration-200 focus:outline-none ${viewMode === "list"
                ? "bg-white text-slate-900 dark:bg-zinc-800 dark:text-zinc-100"
                : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-600"
                }`}
              onClick={() => setViewMode("list")}
            >
              Task List
            </button>
          </div>

          {/* Record Study Session Dialog */}
          <Dialog open={isSessionDialogOpen} onOpenChange={setIsSessionDialogOpen}>
            <DialogContent className="sm:max-w-[450px] rounded-2xl shadow-lg bg-white dark:bg-zinc-900 transition-colors duration-300 border border-zinc-200 dark:border-zinc-700">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  recordStudySession(
                    sessionData.subjectId,
                    sessionData.duration,
                    sessionData.comments || undefined,
                  );
                  setSessionData({
                    subjectId: subjects.length > 0 ? subjects[0].id : 1,
                    duration: 30,
                    comments: "",
                  });
                  setIsSessionDialogOpen(false);
                }}
              >
                <DialogHeader>
                  <DialogTitle className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">
                    Record Study Session
                  </DialogTitle>
                  <DialogDescription className="text-sm text-zinc-600 dark:text-zinc-400">
                    Log your completed study time to track your progress.
                  </DialogDescription>
                </DialogHeader>

                <div className="grid gap-4 py-4">
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="session-subject" className="text-right text-zinc-700 dark:text-zinc-300">
                      Subject
                    </Label>
                    <Select
                      value={sessionData.subjectId.toString()}
                      onValueChange={(value) =>
                        setSessionData({
                          ...sessionData,
                          subjectId: parseInt(value),
                        })
                      }
                    >
                      <SelectTrigger className="col-span-3 bg-zinc-100 dark:bg-zinc-800 border border-zinc-300 dark:border-zinc-700 text-zinc-800 dark:text-zinc-200 rounded-md">
                        <SelectValue placeholder="Select a subject" />
                      </SelectTrigger>
                      <SelectContent className="bg-white dark:bg-zinc-800 border dark:border-zinc-700">
                        {subjects.map((subject) => (
                          <SelectItem
                            key={subject.id}
                            value={subject.id.toString()}
                            className="text-zinc-800 dark:text-zinc-200"
                          >
                            {subject.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="session-duration" className="text-right text-zinc-700 dark:text-zinc-300">
                      Duration (min)
                    </Label>
                    <Input
                      id="session-duration"
                      type="number"
                      min="1"
                      max="720"
                      value={sessionData.duration}
                      onChange={(e) =>
                        setSessionData({
                          ...sessionData,
                          duration: parseInt(e.target.value) || 30,
                        })
                      }
                      className="col-span-3 bg-zinc-100 dark:bg-zinc-800 border border-zinc-300 dark:border-zinc-700 text-zinc-800 dark:text-zinc-200 rounded-md"
                      required
                    />
                  </div>

                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="session-comments" className="text-right text-zinc-700 dark:text-zinc-300">
                      Comments
                    </Label>
                    <Textarea
                      id="session-comments"
                      value={sessionData.comments}
                      onChange={(e) =>
                        setSessionData({
                          ...sessionData,
                          comments: e.target.value,
                        })
                      }
                      placeholder="What did you study? How productive was your session?"
                      className="col-span-3 bg-zinc-100 dark:bg-zinc-800 border border-zinc-300 dark:border-zinc-700 text-zinc-800 dark:text-zinc-200 rounded-md"
                    />
                  </div>
                </div>

                <DialogFooter>
                  <Button
                    type="submit"
                    className="bg-green-600 hover:bg-green-700 text-white font-medium rounded-md px-4 py-2 transition"
                  >
                    Save Session
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>

          {/* Add Task Dialog */}
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button className="px-4 py-1.5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-lg font-medium hover:from-blue-700 hover:to-indigo-700 transition-all shadow-md flex items-center">
                <Plus className="h-5 w-5 mr-1" />
                Add Task
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[500px] rounded-xl bg-white dark:bg-zinc-900 border-0 shadow-xl overflow-hidden py-[7px]">
              <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-blue-500 to-purple-500"></div>
              <form onSubmit={handleSubmit}>
                <DialogHeader className="px-6 pt-6 pb-2">
                  <DialogTitle className="text-2xl font-bold text-zinc-800 dark:text-zinc-100">
                    Create New Task
                  </DialogTitle>
                  <DialogDescription className="text-zinc-500 dark:text-zinc-400">
                    Organize your study plan with clear tasks and deadlines
                  </DialogDescription>
                </DialogHeader>

                <div className="px-6 py-4 space-y-5">
                  {/* Title Field */}
                  <div className="space-y-1">
                    <Label htmlFor="title" className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
                      Task Title *
                    </Label>
                    <Input
                      id="title"
                      value={formData.title}
                      onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                      className="bg-zinc-50 dark:bg-zinc-800 border-zinc-200 dark:border-zinc-700 focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-0"
                      placeholder="What needs to be done?"
                      required
                    />
                  </div>

                  {/* Description Field */}
                  <div className="space-y-1">
                    <Label htmlFor="description" className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
                      Description
                    </Label>
                    <Textarea
                      id="description"
                      value={formData.description}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                      className="bg-zinc-50 dark:bg-zinc-800 border-zinc-200 dark:border-zinc-700 focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-0 min-h-[100px]"
                      placeholder="Add details, links, or notes..."
                    />
                  </div>

                  {/* Date and Time Selection */}
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <Label className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
                        Due Date *
                      </Label>
                      <Popover>
                        <PopoverTrigger asChild>
                          <Button
                            variant={"outline"}
                            className="w-full justify-start text-left font-normal bg-zinc-50 dark:bg-zinc-800 border-zinc-200 dark:border-zinc-700 hover:bg-zinc-100 dark:hover:bg-zinc-700"
                          >
                            <CalendarIcon className="mr-2 h-4 w-4 text-zinc-500" />
                            {format(formData.date, "PPP")}
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0 rounded-lg border-zinc-200 dark:border-zinc-700 shadow-lg">
                          <Calendar
                            mode="single"
                            selected={formData.date}
                            onSelect={(date) => date && setFormData({ ...formData, date })}
                            initialFocus
                            className="bg-white dark:bg-zinc-900"
                          />
                        </PopoverContent>
                      </Popover>
                    </div>

                    <div className="space-y-1">
                      <Label className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
                        Time *
                      </Label>
                      <Popover>
                        <PopoverTrigger asChild>
                          <Button
                            variant={"outline"}
                            className="w-full justify-start text-left font-normal bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-700 hover:bg-zinc-50 dark:hover:bg-zinc-800"
                          >
                            <Clock className="mr-2 h-4 w-4 text-zinc-500" />
                            {format(formData.date, "h:mm a")}
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0 rounded-xl bg-white dark:bg-zinc-900 shadow-lg">
                          <div className="p-4">
                            {/* Circular Clock - Border Removed */}
                            <div className="relative w-48 h-48 mx-auto mb-4">
                              {/* Clock face - no border */}
                              <div className="absolute inset-3 rounded-full border-3 border-zinc-200 dark:border-zinc-700 flex items-center justify-center">
                                {/* Center dot */}
                                <div className="absolute w-5 h-5 rounded-full bg-blue-500 z-7"></div>

                                {/* Hour marks */}
                                {Array.from({ length: 12 }).map((_, i) => {
                                  const hour = i + 1;
                                  const angle = (hour * 30) - 90;
                                  const x = 84 + 70 * Math.cos(angle * Math.PI / 180);
                                  const y = 84 + 70 * Math.sin(angle * Math.PI / 180);

                                  return (
                                    <button
                                      key={hour}
                                      className={`absolute w-10 h-10 flex items-center justify-center rounded-full text-sm font-medium transition-colors ${(formData.date.getHours() % 12) === (hour % 12)
                                        ? 'bg-blue-500 text-white'
                                        : 'hover:bg-zinc-100 dark:hover:bg-zinc-800'
                                        }`}
                                      style={{
                                        left: `${x - 16}px`,
                                        top: `${y - 16}px`,
                                      }}
                                      onClick={() => {
                                        const newDate = new Date(formData.date);
                                        const isPM = newDate.getHours() >= 12;
                                        newDate.setHours((hour % 12) + (isPM ? 12 : 0));
                                        setFormData({ ...formData, date: newDate });
                                      }}
                                    >
                                      {hour}
                                    </button>
                                  );
                                })}

                                {/* Minute hand */}
                                <div
                                  className="absolute w-1 h-16 bg-blue-500 origin-bottom rounded-full"
                                  style={{
                                    transform: `rotate(${formData.date.getMinutes() * 6}deg)`,
                                    bottom: '50%',
                                    left: 'calc(50% - 1px)',
                                  }}
                                ></div>

                                {/* Hour hand */}
                                <div
                                  className="absolute w-2 h-12 bg-blue-600 origin-bottom rounded-full"
                                  style={{
                                    transform: `rotate(${(formData.date.getHours() % 12) * 30 + (formData.date.getMinutes() * 0.5)}deg)`,
                                    bottom: '50%',
                                    left: 'calc(50% - 2px)',
                                  }}
                                ></div>
                              </div>
                            </div>

                            {/* Rest of the time picker remains unchanged */}
                            <div className="flex justify-between items-center mb-4">
                              <Label className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
                                Minutes
                              </Label>
                              <div className="flex gap-1">
                                {[0, 15, 30, 45].map((minute) => (
                                  <Button
                                    key={minute}
                                    variant="ghost"
                                    size="sm"
                                    className={`h-8 w-12 rounded-md text-sm ${formData.date.getMinutes() === minute
                                      ? 'bg-blue-500 text-white dark:bg-blue-600'
                                      : 'hover:bg-zinc-100 dark:hover:bg-zinc-800'
                                      }`}
                                    onClick={() => {
                                      const newDate = new Date(formData.date);
                                      newDate.setMinutes(minute);
                                      setFormData({ ...formData, date: newDate });
                                    }}
                                  >
                                    :{minute.toString().padStart(2, '0')}
                                  </Button>
                                ))}
                              </div>
                            </div>

                            <div className="flex justify-between items-center">
                              <Label className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
                                Period
                              </Label>
                              <div className="inline-flex rounded-md bg-zinc-100 dark:bg-zinc-800 p-1">
                                <Button
                                  variant={formData.date.getHours() < 12 ? "default" : "ghost"}
                                  size="sm"
                                  className="h-8 px-4 rounded-md"
                                  onClick={() => {
                                    const newDate = new Date(formData.date);
                                    if (newDate.getHours() >= 12) {
                                      newDate.setHours(newDate.getHours() - 12);
                                    }
                                    setFormData({ ...formData, date: newDate });
                                  }}
                                >
                                  AM
                                </Button>
                                <Button
                                  variant={formData.date.getHours() >= 12 ? "default" : "ghost"}
                                  size="sm"
                                  className="h-8 px-4 rounded-md"
                                  onClick={() => {
                                    const newDate = new Date(formData.date);
                                    if (newDate.getHours() < 12) {
                                      newDate.setHours(newDate.getHours() + 12);
                                    }
                                    setFormData({ ...formData, date: newDate });
                                  }}
                                >
                                  PM
                                </Button>
                              </div>
                            </div>
                          </div>
                        </PopoverContent>
                      </Popover>
                    </div>
                  </div>

                  {/* Subject Selection */}
                  <div className="space-y-1">
                    <Label htmlFor="subject" className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
                      Subject (Optional)
                    </Label>
                    <Select
                      value={formData.subjectId?.toString() || "null"}
                      onValueChange={(value) =>
                        setFormData({
                          ...formData,
                          subjectId: value === "null" ? null : parseInt(value),
                        })
                      }
                    >
                      <SelectTrigger className="bg-zinc-50 dark:bg-zinc-800 border-zinc-200 dark:border-zinc-700 focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-0">
                        <SelectValue placeholder="Select a subject" />
                      </SelectTrigger>
                      <SelectContent className="bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-700">
                        <SelectItem value="null" className="hover:bg-zinc-100 dark:hover:bg-zinc-800">
                          No Subject
                        </SelectItem>
                        {subjects.map((subject) => (
                          <SelectItem
                            key={subject.id}
                            value={subject.id.toString()}
                            className="hover:bg-zinc-100 dark:hover:bg-zinc-800"
                          >
                            <div className="flex items-center">
                              {subject.name}
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <DialogFooter className="px-6 py-4 bg-zinc-50 dark:bg-zinc-800/50 border-t border-zinc-200 dark:border-zinc-700">
                  <Button
                    variant="outline"
                    type="button"
                    onClick={() => setIsDialogOpen(false)}
                    className="text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-700"
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 shadow-md"
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    Add Task
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Week Selection */}
      <div className="relative max-w-xs mb-6">
        <Popover open={isCalendarOpen} onOpenChange={setIsCalendarOpen}>
          <PopoverTrigger asChild>
            <Button
              variant="outline"
              className="w-full justify-start text-left font-normal px-4 py-2 border border-slate-300 rounded-md bg-white dark:bg-zinc-800 text-slate-800 dark:text-zinc-100"
            >
              <CalendarIcon className="mr-2 h-5 w-5 text-slate-600 dark:text-zinc-400" />
              {viewMode === "week"
                ? `Week of ${format(weekStart, "MMMM d, yyyy")}`
                : "All Tasks"}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0">
            <Calendar
              mode="single"
              selected={currentDate}
              onSelect={(date) => {
                if (date) {
                  setCurrentDate(date);
                  setIsCalendarOpen(false);
                }
              }}
              initialFocus
            />
          </PopoverContent>
        </Popover>
      </div>

      {/* Weekly Tasks */}
      <div className="space-y-6">
        {viewMode === "week"
          ? // Week view
          Object.entries(tasksByDay)
            .sort(([dayA], [dayB]) => {
              try {
                return new Date(dayA).getTime() - new Date(dayB).getTime();
              } catch (error) {
                console.error("Error sorting dates:", dayA, dayB, error);
                return 0;
              }
            })
            .map(([dayStr, tasks]) => {
              if (tasks.length === 0) return null;

              try {
                const dayDate = new Date(dayStr);
                // Validate date before formatting
                if (isNaN(dayDate.getTime())) {
                  console.warn("Invalid date string:", dayStr);
                  return null;
                }

                const dayName = format(dayDate, "EEEE");
                const formattedDate = format(dayDate, "MMMM d, yyyy");

                return (
                  <Card
                    key={dayStr}
                    className="bg-white dark:bg-zinc-900 rounded-lg shadow-sm overflow-hidden border border-slate-200 dark:border-zinc-800"
                  >
                    <CardHeader className="p-4 flex justify-between items-center border-b border-slate-100 dark:border-zinc-700 bg-blue-300 dark:bg-transparent">
                      <div>
                        <h3 className="font-medium text-lg text-slate-800 dark:text-white">{dayName}</h3>
                        <p className="text-sm text-slate-500 dark:text-zinc-400">
                          {formattedDate}
                        </p>
                      </div>
                      <div className="bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-100 text-xs font-medium px-2 py-1 rounded-full">
                        {tasks.length} {tasks.length === 1 ? "item" : "items"}
                      </div>
                    </CardHeader>
                    <CardContent className="p-0 divide-y divide-slate-100 dark:divide-zinc-800">
                      {tasks.map((task) => (
                        <PlannerItem
                          key={task.id}
                          id={task.id}
                          title={task.title}
                          description={task.description}
                          date={task.date}
                          isCompleted={task.isCompleted}
                          subjectId={task.subjectId}
                          
                        />
                      ))}
                    </CardContent>
                  </Card>
                );
              } catch (error) {
                console.error("Error rendering task card:", dayStr, error);
                return null;
              }
            })
          : // List view - show all tasks grouped by date
          Object.entries(tasksByDay)
            .filter(([_, tasks]) => tasks.length > 0)
            .sort(([dayA], [dayB]) => {
              try {
                return new Date(dayA).getTime() - new Date(dayB).getTime();
              } catch (error) {
                console.error(
                  "Error sorting dates in list view:",
                  dayA,
                  dayB,
                  error,
                );
                return 0;
              }
            })
            .map(([dayStr, tasks]) => {
              try {
                const dayDate = new Date(dayStr);

                // Validate date before formatting
                if (isNaN(dayDate.getTime())) {
                  console.warn("Invalid date string in list view:", dayStr);
                  return null;
                }

                const dayName = format(dayDate, "EEEE");
                const formattedDate = format(dayDate, "MMMM d, yyyy");

                return (
                  <Card
                    key={dayStr}
                    className="bg-white dark:bg-zinc-900 rounded-lg shadow-sm overflow-hidden border border-slate-200 dark:border-zinc-800"
                  >
                    <CardHeader className="p-4 flex justify-between items-center border-b border-slate-100 dark:border-zinc-800">
                      <div>
                        <h3 className="font-medium text-lg text-slate-800 dark:text-zinc-100">{dayName}</h3>
                        <p className="text-sm text-slate-500 dark:text-zinc-400">
                          {formattedDate}
                        </p>
                      </div>
                      <div className="bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-100 text-xs font-medium px-2 py-1 rounded-full">
                        {tasks.length} {tasks.length === 1 ? "item" : "items"}
                      </div>
                    </CardHeader>
                    <CardContent className="p-0 divide-y divide-slate-100 dark:divide-zinc-700">
                      {tasks.map((task) => (
                        <PlannerItem
                          key={task.id}
                          id={task.id}
                          title={task.title}
                          description={task.description}
                          date={task.date}
                          isCompleted={task.isCompleted}
                          subjectId={task.subjectId}
                          
                        />
                      ))}
                    </CardContent>
                  </Card>
                );
              } catch (error) {
                console.error(
                  "Error rendering list view task card:",
                  dayStr,
                  error,
                );
                return null;
              }
            })}

        {/* Empty state */}
        {Object.values(tasksByDay).every((tasks) => tasks.length === 0) && (
          <div className="text-center py-12 bg-white dark:bg-zinc-900 rounded-lg border border-dashed border-slate-300 dark:border-zinc-700">
            <h3 className="text-lg font-medium text-slate-600 dark:text-zinc-300 mb-2">
              No tasks scheduled
            </h3>
            <p className="text-slate-500 dark:text-zinc-400 mb-4">
              {viewMode === "week"
                ? "Add your first task to start planning your week."
                : "No tasks found in your planner."}
            </p>
            <Button
              onClick={() => setIsDialogOpen(true)}
              className="px-4 py-2 bg-primary text-white rounded-md font-medium"
            >
              <Plus className="h-5 w-5 mr-2" />
              Add Task
            </Button>
          </div>
        )}
      </div>

      {/* Recent Study Sessions Section */}
      <div className="mb-6 mt-4">
        <div className="flex justify-between items-center mb-2">
          <h2 className="text-xl font-semibold text-slate-800 dark:text-zinc-100">Recent Study Sessions</h2>
          <Button
            variant="outline"
            className="flex items-center gap-1 text-green-600 dark:text-green-400 border-green-200 dark:border-green-800 hover:bg-green-50 dark:hover:bg-green-900/20"
            onClick={() => setIsSessionDialogOpen(true)}
          >
            <Plus className="h-4 w-4" />
            Record New Session
          </Button>
        </div>

        <div className="bg-white dark:bg-zinc-900 rounded-lg border border-slate-200 dark:border-zinc-800 overflow-hidden">
          {studySessions.length > 0 ? (
            <div className="overflow-x-auto">
              <div
                className="flex gap-4 p-4"
                style={{ minWidth: "100%", width: "max-content" }}
              >
                {studySessions
                  .sort(
                    (a, b) =>
                      new Date(b.date).getTime() - new Date(a.date).getTime(),
                  )
                  .slice(0, 8) // Show more sessions in the horizontal scroll
                  .map((session) => {
                    const subject = subjects.find(
                      (s) => s.id === session.subjectId,
                    );
                    const colorClass = subject?.colorClass || "border-blue-500";
                    const textColorClass = colorClass.replace("border", "text");

                    return (
                      <div
                        key={session.id}
                        className="flex-shrink-0 w-64 p-4 rounded-lg border border-slate-200 dark:border-zinc-700 hover:shadow-md transition-shadow bg-white dark:bg-zinc-800"
                      >
                        <div className="flex items-start gap-3 mb-2">
                          <div className="min-w-[36px] h-9 flex items-center justify-center rounded-full bg-blue-100 dark:bg-blue-900/50 text-blue-600 dark:text-blue-300">
                            <Clock className="h-4 w-4" />
                          </div>
                          <div>
                            <div className={`font-medium ${textColorClass}`}>
                              {subject?.name || "Unknown Subject"}
                            </div>
                            <div className="text-sm text-slate-500 dark:text-zinc-400">
                              {format(new Date(session.date), "MMM d • h:mm a")}
                            </div>
                          </div>
                          {isToday(new Date(session.date)) && (
                            <div className="ml-auto px-2 py-1 text-xs font-medium bg-green-100 dark:bg-green-900/50 text-green-700 dark:text-green-300 rounded-full">
                              Today
                            </div>
                          )}
                        </div>

                        <div className="text-lg font-medium text-center py-2 border-t border-b border-slate-100 dark:border-zinc-700 my-2 text-slate-800 dark:text-zinc-200">
                          {session.duration} minutes
                        </div>

                        {session.comments ? (
                          <p className="text-sm text-slate-600 dark:text-zinc-300 line-clamp-2">
                            {session.comments}
                          </p>
                        ) : (
                          <p className="text-sm text-slate-400 dark:text-zinc-500 italic">
                            No comments
                          </p>
                        )}
                      </div>
                    );
                  })}
              </div>
            </div>
          ) : (
            <div className="text-center py-8">
              <div className="bg-slate-100 dark:bg-zinc-800 rounded-full w-12 h-12 flex items-center justify-center mx-auto mb-3">
                <Clock className="h-6 w-6 text-slate-400 dark:text-zinc-500" />
              </div>
              <h3 className="text-lg font-medium text-slate-600 dark:text-zinc-300 mb-1">
                No study sessions yet
              </h3>
              <p className="text-sm text-slate-500 dark:text-zinc-400 mb-4">
                Record your first study session to start tracking your progress
              </p>
              <Button
                variant="outline"
                className="border-green-200 dark:border-green-800 text-green-600 dark:text-green-400 hover:bg-green-50 dark:hover:bg-green-900/20"
                onClick={() => setIsSessionDialogOpen(true)}
              >
                <Clock className="h-4 w-4 mr-2" />
                Record Session
              </Button>
            </div>
          )}
        </div>
      </div>

      {/* NEW: Upcoming Tasks Section */}


      {/* Upcoming Tasks Section */}
      <div className="mb-6 mt-4">
        <div className="flex justify-between items-center mb-2">
          <h2 className="text-xl font-semibold text-slate-800 dark:text-zinc-100">Upcoming Tasks</h2>
          <Button
            variant="outline"
            className="flex items-center gap-1 text-blue-600 dark:text-blue-400 border-blue-200 dark:border-blue-800 hover:bg-blue-50 dark:hover:bg-blue-900/20"
            onClick={() => setIsDialogOpen(true)}
          >
            <Plus className="h-4 w-4" />
            Add New Task
          </Button>
        </div>

        <div className="bg-white dark:bg-zinc-900 rounded-lg border border-slate-200 dark:border-zinc-800 overflow-hidden">
          {upcomingTasks.length > 0 ? (
            <div className="overflow-x-auto">
              <div
                className="flex gap-4 p-4"
                style={{ minWidth: "100%", width: "max-content" }}
              >
                {upcomingTasks.map((task) => {
                  const subject = subjects.find(s => s.id === task.subjectId);
                  const taskDate = new Date(task.date);
                  const isTaskToday = isToday(taskDate);

                  // Determine gradient color based on urgency
                  const timeDiff = taskDate.getTime() - new Date().getTime();
                  const daysDiff = Math.ceil(timeDiff / (1000 * 60 * 60 * 24));
                  let gradientClass = "from-blue-400 to-cyan-400";
                  if (daysDiff <= 1) {
                    gradientClass = "from-blue-400 to-cyan-400"; // Very dark red
                  } else if (daysDiff <= 3) {
                    gradientClass = "from-blue-400 to-cyan-400"; // Very dark amber
                  } else if (daysDiff <= 7) {
                    gradientClass = "bg-purple-950"; // Very dark purple
                  }

                  return (
                    <div
                      key={task.id}
                      className={`flex-shrink-0 w-64 p-4 rounded-lg border border-slate-200 dark:border-zinc-700 transition-all duration-300 relative overflow-hidden group hover:scale-[1.02] hover:shadow-xl`}
                    >
                      {/* Gradient overlay */}
                      <div className={`absolute inset-0 bg-gradient-to-br ${gradientClass} opacity-0 group-hover:opacity-20 transition-opacity duration-300 z-0 pointer-events-none dark:opacity-0 dark:group-hover:opacity-10`}></div>

                      {/* Glow effect */}
                      <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none">
                        <div className={`absolute -inset-1 bg-gradient-to-br ${gradientClass} blur-sm opacity-30`}></div>
                      </div>

                      {/* Content */}
                      <div className="relative z-10">
                        <div className="flex items-start gap-3 mb-2">
                          <div className={`min-w-[36px] h-9 flex items-center justify-center rounded-full ${subject?.colorClass ?
                            `${subject.colorClass} bg-opacity-20 dark:bg-opacity-20` :
                            'bg-blue-100 dark:bg-blue-900/50 text-blue-600 dark:text-blue-300'
                            }`}>
                            <BookOpen className="h-4 w-4" />
                          </div>
                          <div>
                            <div className="font-medium text-slate-800 dark:text-zinc-100 line-clamp-1">
                              {task.title}
                            </div>
                            <div className="text-sm text-slate-500 dark:text-zinc-400">
                              {format(taskDate, "MMM d • h:mm a")}
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center justify-between mt-3">
                          <div className="text-sm">
                            {subject ? (
                              <span className="px-2 py-1 rounded-full text-xs font-medium bg-slate-100 dark:bg-zinc-700 text-slate-700 dark:text-zinc-300">
                                {subject.name}
                              </span>
                            ) : (
                              <span className="text-slate-400 dark:text-zinc-500 text-xs italic">
                                No subject
                              </span>
                            )}
                          </div>

                          {isTaskToday ? (
                            <div className="px-2 py-1 text-xs font-medium bg-yellow-100 dark:bg-yellow-900/50 text-yellow-700 dark:text-yellow-300 rounded-full">
                              Today
                            </div>
                          ) : (
                            <div className="px-2 py-1 text-xs font-medium bg-blue-100 dark:bg-blue-900/50 text-blue-700 dark:text-blue-300 rounded-full">
                              Upcoming
                            </div>
                          )}
                        </div>

                        {task.description && (
                          <p className="text-sm text-slate-600 dark:text-zinc-300 mt-3 line-clamp-2">
                            {task.description}
                          </p>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="text-center py-8">
              <div className="bg-slate-100 dark:bg-zinc-800 rounded-full w-12 h-12 flex items-center justify-center mx-auto mb-3">
                <Check className="h-6 w-6 text-slate-400 dark:text-zinc-500" />
              </div>
              <h3 className="text-lg font-medium text-slate-600 dark:text-zinc-300 mb-1">
                No upcoming tasks
              </h3>
              <p className="text-sm text-slate-500 dark:text-zinc-400 mb-4">
                You're all caught up! Add new tasks to stay organized
              </p>
              <Button
                variant="outline"
                className="border-blue-200 dark:border-blue-800 text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/20"
                onClick={() => setIsDialogOpen(true)}
              >
                <Plus className="h-4 w-4 mr-2" />
                Add New Task
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Planner;