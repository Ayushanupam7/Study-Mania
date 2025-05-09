import { useEffect, useState } from 'react';
import { useStudyContext } from '@/context/StudyContext';
import { formatStudyTime } from '@/lib/utils';
import StudyTimer from '@/components/ui/StudyTimer';
import { Progress } from '@/components/ui/progress';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogTrigger, DialogContent } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Pencil } from 'lucide-react';

const StudyTime = () => {
  const { getTotalStudyTimeForToday } = useStudyContext();
  const todaysStudyTime = getTotalStudyTimeForToday();
  const formattedTodaysStudyTime = formatStudyTime(todaysStudyTime);

  const [dailyGoalHours, setDailyGoalHours] = useState<number>(2);
  const [inputGoal, setInputGoal] = useState<string>('2');
  const [isDialogOpen, setIsDialogOpen] = useState<boolean>(false);

  useEffect(() => {
    const savedGoal = localStorage.getItem('dailyGoalHours');
    if (savedGoal) {
      const goal = Number(savedGoal);
      setDailyGoalHours(goal);
      setInputGoal(goal.toString());
    }
  }, []);

  const handleGoalSave = () => {
    const hours = parseFloat(inputGoal);
    if (!isNaN(hours) && hours >= 0) {
      setDailyGoalHours(hours);
      localStorage.setItem('dailyGoalHours', hours.toString());
      setIsDialogOpen(false); // Close the dialog after saving
    }
  };

  const goalSeconds = dailyGoalHours * 60 * 60;
  const goalProgress = Math.min((todaysStudyTime / goalSeconds) * 100, 100);

  return (
    <div className="relative space-y-8">
      <div>
        <h1 className="text-3xl font-bold mb-1">📚 Study Time<span className="dot-animate text-blue-600">.</span>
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

        <p className="text-slate-600 dark:text-slate-400">
          Track your study sessions and stay productive
        </p>
      </div>

      {/* Today's Study Summary Card (Light/Dark Mode Enhanced) */}
      <Card className="bg-gradient-to-br from-white to-slate-50 dark:from-slate-800 dark:to-slate-900 shadow-md border border-slate-200 dark:border-slate-700 rounded-2xl">
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-xl font-semibold text-slate-800 dark:text-slate-100">
            Today's Study Summary
          </CardTitle>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button variant="ghost" size="icon">
                <Pencil className="h-4 w-4 text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white" />
              </Button>
            </DialogTrigger>
            <DialogContent>
              <h2 className="text-lg font-semibold mb-2">Edit Daily Goal</h2>
              <div className="flex items-center gap-2">
                <Input
                  type="number"
                  min="0"
                  step="0.5"
                  value={inputGoal}
                  onChange={(e) => setInputGoal(e.target.value)}
                  placeholder="Hours"
                />
                <Button onClick={handleGoalSave}>Save</Button>
              </div>
            </DialogContent>
          </Dialog>
        </CardHeader>
        <CardContent className="pt-0">
          <div className="text-3xl font-bold text-slate-900 dark:text-white mb-3">
            {formattedTodaysStudyTime}
          </div>
          <Progress value={goalProgress} className="h-3 rounded-full bg-slate-200 dark:bg-slate-700" />
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-2">
            {goalProgress.toFixed(0)}% of <span className="font-medium">{dailyGoalHours}h</span> goal
          </p>
        </CardContent>
      </Card>

      {/* Timer Controls */}
      <Card>
        <CardHeader>
          <CardTitle>Timer Controls</CardTitle>
        </CardHeader>
        <CardContent>
          <StudyTimer subjectId={null} />
        </CardContent>
      </Card>
      {/* Footer */}
      <div className="text-center text-sm text-muted-foreground pt-8 border-t border-border">
        Developed by Ayush Anupam © {new Date().getFullYear()}
      </div>
    </div>
  );
};

export default StudyTime;
