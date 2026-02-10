import { useState } from 'react';
import { useStore } from '../store/useStore';
import type { Module } from '../types';
import { Modal, ProgressBar, Badge, EmptyState, ConfirmDialog } from '../components/UI';
import { generateId } from '../utils/helpers';
import { Plus, Boxes, Trash2, Edit2, Bug } from 'lucide-react';

interface ModuleBreakdownProps {
    onNavigateToBacklog?: () => void;
}

export function ModuleBreakdown({ onNavigateToBacklog }: ModuleBreakdownProps) {
    const { modules, tasks, bugs, addModule, updateModule, deleteModule } = useStore();
    const [selectedModule, setSelectedModule] = useState<Module | null>(null);
    const [showAddModal, setShowAddModal] = useState(false);
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
    const [newModule, setNewModule] = useState<Partial<Module>>({ name: '', description: '', owner: '' });

    const handleAdd = () => {
        addModule({
            ...newModule as Module,
            id: generateId(),
            createdAt: new Date().toISOString(),
        });
        setShowAddModal(false);
        setNewModule({ name: '', description: '', owner: '' });
    };

    const handleSave = () => {
        if (!selectedModule) return;
        updateModule(selectedModule.id, selectedModule);
        setSelectedModule(null);
    };

    const handleDelete = () => {
        if (!selectedModule) return;
        deleteModule(selectedModule.id);
        setSelectedModule(null);
    };

    const teamMembers = useStore(s => s.teamMembers);

    return (
        <div>
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-6">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Module Breakdown</h1>
                    <p className="text-sm text-gray-500 mt-0.5">{modules.length} modules</p>
                </div>
                <button onClick={() => setShowAddModal(true)} className="flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-white bg-primary-500 rounded-lg hover:bg-primary-600 shadow-sm">
                    <Plus size={16} /> Add Module
                </button>
            </div>

            {modules.length === 0 ? (
                <EmptyState icon={<Boxes size={32} />} title="No modules" description="Create modules to organize your tasks" action={<button onClick={() => setShowAddModal(true)} className="px-4 py-2 text-sm font-medium text-white bg-primary-500 rounded-lg hover:bg-primary-600"><Plus size={16} className="inline mr-1" />Add Module</button>} />
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                    {modules.map((mod) => {
                        const modTasks = tasks.filter(t => t.module === mod.name);
                        const done = modTasks.filter(t => t.status === 'Done').length;
                        const inProgress = modTasks.filter(t => t.status === 'In Progress' || t.status === 'In Review').length;
                        const backlog = modTasks.filter(t => t.status === 'Backlog' || t.status === 'To Do').length;
                        const modBugs = bugs.filter(b => b.module === mod.name && b.status !== 'Closed').length;
                        const pct = modTasks.length > 0 ? Math.round((done / modTasks.length) * 100) : 0;
                        return (
                            <div key={mod.id} className="bg-white rounded-xl border border-gray-200 p-5 hover:shadow-md transition-shadow">
                                <div className="flex items-start justify-between mb-3">
                                    <div className="flex items-center gap-2">
                                        <div className="w-9 h-9 rounded-lg bg-primary-50 flex items-center justify-center text-primary-600">
                                            <Boxes size={18} />
                                        </div>
                                        <div>
                                            <h3 className="font-semibold text-gray-900">{mod.name}</h3>
                                            <p className="text-xs text-gray-500">{mod.owner}</p>
                                        </div>
                                    </div>
                                    <button onClick={() => setSelectedModule({ ...mod })} className="w-7 h-7 rounded-lg hover:bg-gray-100 flex items-center justify-center text-gray-400">
                                        <Edit2 size={14} />
                                    </button>
                                </div>
                                <p className="text-sm text-gray-600 mb-4 line-clamp-2">{mod.description}</p>
                                <div className="mb-3">
                                    <div className="flex items-center justify-between mb-1">
                                        <span className="text-xs text-gray-500">Progress</span>
                                        <span className="text-xs font-medium text-gray-700">{pct}%</span>
                                    </div>
                                    <ProgressBar value={done} max={modTasks.length || 1} colorClass="bg-primary-500" height="h-2" />
                                </div>
                                <div className="grid grid-cols-4 gap-2 text-center text-xs">
                                    <div className="bg-gray-50 rounded-lg py-2">
                                        <div className="font-bold text-gray-900">{modTasks.length}</div>
                                        <div className="text-gray-400">Total</div>
                                    </div>
                                    <div className="bg-success-50 rounded-lg py-2">
                                        <div className="font-bold text-success-600">{done}</div>
                                        <div className="text-gray-400">Done</div>
                                    </div>
                                    <div className="bg-blue-50 rounded-lg py-2">
                                        <div className="font-bold text-blue-600">{inProgress}</div>
                                        <div className="text-gray-400">Active</div>
                                    </div>
                                    <div className="bg-danger-50 rounded-lg py-2">
                                        <div className="font-bold text-danger-600 flex items-center justify-center gap-0.5"><Bug size={10} />{modBugs}</div>
                                        <div className="text-gray-400">Bugs</div>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            {/* Edit Module Modal */}
            <Modal isOpen={!!selectedModule} onClose={() => setSelectedModule(null)} title={`Edit Module`}>
                {selectedModule && (
                    <div className="space-y-4">
                        <div><label className="block text-sm font-medium text-gray-700 mb-1">Module Name</label><input type="text" value={selectedModule.name} onChange={(e) => setSelectedModule({ ...selectedModule, name: e.target.value })} className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg" /></div>
                        <div><label className="block text-sm font-medium text-gray-700 mb-1">Description</label><textarea rows={2} value={selectedModule.description} onChange={(e) => setSelectedModule({ ...selectedModule, description: e.target.value })} className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg" /></div>
                        <div><label className="block text-sm font-medium text-gray-700 mb-1">Owner</label><select value={selectedModule.owner} onChange={(e) => setSelectedModule({ ...selectedModule, owner: e.target.value })} className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg"><option value="">Select</option>{teamMembers.map(m => <option key={m.id} value={m.name}>{m.name}</option>)}</select></div>
                        <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                            <button onClick={() => setShowDeleteConfirm(true)} className="flex items-center gap-1.5 text-sm text-danger-600"><Trash2 size={16} /> Delete</button>
                            <div className="flex gap-2">
                                <button onClick={() => setSelectedModule(null)} className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200">Cancel</button>
                                <button onClick={handleSave} className="px-4 py-2 text-sm font-medium text-white bg-primary-500 rounded-lg hover:bg-primary-600">Save</button>
                            </div>
                        </div>
                    </div>
                )}
            </Modal>

            <Modal isOpen={showAddModal} onClose={() => setShowAddModal(false)} title="Add Module">
                <div className="space-y-4">
                    <div><label className="block text-sm font-medium text-gray-700 mb-1">Name *</label><input type="text" value={newModule.name} onChange={(e) => setNewModule({ ...newModule, name: e.target.value })} className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg" placeholder="Module name" /></div>
                    <div><label className="block text-sm font-medium text-gray-700 mb-1">Description</label><textarea rows={2} value={newModule.description} onChange={(e) => setNewModule({ ...newModule, description: e.target.value })} className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg" /></div>
                    <div><label className="block text-sm font-medium text-gray-700 mb-1">Owner</label><select value={newModule.owner} onChange={(e) => setNewModule({ ...newModule, owner: e.target.value })} className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg"><option value="">Select</option>{teamMembers.map(m => <option key={m.id} value={m.name}>{m.name}</option>)}</select></div>
                    <div className="flex justify-end gap-2 pt-4 border-t border-gray-100">
                        <button onClick={() => setShowAddModal(false)} className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200">Cancel</button>
                        <button onClick={handleAdd} disabled={!newModule.name} className="px-4 py-2 text-sm font-medium text-white bg-primary-500 rounded-lg hover:bg-primary-600 disabled:opacity-50">Add</button>
                    </div>
                </div>
            </Modal>

            <ConfirmDialog isOpen={showDeleteConfirm} onClose={() => setShowDeleteConfirm(false)} onConfirm={handleDelete} title="Delete Module" message={`Are you sure you want to delete "${selectedModule?.name}"?`} confirmLabel="Delete" danger />
        </div>
    );
}
