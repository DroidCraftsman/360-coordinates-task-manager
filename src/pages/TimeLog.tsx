import { useState } from 'react';
import { useStore } from '../store/useStore';
import type { TimeEntry } from '../types';
import { Modal, ConfirmDialog, EmptyState } from '../components/UI';
import { formatDate, generateId, exportToCSV } from '../utils/helpers';
import { Plus, Search, Filter, Trash2, Download, Clock, X, Calendar } from 'lucide-react';

export function TimeLog() {
    const { timeEntries, tasks, teamMembers, addTimeEntry, updateTimeEntry, deleteTimeEntry } = useStore();
    const [selectedEntry, setSelectedEntry] = useState<TimeEntry | null>(null);
    const [showAddModal, setShowAddModal] = useState(false);
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
    const [filterMember, setFilterMember] = useState('');
    const [filterDateFrom, setFilterDateFrom] = useState('');
    const [filterDateTo, setFilterDateTo] = useState('');
    const [showFilters, setShowFilters] = useState(false);
    const [viewMode, setViewMode] = useState<'entries' | 'weekly'>('entries');

    const [newEntry, setNewEntry] = useState<Partial<TimeEntry>>({
        date: new Date().toISOString().split('T')[0],
        teamMember: '', taskId: '', taskName: '', hoursLogged: 0,
        activityDescription: '', blockers: '',
    });

    const filtered = timeEntries.filter((e) => {
        if (filterMember && e.teamMember !== filterMember) return false;
        if (filterDateFrom && e.date < filterDateFrom) return false;
        if (filterDateTo && e.date > filterDateTo) return false;
        return true;
    }).sort((a, b) => b.date.localeCompare(a.date));

    const handleAdd = () => {
        const id = generateId();
        addTimeEntry({
            ...newEntry as TimeEntry,
            id,
            createdAt: new Date().toISOString(),
        });
        setShowAddModal(false);
        setNewEntry({ date: new Date().toISOString().split('T')[0], teamMember: '', taskId: '', taskName: '', hoursLogged: 0, activityDescription: '', blockers: '' });
    };

    const handleSave = () => {
        if (!selectedEntry) return;
        updateTimeEntry(selectedEntry.id, selectedEntry);
        setSelectedEntry(null);
    };

    const handleDelete = () => {
        if (!selectedEntry) return;
        deleteTimeEntry(selectedEntry.id);
        setSelectedEntry(null);
    };

    const handleExportCSV = () => {
        const headers = ['Date', 'Team Member', 'Task ID', 'Task Name', 'Hours', 'Activity', 'Blockers'];
        const rows = filtered.map((e) => [e.date, e.teamMember, e.taskId, e.taskName, String(e.hoursLogged), e.activityDescription, e.blockers]);
        exportToCSV(headers, rows, 'time-log.csv');
    };

    const handleTaskSelect = (taskId: string, setter: (v: Partial<TimeEntry>) => void, current: Partial<TimeEntry>) => {
        const task = tasks.find(t => t.id === taskId);
        setter({ ...current, taskId, taskName: task?.name || '' });
    };

    // Weekly summary
    const weeklyData: Record<string, number> = {};
    teamMembers.forEach(m => { weeklyData[m.name] = 0; });
    const today = new Date();
    const startOfWeek = new Date(today);
    startOfWeek.setDate(today.getDate() - today.getDay());
    const weekStr = startOfWeek.toISOString().split('T')[0];
    timeEntries.filter(e => e.date >= weekStr).forEach(e => {
        weeklyData[e.teamMember] = (weeklyData[e.teamMember] || 0) + e.hoursLogged;
    });

    const hasActiveFilters = filterMember || filterDateFrom || filterDateTo;

    return (
        <div>
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-6">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Time Log</h1>
                    <p className="text-sm text-gray-500 mt-0.5">{timeEntries.length} entries • {timeEntries.reduce((s, e) => s + e.hoursLogged, 0)}h total</p>
                </div>
                <div className="flex items-center gap-2">
                    <div className="flex bg-gray-100 rounded-lg p-0.5">
                        <button onClick={() => setViewMode('entries')} className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${viewMode === 'entries' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500'}`}>Entries</button>
                        <button onClick={() => setViewMode('weekly')} className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${viewMode === 'weekly' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500'}`}>Weekly</button>
                    </div>
                    <button onClick={() => setShowFilters(!showFilters)} className={`flex items-center gap-1.5 px-3 py-2 text-sm rounded-lg border transition-colors ${showFilters || hasActiveFilters ? 'bg-primary-50 border-primary-200 text-primary-700' : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-50'}`}>
                        <Filter size={16} />
                    </button>
                    <button onClick={handleExportCSV} className="flex items-center gap-1.5 px-3 py-2 text-sm bg-white border border-gray-200 rounded-lg text-gray-600 hover:bg-gray-50">
                        <Download size={16} />
                    </button>
                    <button onClick={() => setShowAddModal(true)} className="flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-white bg-primary-500 rounded-lg hover:bg-primary-600 shadow-sm">
                        <Plus size={16} /> Log Time
                    </button>
                </div>
            </div>

            {showFilters && (
                <div className="bg-white rounded-xl border border-gray-200 p-4 mb-4 flex flex-wrap gap-3 items-center">
                    <select value={filterMember} onChange={(e) => setFilterMember(e.target.value)} className="text-sm border border-gray-200 rounded-lg px-3 py-2"><option value="">All Members</option>{teamMembers.map(m => <option key={m.id} value={m.name}>{m.name}</option>)}</select>
                    <div className="flex items-center gap-2">
                        <span className="text-xs text-gray-500">From:</span>
                        <input type="date" value={filterDateFrom} onChange={(e) => setFilterDateFrom(e.target.value)} className="text-sm border border-gray-200 rounded-lg px-3 py-2" />
                    </div>
                    <div className="flex items-center gap-2">
                        <span className="text-xs text-gray-500">To:</span>
                        <input type="date" value={filterDateTo} onChange={(e) => setFilterDateTo(e.target.value)} className="text-sm border border-gray-200 rounded-lg px-3 py-2" />
                    </div>
                    {hasActiveFilters && <button onClick={() => { setFilterMember(''); setFilterDateFrom(''); setFilterDateTo(''); }} className="text-sm text-gray-500 hover:text-gray-700 flex items-center gap-1"><X size={14} /> Clear</button>}
                </div>
            )}

            {viewMode === 'weekly' ? (
                <div className="bg-white rounded-xl border border-gray-200 p-5">
                    <h2 className="text-base font-semibold text-gray-900 mb-4">This Week's Summary</h2>
                    <div className="space-y-4">
                        {teamMembers.map(m => (
                            <div key={m.id} className="flex items-center gap-4">
                                <span className="text-sm font-medium text-gray-700 w-24 truncate">{m.name}</span>
                                <div className="flex-1 bg-gray-100 rounded-full h-6 overflow-hidden">
                                    <div className="h-full bg-primary-500 rounded-full flex items-center justify-end pr-2 transition-all" style={{ width: `${Math.min((weeklyData[m.name] || 0) / 40 * 100, 100)}%` }}>
                                        {(weeklyData[m.name] || 0) > 5 && <span className="text-xs font-medium text-white">{weeklyData[m.name] || 0}h</span>}
                                    </div>
                                </div>
                                <span className="text-sm text-gray-500 w-16 text-right">{weeklyData[m.name] || 0}h/40h</span>
                            </div>
                        ))}
                    </div>
                </div>
            ) : filtered.length === 0 ? (
                <EmptyState icon={<Clock size={32} />} title="No time entries" description="Start logging your work hours" action={<button onClick={() => setShowAddModal(true)} className="px-4 py-2 text-sm font-medium text-white bg-primary-500 rounded-lg hover:bg-primary-600"><Plus size={16} className="inline mr-1" />Log Time</button>} />
            ) : (
                <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead className="bg-gray-50 border-b border-gray-200">
                                <tr>
                                    <th className="text-left px-4 py-3 font-medium text-gray-500">Date</th>
                                    <th className="text-left px-4 py-3 font-medium text-gray-500">Member</th>
                                    <th className="text-left px-4 py-3 font-medium text-gray-500">Task</th>
                                    <th className="text-left px-4 py-3 font-medium text-gray-500">Hours</th>
                                    <th className="text-left px-4 py-3 font-medium text-gray-500">Activity</th>
                                    <th className="text-left px-4 py-3 font-medium text-gray-500">Blockers</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {filtered.map((e) => (
                                    <tr key={e.id} onClick={() => setSelectedEntry({ ...e })} className="hover:bg-gray-50 cursor-pointer transition-colors">
                                        <td className="px-4 py-3 text-gray-700">{formatDate(e.date)}</td>
                                        <td className="px-4 py-3 text-gray-700">{e.teamMember}</td>
                                        <td className="px-4 py-3"><span className="font-mono text-xs text-gray-400 mr-1">{e.taskId}</span><span className="text-gray-700">{e.taskName}</span></td>
                                        <td className="px-4 py-3 font-medium text-gray-900">{e.hoursLogged}h</td>
                                        <td className="px-4 py-3 text-gray-600 max-w-xs truncate">{e.activityDescription}</td>
                                        <td className="px-4 py-3 text-gray-600">{e.blockers || '—'}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* Edit Modal */}
            <Modal isOpen={!!selectedEntry} onClose={() => setSelectedEntry(null)} title="Edit Time Entry">
                {selectedEntry && (
                    <div className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                            <div><label className="block text-sm font-medium text-gray-700 mb-1">Date</label><input type="date" value={selectedEntry.date} onChange={(e) => setSelectedEntry({ ...selectedEntry, date: e.target.value })} className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg" /></div>
                            <div><label className="block text-sm font-medium text-gray-700 mb-1">Team Member</label><select value={selectedEntry.teamMember} onChange={(e) => setSelectedEntry({ ...selectedEntry, teamMember: e.target.value })} className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg"><option value="">Select</option>{teamMembers.map(m => <option key={m.id} value={m.name}>{m.name}</option>)}</select></div>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div><label className="block text-sm font-medium text-gray-700 mb-1">Task</label><select value={selectedEntry.taskId} onChange={(e) => handleTaskSelect(e.target.value, (v) => setSelectedEntry({ ...selectedEntry, ...v } as TimeEntry), selectedEntry)} className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg"><option value="">Select</option>{tasks.map(t => <option key={t.id} value={t.id}>{t.id} - {t.name}</option>)}</select></div>
                            <div><label className="block text-sm font-medium text-gray-700 mb-1">Hours</label><input type="number" step="0.5" value={selectedEntry.hoursLogged} onChange={(e) => setSelectedEntry({ ...selectedEntry, hoursLogged: +e.target.value })} className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg" /></div>
                        </div>
                        <div><label className="block text-sm font-medium text-gray-700 mb-1">Activity</label><textarea rows={2} value={selectedEntry.activityDescription} onChange={(e) => setSelectedEntry({ ...selectedEntry, activityDescription: e.target.value })} className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg" /></div>
                        <div><label className="block text-sm font-medium text-gray-700 mb-1">Blockers</label><input type="text" value={selectedEntry.blockers} onChange={(e) => setSelectedEntry({ ...selectedEntry, blockers: e.target.value })} className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg" /></div>
                        <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                            <button onClick={() => setShowDeleteConfirm(true)} className="flex items-center gap-1.5 text-sm text-danger-600"><Trash2 size={16} /> Delete</button>
                            <div className="flex gap-2">
                                <button onClick={() => setSelectedEntry(null)} className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200">Cancel</button>
                                <button onClick={handleSave} className="px-4 py-2 text-sm font-medium text-white bg-primary-500 rounded-lg hover:bg-primary-600">Save</button>
                            </div>
                        </div>
                    </div>
                )}
            </Modal>

            {/* Add Modal */}
            <Modal isOpen={showAddModal} onClose={() => setShowAddModal(false)} title="Log Time">
                <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                        <div><label className="block text-sm font-medium text-gray-700 mb-1">Date</label><input type="date" value={newEntry.date} onChange={(e) => setNewEntry({ ...newEntry, date: e.target.value })} className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg" /></div>
                        <div><label className="block text-sm font-medium text-gray-700 mb-1">Team Member</label><select value={newEntry.teamMember} onChange={(e) => setNewEntry({ ...newEntry, teamMember: e.target.value })} className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg"><option value="">Select</option>{teamMembers.map(m => <option key={m.id} value={m.name}>{m.name}</option>)}</select></div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div><label className="block text-sm font-medium text-gray-700 mb-1">Task</label><select value={newEntry.taskId} onChange={(e) => handleTaskSelect(e.target.value, (v) => setNewEntry({ ...newEntry, ...v }), newEntry)} className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg"><option value="">Select</option>{tasks.map(t => <option key={t.id} value={t.id}>{t.id} - {t.name}</option>)}</select></div>
                        <div><label className="block text-sm font-medium text-gray-700 mb-1">Hours</label><input type="number" step="0.5" value={newEntry.hoursLogged} onChange={(e) => setNewEntry({ ...newEntry, hoursLogged: +e.target.value })} className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg" /></div>
                    </div>
                    <div><label className="block text-sm font-medium text-gray-700 mb-1">Activity</label><textarea rows={2} value={newEntry.activityDescription} onChange={(e) => setNewEntry({ ...newEntry, activityDescription: e.target.value })} className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg" placeholder="What did you work on?" /></div>
                    <div><label className="block text-sm font-medium text-gray-700 mb-1">Blockers</label><input type="text" value={newEntry.blockers} onChange={(e) => setNewEntry({ ...newEntry, blockers: e.target.value })} className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg" placeholder="Any blockers?" /></div>
                    <div className="flex justify-end gap-2 pt-4 border-t border-gray-100">
                        <button onClick={() => setShowAddModal(false)} className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200">Cancel</button>
                        <button onClick={handleAdd} disabled={!newEntry.teamMember || !newEntry.hoursLogged} className="px-4 py-2 text-sm font-medium text-white bg-primary-500 rounded-lg hover:bg-primary-600 disabled:opacity-50">Log Time</button>
                    </div>
                </div>
            </Modal>

            <ConfirmDialog isOpen={showDeleteConfirm} onClose={() => setShowDeleteConfirm(false)} onConfirm={handleDelete} title="Delete Entry" message="Are you sure?" confirmLabel="Delete" danger />
        </div>
    );
}
