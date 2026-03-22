import React, { useState, useEffect } from 'react';
import { Task } from '../types';
import { PHASES } from '../constants';
import { cn } from '../utils';
import { X, Plus, Calendar, User, Info, AlertCircle } from 'lucide-react';
import { format, addDays, parseISO } from 'date-fns';

interface TaskFormProps {
  task?: Task;
  allTasks: Task[];
  onSave: (task: Task) => void;
  onCancel: () => void;
}

export const TaskForm: React.FC<TaskFormProps> = ({ task, allTasks, onSave, onCancel }) => {
  const [formData, setFormData] = useState<Partial<Task>>({
    id: '',
    name: '',
    phase: PHASES[0],
    dependencies: [],
    duration: 1,
    startDate: format(new Date(), 'yyyy-MM-dd'),
    endDate: format(new Date(), 'yyyy-MM-dd'),
    priority: '中',
    progress: 0,
    ...task
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (formData.startDate && formData.duration) {
      const start = parseISO(formData.startDate);
      const end = addDays(start, (formData.duration || 1) - 1);
      setFormData(prev => ({ ...prev, endDate: format(end, 'yyyy-MM-dd') }));
    }
  }, [formData.startDate, formData.duration]);

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!formData.id) newErrors.id = 'ID是必填项';
    if (!formData.name) newErrors.name = '任务名称是必填项';
    if (!formData.duration || formData.duration < 1) newErrors.duration = '持续时间必须大于0';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validate()) {
      onSave(formData as Task);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
      <div className="w-full max-w-2xl bg-zinc-900 border border-zinc-800 rounded-2xl shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between p-6 border-b border-zinc-800">
          <h2 className="text-xl font-serif italic text-white flex items-center gap-2">
            {task ? '编辑任务' : '新增任务'}
            <span className="text-xs font-mono text-zinc-500 not-italic">/ {formData.id || 'NEW'}</span>
          </h2>
          <button onClick={onCancel} className="p-2 hover:bg-zinc-800 rounded-full transition-colors">
            <X className="w-5 h-5 text-zinc-400" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Basic Info */}
            <div className="space-y-4">
              <div>
                <label className="block text-[10px] uppercase tracking-widest text-zinc-500 font-bold mb-1">任务ID</label>
                <input 
                  type="text"
                  value={formData.id}
                  onChange={e => setFormData(prev => ({ ...prev, id: e.target.value }))}
                  className={cn(
                    "w-full bg-zinc-950 border border-zinc-800 rounded-lg px-4 py-2 text-sm text-white focus:outline-none focus:border-orange-500/50 transition-colors",
                    errors.id && "border-red-500/50"
                  )}
                  placeholder="例如: 1.1"
                />
                {errors.id && <p className="text-[10px] text-red-500 mt-1">{errors.id}</p>}
              </div>

              <div>
                <label className="block text-[10px] uppercase tracking-widest text-zinc-500 font-bold mb-1">任务名称</label>
                <input 
                  type="text"
                  value={formData.name}
                  onChange={e => setFormData(prev => ({ ...prev, name: e.target.value }))}
                  className={cn(
                    "w-full bg-zinc-950 border border-zinc-800 rounded-lg px-4 py-2 text-sm text-white focus:outline-none focus:border-orange-500/50 transition-colors",
                    errors.name && "border-red-500/50"
                  )}
                  placeholder="输入任务描述..."
                />
                {errors.name && <p className="text-[10px] text-red-500 mt-1">{errors.name}</p>}
              </div>

              <div>
                <label className="block text-[10px] uppercase tracking-widest text-zinc-500 font-bold mb-1">所属阶段</label>
                <select 
                  value={formData.phase}
                  onChange={e => setFormData(prev => ({ ...prev, phase: e.target.value }))}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-4 py-2 text-sm text-white focus:outline-none focus:border-orange-500/50 transition-colors"
                >
                  {PHASES.map(p => <option key={p} value={p}>{p}</option>)}
                </select>
              </div>
            </div>

            {/* Timeline & Priority */}
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] uppercase tracking-widest text-zinc-500 font-bold mb-1">开始日期</label>
                  <div className="relative">
                    <Calendar className="absolute left-3 top-2.5 w-4 h-4 text-zinc-500" />
                    <input 
                      type="date"
                      value={formData.startDate}
                      onChange={e => setFormData(prev => ({ ...prev, startDate: e.target.value }))}
                      className="w-full bg-zinc-950 border border-zinc-800 rounded-lg pl-10 pr-4 py-2 text-sm text-white focus:outline-none focus:border-orange-500/50 transition-colors"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-[10px] uppercase tracking-widest text-zinc-500 font-bold mb-1">持续天数</label>
                  <input 
                    type="number"
                    value={formData.duration}
                    onChange={e => setFormData(prev => ({ ...prev, duration: parseInt(e.target.value) || 0 }))}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-4 py-2 text-sm text-white focus:outline-none focus:border-orange-500/50 transition-colors"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] uppercase tracking-widest text-zinc-500 font-bold mb-1">优先级</label>
                <div className="flex gap-2">
                  {['极高', '高', '中', '低'].map(p => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => setFormData(prev => ({ ...prev, priority: p as any }))}
                      className={cn(
                        "flex-1 py-2 text-[10px] font-bold rounded-lg border transition-all",
                        formData.priority === p 
                          ? "bg-orange-500/20 border-orange-500 text-orange-500" 
                          : "bg-zinc-950 border-zinc-800 text-zinc-500 hover:border-zinc-700"
                      )}
                    >
                      {p}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-[10px] uppercase tracking-widest text-zinc-500 font-bold mb-1">进度 ({formData.progress}%)</label>
                <input 
                  type="range"
                  min="0"
                  max="100"
                  value={formData.progress}
                  onChange={e => setFormData(prev => ({ ...prev, progress: parseInt(e.target.value) }))}
                  className="w-full h-1.5 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-orange-500"
                />
              </div>
            </div>
          </div>

          {/* Dependencies */}
          <div>
            <label className="block text-[10px] uppercase tracking-widest text-zinc-500 font-bold mb-1">前置依赖 (多选)</label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-32 overflow-y-auto p-2 bg-zinc-950 rounded-lg border border-zinc-800">
              {allTasks.filter(t => t.id !== formData.id).map(t => (
                <label key={t.id} className="flex items-center gap-2 p-2 hover:bg-zinc-900 rounded cursor-pointer transition-colors group">
                  <input 
                    type="checkbox"
                    checked={formData.dependencies?.includes(t.id)}
                    onChange={e => {
                      const deps = formData.dependencies || [];
                      if (e.target.checked) {
                        setFormData(prev => ({ ...prev, dependencies: [...deps, t.id] }));
                      } else {
                        setFormData(prev => ({ ...prev, dependencies: deps.filter(id => id !== t.id) }));
                      }
                    }}
                    className="w-3 h-3 rounded border-zinc-700 bg-zinc-800 text-orange-500 focus:ring-0"
                  />
                  <span className="text-[10px] text-zinc-400 group-hover:text-zinc-200 truncate">
                    <span className="font-mono opacity-50 mr-1">{t.id}</span>
                    {t.name}
                  </span>
                </label>
              ))}
            </div>
          </div>

          <div className="flex gap-4 pt-4">
            <button
              type="button"
              onClick={onCancel}
              className="flex-1 py-3 px-6 bg-zinc-800 hover:bg-zinc-700 text-white font-bold rounded-xl transition-all"
            >
              取消
            </button>
            <button
              type="submit"
              className="flex-[2] py-3 px-6 bg-orange-600 hover:bg-orange-500 text-white font-bold rounded-xl shadow-lg shadow-orange-900/20 transition-all"
            >
              保存任务
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
