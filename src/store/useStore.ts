import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type {
    Task, Bug, Sprint, TimeEntry, TeamMember, Module,
    Deployment, Retrospective, ActivityEntry, AppSettings,
} from '../types';
import {
    seedTasks, seedBugs, seedSprints, seedTimeEntries, seedTeamMembers,
    seedModules, seedDeployments, seedRetrospectives, seedActivities, seedSettings,
} from '../data/seed';
import { db } from '../lib/supabaseService';

interface AppState {
    tasks: Task[];
    bugs: Bug[];
    sprints: Sprint[];
    timeEntries: TimeEntry[];
    teamMembers: TeamMember[];
    modules: Module[];
    deployments: Deployment[];
    retrospectives: Retrospective[];
    activities: ActivityEntry[];
    settings: AppSettings;

    // Sync status
    isLoading: boolean;
    isSynced: boolean;

    // Task actions
    addTask: (task: Task) => void;
    updateTask: (id: string, updates: Partial<Task>) => void;
    deleteTask: (id: string) => void;

    // Bug actions
    addBug: (bug: Bug) => void;
    updateBug: (id: string, updates: Partial<Bug>) => void;
    deleteBug: (id: string) => void;

    // Sprint actions
    addSprint: (sprint: Sprint) => void;
    updateSprint: (id: string, updates: Partial<Sprint>) => void;
    deleteSprint: (id: string) => void;

    // Time entry actions
    addTimeEntry: (entry: TimeEntry) => void;
    updateTimeEntry: (id: string, updates: Partial<TimeEntry>) => void;
    deleteTimeEntry: (id: string) => void;

    // Team member actions
    addTeamMember: (member: TeamMember) => void;
    updateTeamMember: (id: string, updates: Partial<TeamMember>) => void;
    deleteTeamMember: (id: string) => void;

    // Module actions
    addModule: (m: Module) => void;
    updateModule: (id: string, updates: Partial<Module>) => void;
    deleteModule: (id: string) => void;

    // Deployment actions
    addDeployment: (d: Deployment) => void;
    updateDeployment: (id: string, updates: Partial<Deployment>) => void;
    deleteDeployment: (id: string) => void;

    // Retrospective actions
    addRetrospective: (r: Retrospective) => void;
    updateRetrospective: (id: string, updates: Partial<Retrospective>) => void;
    deleteRetrospective: (id: string) => void;

    // Activity
    addActivity: (a: ActivityEntry) => void;

    // Settings
    updateSettings: (s: Partial<AppSettings>) => void;

    // Data management
    exportData: () => string;
    importData: (json: string) => boolean;
    clearAllData: () => void;

    // Cloud sync
    loadFromCloud: () => Promise<void>;
    seedCloudDatabase: () => Promise<void>;

    // Utility
    getNextTaskId: () => string;
    getNextBugId: () => string;
}

const createGenericActions = <T extends { id: string }>(
    key: keyof AppState,
) => ({
    add: (set: any) => (item: T) =>
        set((s: any) => ({ [key]: [...s[key], item] })),
    update: (set: any) => (id: string, updates: Partial<T>) =>
        set((s: any) => ({
            [key]: s[key].map((item: T) =>
                item.id === id ? { ...item, ...updates, updatedAt: new Date().toISOString() } : item
            ),
        })),
    delete: (set: any) => (id: string) =>
        set((s: any) => ({ [key]: s[key].filter((item: T) => item.id !== id) })),
});

const taskActions = createGenericActions<Task>('tasks');
const bugActions = createGenericActions<Bug>('bugs');
const sprintActions = createGenericActions<Sprint>('sprints');
const timeEntryActions = createGenericActions<TimeEntry>('timeEntries');
const teamMemberActions = createGenericActions<TeamMember>('teamMembers');
const moduleActions = createGenericActions<Module>('modules');
const deploymentActions = createGenericActions<Deployment>('deployments');
const retroActions = createGenericActions<Retrospective>('retrospectives');

export const useStore = create<AppState>()(
    persist(
        (set, get) => ({
            tasks: seedTasks,
            bugs: seedBugs,
            sprints: seedSprints,
            timeEntries: seedTimeEntries,
            teamMembers: seedTeamMembers,
            modules: seedModules,
            deployments: seedDeployments,
            retrospectives: seedRetrospectives,
            activities: seedActivities,
            settings: seedSettings,

            isLoading: false,
            isSynced: false,

            // ── Task actions (local + cloud sync) ──
            addTask: (task) => {
                taskActions.add(set)(task);
                db.addTask(task);
            },
            updateTask: (id, updates) => {
                taskActions.update(set)(id, updates);
                db.updateTask(id, updates);
            },
            deleteTask: (id) => {
                taskActions.delete(set)(id);
                db.deleteTask(id);
            },

            // ── Bug actions ──
            addBug: (bug) => {
                bugActions.add(set)(bug);
                db.addBug(bug);
            },
            updateBug: (id, updates) => {
                bugActions.update(set)(id, updates);
                db.updateBug(id, updates);
            },
            deleteBug: (id) => {
                bugActions.delete(set)(id);
                db.deleteBug(id);
            },

            // ── Sprint actions ──
            addSprint: (sprint) => {
                sprintActions.add(set)(sprint);
                db.addSprint(sprint);
            },
            updateSprint: (id, updates) => {
                sprintActions.update(set)(id, updates);
                db.updateSprint(id, updates);
            },
            deleteSprint: (id) => {
                sprintActions.delete(set)(id);
                db.deleteSprint(id);
            },

            // ── Time entry actions ──
            addTimeEntry: (entry) => {
                timeEntryActions.add(set)(entry);
                db.addTimeEntry(entry);
            },
            updateTimeEntry: (id, updates) => {
                timeEntryActions.update(set)(id, updates);
                db.updateTimeEntry(id, updates);
            },
            deleteTimeEntry: (id) => {
                timeEntryActions.delete(set)(id);
                db.deleteTimeEntry(id);
            },

            // ── Team member actions ──
            addTeamMember: (member) => {
                teamMemberActions.add(set)(member);
                db.addTeamMember(member);
            },
            updateTeamMember: (id, updates) => {
                teamMemberActions.update(set)(id, updates);
                db.updateTeamMember(id, updates);
            },
            deleteTeamMember: (id) => {
                teamMemberActions.delete(set)(id);
                db.deleteTeamMember(id);
            },

            // ── Module actions ──
            addModule: (m) => {
                moduleActions.add(set)(m);
                db.addModule(m);
            },
            updateModule: (id, updates) => {
                moduleActions.update(set)(id, updates);
                db.updateModule(id, updates);
            },
            deleteModule: (id) => {
                moduleActions.delete(set)(id);
                db.deleteModule(id);
            },

            // ── Deployment actions ──
            addDeployment: (d) => {
                deploymentActions.add(set)(d);
                db.addDeployment(d);
            },
            updateDeployment: (id, updates) => {
                deploymentActions.update(set)(id, updates);
                db.updateDeployment(id, updates);
            },
            deleteDeployment: (id) => {
                deploymentActions.delete(set)(id);
                db.deleteDeployment(id);
            },

            // ── Retrospective actions ──
            addRetrospective: (r) => {
                retroActions.add(set)(r);
                db.addRetrospective(r);
            },
            updateRetrospective: (id, updates) => {
                retroActions.update(set)(id, updates);
                db.updateRetrospective(id, updates);
            },
            deleteRetrospective: (id) => {
                retroActions.delete(set)(id);
                db.deleteRetrospective(id);
            },

            // ── Activity ──
            addActivity: (a) => {
                set((s) => ({
                    activities: [a, ...s.activities].slice(0, 50),
                }));
                db.addActivity(a);
            },

            // ── Settings ──
            updateSettings: (updates) => {
                set((s) => ({
                    settings: { ...s.settings, ...updates },
                }));
                db.updateSettings(updates);
            },

            // ── Export / Import ──
            exportData: () => {
                const state = get();
                return JSON.stringify({
                    tasks: state.tasks,
                    bugs: state.bugs,
                    sprints: state.sprints,
                    timeEntries: state.timeEntries,
                    teamMembers: state.teamMembers,
                    modules: state.modules,
                    deployments: state.deployments,
                    retrospectives: state.retrospectives,
                    activities: state.activities,
                    settings: state.settings,
                }, null, 2);
            },

            importData: (json: string) => {
                try {
                    const data = JSON.parse(json);
                    set({
                        tasks: data.tasks || [],
                        bugs: data.bugs || [],
                        sprints: data.sprints || [],
                        timeEntries: data.timeEntries || [],
                        teamMembers: data.teamMembers || [],
                        modules: data.modules || [],
                        deployments: data.deployments || [],
                        retrospectives: data.retrospectives || [],
                        activities: data.activities || [],
                        settings: data.settings || seedSettings,
                    });
                    // Also push to cloud
                    if (db.isOnline) {
                        db.seedDatabase(data);
                    }
                    return true;
                } catch {
                    return false;
                }
            },

            clearAllData: () => {
                set({
                    tasks: [],
                    bugs: [],
                    sprints: [],
                    timeEntries: [],
                    teamMembers: [],
                    modules: [],
                    deployments: [],
                    retrospectives: [],
                    activities: [],
                    settings: seedSettings,
                });
                db.clearAllData();
            },

            // ── Cloud Sync ──
            loadFromCloud: async () => {
                if (!db.isOnline) return;
                set({ isLoading: true });
                try {
                    const data = await db.fetchAllData();
                    if (data) {
                        // Only use cloud data if there IS data in the cloud
                        const hasData = data.tasks.length > 0 || data.bugs.length > 0 ||
                            data.sprints.length > 0 || data.teamMembers.length > 0;
                        if (hasData) {
                            set({
                                tasks: data.tasks,
                                bugs: data.bugs,
                                sprints: data.sprints,
                                timeEntries: data.timeEntries,
                                teamMembers: data.teamMembers,
                                modules: data.modules,
                                deployments: data.deployments,
                                retrospectives: data.retrospectives,
                                activities: data.activities,
                                settings: data.settings,
                                isSynced: true,
                            });
                        }
                    }
                } catch (err) {
                    console.error('Failed to load from cloud:', err);
                }
                set({ isLoading: false });
            },

            seedCloudDatabase: async () => {
                if (!db.isOnline) return;
                set({ isLoading: true });
                await db.seedDatabase({
                    tasks: seedTasks,
                    bugs: seedBugs,
                    sprints: seedSprints,
                    timeEntries: seedTimeEntries,
                    teamMembers: seedTeamMembers,
                    modules: seedModules,
                    deployments: seedDeployments,
                    retrospectives: seedRetrospectives,
                    activities: seedActivities,
                });
                set({ isLoading: false, isSynced: true });
            },

            getNextTaskId: () => {
                const tasks = get().tasks;
                const maxNum = tasks.reduce((max, t) => {
                    const num = parseInt(t.id.replace('T', ''), 10);
                    return isNaN(num) ? max : Math.max(max, num);
                }, 0);
                return `T${String(maxNum + 1).padStart(3, '0')}`;
            },

            getNextBugId: () => {
                const bugs = get().bugs;
                const maxNum = bugs.reduce((max, b) => {
                    const num = parseInt(b.id.replace('B', ''), 10);
                    return isNaN(num) ? max : Math.max(max, num);
                }, 0);
                return `B${String(maxNum + 1).padStart(3, '0')}`;
            },
        }),
        {
            name: '360-coordinates-task-manager',
            // Don't persist loading/synced status
            partialize: (state) => ({
                tasks: state.tasks,
                bugs: state.bugs,
                sprints: state.sprints,
                timeEntries: state.timeEntries,
                teamMembers: state.teamMembers,
                modules: state.modules,
                deployments: state.deployments,
                retrospectives: state.retrospectives,
                activities: state.activities,
                settings: state.settings,
            }),
        }
    )
);
