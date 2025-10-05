import { useState, useEffect } from 'react';
import { Card } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { Button } from '@/components/ui/button';
import { Award, Target, Calendar as CalendarIcon, TrendingUp, CheckCircle2 } from 'lucide-react';
import { format } from 'date-fns';

interface CategoryStat {
  category: string;
  totalDaysWithTasks: number;
  perfectDays: number;
  totalTasksCompleted: number;
  totalTasks: number;
  averageCompletion: number;
  completionRate: number;
}

const CategoryStats = () => {
  const [timePeriod, setTimePeriod] = useState<string>('30');
  const [customStartDate, setCustomStartDate] = useState<Date | undefined>(undefined);
  const [customEndDate, setCustomEndDate] = useState<Date | undefined>(undefined);
  const [categoryStats, setCategoryStats] = useState<CategoryStat[]>([]);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  useEffect(() => {
    const handleStorageChange = () => {
      setRefreshTrigger(prev => prev + 1);
    };

    window.addEventListener('storage', handleStorageChange);
    window.addEventListener('tasksUpdated', handleStorageChange);

    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('tasksUpdated', handleStorageChange);
    };
  }, []);

  useEffect(() => {
    calculateCategoryStats();
  }, [timePeriod, customStartDate, customEndDate, refreshTrigger]);

  const calculateCategoryStats = () => {
    const today = new Date();
    let startDate: Date;
    let endDate: Date = today;
    let days: number;

    if (timePeriod === 'custom') {
      if (!customStartDate || !customEndDate) {
        setCategoryStats([]);
        return;
      }
      startDate = customStartDate;
      endDate = customEndDate;
      days = Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24)) + 1;
    } else {
      days = parseInt(timePeriod);
      startDate = new Date(today);
      startDate.setDate(today.getDate() - days + 1);
    }

    const categoryMap = new Map<string, {
      daysWithTasks: Set<string>;
      perfectDays: Set<string>;
      totalCompleted: number;
      totalTasks: number;
      dailyCompletions: number[];
    }>();

    for (let i = 0; i < days; i++) {
      const date = new Date(startDate);
      date.setDate(startDate.getDate() + i);
      const dateString = date.toISOString().split('T')[0];
      
      const tasksData = localStorage.getItem(`tasks-${dateString}`);
      if (tasksData) {
        const tasks = JSON.parse(tasksData);
        
        const categoriesInDay = new Map<string, { completed: number; total: number }>();
        
        tasks.forEach((task: any) => {
          const cat = task.category || 'Uncategorized';
          const existing = categoriesInDay.get(cat) || { completed: 0, total: 0 };
          categoriesInDay.set(cat, {
            completed: existing.completed + (task.completed ? 1 : 0),
            total: existing.total + 1
          });
        });

        categoriesInDay.forEach((data, cat) => {
          if (!categoryMap.has(cat)) {
            categoryMap.set(cat, {
              daysWithTasks: new Set(),
              perfectDays: new Set(),
              totalCompleted: 0,
              totalTasks: 0,
              dailyCompletions: []
            });
          }

          const catData = categoryMap.get(cat)!;
          catData.daysWithTasks.add(dateString);
          catData.totalCompleted += data.completed;
          catData.totalTasks += data.total;
          
          const dayCompletion = data.total > 0 ? Math.round((data.completed / data.total) * 100) : 0;
          catData.dailyCompletions.push(dayCompletion);
          
          if (data.completed === data.total && data.total > 0) {
            catData.perfectDays.add(dateString);
          }
        });
      }
    }

    const stats: CategoryStat[] = Array.from(categoryMap.entries())
      .map(([category, data]) => ({
        category,
        totalDaysWithTasks: data.daysWithTasks.size,
        perfectDays: data.perfectDays.size,
        totalTasksCompleted: data.totalCompleted,
        totalTasks: data.totalTasks,
        averageCompletion: data.dailyCompletions.length > 0
          ? Math.round(data.dailyCompletions.reduce((a, b) => a + b, 0) / data.dailyCompletions.length)
          : 0,
        completionRate: data.totalTasks > 0
          ? Math.round((data.totalCompleted / data.totalTasks) * 100)
          : 0
      }))
      .sort((a, b) => b.completionRate - a.completionRate);

    setCategoryStats(stats);
  };

  const getPeriodLabel = () => {
    if (timePeriod === 'custom' && customStartDate && customEndDate) {
      return `${format(customStartDate, 'MMM dd')} - ${format(customEndDate, 'MMM dd')}`;
    }
    return `Last ${timePeriod} Days`;
  };

  return (
    <Card className="p-6 shadow-lg bg-gradient-to-br from-card via-card to-muted/20">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <Award className="h-6 w-6 text-primary" />
          <h2 className="text-2xl font-bold">Category Statistics ({getPeriodLabel()})</h2>
        </div>
        <div className="flex items-center gap-2">
          <Select value={timePeriod} onValueChange={setTimePeriod}>
            <SelectTrigger className="w-[140px]" data-testid="select-category-stats-period">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="7">Last 7 Days</SelectItem>
              <SelectItem value="14">Last 14 Days</SelectItem>
              <SelectItem value="30">Last 30 Days</SelectItem>
              <SelectItem value="90">Last 90 Days</SelectItem>
              <SelectItem value="custom">Custom Range</SelectItem>
            </SelectContent>
          </Select>
          {timePeriod === 'custom' && (
            <Popover>
              <PopoverTrigger asChild>
                <Button variant="outline" size="sm" data-testid="button-select-custom-dates">
                  <CalendarIcon className="h-4 w-4 mr-2" />
                  Select Dates
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="end">
                <div className="p-3 space-y-3">
                  <div>
                    <p className="text-sm font-medium mb-2">Start Date</p>
                    <Calendar
                      mode="single"
                      selected={customStartDate}
                      onSelect={setCustomStartDate}
                      disabled={(date) => date > new Date()}
                    />
                  </div>
                  <div>
                    <p className="text-sm font-medium mb-2">End Date</p>
                    <Calendar
                      mode="single"
                      selected={customEndDate}
                      onSelect={setCustomEndDate}
                      disabled={(date) => date > new Date() || (customStartDate && date < customStartDate)}
                    />
                  </div>
                </div>
              </PopoverContent>
            </Popover>
          )}
        </div>
      </div>

      {categoryStats.length === 0 ? (
        <div className="text-center py-12 text-muted-foreground">
          <Award className="h-12 w-12 mx-auto mb-3 opacity-50" />
          <p>No category data available for this period</p>
        </div>
      ) : (
        <div className="space-y-4">
          {categoryStats.map((stat) => (
            <Card 
              key={stat.category} 
              className="p-5 bg-gradient-to-br from-muted/30 to-muted/10 border-muted"
              data-testid={`category-stat-${stat.category}`}
            >
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h3 className="text-lg font-bold text-foreground mb-1">{stat.category}</h3>
                  <p className="text-sm text-muted-foreground">
                    {stat.totalDaysWithTasks} {stat.totalDaysWithTasks === 1 ? 'day' : 'days'} with tasks
                  </p>
                </div>
                <div className="text-right">
                  <div className={`text-2xl font-bold ${
                    stat.completionRate >= 80 ? 'text-success' :
                    stat.completionRate >= 60 ? 'text-warning' :
                    'text-muted-foreground'
                  }`}>
                    {stat.completionRate}%
                  </div>
                  <p className="text-xs text-muted-foreground">Completion Rate</p>
                </div>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                <div className="p-3 rounded-lg bg-gradient-to-br from-success/10 to-success/5 border border-success/20">
                  <div className="flex items-center gap-2 mb-1">
                    <CheckCircle2 className="h-4 w-4 text-success" />
                    <span className="text-xs font-medium text-muted-foreground">Perfect Days</span>
                  </div>
                  <div className="text-xl font-bold text-success" data-testid={`stat-perfect-days-${stat.category}`}>
                    {stat.perfectDays}
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {stat.totalDaysWithTasks > 0 
                      ? `${Math.round((stat.perfectDays / stat.totalDaysWithTasks) * 100)}% of days`
                      : '0% of days'
                    }
                  </div>
                </div>

                <div className="p-3 rounded-lg bg-gradient-to-br from-primary/10 to-primary/5 border border-primary/20">
                  <div className="flex items-center gap-2 mb-1">
                    <Target className="h-4 w-4 text-primary" />
                    <span className="text-xs font-medium text-muted-foreground">Avg. Daily</span>
                  </div>
                  <div className="text-xl font-bold text-primary" data-testid={`stat-avg-completion-${stat.category}`}>
                    {stat.averageCompletion}%
                  </div>
                  <div className="text-xs text-muted-foreground">Per active day</div>
                </div>

                <div className="p-3 rounded-lg bg-gradient-to-br from-accent/10 to-accent/5 border border-accent/20">
                  <div className="flex items-center gap-2 mb-1">
                    <TrendingUp className="h-4 w-4 text-accent" />
                    <span className="text-xs font-medium text-muted-foreground">Completed</span>
                  </div>
                  <div className="text-xl font-bold text-accent" data-testid={`stat-completed-tasks-${stat.category}`}>
                    {stat.totalTasksCompleted}
                  </div>
                  <div className="text-xs text-muted-foreground">Tasks done</div>
                </div>

                <div className="p-3 rounded-lg bg-gradient-to-br from-muted/20 to-muted/5 border border-muted">
                  <div className="flex items-center gap-2 mb-1">
                    <CalendarIcon className="h-4 w-4 text-muted-foreground" />
                    <span className="text-xs font-medium text-muted-foreground">Total Tasks</span>
                  </div>
                  <div className="text-xl font-bold text-foreground" data-testid={`stat-total-tasks-${stat.category}`}>
                    {stat.totalTasks}
                  </div>
                  <div className="text-xs text-muted-foreground">All time</div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </Card>
  );
};

export default CategoryStats;
