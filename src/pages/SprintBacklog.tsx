import { useState } from 'react';
import { useStore } from '../store/useStore';
import type { Task } from '../types';
import { Modal, ConfirmDialog, Badge, Avatar, EmptyState } from '../components/UI';
import { priorityColors, priorityDotColors, statusColors, typeColors, formatDate, isOverdue, generateId } from '../utils/helpers';
import { Flag, GripVertical, Search, Filter, Plus, Trash2, CalendarDays, Clock, X } from 'lucide-react';

const columns: { id: Task['status']; label: string; color: string }[] = [
    { id: 'To Do', label: 'To Do', color: 'border-gray-300' },
    { id: 'In Progress', label: 'In Progress', color: 'border-blue-400' },
    { id: 'In Review', label: 'In Review', color: 'border-purple-400' },
    { id: 'Done', label: 'Done', color: 'border-success-400' },
];

interface SprintBacklogProps {
    globalSearch?: string;
}

export function SprintBacklog({ globalSearch = '' }: SprintBacklogProps) {
    const { tasks, sprints, teamMembers, modules, addTask, updateTask, deleteTask, addActivity, getNextTaskId } = useStore();
    const [selectedTask, setSelectedTask] = useState<Task | null>(null);
    const [showAddModal, setShowAddModal] = useState(false);
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
    const [search, setSearch] = useState('');
    const [filterOwner, setFilterOwner] = useState('');
    const [filterPriority, setFilterPriority] = useState('');
    const [filterModule, setFilterModule] = useState('');
    const [filterSprint, setFilterSprint] = useState('');
    const [showFilters, setShowFilters] = useState(false);
    const [draggedTask, setDraggedTask] = useState<string | null>(null);

    const searchTerm = globalSearch || search;
    const currentSprint = sprints.find((s) => s.status === 'In Progress');

    const filteredTasks = tasks.filter((t) => {
        if (searchTerm && !t.name.toLowerCase().includes(searchTerm.toLowerCase()) && !t.id.toLowerCase().includes(searchTerm.toLowerCase())) return false;
        if (filterOwner && t.owner !== filterOwner) return false;
        if (filterPriority && t.priority !== filterPriority) return false;
        if (filterModule && t.module !== filterModule) return false;
        if (filterSprint && t.sprint !== filterSprint) return false;
        return true;
    });

    const handleDragStart = (taskId: string) => setDraggedTask(taskId);
    const handleDragOver = (e: React.DragEvent) => e.preventDefault();
    const handleDrop = (status: Task['status']) => {
        if (draggedTask) {
            updateTask(draggedTask, { status });
            addActivity({ id: generateId(), action: `moved to ${status}`, entity: 'task', entityId: draggedTask, timestamp: new Date().toISOString(), user: 'You' });
            setDraggedTask(null);
        }
    };

    const [newTask, setNewTask] = useState<Partial<Task>>({
        name: '', type: 'Feature', priority: 'Medium', status: 'To Do', owner: '',
        estimatedHours: 0, actualHours: 0, module: '', description: '', dueDate: '',
        startDate: '', sprint: currentSprint?.id || '', notes: '', hasBlocker: false, blockerNote: '',
    });

    const handleAddTask = () => {
        const id = getNextTaskId();
        const now = new Date().toISOString();
        addTask({
            ...newTask as Task,
            id,
            completedDate: '',
            createdAt: now,
            updatedAt: now,
        });
        addActivity({ id: generateId(), action: 'created', entity: 'task', entityId: id, timestamp: now, user: 'You' });
        setShowAddModal(false);
        setNewTask({
            name: '', type: 'Feature', priority: 'Medium', status: 'To Do', owner: '',
            estimatedHours: 0, actualHours: 0, module: '', description: '', dueDate: '',
            startDate: '', sprint: currentSprint?.id || '', notes: '', hasBlocker: false, blockerNote: '',
        });
    };

    const handleSaveTask = () => {
        if (!selectedTask) return;
        updateTask(selectedTask.id, selectedTask);
        setSelectedTask(null);
    };

    const handleDeleteTask = () => {
        if (!selectedTask) return;
        deleteTask(selectedTask.id);
        setSelectedTask(null);
    };

    const clearFilters = () => {
        setFilterOwner('');
        setFilterPriority('');
        setFilterModule('');
        setFilterSprint('');
        setSearch('');
    };

    const hasActiveFilters = filterOwner || filterPriority || filterModule || filterSprint || search;

    return (
        <div>
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-6">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Sprint Backlog</h1>
                    <p className="text-sm text-gray-500 mt-0.5">Drag and drop tasks to update their status</p>
                </div>
                <div className="flex items-center gap-2">
                    <div className="relative">
                        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                        <input
                            type="text"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Search tasks..."
                            className="pl-9 pr-4 py-2 text-sm bg-white border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-400 w-48"
                        />
                    </div>
                    <button onClick={() => setShowFilters(!showFilters)} className={`flex items-center gap-1.5 px-3 py-2 text-sm rounded-lg border transition-colors ${showFilters || hasActiveFilters ? 'bg-primary-50 border-primary-200 text-primary-700' : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-50'}`}>
                        <Filter size={16} />
                        <span className="hidden sm:inline">Filters</span>
                    </button>
                    <button onClick={() => setShowAddModal(true)} className="flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-white bg-primary-500 rounded-lg hover:bg-primary-600 transition-colors shadow-sm">
                        <Plus size={16} />
                        Add Task
                    </button>
                </div>
            </div>

            {/* Filters */}
            {showFilters && (
                <div className="bg-white rounded-xl border border-gray-200 p-4 mb-4 flex flex-wrap gap-3 items-center">
                    <select value={filterOwner} onChange={(e) => setFilterOwner(e.target.value)} className="text-sm border border-gray-200 rounded-lg px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-primary-500/20">
                        <option value="">All Owners</option>
                        {teamMembers.map((m) => <option key={m.id} value={m.name}>{m.name}</option>)}
                    </select>
                    <select value={filterPriority} onChange={(e) => setFilterPriority(e.target.value)} className="text-sm border border-gray-200 rounded-lg px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-primary-500/20">
                        <option value="">All Priorities</option>
                        <option>Critical</option><option>High</option><option>Medium</option><option>Low</option>
                    </select>
                    <select value={filterModule} onChange={(e) => setFilterModule(e.target.value)} className="text-sm border border-gray-200 rounded-lg px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-primary-500/20">
                        <option value="">All Modules</option>
                        {modules.map((m) => <option key={m.id} value={m.name}>{m.name}</option>)}
                    </select>
                    <select value={filterSprint} onChange={(e) => setFilterSprint(e.target.value)} className="text-sm border border-gray-200 rounded-lg px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-primary-500/20">
                        <option value="">All Sprints</option>
                        {sprints.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                    </select>
                    {hasActiveFilters && (
                        <button onClick={clearFilters} className="text-sm text-gray-500 hover:text-gray-700 flex items-center gap-1">
                            <X size={14} /> Clear
                        </button>
                    )}
                </div>
            )}

            {/* Kanban Board */}
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
                {columns.map((col) => {
                    const colTasks = filteredTasks.filter((t) => t.status === col.id);
                    return (
                        <div
                            key={col.id}
                            className={`bg-gray-50/80 rounded-xl border-t-2 ${col.color} min-h-[400px]`}
                            onDragOver={handleDragOver}
                            onDrop={() => handleDrop(col.id)}
                        >
                            <div className="flex items-center justify-between px-4 py-3">
                                <div className="flex items-center gap-2">
                                    <h3 className="text-sm font-semibold text-gray-700">{col.label}</h3>
                                    <span className="text-xs font-medium text-gray-400 bg-gray-200 rounded-full w-5 h-5 flex items-center justify-center">
                                        {colTasks.length}
                                    </span>
                                </div>
                            </div>
                            <div className="px-2 pb-2 space-y-2">
                                {colTasks.length === 0 && (
                                    <div className="text-center py-8 text-xs text-gray-400">Drop tasks here</div>
                                )}
                                {colTasks.map((task) => (
                                    <div
                                        key={task.id}
                                        draggable
                                        onDragStart={() => handleDragStart(task.id)}
                                        onClick={() => setSelectedTask({ ...task })}
                                        className={`bg-white rounded-lg border border-gray-200 p-3 cursor-pointer hover:shadow-md transition-all hover:border-gray-300 group ${draggedTask === task.id ? 'opacity-50' : ''
                                            } ${isOverdue(task.dueDate, task.status) ? 'ring-1 ring-danger-300' : ''}`}
                                    >
                                        <div className="flex items-start gap-2 mb-2">
                                            <GripVertical size={14} className="text-gray-300 mt-0.5 opacity-0 group-hover:opacity-100 transition-opacity shrink-0" />
                                            <div className="flex-1 min-w-0">
                                                <div className="flex items-center gap-1.5 mb-1">
                                                    <span className="text-xs font-mono text-gray-400">{task.id}</span>
                                                    {task.hasBlocker && <Flag size={12} className="text-danger-500" />}
                                                    {isOverdue(task.dueDate, task.status) && (
                                                        <span className="text-[10px] font-medium text-danger-600 bg-danger-50 px-1.5 py-0.5 rounded">OVERDUE</span>
                                                    )}
                                                </div>
                                                <p className="text-sm font-medium text-gray-900 line-clamp-2">{task.name}</p>
                                            </div>
                                        </div>
                                        <div className="flex items-center flex-wrap gap-1.5 mb-2">
                                            <Badge className={typeColors[task.type]}>{task.type}</Badge>
                                            <Badge className={priorityColors[task.priority]} dot dotColor={priorityDotColors[task.priority]}>{task.priority}</Badge>
                                        </div>
                                        <div className="flex items-center gap-1.5 text-xs text-gray-400 mb-2">
                                            <span className="bg-gray-100 px-1.5 py-0.5 rounded text-gray-500">{task.module}</span>
                                        </div>
                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center gap-1.5">
                                                <Avatar name={task.owner} size="sm" />
                                                <span className="text-xs text-gray-600">{task.owner}</span>
                                            </div>
                                            <div className="flex items-center gap-2 text-xs text-gray-400">
                                                <span className="flex items-center gap-0.5"><Clock size={11} />{task.estimatedHours}h</span>
                                                {task.dueDate && <span className="flex items-center gap-0.5"><CalendarDays size={11} />{formatDate(task.dueDate).replace(', 2026', '')}</span>}
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* Task Detail Modal */}
            <Modal isOpen={!!selectedTask} onClose={() => setSelectedTask(null)} title={`Edit Task ${selectedTask?.id || ''}`}>
                {selectedTask && (
                    <div className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Task Name</label>
                            <input type="text" value={selectedTask.name} onChange={(e) => setSelectedTask({ ...selectedTask, name: e.target.value })} className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500/20" />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Type</label>
                                <select value={selectedTask.type} onChange={(e) => setSelectedTask({ ...selectedTask, type: e.target.value as any })} className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500/20">
                                    <option>Feature</option><option>Bug</option><option>Task</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Priority</label>
                                <select value={selectedTask.priority} onChange={(e) => setSelectedTask({ ...selectedTask, priority: e.target.value as any })} className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500/20">
                                    <option>Critical</option><option>High</option><option>Medium</option><option>Low</option>
                                </select>
                            </div>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                                <select value={selectedTask.status} onChange={(e) => setSelectedTask({ ...selectedTask, status: e.target.value as any })} className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500/20">
                                    <option>Backlog</option><option>To Do</option><option>In Progress</option><option>In Review</option><option>Done</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Owner</label>
                                <select value={selectedTask.owner} onChange={(e) => setSelectedTask({ ...selectedTask, owner: e.target.value })} className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500/20">
                                    <option value="">Select</option>
                                    {teamMembers.map((m) => <option key={m.id} value={m.name}>{m.name}</option>)}
                                </select>
                            </div>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                            <textarea rows={3} value={selectedTask.description} onChange={(e) => setSelectedTask({ ...selectedTask, description: e.target.value })} className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500/20" />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Estimated Hours</label>
                                <input type="number" value={selectedTask.estimatedHours} onChange={(e) => setSelectedTask({ ...selectedTask, estimatedHours: +e.target.value })} className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500/20" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Actual Hours</label>
                                <input type="number" value={selectedTask.actualHours} onChange={(e) => setSelectedTask({ ...selectedTask, actualHours: +e.target.value })} className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500/20" />
                            </div>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Module</label>
                                <select value={selectedTask.module} onChange={(e) => setSelectedTask({ ...selectedTask, module: e.target.value })} className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500/20">
                                    <option value="">Select</option>
                                    {modules.map((m) => <option key={m.id} value={m.name}>{m.name}</option>)}
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Sprint</label>
                                <select value={selectedTask.sprint} onChange={(e) => setSelectedTask({ ...selectedTask, sprint: e.target.value })} className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500/20">
                                    <option value="">Select</option>
                                    {sprints.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                                </select>
                            </div>
                        </div>
                        <div className="grid grid-cols-3 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Start Date</label>
                                <input type="date" value={selectedTask.startDate} onChange={(e) => setSelectedTask({ ...selectedTask, startDate: e.target.value })} className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500/20" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Due Date</label>
                                <input type="date" value={selectedTask.dueDate} onChange={(e) => setSelectedTask({ ...selectedTask, dueDate: e.target.value })} className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500/20" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Completed</label>
                                <input type="date" value={selectedTask.completedDate} onChange={(e) => setSelectedTask({ ...selectedTask, completedDate: e.target.value })} className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500/20" />
                            </div>
                        </div>
                        <div className="flex items-center gap-3">
                            <label className="flex items-center gap-2 text-sm">
                                <input type="checkbox" checked={selectedTask.hasBlocker} onChange={(e) => setSelectedTask({ ...selectedTask, hasBlocker: e.target.checked })} className="rounded border-gray-300 text-primary-500 focus:ring-primary-500" />
                                <span className="text-gray-700">Has Blocker</span>
                            </label>
                        </div>
                        {selectedTask.hasBlocker && (
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Blocker Details</label>
                                <input type="text" value={selectedTask.blockerNote} onChange={(e) => setSelectedTask({ ...selectedTask, blockerNote: e.target.value })} className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500/20" />
                            </div>
                        )}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Notes</label>
                            <textarea rows={2} value={selectedTask.notes} onChange={(e) => setSelectedTask({ ...selectedTask, notes: e.target.value })} className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500/20" />
                        </div>
                        <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                            <button onClick={() => setShowDeleteConfirm(true)} className="flex items-center gap-1.5 text-sm text-danger-600 hover:text-danger-700">
                                <Trash2 size={16} /> Delete Task
                            </button>
                            <div className="flex gap-2">
                                <button onClick={() => setSelectedTask(null)} className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors">Cancel</button>
                                <button onClick={handleSaveTask} className="px-4 py-2 text-sm font-medium text-white bg-primary-500 rounded-lg hover:bg-primary-600 transition-colors">Save Changes</button>
                            </div>
                        </div>
                    </div>
                )}
            </Modal>

            {/* Add Task Modal */}
            <Modal isOpen={showAddModal} onClose={() => setShowAddModal(false)} title="Add New Task">
                <div className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Task Name *</label>
                        <input type="text" value={newTask.name} onChange={(e) => setNewTask({ ...newTask, name: e.target.value })} className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500/20" placeholder="Enter task name" />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Type</label>
                            <select value={newTask.type} onChange={(e) => setNewTask({ ...newTask, type: e.target.value as any })} className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500/20">
                                <option>Feature</option><option>Bug</option><option>Task</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Priority</label>
                            <select value={newTask.priority} onChange={(e) => setNewTask({ ...newTask, priority: e.target.value as any })} className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500/20">
                                <option>Critical</option><option>High</option><option>Medium</option><option>Low</option>
                            </select>
                        </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Owner</label>
                            <select value={newTask.owner} onChange={(e) => setNewTask({ ...newTask, owner: e.target.value })} className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500/20">
                                <option value="">Select</option>
                                {teamMembers.map((m) => <option key={m.id} value={m.name}>{m.name}</option>)}
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Module</label>
                            <select value={newTask.module} onChange={(e) => setNewTask({ ...newTask, module: e.target.value })} className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500/20">
                                <option value="">Select</option>
                                {modules.map((m) => <option key={m.id} value={m.name}>{m.name}</option>)}
                            </select>
                        </div>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                        <textarea rows={3} value={newTask.description} onChange={(e) => setNewTask({ ...newTask, description: e.target.value })} className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500/20" />
                    </div>
                    <div className="grid grid-cols-3 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Est. Hours</label>
                            <input type="number" value={newTask.estimatedHours} onChange={(e) => setNewTask({ ...newTask, estimatedHours: +e.target.value })} className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500/20" />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Due Date</label>
                            <input type="date" value={newTask.dueDate} onChange={(e) => setNewTask({ ...newTask, dueDate: e.target.value })} className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500/20" />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Sprint</label>
                            <select value={newTask.sprint} onChange={(e) => setNewTask({ ...newTask, sprint: e.target.value })} className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500/20">
                                <option value="">Select</option>
                                {sprints.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                            </select>
                        </div>
                    </div>
                    <div className="flex justify-end gap-2 pt-4 border-t border-gray-100">
                        <button onClick={() => setShowAddModal(false)} className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors">Cancel</button>
                        <button onClick={handleAddTask} disabled={!newTask.name} className="px-4 py-2 text-sm font-medium text-white bg-primary-500 rounded-lg hover:bg-primary-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed">Add Task</button>
                    </div>
                </div>
            </Modal>

            <ConfirmDialog
                isOpen={showDeleteConfirm}
                onClose={() => setShowDeleteConfirm(false)}
                onConfirm={handleDeleteTask}
                title="Delete Task"
                message={`Are you sure you want to delete "${selectedTask?.name}"? This action cannot be undone.`}
                confirmLabel="Delete"
                danger
            />
        </div>
    );
}
