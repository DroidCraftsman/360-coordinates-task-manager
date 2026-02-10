import { useState } from 'react';
import { useStore } from '../store/useStore';
import type { Retrospective, ActionItem } from '../types';
import { Modal, Badge, EmptyState, ConfirmDialog } from '../components/UI';
import { generateId, formatDate } from '../utils/helpers';
import { Plus, MessageSquare, Trash2, CheckCircle, Circle, ThumbsUp, ThumbsDown, Zap } from 'lucide-react';

const retroStatusColors: Record<string, string> = {
    Pending: 'bg-gray-100 text-gray-600 border-gray-200',
    'In Progress': 'bg-blue-100 text-blue-700 border-blue-200',
    Completed: 'bg-success-100 text-success-600 border-success-200',
    Implemented: 'bg-primary-100 text-primary-700 border-primary-200',
};

export function Retrospectives() {
    const { retrospectives, sprints, teamMembers, addRetrospective, updateRetrospective, deleteRetrospective } = useStore();
    const [selectedRetro, setSelectedRetro] = useState<Retrospective | null>(null);
    const [showAddModal, setShowAddModal] = useState(false);
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
    const [filterSprint, setFilterSprint] = useState('');

    const filtered = retrospectives.filter(r => !filterSprint || String(r.sprintNumber) === filterSprint);
    const sortedRetros = [...filtered].sort((a, b) => b.sprintNumber - a.sprintNumber);

    const [newRetro, setNewRetro] = useState<Partial<Retrospective>>({
        sprintNumber: 0, sprintId: '', dateHeld: new Date().toISOString().split('T')[0],
        wentWell: [''], didntGoWell: [''], actionItems: [], status: 'Pending',
    });

    const [newWentWell, setNewWentWell] = useState('');
    const [newDidntGoWell, setNewDidntGoWell] = useState('');
    const [newActionText, setNewActionText] = useState('');
    const [newActionOwner, setNewActionOwner] = useState('');

    const handleAdd = () => {
        const retro: Retrospective = {
            ...newRetro as Retrospective,
            id: generateId(),
            wentWell: newRetro.wentWell?.filter(Boolean) || [],
            didntGoWell: newRetro.didntGoWell?.filter(Boolean) || [],
            createdAt: new Date().toISOString(),
        };
        addRetrospective(retro);
        setShowAddModal(false);
        setNewRetro({ sprintNumber: 0, sprintId: '', dateHeld: new Date().toISOString().split('T')[0], wentWell: [''], didntGoWell: [''], actionItems: [], status: 'Pending' });
    };

    const handleSave = () => {
        if (!selectedRetro) return;
        updateRetrospective(selectedRetro.id, selectedRetro);
        setSelectedRetro(null);
    };

    const handleDelete = () => {
        if (!selectedRetro) return;
        deleteRetrospective(selectedRetro.id);
        setSelectedRetro(null);
    };

    const addWentWellItem = () => {
        if (!selectedRetro || !newWentWell.trim()) return;
        setSelectedRetro({ ...selectedRetro, wentWell: [...selectedRetro.wentWell, newWentWell.trim()] });
        setNewWentWell('');
    };

    const addDidntGoWellItem = () => {
        if (!selectedRetro || !newDidntGoWell.trim()) return;
        setSelectedRetro({ ...selectedRetro, didntGoWell: [...selectedRetro.didntGoWell, newDidntGoWell.trim()] });
        setNewDidntGoWell('');
    };

    const addActionItem = () => {
        if (!selectedRetro || !newActionText.trim()) return;
        const item: ActionItem = { id: generateId(), text: newActionText.trim(), owner: newActionOwner, completed: false };
        setSelectedRetro({ ...selectedRetro, actionItems: [...selectedRetro.actionItems, item] });
        setNewActionText('');
        setNewActionOwner('');
    };

    const toggleActionItem = (itemId: string) => {
        if (!selectedRetro) return;
        setSelectedRetro({
            ...selectedRetro,
            actionItems: selectedRetro.actionItems.map(ai =>
                ai.id === itemId ? { ...ai, completed: !ai.completed } : ai
            ),
        });
    };

    const removeWentWell = (idx: number) => {
        if (!selectedRetro) return;
        setSelectedRetro({ ...selectedRetro, wentWell: selectedRetro.wentWell.filter((_, i) => i !== idx) });
    };

    const removeDidntGoWell = (idx: number) => {
        if (!selectedRetro) return;
        setSelectedRetro({ ...selectedRetro, didntGoWell: selectedRetro.didntGoWell.filter((_, i) => i !== idx) });
    };

    const removeActionItem = (itemId: string) => {
        if (!selectedRetro) return;
        setSelectedRetro({ ...selectedRetro, actionItems: selectedRetro.actionItems.filter(ai => ai.id !== itemId) });
    };

    return (
        <div>
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-6">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Retrospectives</h1>
                    <p className="text-sm text-gray-500 mt-0.5">{retrospectives.length} retrospectives</p>
                </div>
                <div className="flex items-center gap-2">
                    <select value={filterSprint} onChange={(e) => setFilterSprint(e.target.value)} className="text-sm border border-gray-200 rounded-lg px-3 py-2 bg-white">
                        <option value="">All Sprints</option>
                        {sprints.map(s => <option key={s.id} value={String(s.number)}>Sprint {s.number}</option>)}
                    </select>
                    <button onClick={() => setShowAddModal(true)} className="flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-white bg-primary-500 rounded-lg hover:bg-primary-600 shadow-sm">
                        <Plus size={16} /> Add Retro
                    </button>
                </div>
            </div>

            {sortedRetros.length === 0 ? (
                <EmptyState icon={<MessageSquare size={32} />} title="No retrospectives" description="Add a retrospective after completing a sprint" action={<button onClick={() => setShowAddModal(true)} className="px-4 py-2 text-sm font-medium text-white bg-primary-500 rounded-lg"><Plus size={16} className="inline mr-1" />Add Retro</button>} />
            ) : (
                <div className="space-y-6">
                    {sortedRetros.map((retro) => (
                        <div key={retro.id} className="bg-white rounded-xl border border-gray-200 overflow-hidden hover:shadow-md transition-shadow cursor-pointer" onClick={() => setSelectedRetro({ ...retro })}>
                            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
                                <div className="flex items-center gap-3">
                                    <h3 className="font-semibold text-gray-900">Sprint {retro.sprintNumber} Retro</h3>
                                    <Badge className={retroStatusColors[retro.status]}>{retro.status}</Badge>
                                </div>
                                <span className="text-sm text-gray-500">{formatDate(retro.dateHeld)}</span>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-gray-100">
                                <div className="p-5">
                                    <div className="flex items-center gap-1.5 mb-3 text-sm font-medium text-success-600">
                                        <ThumbsUp size={16} /> What Went Well
                                    </div>
                                    <ul className="space-y-1.5">
                                        {retro.wentWell.map((item, i) => (
                                            <li key={i} className="text-sm text-gray-700 flex items-start gap-2">
                                                <span className="text-success-400 mt-0.5">✓</span> {item}
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                                <div className="p-5">
                                    <div className="flex items-center gap-1.5 mb-3 text-sm font-medium text-danger-600">
                                        <ThumbsDown size={16} /> What Didn't Go Well
                                    </div>
                                    <ul className="space-y-1.5">
                                        {retro.didntGoWell.map((item, i) => (
                                            <li key={i} className="text-sm text-gray-700 flex items-start gap-2">
                                                <span className="text-danger-400 mt-0.5">✗</span> {item}
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                                <div className="p-5">
                                    <div className="flex items-center gap-1.5 mb-3 text-sm font-medium text-blue-600">
                                        <Zap size={16} /> Action Items
                                    </div>
                                    <ul className="space-y-1.5">
                                        {retro.actionItems.map((ai) => (
                                            <li key={ai.id} className={`text-sm flex items-start gap-2 ${ai.completed ? 'line-through text-gray-400' : 'text-gray-700'}`}>
                                                {ai.completed ? <CheckCircle size={14} className="text-success-500 mt-0.5 shrink-0" /> : <Circle size={14} className="text-gray-300 mt-0.5 shrink-0" />}
                                                <span>{ai.text}</span>
                                                {ai.owner && <span className="text-xs text-gray-400 ml-auto shrink-0">@{ai.owner}</span>}
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Retro Detail / Edit Modal */}
            <Modal isOpen={!!selectedRetro} onClose={() => setSelectedRetro(null)} title={`Sprint ${selectedRetro?.sprintNumber || ''} Retrospective`} maxWidth="max-w-3xl">
                {selectedRetro && (
                    <div className="space-y-6">
                        <div className="grid grid-cols-3 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Sprint</label>
                                <select value={selectedRetro.sprintId} onChange={(e) => {
                                    const s = sprints.find(sp => sp.id === e.target.value);
                                    setSelectedRetro({ ...selectedRetro, sprintId: e.target.value, sprintNumber: s?.number || 0 });
                                }} className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg">
                                    <option value="">Select</option>
                                    {sprints.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
                                <input type="date" value={selectedRetro.dateHeld} onChange={(e) => setSelectedRetro({ ...selectedRetro, dateHeld: e.target.value })} className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                                <select value={selectedRetro.status} onChange={(e) => setSelectedRetro({ ...selectedRetro, status: e.target.value as any })} className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg">
                                    <option>Pending</option><option>In Progress</option><option>Completed</option><option>Implemented</option>
                                </select>
                            </div>
                        </div>

                        {/* Went Well */}
                        <div className="bg-success-50 rounded-xl p-4">
                            <h4 className="text-sm font-semibold text-success-700 mb-3 flex items-center gap-1.5"><ThumbsUp size={16} /> What Went Well</h4>
                            <div className="space-y-2">
                                {selectedRetro.wentWell.map((item, i) => (
                                    <div key={i} className="flex items-center gap-2">
                                        <span className="text-sm text-gray-700 flex-1">{item}</span>
                                        <button onClick={() => removeWentWell(i)} className="text-gray-400 hover:text-danger-500 text-xs">✕</button>
                                    </div>
                                ))}
                            </div>
                            <div className="flex gap-2 mt-2">
                                <input type="text" value={newWentWell} onChange={(e) => setNewWentWell(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && addWentWellItem()} placeholder="Add item..." className="flex-1 px-3 py-1.5 text-sm border border-success-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-success-500/20" />
                                <button onClick={addWentWellItem} className="px-3 py-1.5 text-sm font-medium text-success-700 bg-success-100 rounded-lg hover:bg-success-200">Add</button>
                            </div>
                        </div>

                        {/* Didn't Go Well */}
                        <div className="bg-danger-50 rounded-xl p-4">
                            <h4 className="text-sm font-semibold text-danger-700 mb-3 flex items-center gap-1.5"><ThumbsDown size={16} /> What Didn't Go Well</h4>
                            <div className="space-y-2">
                                {selectedRetro.didntGoWell.map((item, i) => (
                                    <div key={i} className="flex items-center gap-2">
                                        <span className="text-sm text-gray-700 flex-1">{item}</span>
                                        <button onClick={() => removeDidntGoWell(i)} className="text-gray-400 hover:text-danger-500 text-xs">✕</button>
                                    </div>
                                ))}
                            </div>
                            <div className="flex gap-2 mt-2">
                                <input type="text" value={newDidntGoWell} onChange={(e) => setNewDidntGoWell(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && addDidntGoWellItem()} placeholder="Add item..." className="flex-1 px-3 py-1.5 text-sm border border-danger-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-danger-500/20" />
                                <button onClick={addDidntGoWellItem} className="px-3 py-1.5 text-sm font-medium text-danger-700 bg-danger-100 rounded-lg hover:bg-danger-200">Add</button>
                            </div>
                        </div>

                        {/* Action Items */}
                        <div className="bg-blue-50 rounded-xl p-4">
                            <h4 className="text-sm font-semibold text-blue-700 mb-3 flex items-center gap-1.5"><Zap size={16} /> Action Items</h4>
                            <div className="space-y-2">
                                {selectedRetro.actionItems.map((ai) => (
                                    <div key={ai.id} className="flex items-center gap-2">
                                        <button onClick={() => toggleActionItem(ai.id)} className="shrink-0">
                                            {ai.completed ? <CheckCircle size={16} className="text-success-500" /> : <Circle size={16} className="text-gray-300" />}
                                        </button>
                                        <span className={`text-sm flex-1 ${ai.completed ? 'line-through text-gray-400' : 'text-gray-700'}`}>{ai.text}</span>
                                        {ai.owner && <span className="text-xs text-gray-400">@{ai.owner}</span>}
                                        <button onClick={() => removeActionItem(ai.id)} className="text-gray-400 hover:text-danger-500 text-xs">✕</button>
                                    </div>
                                ))}
                            </div>
                            <div className="flex gap-2 mt-2">
                                <input type="text" value={newActionText} onChange={(e) => setNewActionText(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && addActionItem()} placeholder="Action item..." className="flex-1 px-3 py-1.5 text-sm border border-blue-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20" />
                                <select value={newActionOwner} onChange={(e) => setNewActionOwner(e.target.value)} className="text-sm border border-blue-200 rounded-lg px-2 py-1.5 bg-white">
                                    <option value="">Owner</option>
                                    {teamMembers.map(m => <option key={m.id} value={m.name}>{m.name}</option>)}
                                </select>
                                <button onClick={addActionItem} className="px-3 py-1.5 text-sm font-medium text-blue-700 bg-blue-100 rounded-lg hover:bg-blue-200">Add</button>
                            </div>
                        </div>

                        <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                            <button onClick={() => setShowDeleteConfirm(true)} className="flex items-center gap-1.5 text-sm text-danger-600"><Trash2 size={16} /> Delete</button>
                            <div className="flex gap-2">
                                <button onClick={() => setSelectedRetro(null)} className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200">Cancel</button>
                                <button onClick={handleSave} className="px-4 py-2 text-sm font-medium text-white bg-primary-500 rounded-lg hover:bg-primary-600">Save</button>
                            </div>
                        </div>
                    </div>
                )}
            </Modal>

            {/* Add Retro Modal */}
            <Modal isOpen={showAddModal} onClose={() => setShowAddModal(false)} title="Add Retrospective">
                <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Sprint *</label>
                            <select value={newRetro.sprintId} onChange={(e) => {
                                const s = sprints.find(sp => sp.id === e.target.value);
                                setNewRetro({ ...newRetro, sprintId: e.target.value, sprintNumber: s?.number || 0 });
                            }} className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg">
                                <option value="">Select Sprint</option>
                                {sprints.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
                            <input type="date" value={newRetro.dateHeld} onChange={(e) => setNewRetro({ ...newRetro, dateHeld: e.target.value })} className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg" />
                        </div>
                    </div>
                    <p className="text-xs text-gray-400">You can add went well, didn't go well, and action items after creating the retrospective.</p>
                    <div className="flex justify-end gap-2 pt-4 border-t border-gray-100">
                        <button onClick={() => setShowAddModal(false)} className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200">Cancel</button>
                        <button onClick={handleAdd} disabled={!newRetro.sprintId} className="px-4 py-2 text-sm font-medium text-white bg-primary-500 rounded-lg hover:bg-primary-600 disabled:opacity-50">Create</button>
                    </div>
                </div>
            </Modal>

            <ConfirmDialog isOpen={showDeleteConfirm} onClose={() => setShowDeleteConfirm(false)} onConfirm={handleDelete} title="Delete Retrospective" message="Delete this retrospective?" confirmLabel="Delete" danger />
        </div>
    );
}
