import { useState } from 'react';
import { useStudyContext } from '@/context/StudyContext';
import { Button } from '@/components/ui/button';
import { Calendar as CalendarIcon, Edit, Trash2, Download } from 'lucide-react';
import { format, isSameDay } from 'date-fns';
import { formatStudyTime } from '@/lib/utils';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogClose
} from '@/components/ui/dialog';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { jsPDF } from "jspdf";
import autoTable from 'jspdf-autotable';
import { Bar, Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  PointElement,
} from 'chart.js';

// Register ChartJS components
ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  PointElement
);

const History = () => {
  const { studySessions, subjects, getTotalStudyTime, updateStudySession, deleteStudySession } = useStudyContext();
  const [selectedDate, setSelectedDate] = useState<Date | undefined>();
  const [isCalendarOpen, setIsCalendarOpen] = useState(false);
  const [editingSession, setEditingSession] = useState<{ id: number; comments: string | null } | null>(null);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [dateRange, setDateRange] = useState<{ from: Date | undefined; to: Date | undefined }>({ from: undefined, to: undefined });

  const totalStudyTime = getTotalStudyTime();
  const formattedTotalStudyTime = formatStudyTime(totalStudyTime);

  const today = new Date();
  const todayStudyTime = studySessions
    .filter(session => isSameDay(new Date(session.date), today))
    .reduce((sum, session) => sum + session.duration, 0);
  const formattedTodayStudyTime = formatStudyTime(todayStudyTime);

  const filteredSessions = selectedDate
    ? studySessions.filter(session => isSameDay(new Date(session.date), selectedDate))
    : dateRange.from && dateRange.to
    ? studySessions.filter(session => {
        const sessionDate = new Date(session.date);
        return sessionDate >= dateRange.from! && sessionDate <= dateRange.to!;
      })
    : studySessions;

  const sortedSessions = [...filteredSessions].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  );

  const handleEditClick = (session: typeof studySessions[0]) => {
    setEditingSession({ id: session.id, comments: session.comments });
    setIsEditDialogOpen(true);
  };

  const handleSaveComments = () => {
    if (!editingSession) return;
    updateStudySession(editingSession.id, { comments: editingSession.comments });
    setEditingSession(null);
    setIsEditDialogOpen(false);
  };

  const handleDeleteSession = (sessionId: number) => {
    deleteStudySession(sessionId);
  };

  const exportToPDF = () => {
    const doc = new jsPDF();
    doc.setFontSize(16);
    doc.text("Study History Report", 20, 20);
    doc.setFontSize(12);
    if (selectedDate) {
      doc.text(`Date: ${format(selectedDate, 'MMM d, yyyy')}`, 20, 30);
    } else if (dateRange.from && dateRange.to) {
      doc.text(`Period: ${format(dateRange.from, 'MMM d, yyyy')} - ${format(dateRange.to, 'MMM d, yyyy')}`, 20, 30);
    }
    const totalTime = filteredSessions.reduce((sum, session) => sum + session.duration, 0);
    doc.text(`Total Study Time: ${formatStudyTime(totalTime)}`, 20, 40);

    autoTable(doc, {
      startY: 50,
      head: [['Date', 'Subject', 'Duration', 'Comments']],
      body: filteredSessions.map(session => {
        const subject = subjects.find(s => s.id === session.subjectId);
        return [
          format(new Date(session.date), 'MMM d, yyyy h:mm a'),
          subject?.name || 'Unknown Subject',
          formatStudyTime(session.duration),
          session.comments || '-'
        ];
      }),
      styles: { fontSize: 10, cellPadding: 5 },
      headStyles: { fillColor: [51, 51, 51] },
    });

    doc.save("study_history.pdf");
  };

  const handleClearFilters = () => {
    setSelectedDate(undefined);
    setDateRange({ from: undefined, to: undefined });
  };

  // Add new function to prepare chart data
  const prepareChartData = () => {
    const last7Days = Array.from({ length: 7 }, (_, i) => {
      const date = new Date();
      date.setDate(date.getDate() - i);
      return date;
    }).reverse();

    const dailyData = last7Days.map(date => {
      const sessionsForDay = studySessions.filter(session => 
        isSameDay(new Date(session.date), date)
      );
      return {
        date: format(date, 'MMM d'),
        duration: sessionsForDay.reduce((sum, session) => sum + session.duration, 0) / 60, // Convert to minutes
      };
    });

    const subjectData = subjects.map(subject => {
      const totalDuration = studySessions
        .filter(session => session.subjectId === subject.id)
        .reduce((sum, session) => sum + session.duration, 0) / 60; // Convert to minutes
      return {
        subject: subject.name,
        duration: totalDuration,
      };
    });

    return { dailyData, subjectData };
  };

  const { dailyData, subjectData } = prepareChartData();

  const dailyChartData = {
    labels: dailyData.map(d => d.date),
    datasets: [{
      label: 'Study Duration (minutes)',
      data: dailyData.map(d => d.duration),
      backgroundColor: 'rgba(59, 130, 246, 0.5)',
      borderColor: 'rgb(59, 130, 246)',
      borderWidth: 1,
    }],
  };

  const subjectChartData = {
    labels: subjectData.map(d => d.subject),
    datasets: [{
      label: 'Total Study Time (minutes)',
      data: subjectData.map(d => d.duration),
      backgroundColor: [
        'rgba(255, 99, 132, 0.5)',
        'rgba(54, 162, 235, 0.5)',
        'rgba(255, 206, 86, 0.5)',
        'rgba(75, 192, 192, 0.5)',
        'rgba(153, 102, 255, 0.5)',
      ],
      borderColor: [
        'rgba(255, 99, 132, 1)',
        'rgba(54, 162, 235, 1)',
        'rgba(255, 206, 86, 1)',
        'rgba(75, 192, 192, 1)',
        'rgba(153, 102, 255, 1)',
      ],
      borderWidth: 1,
    }],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top' as const,
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        title: {
          display: true,
          text: 'Minutes',
        },
      },
    },
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-4 justify-between items-center">
        <h1 className="text-2xl font-semibold">Study History<span className="dot-animate text-blue-600">.</span>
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

        <div className="flex gap-2 flex-wrap">
          <Popover open={isCalendarOpen} onOpenChange={setIsCalendarOpen}>
            <PopoverTrigger asChild>
              <Button variant="outline" className="bg-white border border-slate-300 text-slate-700 hover:bg-slate-50">
                <CalendarIcon className="h-4 w-4 mr-2" />
                {selectedDate ? format(selectedDate, 'MMM d, yyyy') : 'View by Date '}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-2 space-y-2">
              <div className="flex justify-between gap-2 px-2">
                <Button variant="ghost" size="sm" onClick={() => { const today = new Date(); setSelectedDate(today); setIsCalendarOpen(false); }}>Today</Button>
                <Button variant="ghost" size="sm" onClick={() => { const tomorrow = new Date(); tomorrow.setDate(tomorrow.getDate() - 1); setSelectedDate(tomorrow); setIsCalendarOpen(false); }}>Yesterday</Button>
              </div>
              <Calendar mode="single" selected={selectedDate} onSelect={(date) => { setSelectedDate(date); setIsCalendarOpen(false); }} initialFocus />
            </PopoverContent>
          </Popover>

          <Popover>
            <PopoverTrigger asChild>
              <Button variant="outline" className="bg-white border border-slate-300 text-slate-700 hover:bg-slate-50">
                <CalendarIcon className="h-4 w-4 mr-2" />
                {dateRange?.from && dateRange?.to
                  ? `${format(dateRange.from, 'MMM d')} - ${format(dateRange.to, 'MMM d, yyyy')}`
                  : 'Filter by Range'}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0">
              <Calendar mode="range" selected={dateRange} onSelect={(range) => setDateRange(range || { from: undefined, to: undefined })} initialFocus />
            </PopoverContent>
          </Popover>

          <Button variant="ghost" onClick={handleClearFilters} className="text-slate-700 hover:text-slate-900">
            ❌ Clear Filters
          </Button>

          <Button variant="default" onClick={exportToPDF} className="bg-blue-600 text-white hover:bg-blue-700">
            <Download className="h-4 w-4 mr-2" />
            Export PDF
          </Button>
        </div>
      </div>

      <div className="bg-white p-4 rounded-lg shadow-sm">
        <p className="text-lg font-medium">Total Study Time: {formattedTotalStudyTime}</p>
        <p className="text-sm text-slate-500">Today's Study Time: {formattedTodayStudyTime}</p>
      </div>

      <div className="bg-white rounded-lg shadow-sm max-h-[500px] overflow-y-auto">
        <Table>
          <TableHeader className="bg-slate-50 sticky top-0 z-10">
            <TableRow>
              <TableHead>Date</TableHead>
              <TableHead>Subject</TableHead>
              <TableHead>Duration</TableHead>
              <TableHead>Comments</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {sortedSessions.length > 0 ? (
              sortedSessions.map((session) => {
                const subject = subjects.find(s => s.id === session.subjectId);
                return (
                  <TableRow key={session.id}>
                    <TableCell>
                      <div className="font-medium">{format(new Date(session.date), 'MMM d, yyyy ')}</div>
                      <div className="text-xs text-slate-500">{format(new Date(session.date), 'hh:mm a')}</div>
                    </TableCell>
                    <TableCell>{subject?.name || 'Unknown Subject'}</TableCell>
                    <TableCell>{formatStudyTime(session.duration)}</TableCell>
                    <TableCell className="max-w-xs truncate">{session.comments || '-'}</TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button variant="ghost" size="sm" onClick={() => handleEditClick(session)}>
                          <Edit className="h-4 w-4" />
                        </Button>
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button variant="ghost" size="sm" className="text-red-500 hover:text-red-700">
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                              <AlertDialogDescription>This will permanently delete this study session.</AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Cancel</AlertDialogCancel>
                              <AlertDialogAction onClick={() => handleDeleteSession(session.id)} className="bg-red-500 hover:bg-red-600">
                                Delete
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })
            ) : (
              <TableRow>
                <TableCell colSpan={5} className="text-center text-slate-500 py-6">
                  {selectedDate || (dateRange?.from && dateRange?.to)
                    ? 'No study sessions found for the selected filter.'
                    : 'No study sessions recorded yet.'}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Session Comments</DialogTitle>
            <DialogDescription>Add notes about this session.</DialogDescription>
          </DialogHeader>
          <div className="py-4">
            <Label htmlFor="comments">Comments</Label>
            <Textarea
              id="comments"
              className="mt-2"
              placeholder="What did you study?"
              value={editingSession?.comments || ''}
              onChange={(e) => setEditingSession(prev => prev ? { ...prev, comments: e.target.value } : null)}
              rows={4}
            />
          </div>
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline">Cancel</Button>
            </DialogClose>
            <Button onClick={handleSaveComments}>Save</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      {/* Footer */}
      <div className="text-center text-sm text-muted-foreground pt-8 border-t border-border">
        Developed by Ayush Anupam © {new Date().getFullYear()}
      </div>
    </div>
  );
};

export default History;