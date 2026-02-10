import { useState, useRef } from 'react';
import { useStore } from '../store/useStore';
import type { TeamMember, Module } from '../types';
import { Modal, ConfirmDialog, Avatar } from '../components/UI';
import { generateId } from '../utils/helpers';
import { Plus, Trash2, Download, Upload, AlertTriangle, Edit2, Users, Boxes, Settings as SettingsIcon, Cloud, CloudOff, RefreshCw, Database, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { isSupabaseConfigured } from '../lib/supabase';

export function Settings() {
    const { teamMembers, modules, settings, addTeamMember, updateTeamMember, deleteTeamMember, addModule, updateModule, deleteModule, updateSettings, exportData, importData, clearAllData, isSynced, isLoading, loadFromCloud, seedCloudDatabase } = useStore();
    const [showClearConfirm, setShowClearConfirm] = useState(false);
    const [editMember, setEditMember] = useState<TeamMember | null>(null);
    const [showAddMember, setShowAddMember] = useState(false);
    const [editModule, setEditModule] = useState<Module | null>(null);
    const [showAddModule, setShowAddModule] = useState(false);
    const [showDeleteMemberConfirm, setShowDeleteMemberConfirm] = useState(false);
    const [showDeleteModuleConfirm, setShowDeleteModuleConfirm] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const [newMember, setNewMember] = useState({ name: '', role: '', hoursPerWeek: 40, currentLoad: 0 });
    const [newModule, setNewModule] = useState({ name: '', description: '', owner: '' });

    const handleExport = () => {
        const data = exportData();
        const blob = new Blob([data], { type: 'application/json' });
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = '360-coordinates-data.json';
        link.click();
        URL.revokeObjectURL(link.href);
        toast.success('Data exported successfully');
    };

    const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = (ev) => {
            const result = importData(ev.target?.result as string);
            if (result) {
                toast.success('Data imported successfully');
            } else {
                toast.error('Failed to import data. Invalid format.');
            }
        };
        reader.readAsText(file);
        if (fileInputRef.current) fileInputRef.current.value = '';
    };

    const handleClear = () => {
        clearAllData();
        toast.success('All data cleared');
    };

    const handleAddMember = () => {
        addTeamMember({ ...newMember, id: generateId(), avatar: newMember.name.charAt(0) });
        setShowAddMember(false);
        setNewMember({ name: '', role: '', hoursPerWeek: 40, currentLoad: 0 });
        toast.success('Team member added');
    };

    const handleSaveMember = () => {
        if (!editMember) return;
        updateTeamMember(editMember.id, editMember);
        setEditMember(null);
        toast.success('Member updated');
    };

    const handleDeleteMember = () => {
        if (!editMember) return;
        deleteTeamMember(editMember.id);
        setEditMember(null);
        toast.success('Member removed');
    };

    const handleAddModule = () => {
        addModule({ ...newModule as Module, id: generateId(), createdAt: new Date().toISOString() });
        setShowAddModule(false);
        setNewModule({ name: '', description: '', owner: '' });
        toast.success('Module added');
    };

    const handleSaveModule = () => {
        if (!editModule) return;
        updateModule(editModule.id, editModule);
        setEditModule(null);
        toast.success('Module updated');
    };

    const handleDeleteModule = () => {
        if (!editModule) return;
        deleteModule(editModule.id);
        setEditModule(null);
        toast.success('Module removed');
    };

    const handleSeedCloud = async () => {
        await seedCloudDatabase();
        toast.success('Seed data pushed to cloud database');
    };

    const handleSyncFromCloud = async () => {
        await loadFromCloud();
        toast.success('Data synced from cloud');
    };

    return (
        <div className="max-w-3xl">
            <div className="mb-6">
                <h1 className="text-2xl font-bold text-gray-900">Settings</h1>
                <p className="text-sm text-gray-500 mt-0.5">Manage your team, modules, and data</p>
            </div>

            {/* Team Members */}
            <div className="bg-white rounded-xl border border-gray-200 p-6 mb-6">
                <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2">
                        <Users size={18} className="text-gray-400" />
                        <h2 className="text-base font-semibold text-gray-900">Team Members</h2>
                    </div>
                    <button onClick={() => setShowAddMember(true)} className="flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-primary-600 bg-primary-50 rounded-lg hover:bg-primary-100">
                        <Plus size={14} /> Add
                    </button>
                </div>
                <div className="space-y-3">
                    {teamMembers.map((m) => (
                        <div key={m.id} className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                            <Avatar name={m.name} />
                            <div className="flex-1 min-w-0">
                                <p className="text-sm font-medium text-gray-900">{m.name}</p>
                                <p className="text-xs text-gray-500">{m.role} • {m.hoursPerWeek}h/week</p>
                            </div>
                            <button onClick={() => setEditMember({ ...m })} className="w-8 h-8 rounded-lg hover:bg-gray-200 flex items-center justify-center text-gray-400 hover:text-gray-600">
                                <Edit2 size={14} />
                            </button>
                        </div>
                    ))}
                </div>
            </div>

            {/* Modules */}
            <div className="bg-white rounded-xl border border-gray-200 p-6 mb-6">
                <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2">
                        <Boxes size={18} className="text-gray-400" />
                        <h2 className="text-base font-semibold text-gray-900">Modules</h2>
                    </div>
                    <button onClick={() => setShowAddModule(true)} className="flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-primary-600 bg-primary-50 rounded-lg hover:bg-primary-100">
                        <Plus size={14} /> Add
                    </button>
                </div>
                <div className="space-y-2">
                    {modules.map((m) => (
                        <div key={m.id} className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                            <div className="flex-1 min-w-0">
                                <p className="text-sm font-medium text-gray-900">{m.name}</p>
                                <p className="text-xs text-gray-500">{m.owner} • {m.description}</p>
                            </div>
                            <button onClick={() => setEditModule({ ...m })} className="w-8 h-8 rounded-lg hover:bg-gray-200 flex items-center justify-center text-gray-400 hover:text-gray-600">
                                <Edit2 size={14} />
                            </button>
                        </div>
                    ))}
                </div>
            </div>

            {/* Sprint Duration */}
            <div className="bg-white rounded-xl border border-gray-200 p-6 mb-6">
                <div className="flex items-center gap-2 mb-4">
                    <SettingsIcon size={18} className="text-gray-400" />
                    <h2 className="text-base font-semibold text-gray-900">Sprint Duration</h2>
                </div>
                <div className="flex gap-3">
                    <button
                        onClick={() => updateSettings({ sprintDuration: 1 })}
                        className={`px-4 py-2 text-sm font-medium rounded-lg border transition-colors ${settings.sprintDuration === 1 ? 'bg-primary-500 text-white border-primary-500' : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-50'}`}
                    >
                        1 Week
                    </button>
                    <button
                        onClick={() => updateSettings({ sprintDuration: 2 })}
                        className={`px-4 py-2 text-sm font-medium rounded-lg border transition-colors ${settings.sprintDuration === 2 ? 'bg-primary-500 text-white border-primary-500' : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-50'}`}
                    >
                        2 Weeks
                    </button>
                </div>
            </div>

            {/* Data Management */}
            <div className="bg-white rounded-xl border border-gray-200 p-6">
                <div className="flex items-center gap-2 mb-4">
                    <Download size={18} className="text-gray-400" />
                    <h2 className="text-base font-semibold text-gray-900">Data Management</h2>
                </div>
                <div className="space-y-3">
                    <button onClick={handleExport} className="w-full flex items-center gap-3 px-4 py-3 text-sm font-medium text-gray-700 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors border border-gray-200">
                        <Download size={18} className="text-gray-400" />
                        <div className="text-left">
                            <span className="block">Export All Data</span>
                            <span className="text-xs text-gray-400">Download as JSON file</span>
                        </div>
                    </button>
                    <label className="w-full flex items-center gap-3 px-4 py-3 text-sm font-medium text-gray-700 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors cursor-pointer border border-gray-200">
                        <Upload size={18} className="text-gray-400" />
                        <div className="text-left">
                            <span className="block">Import Data</span>
                            <span className="text-xs text-gray-400">Load from JSON file</span>
                        </div>
                        <input ref={fileInputRef} type="file" accept=".json" onChange={handleImport} className="hidden" />
                    </label>
                    <button onClick={() => setShowClearConfirm(true)} className="w-full flex items-center gap-3 px-4 py-3 text-sm font-medium text-danger-700 bg-danger-50 rounded-lg hover:bg-danger-100 transition-colors border border-danger-200">
                        <AlertTriangle size={18} />
                        <div className="text-left">
                            <span className="block">Clear All Data</span>
                            <span className="text-xs text-danger-400">This cannot be undone</span>
                        </div>
                    </button>
                </div>
            </div>

            {/* Cloud Database */}
            {isSupabaseConfigured && (
                <div className="bg-white rounded-xl border border-gray-200 p-6 mb-6 mt-6">
                    <div className="flex items-center gap-2 mb-4">
                        {isSynced ? <Cloud size={18} className="text-success-500" /> : <CloudOff size={18} className="text-gray-400" />}
                        <h2 className="text-base font-semibold text-gray-900">Cloud Database</h2>
                        <span className={`ml-auto text-xs font-medium px-2 py-0.5 rounded-full ${isSynced ? 'bg-success-50 text-success-700' : 'bg-gray-100 text-gray-500'}`}>
                            {isSynced ? 'Connected' : 'Not synced'}
                        </span>
                    </div>
                    <p className="text-xs text-gray-500 mb-4">
                        Your data is stored in Supabase. All team members see the same data in real-time.
                    </p>
                    <div className="space-y-3">
                        <button
                            onClick={handleSyncFromCloud}
                            disabled={isLoading}
                            className="w-full flex items-center gap-3 px-4 py-3 text-sm font-medium text-gray-700 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors border border-gray-200 disabled:opacity-50"
                        >
                            {isLoading ? <Loader2 size={18} className="text-gray-400 animate-spin" /> : <RefreshCw size={18} className="text-gray-400" />}
                            <div className="text-left">
                                <span className="block">Refresh from Cloud</span>
                                <span className="text-xs text-gray-400">Pull latest data from the database</span>
                            </div>
                        </button>
                        <button
                            onClick={handleSeedCloud}
                            disabled={isLoading}
                            className="w-full flex items-center gap-3 px-4 py-3 text-sm font-medium text-gray-700 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors border border-gray-200 disabled:opacity-50"
                        >
                            <Database size={18} className="text-gray-400" />
                            <div className="text-left">
                                <span className="block">Seed Cloud Database</span>
                                <span className="text-xs text-gray-400">Push initial demo data to the cloud (first-time setup)</span>
                            </div>
                        </button>
                    </div>
                </div>
            )}

            {/* Modals */}
            <Modal isOpen={!!editMember} onClose={() => setEditMember(null)} title="Edit Team Member" maxWidth="max-w-md">
                {editMember && (
                    <div className="space-y-4">
                        <div><label className="block text-sm font-medium text-gray-700 mb-1">Name</label><input type="text" value={editMember.name} onChange={(e) => setEditMember({ ...editMember, name: e.target.value })} className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg" /></div>
                        <div><label className="block text-sm font-medium text-gray-700 mb-1">Role</label><input type="text" value={editMember.role} onChange={(e) => setEditMember({ ...editMember, role: e.target.value })} className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg" /></div>
                        <div className="grid grid-cols-2 gap-4">
                            <div><label className="block text-sm font-medium text-gray-700 mb-1">Hours/Week</label><input type="number" value={editMember.hoursPerWeek} onChange={(e) => setEditMember({ ...editMember, hoursPerWeek: +e.target.value })} className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg" /></div>
                            <div><label className="block text-sm font-medium text-gray-700 mb-1">Current Load</label><input type="number" value={editMember.currentLoad} onChange={(e) => setEditMember({ ...editMember, currentLoad: +e.target.value })} className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg" /></div>
                        </div>
                        <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                            <button onClick={() => setShowDeleteMemberConfirm(true)} className="flex items-center gap-1.5 text-sm text-danger-600"><Trash2 size={16} /> Remove</button>
                            <div className="flex gap-2">
                                <button onClick={() => setEditMember(null)} className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200">Cancel</button>
                                <button onClick={handleSaveMember} className="px-4 py-2 text-sm font-medium text-white bg-primary-500 rounded-lg hover:bg-primary-600">Save</button>
                            </div>
                        </div>
                    </div>
                )}
            </Modal>

            <Modal isOpen={showAddMember} onClose={() => setShowAddMember(false)} title="Add Team Member" maxWidth="max-w-md">
                <div className="space-y-4">
                    <div><label className="block text-sm font-medium text-gray-700 mb-1">Name *</label><input type="text" value={newMember.name} onChange={(e) => setNewMember({ ...newMember, name: e.target.value })} className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg" /></div>
                    <div><label className="block text-sm font-medium text-gray-700 mb-1">Role</label><input type="text" value={newMember.role} onChange={(e) => setNewMember({ ...newMember, role: e.target.value })} className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg" /></div>
                    <div><label className="block text-sm font-medium text-gray-700 mb-1">Hours/Week</label><input type="number" value={newMember.hoursPerWeek} onChange={(e) => setNewMember({ ...newMember, hoursPerWeek: +e.target.value })} className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg" /></div>
                    <div className="flex justify-end gap-2 pt-4 border-t border-gray-100">
                        <button onClick={() => setShowAddMember(false)} className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200">Cancel</button>
                        <button onClick={handleAddMember} disabled={!newMember.name} className="px-4 py-2 text-sm font-medium text-white bg-primary-500 rounded-lg hover:bg-primary-600 disabled:opacity-50">Add</button>
                    </div>
                </div>
            </Modal>

            <Modal isOpen={!!editModule} onClose={() => setEditModule(null)} title="Edit Module" maxWidth="max-w-md">
                {editModule && (
                    <div className="space-y-4">
                        <div><label className="block text-sm font-medium text-gray-700 mb-1">Name</label><input type="text" value={editModule.name} onChange={(e) => setEditModule({ ...editModule, name: e.target.value })} className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg" /></div>
                        <div><label className="block text-sm font-medium text-gray-700 mb-1">Description</label><textarea rows={2} value={editModule.description} onChange={(e) => setEditModule({ ...editModule, description: e.target.value })} className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg" /></div>
                        <div><label className="block text-sm font-medium text-gray-700 mb-1">Owner</label><select value={editModule.owner} onChange={(e) => setEditModule({ ...editModule, owner: e.target.value })} className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg"><option value="">Select</option>{teamMembers.map(m => <option key={m.id} value={m.name}>{m.name}</option>)}</select></div>
                        <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                            <button onClick={() => setShowDeleteModuleConfirm(true)} className="flex items-center gap-1.5 text-sm text-danger-600"><Trash2 size={16} /> Delete</button>
                            <div className="flex gap-2">
                                <button onClick={() => setEditModule(null)} className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200">Cancel</button>
                                <button onClick={handleSaveModule} className="px-4 py-2 text-sm font-medium text-white bg-primary-500 rounded-lg hover:bg-primary-600">Save</button>
                            </div>
                        </div>
                    </div>
                )}
            </Modal>

            <Modal isOpen={showAddModule} onClose={() => setShowAddModule(false)} title="Add Module" maxWidth="max-w-md">
                <div className="space-y-4">
                    <div><label className="block text-sm font-medium text-gray-700 mb-1">Name *</label><input type="text" value={newModule.name} onChange={(e) => setNewModule({ ...newModule, name: e.target.value })} className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg" /></div>
                    <div><label className="block text-sm font-medium text-gray-700 mb-1">Description</label><textarea rows={2} value={newModule.description} onChange={(e) => setNewModule({ ...newModule, description: e.target.value })} className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg" /></div>
                    <div><label className="block text-sm font-medium text-gray-700 mb-1">Owner</label><select value={newModule.owner} onChange={(e) => setNewModule({ ...newModule, owner: e.target.value })} className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg"><option value="">Select</option>{teamMembers.map(m => <option key={m.id} value={m.name}>{m.name}</option>)}</select></div>
                    <div className="flex justify-end gap-2 pt-4 border-t border-gray-100">
                        <button onClick={() => setShowAddModule(false)} className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200">Cancel</button>
                        <button onClick={handleAddModule} disabled={!newModule.name} className="px-4 py-2 text-sm font-medium text-white bg-primary-500 rounded-lg hover:bg-primary-600 disabled:opacity-50">Add</button>
                    </div>
                </div>
            </Modal>

            <ConfirmDialog isOpen={showClearConfirm} onClose={() => setShowClearConfirm(false)} onConfirm={handleClear} title="Clear All Data" message="This will permanently delete all tasks, bugs, sprints, and other data. This cannot be undone. Are you sure?" confirmLabel="Clear Everything" danger />
            <ConfirmDialog isOpen={showDeleteMemberConfirm} onClose={() => setShowDeleteMemberConfirm(false)} onConfirm={handleDeleteMember} title="Remove Member" message={`Remove "${editMember?.name}" from the team?`} confirmLabel="Remove" danger />
            <ConfirmDialog isOpen={showDeleteModuleConfirm} onClose={() => setShowDeleteModuleConfirm(false)} onConfirm={handleDeleteModule} title="Delete Module" message={`Delete "${editModule?.name}"?`} confirmLabel="Delete" danger />
        </div>
    );
}
