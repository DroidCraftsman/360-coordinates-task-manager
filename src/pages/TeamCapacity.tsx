import { useState } from 'react';
import { useStore } from '../store/useStore';
import type { TeamMember } from '../types';
import { Modal, ProgressBar, Badge, Avatar } from '../components/UI';
import { getCapacityPercent, getCapacityColor, getCapacityLabel, getCapacityLabelColor, statusColors } from '../utils/helpers';
import { Users, Edit2 } from 'lucide-react';

export function TeamCapacity() {
    const { teamMembers, tasks, sprints, updateTeamMember } = useStore();
    const [selectedMember, setSelectedMember] = useState<TeamMember | null>(null);
    const [showTasks, setShowTasks] = useState<string | null>(null);
    const currentSprint = sprints.find(s => s.status === 'In Progress');

    const handleSave = () => {
        if (!selectedMember) return;
        updateTeamMember(selectedMember.id, selectedMember);
        setSelectedMember(null);
    };

    return (
        <div>
            <div className="mb-6">
                <h1 className="text-2xl font-bold text-gray-900">Team Capacity</h1>
                <p className="text-sm text-gray-500 mt-0.5">Monitor team workload and availability</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 mb-8">
                {teamMembers.map((m) => {
                    const pct = getCapacityPercent(m.currentLoad, m.hoursPerWeek);
                    const memberTasks = tasks.filter(t => t.owner === m.name && t.sprint === currentSprint?.id);
                    const inProgress = memberTasks.filter(t => t.status === 'In Progress').length;
                    const completed = memberTasks.filter(t => t.status === 'Done').length;
                    return (
                        <div key={m.id} className="bg-white rounded-xl border border-gray-200 p-6 hover:shadow-md transition-shadow">
                            <div className="flex items-start justify-between mb-4">
                                <div className="flex items-center gap-3">
                                    <Avatar name={m.name} size="lg" />
                                    <div>
                                        <h3 className="font-semibold text-gray-900">{m.name}</h3>
                                        <p className="text-xs text-gray-500">{m.role}</p>
                                    </div>
                                </div>
                                <button onClick={() => setSelectedMember({ ...m })} className="w-8 h-8 rounded-lg hover:bg-gray-100 flex items-center justify-center text-gray-400 hover:text-gray-600">
                                    <Edit2 size={16} />
                                </button>
                            </div>
                            <div className="mb-4">
                                <div className="flex items-center justify-between mb-1.5">
                                    <span className="text-sm font-medium text-gray-700">{m.currentLoad}h / {m.hoursPerWeek}h</span>
                                    <span className={`text-xs font-medium ${getCapacityLabelColor(pct)}`}>{pct}%</span>
                                </div>
                                <ProgressBar value={m.currentLoad} max={m.hoursPerWeek} colorClass={getCapacityColor(pct)} height="h-3" />
                                <div className="flex items-center gap-1.5 mt-2">
                                    <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${pct < 40 ? 'bg-blue-50 text-blue-600' :
                                            pct < 80 ? 'bg-success-50 text-success-600' :
                                                pct <= 95 ? 'bg-warning-50 text-warning-600' : 'bg-danger-50 text-danger-600'
                                        }`}>{getCapacityLabel(pct)}</span>
                                </div>
                            </div>
                            <div className="grid grid-cols-3 gap-3 text-center border-t border-gray-100 pt-4">
                                <div>
                                    <div className="text-lg font-bold text-blue-600">{inProgress}</div>
                                    <div className="text-xs text-gray-400">In Progress</div>
                                </div>
                                <div>
                                    <div className="text-lg font-bold text-success-600">{completed}</div>
                                    <div className="text-xs text-gray-400">Done</div>
                                </div>
                                <div>
                                    <div className="text-lg font-bold text-gray-600">{memberTasks.length}</div>
                                    <div className="text-xs text-gray-400">Total</div>
                                </div>
                            </div>
                            <button
                                onClick={() => setShowTasks(showTasks === m.id ? null : m.id)}
                                className="w-full mt-4 text-center text-xs font-medium text-primary-600 hover:text-primary-700 py-2 bg-primary-50 rounded-lg hover:bg-primary-100 transition-colors"
                            >
                                {showTasks === m.id ? 'Hide Tasks' : 'View Assigned Tasks'}
                            </button>
                            {showTasks === m.id && (
                                <div className="mt-3 space-y-1.5 max-h-40 overflow-y-auto">
                                    {memberTasks.length === 0 ? (
                                        <p className="text-xs text-gray-400 text-center py-2">No tasks assigned</p>
                                    ) : memberTasks.map(t => (
                                        <div key={t.id} className="flex items-center gap-2 text-xs py-1.5 px-2 bg-gray-50 rounded">
                                            <span className="font-mono text-gray-400">{t.id}</span>
                                            <span className="text-gray-700 truncate flex-1">{t.name}</span>
                                            <Badge className={statusColors[t.status]}>{t.status}</Badge>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>

            {/* Capacity Planning */}
            <div className="bg-white rounded-xl border border-gray-200 p-5">
                <h2 className="text-base font-semibold text-gray-900 mb-4">Capacity Planning – Next Sprints</h2>
                <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                        <thead className="bg-gray-50 border-b border-gray-200">
                            <tr>
                                <th className="text-left px-4 py-3 font-medium text-gray-500">Member</th>
                                {sprints.filter(s => s.status !== 'Completed').slice(0, 3).map(s => (
                                    <th key={s.id} className="text-center px-4 py-3 font-medium text-gray-500">{s.name}</th>
                                ))}
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {teamMembers.map(m => (
                                <tr key={m.id}>
                                    <td className="px-4 py-3 font-medium text-gray-900">{m.name}</td>
                                    {sprints.filter(s => s.status !== 'Completed').slice(0, 3).map(s => {
                                        const st = tasks.filter(t => t.owner === m.name && t.sprint === s.id);
                                        const load = st.reduce((sum, t) => sum + t.estimatedHours, 0);
                                        const pct = getCapacityPercent(load, m.hoursPerWeek * 2);
                                        return (
                                            <td key={s.id} className="px-4 py-3 text-center">
                                                <span className={`text-sm font-medium ${pct > 95 ? 'text-danger-600' : pct > 80 ? 'text-warning-600' : 'text-success-600'}`}>{load}h</span>
                                                <span className="text-xs text-gray-400 ml-1">/ {m.hoursPerWeek * 2}h</span>
                                            </td>
                                        );
                                    })}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Edit Member Modal */}
            <Modal isOpen={!!selectedMember} onClose={() => setSelectedMember(null)} title={`Edit ${selectedMember?.name || ''}`}>
                {selectedMember && (
                    <div className="space-y-4">
                        <div><label className="block text-sm font-medium text-gray-700 mb-1">Name</label><input type="text" value={selectedMember.name} onChange={(e) => setSelectedMember({ ...selectedMember, name: e.target.value })} className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg" /></div>
                        <div><label className="block text-sm font-medium text-gray-700 mb-1">Role</label><input type="text" value={selectedMember.role} onChange={(e) => setSelectedMember({ ...selectedMember, role: e.target.value })} className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg" /></div>
                        <div className="grid grid-cols-2 gap-4">
                            <div><label className="block text-sm font-medium text-gray-700 mb-1">Hours/Week</label><input type="number" value={selectedMember.hoursPerWeek} onChange={(e) => setSelectedMember({ ...selectedMember, hoursPerWeek: +e.target.value })} className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg" /></div>
                            <div><label className="block text-sm font-medium text-gray-700 mb-1">Current Load</label><input type="number" value={selectedMember.currentLoad} onChange={(e) => setSelectedMember({ ...selectedMember, currentLoad: +e.target.value })} className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg" /></div>
                        </div>
                        <div className="flex justify-end gap-2 pt-4 border-t border-gray-100">
                            <button onClick={() => setSelectedMember(null)} className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200">Cancel</button>
                            <button onClick={handleSave} className="px-4 py-2 text-sm font-medium text-white bg-primary-500 rounded-lg hover:bg-primary-600">Save</button>
                        </div>
                    </div>
                )}
            </Modal>
        </div>
    );
}
