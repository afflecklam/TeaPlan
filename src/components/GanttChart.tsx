import React, { useMemo } from 'react';
import { format, addDays, differenceInDays, startOfDay, isWithinInterval, parseISO } from 'date-fns';
import { Task } from '../types';
import { cn } from '../utils';

interface GanttChartProps {
  tasks: Task[];
  onTaskClick?: (task: Task) => void;
}

const COLUMN_WIDTH = 40;
const ROW_HEIGHT = 40;
const HEADER_HEIGHT = 60;
const SIDEBAR_WIDTH = 250;

export const GanttChart: React.FC<GanttChartProps> = ({ tasks, onTaskClick }) => {
  const { startDate, endDate, daysCount } = useMemo(() => {
    if (tasks.length === 0) {
      return { startDate: new Date(), endDate: new Date(), daysCount: 0 };
    }
    const startDates = tasks.map(t => parseISO(t.startDate));
    const endDates = tasks.map(t => parseISO(t.endDate));
    const minStart = startOfDay(new Date(Math.min(...startDates.map(d => d.getTime()))));
    const maxEnd = startOfDay(new Date(Math.max(...endDates.map(d => d.getTime()))));
    
    // Add some padding
    const start = addDays(minStart, -2);
    const end = addDays(maxEnd, 5);
    
    return {
      startDate: start,
      endDate: end,
      daysCount: differenceInDays(end, start) + 1
    };
  }, [tasks]);

  const timelineDays = useMemo(() => {
    return Array.from({ length: daysCount }, (_, i) => addDays(startDate, i));
  }, [startDate, daysCount]);

  const getTaskX = (dateStr: string) => {
    const date = parseISO(dateStr);
    return differenceInDays(date, startDate) * COLUMN_WIDTH;
  };

  const getTaskWidth = (duration: number) => {
    return duration * COLUMN_WIDTH;
  };

  return (
    <div className="w-full overflow-x-auto border border-zinc-800 rounded-xl bg-zinc-950/50 backdrop-blur-sm">
      <div 
        style={{ width: SIDEBAR_WIDTH + daysCount * COLUMN_WIDTH }}
        className="relative min-h-[400px]"
      >
        {/* Header */}
        <div className="sticky top-0 z-20 flex bg-zinc-900/90 backdrop-blur-md border-b border-zinc-800 h-[60px]">
          <div 
            className="flex-shrink-0 border-r border-zinc-800 flex items-center px-4 font-serif italic text-zinc-400 text-sm"
            style={{ width: SIDEBAR_WIDTH }}
          >
            任务名称
          </div>
          <div className="flex">
            {timelineDays.map((day, i) => (
              <div 
                key={i}
                className="flex-shrink-0 border-r border-zinc-800/50 flex flex-col items-center justify-center text-[10px] font-mono"
                style={{ width: COLUMN_WIDTH }}
              >
                <span className="text-zinc-500">{format(day, 'MM')}</span>
                <span className={cn(
                  "font-bold",
                  [0, 6].includes(day.getDay()) ? "text-orange-500" : "text-zinc-300"
                )}>
                  {format(day, 'dd')}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Grid & Tasks */}
        <div className="relative">
          {/* Vertical Grid Lines */}
          <div className="absolute inset-0 pointer-events-none flex" style={{ left: SIDEBAR_WIDTH }}>
            {timelineDays.map((_, i) => (
              <div 
                key={i}
                className="h-full border-r border-zinc-800/30"
                style={{ width: COLUMN_WIDTH }}
              />
            ))}
          </div>

          {/* Rows */}
          {tasks.map((task, index) => (
            <div 
              key={task.id}
              className="flex group hover:bg-zinc-800/30 transition-colors border-b border-zinc-800/50"
              style={{ height: ROW_HEIGHT }}
            >
              {/* Task Name Sidebar */}
              <div 
                className="flex-shrink-0 border-r border-zinc-800 px-4 flex items-center text-xs text-zinc-400 truncate group-hover:text-zinc-200 cursor-pointer"
                style={{ width: SIDEBAR_WIDTH }}
                onClick={() => onTaskClick?.(task)}
              >
                <span className="font-mono mr-2 text-[10px] opacity-50">{task.id}</span>
                <span className="truncate">{task.name}</span>
              </div>

              {/* Timeline Area */}
              <div className="relative flex-grow">
                <div 
                  className={cn(
                    "absolute top-2 h-6 rounded-full flex items-center px-2 text-[10px] font-bold text-white shadow-lg cursor-pointer transition-all hover:scale-[1.02]",
                    task.priority === '极高' ? "bg-red-500/80 border border-red-400" :
                    task.priority === '高' ? "bg-orange-500/80 border border-orange-400" :
                    "bg-zinc-600/80 border border-zinc-500"
                  )}
                  style={{ 
                    left: getTaskX(task.startDate),
                    width: getTaskWidth(task.duration)
                  }}
                  onClick={() => onTaskClick?.(task)}
                >
                  <span className="truncate">{task.progress}%</span>
                </div>
                
                {/* Dependencies Lines (Simplified) */}
                {task.dependencies.map(depId => {
                  const depTask = tasks.find(t => t.id === depId);
                  if (!depTask) return null;
                  const startX = getTaskX(depTask.endDate) + getTaskWidth(depTask.duration);
                  const endX = getTaskX(task.startDate);
                  if (endX <= startX) return null;
                  
                  return (
                    <svg key={depId} className="absolute inset-0 pointer-events-none overflow-visible">
                      <path 
                        d={`M ${startX} ${ROW_HEIGHT/2} L ${endX} ${ROW_HEIGHT/2}`}
                        stroke="rgba(255,255,255,0.1)"
                        strokeWidth="1"
                        fill="none"
                        markerEnd="url(#arrowhead)"
                      />
                    </svg>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
      
      {/* SVG Markers */}
      <svg width="0" height="0">
        <defs>
          <marker id="arrowhead" markerWidth="10" markerHeight="7" refX="0" refY="3.5" orient="auto">
            <polygon points="0 0, 10 3.5, 0 7" fill="rgba(255,255,255,0.1)" />
          </marker>
        </defs>
      </svg>
    </div>
  );
};
