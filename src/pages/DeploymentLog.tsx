import { useState } from 'react';
import { useStore } from '../store/useStore';
import type { Deployment } from '../types';
import { Modal, Badge, EmptyState, ConfirmDialog } from '../components/UI';
import { envColors, formatDateTime, generateId } from '../utils/helpers';
import { Plus, Rocket, Search, Filter, X, Trash2, CheckCircle, XCircle } from 'lucide-react';

export function DeploymentLog() {
    const { deployments, teamMembers, addDeployment, updateDeployment, deleteDeployment } = useStore();
    const [selectedDeploy, setSelectedDeploy] = useState<Deployment | null>(null);
    const [showAddModal, setShowAddModal] = useState(false);
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
    const [search, setSearch] = useState('');
    const [filterEnv, setFilterEnv] = useState('');

    const sorted = [...deployments].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    const filtered = sorted.filter(d => {
        if (filterEnv && d.environment !== filterEnv) return false;
        if (search && !d.versionTag.toLowerCase().includes(search.toLowerCase()) && !d.featuresIncluded.toLowerCase().includes(search.toLowerCase())) return false;
        return true;
    });

    const [newDeploy, setNewDeploy] = useState<Partial<Deployment>>({
        versionTag: '', date: new Date().toISOString().slice(0, 16),
        environment: 'Staging', deployedBy: '', featuresIncluded: '',
        bugsFixed: '', rollbackRequired: false, notes: '',
    });

    const handleAdd = () => {
        const maxNum = deployments.reduce((max, d) => Math.max(max, d.deployNumber), 0);
        addDeployment({
            ...newDeploy as Deployment,
            id: generateId(),
            deployNumber: maxNum + 1,
            createdAt: new Date().toISOString(),
        });
        setShowAddModal(false);
        setNewDeploy({ versionTag: '', date: new Date().toISOString().slice(0, 16), environment: 'Staging', deployedBy: '', featuresIncluded: '', bugsFixed: '', rollbackRequired: false, notes: '' });
    };

    const handleSave = () => {
        if (!selectedDeploy) return;
        updateDeployment(selectedDeploy.id, selectedDeploy);
        setSelectedDeploy(null);
    };

    const handleDelete = () => {
        if (!selectedDeploy) return;
        deleteDeployment(selectedDeploy.id);
        setSelectedDeploy(null);
    };

    return (
        <div>
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-6">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Deployment Log</h1>
                    <p className="text-sm text-gray-500 mt-0.5">{deployments.length} deployments</p>
                </div>
                <div className="flex items-center gap-2">
                    <div className="relative">
                        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                        <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search..." className="pl-9 pr-4 py-2 text-sm bg-white border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500/20 w-40" />
                    </div>
                    <select value={filterEnv} onChange={(e) => setFilterEnv(e.target.value)} className="text-sm border border-gray-200 rounded-lg px-3 py-2 bg-white">
                        <option value="">All Environments</option>
                        <option>Production</option><option>Staging</option><option>Development</option>
                    </select>
                    <button onClick={() => setShowAddModal(true)} className="flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-white bg-primary-500 rounded-lg hover:bg-primary-600 shadow-sm">
                        <Plus size={16} /> New Deploy
                    </button>
                </div>
            </div>

            {filtered.length === 0 ? (
                <EmptyState icon={<Rocket size={32} />} title="No deployments" description="Record your first deployment" action={<button onClick={() => setShowAddModal(true)} className="px-4 py-2 text-sm font-medium text-white bg-primary-500 rounded-lg"><Plus size={16} className="inline mr-1" />New Deploy</button>} />
            ) : (
                <div className="relative">
                    <div className="absolute left-6 top-0 bottom-0 w-0.5 bg-gray-200 hidden md:block" />
                    <div className="space-y-4">
                        {filtered.map((d) => (
                            <div key={d.id} className="relative flex items-start gap-4 md:ml-6">
                                <div className={`relative z-10 w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${d.environment === 'Production' ? 'bg-danger-100 text-danger-600' :
                                        d.environment === 'Staging' ? 'bg-warning-100 text-warning-600' : 'bg-blue-100 text-blue-600'
                                    }`}>
                                    <Rocket size={18} />
                                </div>
                                <div className="flex-1 bg-white rounded-xl border border-gray-200 p-5 hover:shadow-md transition-shadow cursor-pointer" onClick={() => setSelectedDeploy({ ...d })}>
                                    <div className="flex items-center gap-3 mb-2 flex-wrap">
                                        <span className="font-semibold text-gray-900">Deploy #{d.deployNumber}</span>
                                        <span className="font-mono text-sm text-primary-600 bg-primary-50 px-2 py-0.5 rounded">{d.versionTag}</span>
                                        <Badge className={envColors[d.environment]}>{d.environment}</Badge>
                                        {d.rollbackRequired ? (
                                            <span className="flex items-center gap-1 text-xs text-danger-600"><XCircle size={14} /> Rollback</span>
                                        ) : (
                                            <span className="flex items-center gap-1 text-xs text-success-600"><CheckCircle size={14} /> Success</span>
                                        )}
                                    </div>
                                    <p className="text-xs text-gray-500 mb-2">{formatDateTime(d.date)} • by {d.deployedBy}</p>
                                    {d.featuresIncluded && <p className="text-sm text-gray-600 mb-1"><span className="font-medium">Features:</span> {d.featuresIncluded}</p>}
                                    {d.bugsFixed && <p className="text-sm text-gray-600 mb-1"><span className="font-medium">Bugs fixed:</span> {d.bugsFixed}</p>}
                                    {d.notes && <p className="text-sm text-gray-500 italic mt-1">{d.notes}</p>}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Deploy Detail Modal */}
            <Modal isOpen={!!selectedDeploy} onClose={() => setSelectedDeploy(null)} title={`Deployment #${selectedDeploy?.deployNumber || ''}`}>
                {selectedDeploy && (
                    <div className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                            <div><label className="block text-sm font-medium text-gray-700 mb-1">Version Tag</label><input type="text" value={selectedDeploy.versionTag} onChange={(e) => setSelectedDeploy({ ...selectedDeploy, versionTag: e.target.value })} className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg" /></div>
                            <div><label className="block text-sm font-medium text-gray-700 mb-1">Date & Time</label><input type="datetime-local" value={selectedDeploy.date.slice(0, 16)} onChange={(e) => setSelectedDeploy({ ...selectedDeploy, date: e.target.value })} className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg" /></div>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div><label className="block text-sm font-medium text-gray-700 mb-1">Environment</label><select value={selectedDeploy.environment} onChange={(e) => setSelectedDeploy({ ...selectedDeploy, environment: e.target.value as any })} className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg"><option>Production</option><option>Staging</option><option>Development</option></select></div>
                            <div><label className="block text-sm font-medium text-gray-700 mb-1">Deployed By</label><select value={selectedDeploy.deployedBy} onChange={(e) => setSelectedDeploy({ ...selectedDeploy, deployedBy: e.target.value })} className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg"><option value="">Select</option>{teamMembers.map(m => <option key={m.id} value={m.name}>{m.name}</option>)}</select></div>
                        </div>
                        <div><label className="block text-sm font-medium text-gray-700 mb-1">Features Included</label><textarea rows={2} value={selectedDeploy.featuresIncluded} onChange={(e) => setSelectedDeploy({ ...selectedDeploy, featuresIncluded: e.target.value })} className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg" /></div>
                        <div><label className="block text-sm font-medium text-gray-700 mb-1">Bugs Fixed</label><input type="text" value={selectedDeploy.bugsFixed} onChange={(e) => setSelectedDeploy({ ...selectedDeploy, bugsFixed: e.target.value })} className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg" placeholder="B001, B002" /></div>
                        <div className="flex items-center gap-3">
                            <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={selectedDeploy.rollbackRequired} onChange={(e) => setSelectedDeploy({ ...selectedDeploy, rollbackRequired: e.target.checked })} className="rounded border-gray-300 text-primary-500" /><span className="text-gray-700">Rollback Required</span></label>
                        </div>
                        <div><label className="block text-sm font-medium text-gray-700 mb-1">Notes</label><textarea rows={2} value={selectedDeploy.notes} onChange={(e) => setSelectedDeploy({ ...selectedDeploy, notes: e.target.value })} className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg" /></div>
                        <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                            <button onClick={() => setShowDeleteConfirm(true)} className="flex items-center gap-1.5 text-sm text-danger-600"><Trash2 size={16} /> Delete</button>
                            <div className="flex gap-2">
                                <button onClick={() => setSelectedDeploy(null)} className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200">Cancel</button>
                                <button onClick={handleSave} className="px-4 py-2 text-sm font-medium text-white bg-primary-500 rounded-lg hover:bg-primary-600">Save</button>
                            </div>
                        </div>
                    </div>
                )}
            </Modal>

            {/* Add Deploy Modal */}
            <Modal isOpen={showAddModal} onClose={() => setShowAddModal(false)} title="Record Deployment">
                <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                        <div><label className="block text-sm font-medium text-gray-700 mb-1">Version Tag *</label><input type="text" value={newDeploy.versionTag} onChange={(e) => setNewDeploy({ ...newDeploy, versionTag: e.target.value })} className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg" placeholder="v1.0.0" /></div>
                        <div><label className="block text-sm font-medium text-gray-700 mb-1">Date & Time</label><input type="datetime-local" value={newDeploy.date} onChange={(e) => setNewDeploy({ ...newDeploy, date: e.target.value })} className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg" /></div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div><label className="block text-sm font-medium text-gray-700 mb-1">Environment</label><select value={newDeploy.environment} onChange={(e) => setNewDeploy({ ...newDeploy, environment: e.target.value as any })} className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg"><option>Production</option><option>Staging</option><option>Development</option></select></div>
                        <div><label className="block text-sm font-medium text-gray-700 mb-1">Deployed By</label><select value={newDeploy.deployedBy} onChange={(e) => setNewDeploy({ ...newDeploy, deployedBy: e.target.value })} className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg"><option value="">Select</option>{teamMembers.map(m => <option key={m.id} value={m.name}>{m.name}</option>)}</select></div>
                    </div>
                    <div><label className="block text-sm font-medium text-gray-700 mb-1">Features</label><textarea rows={2} value={newDeploy.featuresIncluded} onChange={(e) => setNewDeploy({ ...newDeploy, featuresIncluded: e.target.value })} className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg" /></div>
                    <div><label className="block text-sm font-medium text-gray-700 mb-1">Bugs Fixed</label><input type="text" value={newDeploy.bugsFixed} onChange={(e) => setNewDeploy({ ...newDeploy, bugsFixed: e.target.value })} className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg" /></div>
                    <div><label className="block text-sm font-medium text-gray-700 mb-1">Notes</label><textarea rows={2} value={newDeploy.notes} onChange={(e) => setNewDeploy({ ...newDeploy, notes: e.target.value })} className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg" /></div>
                    <div className="flex justify-end gap-2 pt-4 border-t border-gray-100">
                        <button onClick={() => setShowAddModal(false)} className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200">Cancel</button>
                        <button onClick={handleAdd} disabled={!newDeploy.versionTag} className="px-4 py-2 text-sm font-medium text-white bg-primary-500 rounded-lg hover:bg-primary-600 disabled:opacity-50">Deploy</button>
                    </div>
                </div>
            </Modal>

            <ConfirmDialog isOpen={showDeleteConfirm} onClose={() => setShowDeleteConfirm(false)} onConfirm={handleDelete} title="Delete Deployment" message="Delete this deployment record?" confirmLabel="Delete" danger />
        </div>
    );
}
