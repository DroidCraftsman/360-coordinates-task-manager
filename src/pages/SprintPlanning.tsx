import { useState } from 'react';
import { useStore } from '../store/useStore';
import type { Sprint } from '../types';
import { Modal, Badge, ProgressBar, EmptyState, ConfirmDialog } from '../components/UI';
import { sprintStatusColors, formatDate, generateId } from '../utils/helpers';
import { Plus, CalendarRange, Target, Clock, CheckCircle, Trash2 } from 'lucide-react';

export function SprintPlanning() {
    const { sprints, tasks, addSprint, updateSprint, deleteSprint } = useStore();
    const [selectedSprint, setSelectedSprint] = useState<Sprint | null>(null);
    const [showAddModal, setShowAddModal] = useState(false);
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
    const [newSprint, setNewSprint] = useState<Partial<Sprint>>({
        name: '', startDate: '', endDate: '', goal: '', teamCapacityHours: 120, status: 'Planned', notes: '',
    });

    const sortedSprints = [...sprints].sort((a, b) => b.number - a.number);

    const handleAdd = () => {
        const maxNum = sprints.reduce((max, s) => Math.max(max, s.number), 0);
        const id = `SP${maxNum + 1}`;
        addSprint({
            ...newSprint as Sprint,
            id,
            number: maxNum + 1,
            createdAt: new Date().toISOString(),
        });
        setShowAddModal(false);
        setNewSprint({ name: '', startDate: '', endDate: '', goal: '', teamCapacityHours: 120, status: 'Planned', notes: '' });
    };

    const handleSave = () => {
        if (!selectedSprint) return;
        updateSprint(selectedSprint.id, selectedSprint);
        setSelectedSprint(null);
    };

    const handleDelete = () => {
        if (!selectedSprint) return;
        deleteSprint(selectedSprint.id);
        setSelectedSprint(null);
    };

    const handleMarkComplete = (sprint: Sprint) => {
        updateSprint(sprint.id, { status: 'Completed' });
    };

    return (
        <div>
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-6">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Sprint Planning</h1>
                    <p className="text-sm text-gray-500 mt-0.5">Plan and manage your sprints</p>
                </div>
                <button onClick={() => setShowAddModal(true)} className="flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-white bg-primary-500 rounded-lg hover:bg-primary-600 transition-colors shadow-sm">
                    <Plus size={16} /> New Sprint
                </button>
            </div>

            {/* Sprint Timeline */}
            <div className="mb-8 bg-white rounded-xl border border-gray-200 p-5">
                <h2 className="text-base font-semibold text-gray-900 mb-4">Sprint Timeline</h2>
                <div className="relative">
                    <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-gray-200" />
                    {sortedSprints.map((sprint, idx) => {
                        const sprintTasks = tasks.filter(t => t.sprint === sprint.id);
                        const done = sprintTasks.filter(t => t.status === 'Done').length;
                        return (
                            <div key={sprint.id} className="relative flex items-start gap-4 pb-6 last:pb-0">
                                <div className={`relative z-10 w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${sprint.status === 'In Progress' ? 'bg-blue-500 text-white' :
                                        sprint.status === 'Completed' ? 'bg-success-500 text-white' : 'bg-gray-200 text-gray-600'
                                    }`}>
                                    {sprint.number}
                                </div>
                                <div className="flex-1 bg-gray-50 rounded-lg p-4 hover:bg-gray-100 transition-colors cursor-pointer" onClick={() => setSelectedSprint({ ...sprint })}>
                                    <div className="flex items-center gap-2 mb-1">
                                        <span className="font-semibold text-gray-900">{sprint.name}</span>
                                        <Badge className={sprintStatusColors[sprint.status]}>{sprint.status}</Badge>
                                    </div>
                                    <p className="text-xs text-gray-500 mb-2">{formatDate(sprint.startDate)} – {formatDate(sprint.endDate)}</p>
                                    <p className="text-sm text-gray-600 mb-2">{sprint.goal}</p>
                                    <div className="flex items-center gap-4 text-xs text-gray-500">
                                        <span>{sprintTasks.length} tasks</span>
                                        <span>{done} completed</span>
                                        <span>{sprint.teamCapacityHours}h capacity</span>
                                    </div>
                                    {sprintTasks.length > 0 && (
                                        <div className="mt-2">
                                            <ProgressBar value={done} max={sprintTasks.length} colorClass={sprint.status === 'Completed' ? 'bg-success-500' : 'bg-primary-500'} height="h-1.5" />
                                        </div>
                                    )}
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* Sprint Cards Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                {sortedSprints.map((sprint) => {
                    const sprintTasks = tasks.filter(t => t.sprint === sprint.id);
                    const done = sprintTasks.filter(t => t.status === 'Done').length;
                    const carryover = sprintTasks.filter(t => t.status !== 'Done' && sprint.status === 'Completed').length;
                    return (
                        <div key={sprint.id} className="bg-white rounded-xl border border-gray-200 p-5 hover:shadow-md transition-shadow cursor-pointer" onClick={() => setSelectedSprint({ ...sprint })}>
                            <div className="flex items-center justify-between mb-3">
                                <Badge className={sprintStatusColors[sprint.status]}>{sprint.status}</Badge>
                                {sprint.status === 'In Progress' && (
                                    <button onClick={(e) => { e.stopPropagation(); handleMarkComplete(sprint); }} className="text-xs text-success-600 hover:text-success-700 font-medium flex items-center gap-1">
                                        <CheckCircle size={14} /> Complete
                                    </button>
                                )}
                            </div>
                            <h3 className="font-semibold text-gray-900 mb-1">{sprint.name}</h3>
                            <p className="text-xs text-gray-500 mb-3">{formatDate(sprint.startDate)} – {formatDate(sprint.endDate)}</p>
                            <p className="text-sm text-gray-600 mb-4 line-clamp-2">{sprint.goal}</p>
                            <div className="grid grid-cols-3 gap-3 text-center mb-3">
                                <div>
                                    <div className="text-lg font-bold text-gray-900">{sprintTasks.length}</div>
                                    <div className="text-xs text-gray-400">Planned</div>
                                </div>
                                <div>
                                    <div className="text-lg font-bold text-success-600">{done}</div>
                                    <div className="text-xs text-gray-400">Completed</div>
                                </div>
                                <div>
                                    <div className="text-lg font-bold text-accent-600">{carryover}</div>
                                    <div className="text-xs text-gray-400">Carryover</div>
                                </div>
                            </div>
                            <ProgressBar value={done} max={sprintTasks.length || 1} colorClass="bg-primary-500" height="h-1.5" />
                            <div className="flex items-center gap-2 mt-3 text-xs text-gray-400">
                                <Clock size={12} /> {sprint.teamCapacityHours}h capacity
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* Sprint Detail Modal */}
            <Modal isOpen={!!selectedSprint} onClose={() => setSelectedSprint(null)} title={`Sprint ${selectedSprint?.number || ''}`}>
                {selectedSprint && (
                    <div className="space-y-4">
                        <div><label className="block text-sm font-medium text-gray-700 mb-1">Sprint Name</label><input type="text" value={selectedSprint.name} onChange={(e) => setSelectedSprint({ ...selectedSprint, name: e.target.value })} className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500/20" /></div>
                        <div className="grid grid-cols-2 gap-4">
                            <div><label className="block text-sm font-medium text-gray-700 mb-1">Start Date</label><input type="date" value={selectedSprint.startDate} onChange={(e) => setSelectedSprint({ ...selectedSprint, startDate: e.target.value })} className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg" /></div>
                            <div><label className="block text-sm font-medium text-gray-700 mb-1">End Date</label><input type="date" value={selectedSprint.endDate} onChange={(e) => setSelectedSprint({ ...selectedSprint, endDate: e.target.value })} className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg" /></div>
                        </div>
                        <div><label className="block text-sm font-medium text-gray-700 mb-1">Goal</label><textarea rows={2} value={selectedSprint.goal} onChange={(e) => setSelectedSprint({ ...selectedSprint, goal: e.target.value })} className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg" /></div>
                        <div className="grid grid-cols-2 gap-4">
                            <div><label className="block text-sm font-medium text-gray-700 mb-1">Capacity (hours)</label><input type="number" value={selectedSprint.teamCapacityHours} onChange={(e) => setSelectedSprint({ ...selectedSprint, teamCapacityHours: +e.target.value })} className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg" /></div>
                            <div><label className="block text-sm font-medium text-gray-700 mb-1">Status</label><select value={selectedSprint.status} onChange={(e) => setSelectedSprint({ ...selectedSprint, status: e.target.value as any })} className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg"><option>Planned</option><option>In Progress</option><option>Completed</option></select></div>
                        </div>
                        <div><label className="block text-sm font-medium text-gray-700 mb-1">Notes</label><textarea rows={2} value={selectedSprint.notes} onChange={(e) => setSelectedSprint({ ...selectedSprint, notes: e.target.value })} className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg" /></div>
                        {/* Sprint Tasks */}
                        <div className="pt-4 border-t border-gray-100">
                            <h3 className="text-sm font-semibold text-gray-900 mb-2">Tasks in this Sprint ({tasks.filter(t => t.sprint === selectedSprint.id).length})</h3>
                            <div className="space-y-1 max-h-40 overflow-y-auto">
                                {tasks.filter(t => t.sprint === selectedSprint.id).map(t => (
                                    <div key={t.id} className="flex items-center gap-2 text-sm py-1">
                                        <span className="font-mono text-xs text-gray-400">{t.id}</span>
                                        <span className="text-gray-700 truncate">{t.name}</span>
                                        <Badge className={`ml-auto ${sprintStatusColors[t.status as keyof typeof sprintStatusColors] || 'bg-gray-100 text-gray-600'}`}>{t.status}</Badge>
                                    </div>
                                ))}
                            </div>
                        </div>
                        <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                            <button onClick={() => setShowDeleteConfirm(true)} className="flex items-center gap-1.5 text-sm text-danger-600 hover:text-danger-700"><Trash2 size={16} /> Delete</button>
                            <div className="flex gap-2">
                                <button onClick={() => setSelectedSprint(null)} className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200">Cancel</button>
                                <button onClick={handleSave} className="px-4 py-2 text-sm font-medium text-white bg-primary-500 rounded-lg hover:bg-primary-600">Save</button>
                            </div>
                        </div>
                    </div>
                )}
            </Modal>

            {/* Add Sprint Modal */}
            <Modal isOpen={showAddModal} onClose={() => setShowAddModal(false)} title="Create New Sprint">
                <div className="space-y-4">
                    <div><label className="block text-sm font-medium text-gray-700 mb-1">Sprint Name *</label><input type="text" value={newSprint.name} onChange={(e) => setNewSprint({ ...newSprint, name: e.target.value })} className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg" placeholder="Sprint 5 - Feature Name" /></div>
                    <div className="grid grid-cols-2 gap-4">
                        <div><label className="block text-sm font-medium text-gray-700 mb-1">Start Date</label><input type="date" value={newSprint.startDate} onChange={(e) => setNewSprint({ ...newSprint, startDate: e.target.value })} className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg" /></div>
                        <div><label className="block text-sm font-medium text-gray-700 mb-1">End Date</label><input type="date" value={newSprint.endDate} onChange={(e) => setNewSprint({ ...newSprint, endDate: e.target.value })} className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg" /></div>
                    </div>
                    <div><label className="block text-sm font-medium text-gray-700 mb-1">Sprint Goal</label><textarea rows={2} value={newSprint.goal} onChange={(e) => setNewSprint({ ...newSprint, goal: e.target.value })} className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg" /></div>
                    <div><label className="block text-sm font-medium text-gray-700 mb-1">Team Capacity (hours)</label><input type="number" value={newSprint.teamCapacityHours} onChange={(e) => setNewSprint({ ...newSprint, teamCapacityHours: +e.target.value })} className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg" /></div>
                    <div className="flex justify-end gap-2 pt-4 border-t border-gray-100">
                        <button onClick={() => setShowAddModal(false)} className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200">Cancel</button>
                        <button onClick={handleAdd} disabled={!newSprint.name} className="px-4 py-2 text-sm font-medium text-white bg-primary-500 rounded-lg hover:bg-primary-600 disabled:opacity-50">Create Sprint</button>
                    </div>
                </div>
            </Modal>

            <ConfirmDialog isOpen={showDeleteConfirm} onClose={() => setShowDeleteConfirm(false)} onConfirm={handleDelete} title="Delete Sprint" message={`Are you sure you want to delete "${selectedSprint?.name}"?`} confirmLabel="Delete" danger />
        </div>
    );
}
