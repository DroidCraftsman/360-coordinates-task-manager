import type { Priority, TaskStatus, TaskType, BugStatus, SprintStatus, Environment } from '../types';

export const priorityColors: Record<Priority, string> = {
    Critical: 'bg-danger-100 text-danger-700 border-danger-200',
    High: 'bg-accent-100 text-accent-700 border-accent-200',
    Medium: 'bg-warning-100 text-warning-600 border-warning-400',
    Low: 'bg-blue-100 text-blue-700 border-blue-200',
};

export const priorityDotColors: Record<Priority, string> = {
    Critical: 'bg-danger-500',
    High: 'bg-accent-500',
    Medium: 'bg-warning-500',
    Low: 'bg-blue-500',
};

export const statusColors: Record<TaskStatus, string> = {
    Backlog: 'bg-gray-100 text-gray-600 border-gray-200',
    'To Do': 'bg-gray-100 text-gray-600 border-gray-200',
    'In Progress': 'bg-blue-100 text-blue-700 border-blue-200',
    'In Review': 'bg-purple-100 text-purple-700 border-purple-200',
    Done: 'bg-success-100 text-success-600 border-success-200',
};

export const typeColors: Record<TaskType, string> = {
    Feature: 'bg-primary-100 text-primary-700 border-primary-200',
    Bug: 'bg-danger-100 text-danger-700 border-danger-200',
    Task: 'bg-blue-100 text-blue-700 border-blue-200',
};

export const bugStatusColors: Record<BugStatus, string> = {
    Open: 'bg-danger-100 text-danger-700 border-danger-200',
    'In Progress': 'bg-blue-100 text-blue-700 border-blue-200',
    Fixed: 'bg-primary-100 text-primary-700 border-primary-200',
    Closed: 'bg-gray-100 text-gray-600 border-gray-200',
};

export const sprintStatusColors: Record<SprintStatus, string> = {
    Planned: 'bg-gray-100 text-gray-600 border-gray-200',
    'In Progress': 'bg-blue-100 text-blue-700 border-blue-200',
    Completed: 'bg-success-100 text-success-600 border-success-200',
};

export const envColors: Record<Environment, string> = {
    Production: 'bg-danger-100 text-danger-700 border-danger-200',
    Staging: 'bg-warning-100 text-warning-600 border-warning-400',
    Development: 'bg-blue-100 text-blue-700 border-blue-200',
};

export function formatDate(dateStr: string): string {
    if (!dateStr) return '—';
    try {
        return new Date(dateStr).toLocaleDateString('en-US', {
            month: 'short', day: 'numeric', year: 'numeric',
        });
    } catch { return dateStr; }
}

export function formatDateTime(dateStr: string): string {
    if (!dateStr) return '—';
    try {
        return new Date(dateStr).toLocaleDateString('en-US', {
            month: 'short', day: 'numeric', year: 'numeric',
            hour: '2-digit', minute: '2-digit',
        });
    } catch { return dateStr; }
}

export function isOverdue(dueDate: string, status: string): boolean {
    if (!dueDate || status === 'Done' || status === 'Closed' || status === 'Fixed') return false;
    return new Date(dueDate) < new Date();
}

export function generateId(): string {
    return Date.now().toString(36) + Math.random().toString(36).substring(2, 7);
}

export function exportToCSV(headers: string[], rows: string[][], filename: string): void {
    const csvContent = [
        headers.join(','),
        ...rows.map(row => row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(',')),
    ].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = filename;
    link.click();
    URL.revokeObjectURL(link.href);
}

export function getCapacityPercent(currentLoad: number, hoursPerWeek: number): number {
    return hoursPerWeek > 0 ? Math.round((currentLoad / hoursPerWeek) * 100) : 0;
}

export function getCapacityColor(percent: number): string {
    if (percent < 80) return 'bg-success-500';
    if (percent <= 95) return 'bg-warning-500';
    return 'bg-danger-500';
}

export function getCapacityLabel(percent: number): string {
    if (percent < 40) return 'Underutilized';
    if (percent < 80) return 'Good capacity';
    if (percent <= 95) return 'Near capacity';
    return 'Overloaded';
}

export function getCapacityLabelColor(percent: number): string {
    if (percent < 40) return 'text-blue-600';
    if (percent < 80) return 'text-success-600';
    if (percent <= 95) return 'text-warning-600';
    return 'text-danger-600';
}

export function timeAgo(timestamp: string): string {
    const now = new Date();
    const date = new Date(timestamp);
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return formatDate(timestamp);
}
