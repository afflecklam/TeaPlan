import React, { useState, useMemo, useEffect } from 'react';
import { GanttChart } from './components/GanttChart';
import { TaskForm } from './components/TaskForm';
import { INITIAL_TASKS, PHASES } from './constants';
import { Task } from './types';
import { cn } from './utils';
import { Plus, LayoutGrid, List, Calendar, ChevronRight, Filter, Search, Download, Settings, Info, AlertCircle, CheckCircle2, Clock } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { format, parseISO, isAfter, isBefore, startOfDay } from 'date-fns';

export default function App() {
  const [tasks, setTasks] = useState<Task[]>(INITIAL_TASKS);
  const [view, setView] = useState<'gantt' | 'list'>('gantt');
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [isAddingTask, setIsAddingTask] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPhase, setSelectedPhase] = useState<string | 'all'>('all');

  const filteredTasks = useMemo(() => {
    return tasks.filter(t => {
      const matchesSearch = t.name.toLowerCase().includes(searchQuery.toLowerCase()) || t.id.includes(searchQuery);
      const matchesPhase = selectedPhase === 'all' || t.phase === selectedPhase;
      return matchesSearch && matchesPhase;
    });
  }, [tasks, searchQuery, selectedPhase]);

  const stats = useMemo(() => {
    const total = tasks.length;
    const completed = tasks.filter(t => t.progress === 100).length;
    const inProgress = tasks.filter(t => t.progress > 0 && t.progress < 100).length;
    const delayed = tasks.filter(t => {
      const end = parseISO(t.endDate);
      return isBefore(end, startOfDay(new Date())) && t.progress < 100;
    }).length;
    
    return { total, completed, inProgress, delayed };
  }, [tasks]);

  const handleSaveTask = (task: Task) => {
    if (editingTask) {
      setTasks(prev => prev.map(t => t.id === editingTask.id ? task : t));
    } else {
      setTasks(prev => [...prev, task]);
    }
    setEditingTask(null);
    setIsAddingTask(false);
  };

  return (
    <div className="min-h-screen bg-[#050505] text-zinc-300 font-sans selection:bg-orange-500/30">
      {/* Sidebar / Navigation */}
      <nav className="fixed left-0 top-0 bottom-0 w-16 bg-zinc-950 border-r border-zinc-900 flex flex-col items-center py-8 gap-8 z-40">
        <div className="w-10 h-10 bg-orange-600 rounded-xl flex items-center justify-center shadow-lg shadow-orange-900/20">
          <LayoutGrid className="w-6 h-6 text-white" />
        </div>
        <div className="flex flex-col gap-4">
          <button 
            onClick={() => setView('gantt')}
            className={cn(
              "p-3 rounded-xl transition-all",
              view === 'gantt' ? "bg-zinc-800 text-white" : "text-zinc-600 hover:text-zinc-400"
            )}
          >
            <Calendar className="w-5 h-5" />
          </button>
          <button 
            onClick={() => setView('list')}
            className={cn(
              "p-3 rounded-xl transition-all",
              view === 'list' ? "bg-zinc-800 text-white" : "text-zinc-600 hover:text-zinc-400"
            )}
          >
            <List className="w-5 h-5" />
          </button>
        </div>
        <div className="mt-auto flex flex-col gap-4">
          <button className="p-3 text-zinc-600 hover:text-zinc-400"><Settings className="w-5 h-5" /></button>
          <div className="w-8 h-8 rounded-full bg-zinc-800 border border-zinc-700 overflow-hidden">
            <img src="https://picsum.photos/seed/user/100/100" alt="User" referrerPolicy="no-referrer" />
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="pl-16 min-h-screen">
        {/* Header Section */}
        <header className="p-8 border-b border-zinc-900 bg-zinc-950/50 backdrop-blur-md sticky top-0 z-30">
          <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div>
              <div className="flex items-center gap-2 text-[10px] font-bold tracking-[0.2em] text-orange-500 uppercase mb-2">
                <div className="w-2 h-2 rounded-full bg-orange-500 animate-pulse" />
                项目筹备中 · 2026年4月25日开业
              </div>
              <h1 className="text-4xl font-serif italic text-white tracking-tight">
                椿田熟成茶行 <span className="text-zinc-600 not-italic font-sans font-light text-2xl ml-2">/ 西安赛格首店</span>
              </h1>
            </div>

            <div className="flex items-center gap-3">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                <input 
                  type="text" 
                  placeholder="搜索任务或ID..."
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  className="bg-zinc-900 border border-zinc-800 rounded-xl pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:border-orange-500/50 transition-all w-64"
                />
              </div>
              <button 
                onClick={() => setIsAddingTask(true)}
                className="bg-white text-black font-bold px-6 py-2.5 rounded-xl flex items-center gap-2 hover:bg-zinc-200 transition-all shadow-xl shadow-white/5"
              >
                <Plus className="w-4 h-4" />
                新增任务
              </button>
            </div>
          </div>

          {/* Stats Bar */}
          <div className="max-w-7xl mx-auto mt-8 grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { label: '总任务', value: stats.total, icon: Info, color: 'text-zinc-400' },
              { label: '已完成', value: stats.completed, icon: CheckCircle2, color: 'text-emerald-500' },
              { label: '进行中', value: stats.inProgress, icon: Clock, color: 'text-orange-500' },
              { label: '已逾期', value: stats.delayed, icon: AlertCircle, color: 'text-red-500' },
            ].map((stat, i) => (
              <div key={i} className="bg-zinc-900/50 border border-zinc-800/50 p-4 rounded-2xl flex items-center gap-4">
                <div className={cn("p-2 rounded-lg bg-zinc-950", stat.color)}>
                  <stat.icon className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-[10px] uppercase tracking-widest text-zinc-500 font-bold">{stat.label}</div>
                  <div className="text-xl font-mono font-bold text-white">{stat.value}</div>
                </div>
              </div>
            ))}
          </div>
        </header>

        {/* Content Area */}
        <div className="p-8 max-w-7xl mx-auto">
          {/* Phase Filter */}
          <div className="flex items-center gap-2 mb-8 overflow-x-auto pb-2 no-scrollbar">
            <button 
              onClick={() => setSelectedPhase('all')}
              className={cn(
                "px-4 py-1.5 rounded-full text-xs font-bold transition-all whitespace-nowrap",
                selectedPhase === 'all' ? "bg-orange-500 text-white" : "bg-zinc-900 text-zinc-500 hover:text-zinc-300"
              )}
            >
              全部阶段
            </button>
            {PHASES.map(phase => (
              <button 
                key={phase}
                onClick={() => setSelectedPhase(phase)}
                className={cn(
                  "px-4 py-1.5 rounded-full text-xs font-bold transition-all whitespace-nowrap",
                  selectedPhase === phase ? "bg-orange-500 text-white" : "bg-zinc-900 text-zinc-500 hover:text-zinc-300"
                )}
              >
                {phase}
              </button>
            ))}
          </div>

          <AnimatePresence mode="wait">
            {view === 'gantt' ? (
              <motion.div 
                key="gantt"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
              >
                <GanttChart 
                  tasks={filteredTasks} 
                  onTaskClick={(task) => setEditingTask(task)} 
                />
              </motion.div>
            ) : (
              <motion.div 
                key="list"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="space-y-4"
              >
                {filteredTasks.map((task, i) => (
                  <div 
                    key={task.id}
                    onClick={() => setEditingTask(task)}
                    className="group bg-zinc-950 border border-zinc-900 p-4 rounded-2xl flex items-center gap-6 hover:border-zinc-700 transition-all cursor-pointer"
                  >
                    <div className="w-12 h-12 rounded-xl bg-zinc-900 flex items-center justify-center text-xs font-mono font-bold text-zinc-500 group-hover:text-orange-500 transition-colors">
                      {task.id}
                    </div>
                    <div className="flex-grow">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-[10px] uppercase tracking-widest text-zinc-600 font-bold">{task.phase}</span>
                        {task.priority === '极高' && <span className="px-1.5 py-0.5 bg-red-500/10 text-red-500 text-[8px] font-bold rounded uppercase">CRITICAL</span>}
                      </div>
                      <h3 className="text-white font-medium group-hover:text-orange-100 transition-colors">{task.name}</h3>
                    </div>
                    <div className="text-right flex flex-col items-end gap-1">
                      <div className="text-[10px] font-mono text-zinc-500">{task.startDate} → {task.endDate}</div>
                      <div className="w-32 h-1.5 bg-zinc-900 rounded-full overflow-hidden">
                        <div 
                          className={cn(
                            "h-full transition-all duration-500",
                            task.progress === 100 ? "bg-emerald-500" : "bg-orange-500"
                          )}
                          style={{ width: `${task.progress}%` }}
                        />
                      </div>
                    </div>
                    <ChevronRight className="w-5 h-5 text-zinc-800 group-hover:text-zinc-600 transition-colors" />
                  </div>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>

      {/* Modals */}
      {(isAddingTask || editingTask) && (
        <TaskForm 
          task={editingTask || undefined}
          allTasks={tasks}
          onSave={handleSaveTask}
          onCancel={() => {
            setIsAddingTask(false);
            setEditingTask(null);
          }}
        />
      )}

      {/* Footer / Meta */}
      <footer className="pl-16 p-8 border-t border-zinc-900 text-center">
        <div className="text-[10px] uppercase tracking-[0.3em] text-zinc-600 font-bold">
          TeaPlan v1.0 · Chuntian Aged Tea Shop Project Management
        </div>
      </footer>
    </div>
  );
}
