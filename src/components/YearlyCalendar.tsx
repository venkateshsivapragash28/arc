import { useState, useEffect } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Checkbox } from '@/components/ui/checkbox';
import { Textarea } from '@/components/ui/textarea';
import { ChevronLeft, ChevronRight, Pencil, Plus, Trash2, BookOpen, ListTodo } from 'lucide-react';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { toast } from 'sonner';

interface DayData {
  date: string;
  completionPercentage: number;
  tasksCompleted: number;
  totalTasks: number;
}

interface Task {
  id: string;
  title: string;
  completed: boolean;
  category: string;
  priority: 'high' | 'medium' | 'low';
  order: number;
  journal?: string;
}

interface YearlyCalendarProps {
  refreshTrigger?: number;
}

const YearlyCalendar = ({ refreshTrigger }: YearlyCalendarProps) => {
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [yearData, setYearData] = useState<Map<string, DayData>>(new Map());
  const [earliestYear, setEarliestYear] = useState<number>(new Date().getFullYear());
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [selectedDateTasks, setSelectedDateTasks] = useState<Task[]>([]);
  const [isEditing, setIsEditing] = useState(false);
  const [newTask, setNewTask] = useState('');
  const [dailyJournal, setDailyJournal] = useState('');
  const [isEditingJournal, setIsEditingJournal] = useState(false);

  const findEarliestYearWithData = () => {
    const currentYear = new Date().getFullYear();
    let earliest = currentYear;
    
    for (let year = currentYear; year >= currentYear - 10; year--) {
      let hasData = false;
      for (let month = 0; month < 12; month++) {
        for (let day = 1; day <= 31; day++) {
          const dateString = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
          const tasksData = localStorage.getItem(`tasks-${dateString}`);
          if (tasksData) {
            const tasks = JSON.parse(tasksData);
            if (tasks.length > 0) {
              hasData = true;
              earliest = Math.min(earliest, year);
              break;
            }
          }
        }
        if (hasData) break;
      }
    }
    
    setEarliestYear(earliest);
  };

  const generateYearData = () => {
    const data = new Map<string, DayData>();
    const startDate = new Date(selectedYear, 0, 1);
    const endDate = new Date(selectedYear, 11, 31);

    for (let d = new Date(startDate); d <= endDate; d.setDate(d.getDate() + 1)) {
      const dateString = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      
      const tasksData = localStorage.getItem(`tasks-${dateString}`);
      let completionPercentage = 0;
      let tasksCompleted = 0;
      let totalTasks = 0;

      if (tasksData) {
        const tasks = JSON.parse(tasksData);
        tasksCompleted = tasks.filter((task: any) => task.completed).length;
        totalTasks = tasks.length;
        completionPercentage = totalTasks > 0 ? Math.round((tasksCompleted / totalTasks) * 100) : 0;
      }

      data.set(dateString, {
        date: dateString,
        completionPercentage,
        tasksCompleted,
        totalTasks
      });
    }

    setYearData(data);
  };

  useEffect(() => {
    findEarliestYearWithData();
  }, []);

  useEffect(() => {
    generateYearData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedYear, refreshTrigger]);

  const handleDateClick = (dateString: string) => {
    setSelectedDate(dateString);
    setIsEditing(false);
    setIsEditingJournal(false);
    
    const tasksData = localStorage.getItem(`tasks-${dateString}`);
    if (tasksData) {
      setSelectedDateTasks(JSON.parse(tasksData));
    } else {
      setSelectedDateTasks([]);
    }
    
    const journalData = localStorage.getItem(`notes-${dateString}`);
    setDailyJournal(journalData || '');
  };

  const handleToggleTask = (taskId: string) => {
    const updatedTasks = selectedDateTasks.map(task =>
      task.id === taskId ? { ...task, completed: !task.completed } : task
    );
    setSelectedDateTasks(updatedTasks);
    if (selectedDate) {
      localStorage.setItem(`tasks-${selectedDate}`, JSON.stringify(updatedTasks));
      window.dispatchEvent(new Event('storage'));
      window.dispatchEvent(new CustomEvent('tasksUpdated'));
      
      const completed = updatedTasks.filter(t => t.completed).length;
      const completionPercentage = updatedTasks.length > 0 ? Math.round((completed / updatedTasks.length) * 100) : 0;
      
      setYearData(prev => {
        const newData = new Map(prev);
        const dayData = newData.get(selectedDate);
        if (dayData) {
          newData.set(selectedDate, {
            ...dayData,
            completionPercentage,
            tasksCompleted: completed,
            totalTasks: updatedTasks.length
          });
        }
        return newData;
      });
    }
  };

  const handleDeleteTask = (taskId: string) => {
    const updatedTasks = selectedDateTasks.filter(task => task.id !== taskId);
    setSelectedDateTasks(updatedTasks);
    if (selectedDate) {
      localStorage.setItem(`tasks-${selectedDate}`, JSON.stringify(updatedTasks));
      window.dispatchEvent(new Event('storage'));
      window.dispatchEvent(new CustomEvent('tasksUpdated'));
      toast.success('Task deleted!');
      
      const completed = updatedTasks.filter(t => t.completed).length;
      const completionPercentage = updatedTasks.length > 0 ? Math.round((completed / updatedTasks.length) * 100) : 0;
      
      setYearData(prev => {
        const newData = new Map(prev);
        const dayData = newData.get(selectedDate);
        if (dayData) {
          newData.set(selectedDate, {
            ...dayData,
            completionPercentage,
            tasksCompleted: completed,
            totalTasks: updatedTasks.length
          });
        }
        return newData;
      });
    }
  };

  const handleAddTask = () => {
    if (!newTask.trim() || !selectedDate) return;
    
    const task: Task = {
      id: Date.now().toString(),
      title: newTask.trim(),
      completed: false,
      category: 'Custom',
      priority: 'medium',
      order: selectedDateTasks.length
    };
    
    const updatedTasks = [...selectedDateTasks, task];
    setSelectedDateTasks(updatedTasks);
    localStorage.setItem(`tasks-${selectedDate}`, JSON.stringify(updatedTasks));
    window.dispatchEvent(new Event('storage'));
    window.dispatchEvent(new CustomEvent('tasksUpdated'));
    setNewTask('');
    toast.success('Task added!');
    
    const completed = updatedTasks.filter(t => t.completed).length;
    const completionPercentage = updatedTasks.length > 0 ? Math.round((completed / updatedTasks.length) * 100) : 0;
    
    setYearData(prev => {
      const newData = new Map(prev);
      const dayData = newData.get(selectedDate);
      if (dayData) {
        newData.set(selectedDate, {
          ...dayData,
          completionPercentage,
          tasksCompleted: completed,
          totalTasks: updatedTasks.length
        });
      }
      return newData;
    });
  };

  const handleSaveDailyJournal = () => {
    if (!selectedDate) return;
    localStorage.setItem(`notes-${selectedDate}`, dailyJournal);
    setIsEditingJournal(false);
    toast.success('Daily journal saved!');
  };

  const getColorClass = (percentage: number) => {
    if (percentage === 0) return 'bg-muted/30 dark:bg-muted/20';
    if (percentage < 25) return 'bg-green-200/60 dark:bg-green-900/40';
    if (percentage < 50) return 'bg-green-300/70 dark:bg-green-800/50';
    if (percentage < 75) return 'bg-green-400/80 dark:bg-green-700/60';
    if (percentage < 100) return 'bg-green-500 dark:bg-green-600';
    return 'bg-green-600 dark:bg-green-500';
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString + 'T00:00:00');
    return date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });
  };

  const getMonthCalendar = (month: number) => {
    const firstDay = new Date(selectedYear, month, 1);
    const lastDay = new Date(selectedYear, month + 1, 0);
    const startingDayOfWeek = firstDay.getDay();
    const daysInMonth = lastDay.getDate();

    const days: (Date | null)[] = [];
    
    for (let i = 0; i < startingDayOfWeek; i++) {
      days.push(null);
    }
    
    for (let day = 1; day <= daysInMonth; day++) {
      days.push(new Date(selectedYear, month, day));
    }

    const weeks: (Date | null)[][] = [];
    for (let i = 0; i < days.length; i += 7) {
      weeks.push(days.slice(i, i + 7));
    }

    return weeks;
  };

  const totalDaysCompleted = Array.from(yearData.values()).filter(day => day.completionPercentage === 100).length;
  const currentStreak = calculateCurrentStreak();
  const longestStreak = calculateLongestStreak();

  function calculateCurrentStreak() {
    let streak = 0;
    const today = new Date().toISOString().split('T')[0];
    const sortedDates = Array.from(yearData.keys()).sort().reverse();
    
    for (const date of sortedDates) {
      if (date > today) continue;
      const dayData = yearData.get(date);
      if (dayData && dayData.completionPercentage === 100) {
        streak++;
      } else {
        break;
      }
    }
    return streak;
  }

  function calculateLongestStreak() {
    let maxStreak = 0;
    let currentStreak = 0;
    const sortedDates = Array.from(yearData.keys()).sort();

    sortedDates.forEach(date => {
      const dayData = yearData.get(date);
      if (dayData && dayData.completionPercentage === 100) {
        currentStreak++;
        maxStreak = Math.max(maxStreak, currentStreak);
      } else {
        currentStreak = 0;
      }
    });

    return maxStreak;
  }

  const currentYear = new Date().getFullYear();
  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const dayNames = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

  return (
    <Card className="p-6 shadow-lg bg-gradient-to-br from-card via-card to-muted/20">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-xl font-bold mb-1">{selectedYear} Progress</h3>
          <div className="flex items-center gap-4 text-sm text-muted-foreground">
            <span><span className="font-semibold text-foreground">{totalDaysCompleted}</span> perfect days</span>
            <span><span className="font-semibold text-success">{currentStreak}</span> current streak</span>
            <span><span className="font-semibold text-warning">{longestStreak}</span> longest streak</span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setSelectedYear(selectedYear - 1)}
            disabled={selectedYear <= earliestYear}
            data-testid="button-prev-year"
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <span className="text-sm font-medium px-3 min-w-[60px] text-center">{selectedYear}</span>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setSelectedYear(selectedYear + 1)}
            disabled={selectedYear >= currentYear}
            data-testid="button-next-year"
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 mb-6">
        {monthNames.map((monthName, monthIndex) => {
          const weeks = getMonthCalendar(monthIndex);
          
          return (
            <div key={monthIndex} className="bg-card/50 rounded-lg p-3 border border-border/50">
              <h4 className="text-sm font-semibold text-center mb-2">{monthName}</h4>
              
              <div className="space-y-1">
                <div className="grid grid-cols-7 gap-1 mb-1">
                  {dayNames.map((day, i) => (
                    <div key={i} className="text-[10px] text-center text-muted-foreground font-medium">
                      {day}
                    </div>
                  ))}
                </div>

                <TooltipProvider delayDuration={0}>
                  {weeks.map((week, weekIndex) => (
                    <div key={weekIndex} className="grid grid-cols-7 gap-1">
                      {week.map((date, dayIndex) => {
                        if (!date) {
                          return <div key={dayIndex} className="aspect-square" />;
                        }

                        const dateString = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
                        const dayData = yearData.get(dateString);

                        if (!dayData) {
                          return (
                            <div
                              key={dayIndex}
                              className="aspect-square rounded-sm bg-muted/30 dark:bg-muted/20"
                            />
                          );
                        }

                        return (
                          <Tooltip key={dayIndex}>
                            <TooltipTrigger asChild>
                              <div
                                onClick={() => handleDateClick(dateString)}
                                className={`aspect-square rounded-sm transition-all cursor-pointer hover:ring-2 hover:ring-primary/50 ${getColorClass(dayData.completionPercentage)}`}
                                data-testid={`day-${dayData.date}`}
                              />
                            </TooltipTrigger>
                            <TooltipContent side="top">
                              <div className="text-xs">
                                <div className="font-semibold">{formatDate(dayData.date)}</div>
                                <div className="mt-1">
                                  {dayData.totalTasks === 0 ? (
                                    <span className="text-muted-foreground">No tasks</span>
                                  ) : (
                                    <>
                                      <span className="text-primary font-medium">{dayData.tasksCompleted}/{dayData.totalTasks} tasks</span>
                                      <span className="ml-2 text-muted-foreground">({dayData.completionPercentage}%)</span>
                                    </>
                                  )}
                                </div>
                              </div>
                            </TooltipContent>
                          </Tooltip>
                        );
                      })}
                    </div>
                  ))}
                </TooltipProvider>
              </div>
            </div>
          );
        })}
      </div>

      <div className="flex items-center justify-center gap-2 text-xs text-muted-foreground">
        <span>Less</span>
        <div className="flex gap-1">
          <div className="w-3 h-3 rounded-sm bg-muted/30 dark:bg-muted/20" />
          <div className="w-3 h-3 rounded-sm bg-green-200/60 dark:bg-green-900/40" />
          <div className="w-3 h-3 rounded-sm bg-green-300/70 dark:bg-green-800/50" />
          <div className="w-3 h-3 rounded-sm bg-green-400/80 dark:bg-green-700/60" />
          <div className="w-3 h-3 rounded-sm bg-green-500 dark:bg-green-600" />
          <div className="w-3 h-3 rounded-sm bg-green-600 dark:bg-green-500" />
        </div>
        <span>More</span>
      </div>

      <Dialog open={!!selectedDate} onOpenChange={(open) => !open && setSelectedDate(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-start justify-between gap-4">
              <div className="space-y-1 flex-1 min-w-0">
                <span className="block">
                  {selectedDate && new Date(selectedDate + 'T00:00:00').toLocaleDateString('en-US', { 
                    weekday: 'long', 
                    year: 'numeric', 
                    month: 'long', 
                    day: 'numeric' 
                  })}
                </span>
                <div className="flex flex-wrap items-center gap-4 text-sm font-normal">
                  <span className="text-muted-foreground">
                    {selectedDateTasks.filter(t => t.completed).length} / {selectedDateTasks.length} tasks completed
                  </span>
                  <span className={`font-semibold ${
                    yearData.get(selectedDate || '')?.completionPercentage || 0 >= 80 
                      ? 'text-success' 
                      : yearData.get(selectedDate || '')?.completionPercentage || 0 >= 50
                      ? 'text-warning'
                      : 'text-muted-foreground'
                  }`}>
                    {yearData.get(selectedDate || '')?.completionPercentage || 0}% completion
                  </span>
                </div>
              </div>
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={() => setIsEditing(!isEditing)}
                className="text-primary hover:text-primary hover:bg-primary/10 shrink-0"
              >
                <Pencil className="h-4 w-4 mr-2" />
                {isEditing ? 'Done' : 'Edit'}
              </Button>
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-6 max-h-[500px] overflow-y-auto" data-testid="date-details-content">
            <div className="space-y-3">
              <h3 className="font-semibold text-lg flex items-center gap-2">
                <ListTodo className="h-5 w-5" />
                Tasks
              </h3>
              {selectedDateTasks.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  No tasks for this day
                </div>
              ) : (
                selectedDateTasks.map((task) => (
                  <div key={task.id} className="space-y-2">
                    <div className="flex items-center gap-3 p-3 rounded-lg border bg-muted/30" data-testid={`task-${task.id}`}>
                      <Checkbox
                        checked={task.completed}
                        onCheckedChange={() => handleToggleTask(task.id)}
                        className="data-[state=checked]:bg-success data-[state=checked]:border-success"
                        data-testid={`checkbox-task-${task.id}`}
                      />
                      <div className="flex-1">
                        <span className={`${task.completed ? 'line-through text-muted-foreground' : ''} font-medium`}>
                          {task.title}
                        </span>
                        <span className="ml-2 text-xs text-muted-foreground bg-muted px-2 py-1 rounded">
                          {task.category}
                        </span>
                      </div>
                      {isEditing && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDeleteTask(task.id)}
                          className="text-destructive hover:text-destructive hover:bg-destructive/10"
                          data-testid={`button-delete-task-${task.id}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      )}
                    </div>
                    {task.journal && (
                      <div className="ml-11 p-3 rounded-lg bg-primary/5 border border-primary/20" data-testid={`task-journal-${task.id}`}>
                        <div className="flex items-center gap-2 mb-2 text-sm font-medium text-primary">
                          <BookOpen className="h-4 w-4" />
                          Task Journal
                        </div>
                        <p className="text-sm text-muted-foreground whitespace-pre-wrap">{task.journal}</p>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>

            {isEditing && (
              <div className="flex gap-2 pt-2 border-t">
                <Input
                  placeholder="Add a new task..."
                  value={newTask}
                  onChange={(e) => setNewTask(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleAddTask()}
                  className="flex-1"
                  data-testid="input-add-task"
                />
                <Button onClick={handleAddTask} className="bg-primary hover:bg-primary/90" data-testid="button-add-task">
                  <Plus className="h-4 w-4 mr-2" />
                  Add
                </Button>
              </div>
            )}

            <div className="space-y-3 pt-4 border-t">
              <div className="flex items-center justify-between">
                <h3 className="font-semibold text-lg flex items-center gap-2">
                  <BookOpen className="h-5 w-5" />
                  Daily Journal
                </h3>
                {!isEditingJournal && (
                  <Button 
                    variant="outline" 
                    size="sm" 
                    onClick={() => setIsEditingJournal(true)}
                    className="text-primary hover:text-primary"
                    data-testid="button-edit-daily-journal"
                  >
                    <Pencil className="h-4 w-4 mr-2" />
                    {dailyJournal ? 'Edit' : 'Add'}
                  </Button>
                )}
              </div>
              {isEditingJournal ? (
                <div className="space-y-3">
                  <Textarea
                    placeholder="Write your thoughts, reflections, or notes for this day..."
                    value={dailyJournal}
                    onChange={(e) => setDailyJournal(e.target.value)}
                    className="min-h-[120px] resize-none"
                    data-testid="textarea-daily-journal"
                  />
                  <div className="flex justify-end gap-2">
                    <Button
                      variant="outline"
                      onClick={() => {
                        setIsEditingJournal(false);
                        const journalData = localStorage.getItem(`notes-${selectedDate}`);
                        setDailyJournal(journalData || '');
                      }}
                      data-testid="button-cancel-daily-journal"
                    >
                      Cancel
                    </Button>
                    <Button
                      onClick={handleSaveDailyJournal}
                      className="bg-primary hover:bg-primary/90"
                      data-testid="button-save-daily-journal"
                    >
                      Save Journal
                    </Button>
                  </div>
                </div>
              ) : dailyJournal ? (
                <div className="p-3 rounded-lg bg-muted/30 border" data-testid="daily-journal-content">
                  <p className="text-sm text-muted-foreground whitespace-pre-wrap">{dailyJournal}</p>
                </div>
              ) : (
                <div className="text-center py-4 text-muted-foreground text-sm">
                  No journal entry for this day
                </div>
              )}
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </Card>
  );
};

export default YearlyCalendar;
