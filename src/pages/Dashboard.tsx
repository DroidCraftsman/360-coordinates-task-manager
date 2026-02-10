import { useStore } from '../store/useStore';
import { StatCard, ProgressBar, Avatar, Badge } from '../components/UI';
import { priorityColors, statusColors, getCapacityPercent, getCapacityColor, getCapacityLabel, timeAgo, formatDate, isOverdue } from '../utils/helpers';
import { CheckCircle2, Bug, Clock, Rocket, ListTodo, AlertTriangle, Activity, Users } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts';

export function Dashboard() {
    const { tasks, bugs, sprints, timeEntries, teamMembers, deployments, activities } = useStore();
    const currentSprint = sprints.find((s) => s.status === 'In Progress');
    const sprintTasks = currentSprint ? tasks.filter((t) => t.sprint === currentSprint.id) : [];
    const completedTasks = sprintTasks.filter((t) => t.status === 'Done').length;
    const criticalBugs = bugs.filter((b) => b.priority === 'Critical' && b.status !== 'Closed').length;
    const openBugs = bugs.filter((b) => b.status !== 'Closed').length;

    // Weekly hours
    const today = new Date();
    const startOfWeek = new Date(today);
    startOfWeek.setDate(today.getDate() - today.getDay());
    const weeklyHours = timeEntries
        .filter((e) => new Date(e.date) >= startOfWeek)
        .reduce((sum, e) => sum + e.hoursLogged, 0);

    const lastDeploy = deployments[deployments.length - 1];

    // Pie chart data
    const statusCounts = [
        { name: 'To Do', value: sprintTasks.filter((t) => t.status === 'To Do').length, color: '#6b7280' },
        { name: 'In Progress', value: sprintTasks.filter((t) => t.status === 'In Progress').length, color: '#3b82f6' },
        { name: 'In Review', value: sprintTasks.filter((t) => t.status === 'In Review').length, color: '#8b5cf6' },
        { name: 'Done', value: sprintTasks.filter((t) => t.status === 'Done').length, color: '#10b981' },
        { name: 'Backlog', value: sprintTasks.filter((t) => t.status === 'Backlog').length, color: '#9ca3af' },
    ].filter((d) => d.value > 0);

    // Burndown data (simple simulation)
    const sprintDays = currentSprint ? Math.ceil((new Date(currentSprint.endDate).getTime() - new Date(currentSprint.startDate).getTime()) / 86400000) : 14;
    const burndownData = Array.from({ length: Math.min(sprintDays, 14) }, (_, i) => {
        const ideal = sprintTasks.length - (sprintTasks.length / sprintDays) * (i + 1);
        const actual = i < 4 ? sprintTasks.length - completedTasks * ((i + 1) / 4) : null;
        return { day: `Day ${i + 1}`, ideal: Math.max(0, Math.round(ideal * 10) / 10), actual: actual !== null ? Math.max(0, Math.round(actual * 10) / 10) : undefined };
    });

    const overdueTasks = tasks.filter((t) => isOverdue(t.dueDate, t.status));

    return (
        <div>
            <div className="mb-6">
                <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
                <p className="text-sm text-gray-500 mt-0.5">
                    {currentSprint ? `${currentSprint.name} • ${formatDate(currentSprint.startDate)} – ${formatDate(currentSprint.endDate)}` : 'No active sprint'}
                </p>
            </div>

            {/* Quick Stats */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                <StatCard label="Sprint Tasks" value={sprintTasks.length} icon={<ListTodo size={20} />} trend={`${completedTasks} completed`} trendUp />
                <StatCard label="Open Bugs" value={openBugs} icon={<Bug size={20} />} trend={criticalBugs > 0 ? `${criticalBugs} critical` : 'No critical'} trendUp={criticalBugs === 0} />
                <StatCard label="Hours This Week" value={`${weeklyHours}h`} icon={<Clock size={20} />} />
                <StatCard label="Deploy Status" value={lastDeploy ? lastDeploy.versionTag : '—'} icon={<Rocket size={20} />} trend={lastDeploy ? lastDeploy.environment : ''} />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
                {/* Sprint Progress */}
                <div className="lg:col-span-2 bg-white rounded-xl border border-gray-200 p-5">
                    <div className="flex items-center justify-between mb-4">
                        <h2 className="text-base font-semibold text-gray-900">Sprint Progress</h2>
                        <span className="text-sm font-medium text-primary-600">{sprintTasks.length > 0 ? Math.round((completedTasks / sprintTasks.length) * 100) : 0}%</span>
                    </div>
                    <ProgressBar value={completedTasks} max={sprintTasks.length} colorClass="bg-primary-500" height="h-3" />
                    <div className="flex items-center gap-6 mt-3 text-sm">
                        <span className="text-gray-500">{completedTasks} of {sprintTasks.length} tasks</span>
                        {overdueTasks.length > 0 && (
                            <span className="text-danger-600 flex items-center gap-1"><AlertTriangle size={14} />{overdueTasks.length} overdue</span>
                        )}
                    </div>
                    {/* Mini Burndown */}
                    <div className="mt-6 h-48">
                        <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={burndownData}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                                <XAxis dataKey="day" tick={{ fontSize: 11 }} stroke="#94a3b8" />
                                <YAxis tick={{ fontSize: 11 }} stroke="#94a3b8" />
                                <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8, border: '1px solid #e2e8f0' }} />
                                <Line type="monotone" dataKey="ideal" stroke="#94a3b8" strokeDasharray="5 5" dot={false} name="Ideal" />
                                <Line type="monotone" dataKey="actual" stroke="#14b8a6" strokeWidth={2} dot={{ fill: '#14b8a6', r: 3 }} name="Actual" />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Task Distribution */}
                <div className="bg-white rounded-xl border border-gray-200 p-5">
                    <h2 className="text-base font-semibold text-gray-900 mb-4">Task Distribution</h2>
                    <div className="h-48">
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie data={statusCounts} cx="50%" cy="50%" innerRadius={45} outerRadius={70} dataKey="value" paddingAngle={3}>
                                    {statusCounts.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                                </Pie>
                                <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8, border: '1px solid #e2e8f0' }} />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                    <div className="flex flex-wrap gap-3 mt-2">
                        {statusCounts.map((s) => (
                            <div key={s.name} className="flex items-center gap-1.5 text-xs text-gray-600">
                                <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: s.color }} />
                                {s.name} ({s.value})
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Team Capacity Overview */}
                <div className="bg-white rounded-xl border border-gray-200 p-5">
                    <div className="flex items-center gap-2 mb-4">
                        <Users size={18} className="text-gray-400" />
                        <h2 className="text-base font-semibold text-gray-900">Team Capacity</h2>
                    </div>
                    <div className="space-y-4">
                        {teamMembers.map((m) => {
                            const pct = getCapacityPercent(m.currentLoad, m.hoursPerWeek);
                            return (
                                <div key={m.id} className="flex items-center gap-3">
                                    <Avatar name={m.name} size="md" />
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center justify-between mb-1">
                                            <span className="text-sm font-medium text-gray-900 truncate">{m.name}</span>
                                            <span className="text-xs text-gray-500">{pct}%</span>
                                        </div>
                                        <ProgressBar value={m.currentLoad} max={m.hoursPerWeek} colorClass={getCapacityColor(pct)} height="h-1.5" />
                                        <span className="text-xs text-gray-400 mt-0.5 block">{getCapacityLabel(pct)}</span>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>

                {/* Today's Tasks */}
                <div className="bg-white rounded-xl border border-gray-200 p-5">
                    <div className="flex items-center gap-2 mb-4">
                        <CheckCircle2 size={18} className="text-gray-400" />
                        <h2 className="text-base font-semibold text-gray-900">Today's Tasks</h2>
                    </div>
                    <div className="space-y-2">
                        {tasks.filter((t) => t.status === 'In Progress' || t.status === 'In Review').slice(0, 6).map((t) => (
                            <div key={t.id} className="flex items-center gap-3 p-2 rounded-lg hover:bg-gray-50 transition-colors">
                                <Avatar name={t.owner} size="sm" />
                                <div className="flex-1 min-w-0">
                                    <p className="text-sm text-gray-900 truncate">{t.name}</p>
                                    <div className="flex items-center gap-1.5 mt-0.5">
                                        <span className="text-xs text-gray-400 font-mono">{t.id}</span>
                                        <Badge className={statusColors[t.status]}>{t.status}</Badge>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Recent Activity */}
                <div className="bg-white rounded-xl border border-gray-200 p-5">
                    <div className="flex items-center gap-2 mb-4">
                        <Activity size={18} className="text-gray-400" />
                        <h2 className="text-base font-semibold text-gray-900">Recent Activity</h2>
                    </div>
                    <div className="space-y-3">
                        {activities.slice(0, 5).map((a) => (
                            <div key={a.id} className="flex items-start gap-3 text-sm">
                                <Avatar name={a.user} size="sm" />
                                <div className="flex-1 min-w-0">
                                    <p className="text-gray-700">
                                        <span className="font-medium">{a.user}</span>{' '}
                                        {a.action}{' '}
                                        <span className="font-medium text-gray-900">{a.entityId}</span>
                                    </p>
                                    <p className="text-xs text-gray-400 mt-0.5">{timeAgo(a.timestamp)}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}
