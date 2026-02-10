import { useState } from 'react';
import { useStore } from '../store/useStore';
import type { Bug } from '../types';
import { Modal, ConfirmDialog, Badge, EmptyState } from '../components/UI';
import { bugStatusColors, priorityColors, priorityDotColors, formatDate, generateId, exportToCSV } from '../utils/helpers';
import { Plus, Search, Filter, Trash2, Download, X, Bug as BugIcon } from 'lucide-react';

interface BugTrackerProps {
    globalSearch?: string;
}

export function BugTracker({ globalSearch = '' }: BugTrackerProps) {
    const { bugs, teamMembers, modules, addBug, updateBug, deleteBug, addActivity, getNextBugId } = useStore();
    const [selectedBug, setSelectedBug] = useState<Bug | null>(null);
    const [showAddModal, setShowAddModal] = useState(false);
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
    const [search, setSearch] = useState('');
    const [filterPriority, setFilterPriority] = useState('');
    const [filterStatus, setFilterStatus] = useState('');
    const [filterModule, setFilterModule] = useState('');
    const [filterAssigned, setFilterAssigned] = useState('');
    const [showFilters, setShowFilters] = useState(false);

    const searchTerm = globalSearch || search;
    const filtered = bugs.filter((b) => {
        if (searchTerm && !b.title.toLowerCase().includes(searchTerm.toLowerCase()) && !b.id.toLowerCase().includes(searchTerm.toLowerCase())) return false;
        if (filterPriority && b.priority !== filterPriority) return false;
        if (filterStatus && b.status !== filterStatus) return false;
        if (filterModule && b.module !== filterModule) return false;
        if (filterAssigned && b.assignedTo !== filterAssigned) return false;
        return true;
    });

    const [newBug, setNewBug] = useState<Partial<Bug>>({
        title: '', module: '', priority: 'Medium', status: 'Open', reportedBy: '', assignedTo: '',
        description: '', stepsToReproduce: '', expectedBehavior: '', actualBehavior: '', notes: '',
    });

    const handleAddBug = () => {
        const id = getNextBugId();
        const now = new Date().toISOString();
        addBug({
            ...newBug as Bug,
            id,
            reportedDate: new Date().toISOString().split('T')[0],
            fixedDate: '',
            createdAt: now,
            updatedAt: now,
        });
        addActivity({ id: generateId(), action: 'created', entity: 'bug', entityId: id, timestamp: now, user: 'You' });
        setShowAddModal(false);
        setNewBug({ title: '', module: '', priority: 'Medium', status: 'Open', reportedBy: '', assignedTo: '', description: '', stepsToReproduce: '', expectedBehavior: '', actualBehavior: '', notes: '' });
    };

    const handleSave = () => {
        if (!selectedBug) return;
        updateBug(selectedBug.id, selectedBug);
        setSelectedBug(null);
    };

    const handleDelete = () => {
        if (!selectedBug) return;
        deleteBug(selectedBug.id);
        setSelectedBug(null);
    };

    const handleExportCSV = () => {
        const headers = ['ID', 'Title', 'Module', 'Priority', 'Status', 'Reported By', 'Reported Date', 'Assigned To', 'Fixed Date'];
        const rows = filtered.map((b) => [b.id, b.title, b.module, b.priority, b.status, b.reportedBy, b.reportedDate, b.assignedTo, b.fixedDate]);
        exportToCSV(headers, rows, 'bugs.csv');
    };

    const hasActiveFilters = filterPriority || filterStatus || filterModule || filterAssigned || search;

    return (
        <div>
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-6">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Bug Tracker</h1>
                    <p className="text-sm text-gray-500 mt-0.5">{bugs.length} bugs tracked • {bugs.filter(b => b.status === 'Open').length} open</p>
                </div>
                <div className="flex items-center gap-2">
                    <div className="relative">
                        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                        <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search bugs..." className="pl-9 pr-4 py-2 text-sm bg-white border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-400 w-48" />
                    </div>
                    <button onClick={() => setShowFilters(!showFilters)} className={`flex items-center gap-1.5 px-3 py-2 text-sm rounded-lg border transition-colors ${showFilters || hasActiveFilters ? 'bg-primary-50 border-primary-200 text-primary-700' : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-50'}`}>
                        <Filter size={16} />
                    </button>
                    <button onClick={handleExportCSV} className="flex items-center gap-1.5 px-3 py-2 text-sm bg-white border border-gray-200 rounded-lg text-gray-600 hover:bg-gray-50 transition-colors">
                        <Download size={16} />
                    </button>
                    <button onClick={() => setShowAddModal(true)} className="flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-white bg-danger-500 rounded-lg hover:bg-danger-600 transition-colors shadow-sm">
                        <Plus size={16} /> Add Bug
                    </button>
                </div>
            </div>

            {showFilters && (
                <div className="bg-white rounded-xl border border-gray-200 p-4 mb-4 flex flex-wrap gap-3 items-center">
                    <select value={filterPriority} onChange={(e) => setFilterPriority(e.target.value)} className="text-sm border border-gray-200 rounded-lg px-3 py-2 bg-white"><option value="">All Priorities</option><option>Critical</option><option>High</option><option>Medium</option><option>Low</option></select>
                    <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} className="text-sm border border-gray-200 rounded-lg px-3 py-2 bg-white"><option value="">All Statuses</option><option>Open</option><option>In Progress</option><option>Fixed</option><option>Closed</option></select>
                    <select value={filterModule} onChange={(e) => setFilterModule(e.target.value)} className="text-sm border border-gray-200 rounded-lg px-3 py-2 bg-white"><option value="">All Modules</option>{modules.map(m => <option key={m.id} value={m.name}>{m.name}</option>)}</select>
                    <select value={filterAssigned} onChange={(e) => setFilterAssigned(e.target.value)} className="text-sm border border-gray-200 rounded-lg px-3 py-2 bg-white"><option value="">All Members</option>{teamMembers.map(m => <option key={m.id} value={m.name}>{m.name}</option>)}</select>
                    {hasActiveFilters && <button onClick={() => { setFilterPriority(''); setFilterStatus(''); setFilterModule(''); setFilterAssigned(''); setSearch(''); }} className="text-sm text-gray-500 hover:text-gray-700 flex items-center gap-1"><X size={14} /> Clear</button>}
                </div>
            )}

            {filtered.length === 0 ? (
                <EmptyState icon={<BugIcon size={32} />} title="No bugs found" description={hasActiveFilters ? 'Try adjusting your filters' : 'No bugs have been reported yet'} action={<button onClick={() => setShowAddModal(true)} className="px-4 py-2 text-sm font-medium text-white bg-danger-500 rounded-lg hover:bg-danger-600 transition-colors"><Plus size={16} className="inline mr-1" />Report a Bug</button>} />
            ) : (
                <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead className="bg-gray-50 border-b border-gray-200">
                                <tr>
                                    <th className="text-left px-4 py-3 font-medium text-gray-500">ID</th>
                                    <th className="text-left px-4 py-3 font-medium text-gray-500">Title</th>
                                    <th className="text-left px-4 py-3 font-medium text-gray-500">Module</th>
                                    <th className="text-left px-4 py-3 font-medium text-gray-500">Priority</th>
                                    <th className="text-left px-4 py-3 font-medium text-gray-500">Status</th>
                                    <th className="text-left px-4 py-3 font-medium text-gray-500">Assigned</th>
                                    <th className="text-left px-4 py-3 font-medium text-gray-500">Reported</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {filtered.map((b) => (
                                    <tr key={b.id} onClick={() => setSelectedBug({ ...b })} className="hover:bg-gray-50 cursor-pointer transition-colors">
                                        <td className="px-4 py-3 font-mono text-gray-500">{b.id}</td>
                                        <td className="px-4 py-3 font-medium text-gray-900 max-w-xs truncate">{b.title}</td>
                                        <td className="px-4 py-3 text-gray-600">{b.module}</td>
                                        <td className="px-4 py-3"><Badge className={priorityColors[b.priority]} dot dotColor={priorityDotColors[b.priority]}>{b.priority}</Badge></td>
                                        <td className="px-4 py-3"><Badge className={bugStatusColors[b.status]}>{b.status}</Badge></td>
                                        <td className="px-4 py-3 text-gray-600">{b.assignedTo}</td>
                                        <td className="px-4 py-3 text-gray-500">{formatDate(b.reportedDate)}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* Bug Detail Modal */}
            <Modal isOpen={!!selectedBug} onClose={() => setSelectedBug(null)} title={`Bug ${selectedBug?.id || ''}`}>
                {selectedBug && (
                    <div className="space-y-4">
                        <div><label className="block text-sm font-medium text-gray-700 mb-1">Title</label><input type="text" value={selectedBug.title} onChange={(e) => setSelectedBug({ ...selectedBug, title: e.target.value })} className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500/20" /></div>
                        <div className="grid grid-cols-2 gap-4">
                            <div><label className="block text-sm font-medium text-gray-700 mb-1">Module</label><select value={selectedBug.module} onChange={(e) => setSelectedBug({ ...selectedBug, module: e.target.value })} className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg"><option value="">Select</option>{modules.map(m => <option key={m.id} value={m.name}>{m.name}</option>)}</select></div>
                            <div><label className="block text-sm font-medium text-gray-700 mb-1">Priority</label><select value={selectedBug.priority} onChange={(e) => setSelectedBug({ ...selectedBug, priority: e.target.value as any })} className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg"><option>Critical</option><option>High</option><option>Medium</option><option>Low</option></select></div>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div><label className="block text-sm font-medium text-gray-700 mb-1">Status</label><select value={selectedBug.status} onChange={(e) => setSelectedBug({ ...selectedBug, status: e.target.value as any })} className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg"><option>Open</option><option>In Progress</option><option>Fixed</option><option>Closed</option></select></div>
                            <div><label className="block text-sm font-medium text-gray-700 mb-1">Assigned To</label><select value={selectedBug.assignedTo} onChange={(e) => setSelectedBug({ ...selectedBug, assignedTo: e.target.value })} className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg"><option value="">Select</option>{teamMembers.map(m => <option key={m.id} value={m.name}>{m.name}</option>)}</select></div>
                        </div>
                        <div><label className="block text-sm font-medium text-gray-700 mb-1">Description</label><textarea rows={2} value={selectedBug.description} onChange={(e) => setSelectedBug({ ...selectedBug, description: e.target.value })} className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg" /></div>
                        <div><label className="block text-sm font-medium text-gray-700 mb-1">Steps to Reproduce</label><textarea rows={3} value={selectedBug.stepsToReproduce} onChange={(e) => setSelectedBug({ ...selectedBug, stepsToReproduce: e.target.value })} className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg" /></div>
                        <div className="grid grid-cols-2 gap-4">
                            <div><label className="block text-sm font-medium text-gray-700 mb-1">Expected Behavior</label><textarea rows={2} value={selectedBug.expectedBehavior} onChange={(e) => setSelectedBug({ ...selectedBug, expectedBehavior: e.target.value })} className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg" /></div>
                            <div><label className="block text-sm font-medium text-gray-700 mb-1">Actual Behavior</label><textarea rows={2} value={selectedBug.actualBehavior} onChange={(e) => setSelectedBug({ ...selectedBug, actualBehavior: e.target.value })} className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg" /></div>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div><label className="block text-sm font-medium text-gray-700 mb-1">Reported By</label><input type="text" value={selectedBug.reportedBy} onChange={(e) => setSelectedBug({ ...selectedBug, reportedBy: e.target.value })} className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg" /></div>
                            <div><label className="block text-sm font-medium text-gray-700 mb-1">Fixed Date</label><input type="date" value={selectedBug.fixedDate} onChange={(e) => setSelectedBug({ ...selectedBug, fixedDate: e.target.value })} className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg" /></div>
                        </div>
                        <div><label className="block text-sm font-medium text-gray-700 mb-1">Notes</label><textarea rows={2} value={selectedBug.notes} onChange={(e) => setSelectedBug({ ...selectedBug, notes: e.target.value })} className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg" /></div>
                        <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                            <button onClick={() => setShowDeleteConfirm(true)} className="flex items-center gap-1.5 text-sm text-danger-600 hover:text-danger-700"><Trash2 size={16} /> Delete</button>
                            <div className="flex gap-2">
                                <button onClick={() => setSelectedBug(null)} className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200">Cancel</button>
                                <button onClick={handleSave} className="px-4 py-2 text-sm font-medium text-white bg-primary-500 rounded-lg hover:bg-primary-600">Save</button>
                            </div>
                        </div>
                    </div>
                )}
            </Modal>

            {/* Add Bug Modal */}
            <Modal isOpen={showAddModal} onClose={() => setShowAddModal(false)} title="Report New Bug">
                <div className="space-y-4">
                    <div><label className="block text-sm font-medium text-gray-700 mb-1">Title *</label><input type="text" value={newBug.title} onChange={(e) => setNewBug({ ...newBug, title: e.target.value })} className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg" placeholder="Bug title" /></div>
                    <div className="grid grid-cols-2 gap-4">
                        <div><label className="block text-sm font-medium text-gray-700 mb-1">Module</label><select value={newBug.module} onChange={(e) => setNewBug({ ...newBug, module: e.target.value })} className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg"><option value="">Select</option>{modules.map(m => <option key={m.id} value={m.name}>{m.name}</option>)}</select></div>
                        <div><label className="block text-sm font-medium text-gray-700 mb-1">Priority</label><select value={newBug.priority} onChange={(e) => setNewBug({ ...newBug, priority: e.target.value as any })} className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg"><option>Critical</option><option>High</option><option>Medium</option><option>Low</option></select></div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div><label className="block text-sm font-medium text-gray-700 mb-1">Reported By</label><select value={newBug.reportedBy} onChange={(e) => setNewBug({ ...newBug, reportedBy: e.target.value })} className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg"><option value="">Select</option>{teamMembers.map(m => <option key={m.id} value={m.name}>{m.name}</option>)}</select></div>
                        <div><label className="block text-sm font-medium text-gray-700 mb-1">Assigned To</label><select value={newBug.assignedTo} onChange={(e) => setNewBug({ ...newBug, assignedTo: e.target.value })} className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg"><option value="">Select</option>{teamMembers.map(m => <option key={m.id} value={m.name}>{m.name}</option>)}</select></div>
                    </div>
                    <div><label className="block text-sm font-medium text-gray-700 mb-1">Description</label><textarea rows={2} value={newBug.description} onChange={(e) => setNewBug({ ...newBug, description: e.target.value })} className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg" /></div>
                    <div><label className="block text-sm font-medium text-gray-700 mb-1">Steps to Reproduce</label><textarea rows={3} value={newBug.stepsToReproduce} onChange={(e) => setNewBug({ ...newBug, stepsToReproduce: e.target.value })} className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg" /></div>
                    <div className="flex justify-end gap-2 pt-4 border-t border-gray-100">
                        <button onClick={() => setShowAddModal(false)} className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200">Cancel</button>
                        <button onClick={handleAddBug} disabled={!newBug.title} className="px-4 py-2 text-sm font-medium text-white bg-danger-500 rounded-lg hover:bg-danger-600 disabled:opacity-50 disabled:cursor-not-allowed">Report Bug</button>
                    </div>
                </div>
            </Modal>

            <ConfirmDialog isOpen={showDeleteConfirm} onClose={() => setShowDeleteConfirm(false)} onConfirm={handleDelete} title="Delete Bug" message={`Are you sure you want to delete "${selectedBug?.title}"?`} confirmLabel="Delete" danger />
        </div>
    );
}
