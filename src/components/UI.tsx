import React from 'react';

interface BadgeProps {
    children: React.ReactNode;
    className?: string;
    dot?: boolean;
    dotColor?: string;
}

export function Badge({ children, className = '', dot, dotColor }: BadgeProps) {
    return (
        <span className={`inline-flex items-center gap-1 px-2 py-0.5 text-xs font-medium rounded-full border ${className}`}>
            {dot && <span className={`w-1.5 h-1.5 rounded-full ${dotColor || ''}`} />}
            {children}
        </span>
    );
}

interface StatCardProps {
    label: string;
    value: string | number;
    icon: React.ReactNode;
    trend?: string;
    trendUp?: boolean;
    className?: string;
}

export function StatCard({ label, value, icon, trend, trendUp, className = '' }: StatCardProps) {
    return (
        <div className={`bg-white rounded-xl border border-gray-200 p-5 hover:shadow-md transition-shadow ${className}`}>
            <div className="flex items-center justify-between mb-3">
                <span className="text-sm font-medium text-gray-500">{label}</span>
                <div className="w-9 h-9 rounded-lg bg-primary-50 flex items-center justify-center text-primary-600">
                    {icon}
                </div>
            </div>
            <div className="text-2xl font-bold text-gray-900">{value}</div>
            {trend && (
                <div className={`text-xs mt-1 ${trendUp ? 'text-success-600' : 'text-danger-600'}`}>
                    {trend}
                </div>
            )}
        </div>
    );
}

interface ProgressBarProps {
    value: number;
    max?: number;
    colorClass?: string;
    height?: string;
    showLabel?: boolean;
}

export function ProgressBar({ value, max = 100, colorClass = 'bg-primary-500', height = 'h-2', showLabel }: ProgressBarProps) {
    const percent = max > 0 ? Math.min(Math.round((value / max) * 100), 100) : 0;
    return (
        <div className="w-full">
            {showLabel && (
                <div className="flex justify-between text-xs text-gray-500 mb-1">
                    <span>{percent}%</span>
                </div>
            )}
            <div className={`w-full ${height} bg-gray-100 rounded-full overflow-hidden`}>
                <div
                    className={`${height} ${colorClass} rounded-full transition-all duration-500`}
                    style={{ width: `${percent}%` }}
                />
            </div>
        </div>
    );
}

interface ModalProps {
    isOpen: boolean;
    onClose: () => void;
    title: string;
    children: React.ReactNode;
    maxWidth?: string;
}

export function Modal({ isOpen, onClose, title, children, maxWidth = 'max-w-2xl' }: ModalProps) {
    if (!isOpen) return null;
    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="fixed inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
            <div className={`relative ${maxWidth} w-full bg-white rounded-2xl shadow-2xl max-h-[90vh] flex flex-col animate-in fade-in zoom-in-95 duration-200`}>
                <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
                    <h2 className="text-lg font-semibold text-gray-900">{title}</h2>
                    <button
                        onClick={onClose}
                        className="w-8 h-8 rounded-lg hover:bg-gray-100 flex items-center justify-center text-gray-400 hover:text-gray-600 transition-colors"
                        aria-label="Close modal"
                    >
                        ✕
                    </button>
                </div>
                <div className="overflow-y-auto p-6 scrollbar-thin">{children}</div>
            </div>
        </div>
    );
}

interface ConfirmDialogProps {
    isOpen: boolean;
    onClose: () => void;
    onConfirm: () => void;
    title: string;
    message: string;
    confirmLabel?: string;
    danger?: boolean;
}

export function ConfirmDialog({ isOpen, onClose, onConfirm, title, message, confirmLabel = 'Confirm', danger }: ConfirmDialogProps) {
    if (!isOpen) return null;
    return (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
            <div className="fixed inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
            <div className="relative w-full max-w-sm bg-white rounded-2xl shadow-2xl p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-2">{title}</h3>
                <p className="text-sm text-gray-600 mb-6">{message}</p>
                <div className="flex gap-3 justify-end">
                    <button
                        onClick={onClose}
                        className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
                    >
                        Cancel
                    </button>
                    <button
                        onClick={() => { onConfirm(); onClose(); }}
                        className={`px-4 py-2 text-sm font-medium text-white rounded-lg transition-colors ${danger ? 'bg-danger-500 hover:bg-danger-600' : 'bg-primary-500 hover:bg-primary-600'
                            }`}
                    >
                        {confirmLabel}
                    </button>
                </div>
            </div>
        </div>
    );
}

interface EmptyStateProps {
    icon: React.ReactNode;
    title: string;
    description: string;
    action?: React.ReactNode;
}

export function EmptyState({ icon, title, description, action }: EmptyStateProps) {
    return (
        <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
            <div className="w-16 h-16 rounded-2xl bg-gray-50 flex items-center justify-center text-gray-300 mb-4">
                {icon}
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-1">{title}</h3>
            <p className="text-sm text-gray-500 mb-4 max-w-sm">{description}</p>
            {action}
        </div>
    );
}

interface AvatarProps {
    name: string;
    size?: 'sm' | 'md' | 'lg';
}

const avatarColors = [
    'bg-primary-500', 'bg-blue-500', 'bg-purple-500', 'bg-accent-500', 'bg-pink-500',
];

export function Avatar({ name, size = 'md' }: AvatarProps) {
    const initial = name.charAt(0).toUpperCase();
    const colorIdx = name.split('').reduce((acc, c) => acc + c.charCodeAt(0), 0) % avatarColors.length;
    const sizes = { sm: 'w-6 h-6 text-xs', md: 'w-8 h-8 text-sm', lg: 'w-10 h-10 text-base' };
    return (
        <div className={`${sizes[size]} ${avatarColors[colorIdx]} rounded-full flex items-center justify-center text-white font-semibold`}>
            {initial}
        </div>
    );
}
