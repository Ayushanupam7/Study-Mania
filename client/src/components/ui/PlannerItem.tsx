import { useState } from 'react';
import { format, isValid } from 'date-fns';
import { Checkbox } from '@/components/ui/checkbox';
import { Pencil, Trash2, CalendarIcon, Clock, X } from 'lucide-react';
import { 
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { useStudyContext } from '@/context/StudyContext';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { cn } from '@/lib/utils';
import { Label } from '@/components/ui/label';

type PlannerItemProps = {
  id: number;
  title: string;
  description: string;
  date: Date;
  isCompleted: boolean;
  subjectId: number | null;
};

const PlannerItem = ({ 
  id, 
  title, 
  description, 
  date, 
  isCompleted,
  subjectId
}: PlannerItemProps) => {
  const { updatePlannerItem, deletePlannerItem, subjects } = useStudyContext();
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [editFormData, setEditFormData] = useState({
    title,
    description,
    isCompleted,
    subjectId,
    date: date
  });

  const handleToggleCompletion = () => {
    updatePlannerItem(id, { 
      ...editFormData,
      isCompleted: !isCompleted
    });
  };

  const handleEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updatePlannerItem(id, editFormData);
    setIsEditDialogOpen(false);
  };

  const handleDeleteConfirm = () => {
    deletePlannerItem(id);
    setIsDeleteDialogOpen(false);
  };

  return (
    <>
      <div className="p-4 border-b border-slate-100 hover:bg-slate-50 transition-colors">
        <div className="flex items-start">
          <Checkbox 
            id={`task-${id}`}
            checked={isCompleted}
            onCheckedChange={handleToggleCompletion}
            className="h-5 w-5 mt-0.5 rounded border-gray-300 text-blue-600 focus:ring-blue-500 mr-3"
          />
          <div className="flex-grow">
            <h4 className={`font-medium mb-1 ${isCompleted ? 'line-through text-slate-500' : 'text-slate-900'}`}>
              {title}
            </h4>
            {description && (
              <p className="text-sm text-slate-600 mb-1">{description}</p>
            )}
            <div className="flex items-center text-xs text-slate-500 space-x-2">
              <span>{isValid(new Date(date)) ? format(new Date(date), 'MMM d, yyyy • hh:mm a') : 'No time set'}</span>
            </div>
          </div>
          <div className="flex space-x-2 ml-4">
            <button 
              className="p-1 text-slate-400 hover:text-blue-500 transition-colors"
              onClick={() => setIsEditDialogOpen(true)}
            >
              <Pencil className="h-4 w-4" />
            </button>
            <button 
              className="p-1 text-slate-400 hover:text-red-500 transition-colors"
              onClick={() => setIsDeleteDialogOpen(true)}
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Customized Edit Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="sm:max-w-[500px] rounded-lg max-h-[80vh] overflow-y-auto">
          <DialogHeader className="pt-2 pb-4">
            <DialogTitle className="text-xl font-semibold">Edit Task</DialogTitle>
            <DialogDescription className="text-slate-500">
              Update your task details
            </DialogDescription>
          </DialogHeader>
          
          <form onSubmit={handleEditSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="edit-title" className="text-slate-700">
                Title *
              </Label>
              <Input
                id="edit-title"
                value={editFormData.title}
                onChange={(e) => setEditFormData({ ...editFormData, title: e.target.value })}
                className="w-full"
                placeholder="Task title"
                required
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="edit-description" className="text-slate-700">
                Description
              </Label>
              <Textarea
                id="edit-description"
                value={editFormData.description}
                onChange={(e) => setEditFormData({ ...editFormData, description: e.target.value })}
                className="w-full min-h-[80px]"
                placeholder="Add details about your task"
                rows={2}
              />
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-slate-700">Date</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant={"outline"}
                      className={cn(
                        "w-full justify-start text-left font-normal h-10",
                        !editFormData.date && "text-muted-foreground"
                      )}
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {editFormData.date ? format(editFormData.date, "PPP") : <span>Pick a date</span>}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0">
                    <Calendar
                      mode="single"
                      selected={editFormData.date}
                      onSelect={(date) => date && setEditFormData({ ...editFormData, date })}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
              </div>
              
              <div className="space-y-2">
                <Label className="text-slate-700">Time *</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant={"outline"}
                      className="w-full justify-start text-left font-normal h-10 bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-700 hover:bg-zinc-50 dark:hover:bg-zinc-800"
                    >
                      <Clock className="mr-2 h-4 w-4 text-zinc-500" />
                      {format(editFormData.date, "h:mm a")}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0 rounded-xl bg-white dark:bg-zinc-900 shadow-lg">
                    <div className="p-4">
                      {/* Circular Clock */}
                      <div className="relative w-48 h-48 mx-auto mb-4">
                        {/* Clock face */}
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
                                className={`absolute w-10 h-10 flex items-center justify-center rounded-full text-sm font-medium transition-colors ${
                                  (editFormData.date.getHours() % 12) === (hour % 12)
                                    ? 'bg-blue-500 text-white'
                                    : 'hover:bg-zinc-100 dark:hover:bg-zinc-800'
                                }`}
                                style={{
                                  left: `${x - 16}px`,
                                  top: `${y - 16}px`,
                                }}
                                onClick={() => {
                                  const newDate = new Date(editFormData.date);
                                  const isPM = newDate.getHours() >= 12;
                                  newDate.setHours((hour % 12) + (isPM ? 12 : 0));
                                  setEditFormData({ ...editFormData, date: newDate });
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
                              transform: `rotate(${editFormData.date.getMinutes() * 6}deg)`,
                              bottom: '50%',
                              left: 'calc(50% - 1px)',
                            }}
                          ></div>

                          {/* Hour hand */}
                          <div
                            className="absolute w-2 h-12 bg-blue-600 origin-bottom rounded-full"
                            style={{
                              transform: `rotate(${(editFormData.date.getHours() % 12) * 30 + (editFormData.date.getMinutes() * 0.5)}deg)`,
                              bottom: '50%',
                              left: 'calc(50% - 2px)',
                            }}
                          ></div>
                        </div>
                      </div>

                      {/* Minute selector */}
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
                              className={`h-8 w-12 rounded-md text-sm ${
                                editFormData.date.getMinutes() === minute
                                  ? 'bg-blue-500 text-white dark:bg-blue-600'
                                  : 'hover:bg-zinc-100 dark:hover:bg-zinc-800'
                              }`}
                              onClick={() => {
                                const newDate = new Date(editFormData.date);
                                newDate.setMinutes(minute);
                                setEditFormData({ ...editFormData, date: newDate });
                              }}
                            >
                              :{minute.toString().padStart(2, '0')}
                            </Button>
                          ))}
                        </div>
                      </div>

                      {/* AM/PM selector */}
                      <div className="flex justify-between items-center">
                        <Label className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
                          Period
                        </Label>
                        <div className="inline-flex rounded-md bg-zinc-100 dark:bg-zinc-800 p-1">
                          <Button
                            variant={editFormData.date.getHours() < 12 ? "default" : "ghost"}
                            size="sm"
                            className="h-8 px-4 rounded-md"
                            onClick={() => {
                              const newDate = new Date(editFormData.date);
                              if (newDate.getHours() >= 12) {
                                newDate.setHours(newDate.getHours() - 12);
                              }
                              setEditFormData({ ...editFormData, date: newDate });
                            }}
                          >
                            AM
                          </Button>
                          <Button
                            variant={editFormData.date.getHours() >= 12 ? "default" : "ghost"}
                            size="sm"
                            className="h-8 px-4 rounded-md"
                            onClick={() => {
                              const newDate = new Date(editFormData.date);
                              if (newDate.getHours() < 12) {
                                newDate.setHours(newDate.getHours() + 12);
                              }
                              setEditFormData({ ...editFormData, date: newDate });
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
            
            <div className="space-y-2">
              <Label className="text-slate-700">Subject</Label>
              <Select
                value={editFormData.subjectId?.toString() || "null"}
                onValueChange={(value) =>
                  setEditFormData({
                    ...editFormData,
                    subjectId: value === "null" ? null : parseInt(value),
                  })
                }
              >
                <SelectTrigger className="w-full h-10">
                  <SelectValue placeholder="Select a subject (optional)" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="null">No Subject</SelectItem>
                  {subjects.map((subject) => (
                    <SelectItem
                      key={subject.id}
                      value={subject.id.toString()}
                      className="flex items-center h-9"
                    >
                      <span 
                        className="w-3 h-3 rounded-full mr-2" 
                        style={{ backgroundColor: subject.color || '#6b7280' }}
                      />
                      {subject.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            
            <div className="flex items-center space-x-2 pt-1">
              <Checkbox
                id="edit-completed"
                checked={editFormData.isCompleted}
                onCheckedChange={(checked) =>
                  setEditFormData({
                    ...editFormData,
                    isCompleted: checked === true,
                  })
                }
                className="h-4 w-4"
              />
              <Label htmlFor="edit-completed" className="text-slate-700 text-sm">
                Mark as completed
              </Label>
            </div>
            
            <div className="flex justify-end gap-3 pt-2">
              <Button 
                variant="outline" 
                type="button" 
                onClick={() => setIsEditDialogOpen(false)}
                className="h-9"
              >
                Cancel
              </Button>
              <Button type="submit" className="bg-blue-600 hover:bg-blue-700 h-9">
                Save Changes
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <DialogContent className="sm:max-w-[425px] rounded-lg">
          <DialogHeader>
            <DialogTitle className="text-lg">Delete Task</DialogTitle>
            <DialogDescription className="text-slate-600">
              Are you sure you want to delete "{title}"? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <div className="flex justify-end gap-3 pt-4">
            <Button variant="outline" onClick={() => setIsDeleteDialogOpen(false)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleDeleteConfirm}>
              Delete Task
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default PlannerItem;