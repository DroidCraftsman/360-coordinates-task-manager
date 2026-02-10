import { useState, useRef, useEffect } from 'react';
import {
    LayoutDashboard, ListTodo, Bug, CalendarRange, Clock, Users,
    Boxes, Rocket, MessageSquare, Settings, ChevronLeft, Menu,
    Plus, Search, X, BugOff, LogOut, Cloud, CloudOff,
} from 'lucide-react';
import type { NavItem } from '../types';
import { useStore } from '../store/useStore';
import { useAuth } from '../contexts/AuthContext';

interface LayoutProps {
    children: React.ReactNode;
    currentPage: NavItem;
    onNavigate: (page: NavItem) => void;
    onAddTask: () => void;
    onAddBug: () => void;
    globalSearch: string;
    onGlobalSearch: (q: string) => void;
}

const navItems: { id: NavItem; label: string; icon: React.ReactNode }[] = [
    { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard size={20} /> },
    { id: 'sprint-backlog', label: 'Sprint Backlog', icon: <ListTodo size={20} /> },
    { id: 'bug-tracker', label: 'Bug Tracker', icon: <Bug size={20} /> },
    { id: 'sprint-planning', label: 'Sprint Planning', icon: <CalendarRange size={20} /> },
    { id: 'time-log', label: 'Time Log', icon: <Clock size={20} /> },
    { id: 'team-capacity', label: 'Team Capacity', icon: <Users size={20} /> },
    { id: 'module-breakdown', label: 'Module Breakdown', icon: <Boxes size={20} /> },
    { id: 'deployment-log', label: 'Deployment Log', icon: <Rocket size={20} /> },
    { id: 'retrospectives', label: 'Retrospectives', icon: <MessageSquare size={20} /> },
    { id: 'settings', label: 'Settings', icon: <Settings size={20} /> },
];

export function Layout({ children, currentPage, onNavigate, onAddTask, onAddBug, globalSearch, onGlobalSearch }: LayoutProps) {
    const [sidebarOpen, setSidebarOpen] = useState(true);
    const [mobileOpen, setMobileOpen] = useState(false);
    const searchRef = useRef<HTMLInputElement>(null);
    const [showUserMenu, setShowUserMenu] = useState(false);
    const sprints = useStore((s) => s.sprints);
    const bugs = useStore((s) => s.bugs);
    const isSynced = useStore((s) => s.isSynced);
    const currentSprint = sprints.find((s) => s.status === 'In Progress');
    const criticalBugs = bugs.filter((b) => b.priority === 'Critical' && b.status !== 'Closed').length;
    const { user, signOut, isConfigured } = useAuth();
    const userMenuRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const handleClickOutside = (e: MouseEvent) => {
            if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) {
                setShowUserMenu(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
                e.preventDefault();
                searchRef.current?.focus();
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, []);

    const sidebar = (
        <div className={`flex flex-col h-full bg-white border-r border-gray-200 transition-all duration-300 ${sidebarOpen ? 'w-64' : 'w-16'}`}>
            <div className="flex items-center gap-3 px-4 py-5 border-b border-gray-100">
                {sidebarOpen && (
                    <div className="flex items-center gap-2 flex-1 min-w-0">
                        <div className="w-8 h-8 rounded-lg bg-primary-500 flex items-center justify-center text-white font-bold text-sm shrink-0">
                            360
                        </div>
                        <span className="text-sm font-semibold text-gray-900 truncate">Coordinates</span>
                    </div>
                )}
                <button
                    onClick={() => setSidebarOpen(!sidebarOpen)}
                    className="hidden lg:flex w-8 h-8 rounded-lg hover:bg-gray-100 items-center justify-center text-gray-400 hover:text-gray-600 transition-colors shrink-0"
                    aria-label="Toggle sidebar"
                >
                    <ChevronLeft size={18} className={`transition-transform ${!sidebarOpen ? 'rotate-180' : ''}`} />
                </button>
            </div>
            <nav className="flex-1 py-3 px-2 space-y-0.5 overflow-y-auto scrollbar-thin">
                {navItems.map((item) => {
                    const isActive = currentPage === item.id;
                    return (
                        <button
                            key={item.id}
                            onClick={() => { onNavigate(item.id); setMobileOpen(false); }}
                            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${isActive
                                ? 'bg-primary-50 text-primary-700'
                                : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                                }`}
                            title={!sidebarOpen ? item.label : undefined}
                        >
                            <span className="shrink-0">{item.icon}</span>
                            {sidebarOpen && <span className="truncate">{item.label}</span>}
                            {sidebarOpen && item.id === 'bug-tracker' && criticalBugs > 0 && (
                                <span className="ml-auto bg-danger-500 text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
                                    {criticalBugs}
                                </span>
                            )}
                        </button>
                    );
                })}
            </nav>
        </div>
    );

    return (
        <div className="h-screen flex bg-gray-50 overflow-hidden">
            {/* Mobile overlay */}
            {mobileOpen && (
                <div className="fixed inset-0 z-40 lg:hidden">
                    <div className="fixed inset-0 bg-black/30" onClick={() => setMobileOpen(false)} />
                    <div className="fixed left-0 top-0 h-full w-64 z-50">{sidebar}</div>
                </div>
            )}
            {/* Desktop sidebar */}
            <div className="hidden lg:flex shrink-0">{sidebar}</div>

            {/* Main content */}
            <div className="flex-1 flex flex-col min-w-0">
                {/* Top bar */}
                <header className="h-16 bg-white border-b border-gray-200 flex items-center gap-4 px-4 lg:px-6 shrink-0">
                    <button
                        onClick={() => setMobileOpen(true)}
                        className="lg:hidden w-9 h-9 rounded-lg hover:bg-gray-100 flex items-center justify-center text-gray-600"
                        aria-label="Open menu"
                    >
                        <Menu size={20} />
                    </button>
                    <div className="hidden sm:flex items-center gap-2 mr-4">
                        <h1 className="text-base font-semibold text-gray-900">360 Coordinates</h1>
                        <span className="text-sm text-gray-400">Task Manager</span>
                    </div>
                    {currentSprint && (
                        <div className="hidden md:flex items-center gap-2 px-3 py-1.5 bg-primary-50 rounded-lg">
                            <CalendarRange size={14} className="text-primary-600" />
                            <span className="text-xs font-medium text-primary-700">{currentSprint.name}</span>
                        </div>
                    )}
                    {/* Search */}
                    <div className="flex-1 max-w-md ml-auto">
                        <div className="relative">
                            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                            <input
                                ref={searchRef}
                                type="text"
                                value={globalSearch}
                                onChange={(e) => onGlobalSearch(e.target.value)}
                                placeholder="Search... (⌘K)"
                                className="w-full pl-9 pr-8 py-2 text-sm bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-400 transition-colors"
                            />
                            {globalSearch && (
                                <button
                                    onClick={() => onGlobalSearch('')}
                                    className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                                >
                                    <X size={14} />
                                </button>
                            )}
                        </div>
                    </div>
                    {/* Quick actions */}
                    <div className="flex items-center gap-2 ml-4">
                        {isConfigured && (
                            <div className="hidden sm:flex items-center gap-1 mr-1" title={isSynced ? 'Synced with cloud' : 'Local only'}>
                                {isSynced ? <Cloud size={14} className="text-success-500" /> : <CloudOff size={14} className="text-gray-400" />}
                            </div>
                        )}
                        <button
                            onClick={onAddTask}
                            className="flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-white bg-primary-500 rounded-lg hover:bg-primary-600 transition-colors shadow-sm"
                        >
                            <Plus size={16} />
                            <span className="hidden sm:inline">Task</span>
                        </button>
                        <button
                            onClick={onAddBug}
                            className="flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-danger-700 bg-danger-50 rounded-lg hover:bg-danger-100 transition-colors border border-danger-200"
                        >
                            <BugOff size={16} />
                            <span className="hidden sm:inline">Bug</span>
                        </button>
                        {/* User avatar / sign out */}
                        {user && (
                            <div className="relative ml-1" ref={userMenuRef}>
                                <button
                                    onClick={() => setShowUserMenu(!showUserMenu)}
                                    className="w-8 h-8 rounded-full bg-primary-100 text-primary-700 flex items-center justify-center text-xs font-bold hover:bg-primary-200 transition-colors"
                                    title={user.email || 'Account'}
                                >
                                    {(user.email || 'U')[0].toUpperCase()}
                                </button>
                                {showUserMenu && (
                                    <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl border border-gray-200 shadow-lg py-1 z-50">
                                        <div className="px-4 py-2.5 border-b border-gray-100">
                                            <p className="text-xs text-gray-400">Signed in as</p>
                                            <p className="text-sm font-medium text-gray-900 truncate">{user.email}</p>
                                        </div>
                                        <button
                                            onClick={() => { signOut(); setShowUserMenu(false); }}
                                            className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-danger-600 hover:bg-danger-50 transition-colors"
                                        >
                                            <LogOut size={16} />
                                            Sign out
                                        </button>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                </header>

                {/* Page content */}
                <main className="flex-1 overflow-y-auto scrollbar-thin p-4 lg:p-6">
                    {children}
                </main>
            </div>
        </div>
    );
}
