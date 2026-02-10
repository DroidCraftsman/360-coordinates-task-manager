/**
 * Supabase Service Layer
 * Handles all database operations and camelCase ↔ snake_case conversion.
 */
import { supabase, isSupabaseConfigured } from './supabase';
import type {
    Task, Bug, Sprint, TimeEntry, TeamMember, Module,
    Deployment, Retrospective, ActivityEntry, AppSettings,
} from '../types';

// ─── Conversion helpers ────────────────────────────────────

function taskToRow(t: Task) {
    return {
        id: t.id, name: t.name, type: t.type, priority: t.priority,
        status: t.status, owner: t.owner, estimated_hours: t.estimatedHours,
        actual_hours: t.actualHours, module: t.module, description: t.description,
        due_date: t.dueDate, start_date: t.startDate, completed_date: t.completedDate,
        sprint: t.sprint, notes: t.notes, has_blocker: t.hasBlocker,
        blocker_note: t.blockerNote, created_at: t.createdAt, updated_at: t.updatedAt,
    };
}

function rowToTask(r: any): Task {
    return {
        id: r.id, name: r.name, type: r.type, priority: r.priority,
        status: r.status, owner: r.owner, estimatedHours: r.estimated_hours,
        actualHours: r.actual_hours, module: r.module, description: r.description,
        dueDate: r.due_date, startDate: r.start_date, completedDate: r.completed_date,
        sprint: r.sprint, notes: r.notes, hasBlocker: r.has_blocker,
        blockerNote: r.blocker_note, createdAt: r.created_at, updatedAt: r.updated_at,
    };
}

function bugToRow(b: Bug) {
    return {
        id: b.id, title: b.title, module: b.module, priority: b.priority,
        status: b.status, reported_by: b.reportedBy, reported_date: b.reportedDate,
        assigned_to: b.assignedTo, fixed_date: b.fixedDate, description: b.description,
        steps_to_reproduce: b.stepsToReproduce, expected_behavior: b.expectedBehavior,
        actual_behavior: b.actualBehavior, notes: b.notes,
        created_at: b.createdAt, updated_at: b.updatedAt,
    };
}

function rowToBug(r: any): Bug {
    return {
        id: r.id, title: r.title, module: r.module, priority: r.priority,
        status: r.status, reportedBy: r.reported_by, reportedDate: r.reported_date,
        assignedTo: r.assigned_to, fixedDate: r.fixed_date, description: r.description,
        stepsToReproduce: r.steps_to_reproduce, expectedBehavior: r.expected_behavior,
        actualBehavior: r.actual_behavior, notes: r.notes,
        createdAt: r.created_at, updatedAt: r.updated_at,
    };
}

function sprintToRow(s: Sprint) {
    return {
        id: s.id, number: s.number, name: s.name, start_date: s.startDate,
        end_date: s.endDate, goal: s.goal, team_capacity_hours: s.teamCapacityHours,
        status: s.status, notes: s.notes, created_at: s.createdAt,
    };
}

function rowToSprint(r: any): Sprint {
    return {
        id: r.id, number: r.number, name: r.name, startDate: r.start_date,
        endDate: r.end_date, goal: r.goal, teamCapacityHours: r.team_capacity_hours,
        status: r.status, notes: r.notes, createdAt: r.created_at,
    };
}

function timeEntryToRow(te: TimeEntry) {
    return {
        id: te.id, date: te.date, team_member: te.teamMember,
        task_id: te.taskId, task_name: te.taskName,
        hours_logged: te.hoursLogged, activity_description: te.activityDescription,
        blockers: te.blockers, created_at: te.createdAt,
    };
}

function rowToTimeEntry(r: any): TimeEntry {
    return {
        id: r.id, date: r.date, teamMember: r.team_member,
        taskId: r.task_id, taskName: r.task_name,
        hoursLogged: r.hours_logged, activityDescription: r.activity_description,
        blockers: r.blockers, createdAt: r.created_at,
    };
}

function teamMemberToRow(m: TeamMember) {
    return {
        id: m.id, name: m.name, role: m.role,
        hours_per_week: m.hoursPerWeek, current_load: m.currentLoad,
        avatar: m.avatar,
    };
}

function rowToTeamMember(r: any): TeamMember {
    return {
        id: r.id, name: r.name, role: r.role,
        hoursPerWeek: r.hours_per_week, currentLoad: r.current_load,
        avatar: r.avatar,
    };
}

function moduleToRow(m: Module) {
    return {
        id: m.id, name: m.name, description: m.description,
        owner: m.owner, created_at: m.createdAt,
    };
}

function rowToModule(r: any): Module {
    return {
        id: r.id, name: r.name, description: r.description,
        owner: r.owner, createdAt: r.created_at,
    };
}

function deploymentToRow(d: Deployment) {
    return {
        id: d.id, deploy_number: d.deployNumber, version_tag: d.versionTag,
        date: d.date, environment: d.environment, deployed_by: d.deployedBy,
        features_included: d.featuresIncluded, bugs_fixed: d.bugsFixed,
        rollback_required: d.rollbackRequired, notes: d.notes,
        created_at: d.createdAt,
    };
}

function rowToDeployment(r: any): Deployment {
    return {
        id: r.id, deployNumber: r.deploy_number, versionTag: r.version_tag,
        date: r.date, environment: r.environment, deployedBy: r.deployed_by,
        featuresIncluded: r.features_included, bugsFixed: r.bugs_fixed,
        rollbackRequired: r.rollback_required, notes: r.notes,
        createdAt: r.created_at,
    };
}

function retroToRow(r: Retrospective) {
    return {
        id: r.id, sprint_number: r.sprintNumber, sprint_id: r.sprintId,
        date_held: r.dateHeld, went_well: r.wentWell, didnt_go_well: r.didntGoWell,
        action_items: r.actionItems, status: r.status, created_at: r.createdAt,
    };
}

function rowToRetro(r: any): Retrospective {
    return {
        id: r.id, sprintNumber: r.sprint_number, sprintId: r.sprint_id,
        dateHeld: r.date_held, wentWell: r.went_well, didntGoWell: r.didnt_go_well,
        actionItems: r.action_items, status: r.status, createdAt: r.created_at,
    };
}

function activityToRow(a: ActivityEntry) {
    return {
        id: a.id, action: a.action, entity: a.entity,
        entity_id: a.entityId, timestamp: a.timestamp, user: a.user,
    };
}

function rowToActivity(r: any): ActivityEntry {
    return {
        id: r.id, action: r.action, entity: r.entity,
        entityId: r.entity_id, timestamp: r.timestamp, user: r.user,
    };
}


// ─── Generic CRUD helpers ──────────────────────────────────

async function fetchAll<T>(table: string, rowToModel: (r: any) => T): Promise<T[]> {
    if (!supabase) return [];
    const { data, error } = await supabase.from(table).select('*');
    if (error) { console.error(`Error fetching ${table}:`, error); return []; }
    return (data || []).map(rowToModel);
}

async function upsertRow(table: string, row: any): Promise<boolean> {
    if (!supabase) return false;
    const { error } = await supabase.from(table).upsert(row, { onConflict: 'id' });
    if (error) { console.error(`Error upserting ${table}:`, error); return false; }
    return true;
}

async function deleteRow(table: string, id: string): Promise<boolean> {
    if (!supabase) return false;
    const { error } = await supabase.from(table).delete().eq('id', id);
    if (error) { console.error(`Error deleting from ${table}:`, error); return false; }
    return true;
}

async function updateRow(table: string, id: string, updates: any): Promise<boolean> {
    if (!supabase) return false;
    const { error } = await supabase.from(table).update(updates).eq('id', id);
    if (error) { console.error(`Error updating ${table}:`, error); return false; }
    return true;
}


// ─── Public API ────────────────────────────────────────────

export const db = {
    isOnline: isSupabaseConfigured,

    // ── Fetch all data at once ──
    async fetchAllData() {
        if (!supabase) return null;

        const [tasks, bugs, sprints, timeEntries, teamMembers, modules, deployments, retrospectives, activities, settingsResult] =
            await Promise.all([
                fetchAll('tasks', rowToTask),
                fetchAll('bugs', rowToBug),
                fetchAll('sprints', rowToSprint),
                fetchAll('time_entries', rowToTimeEntry),
                fetchAll('team_members', rowToTeamMember),
                fetchAll('modules', rowToModule),
                fetchAll('deployments', rowToDeployment),
                fetchAll('retrospectives', rowToRetro),
                fetchAll('activities', rowToActivity),
                supabase.from('app_settings').select('*').eq('id', 1).single(),
            ]);

        const settings: AppSettings = settingsResult.data
            ? { sprintDuration: settingsResult.data.sprint_duration }
            : { sprintDuration: 2 };

        return { tasks, bugs, sprints, timeEntries, teamMembers, modules, deployments, retrospectives, activities, settings };
    },

    // ── Tasks ──
    addTask: (t: Task) => upsertRow('tasks', taskToRow(t)),
    updateTask: (id: string, updates: Partial<Task>) => {
        const row: any = {};
        if (updates.name !== undefined) row.name = updates.name;
        if (updates.type !== undefined) row.type = updates.type;
        if (updates.priority !== undefined) row.priority = updates.priority;
        if (updates.status !== undefined) row.status = updates.status;
        if (updates.owner !== undefined) row.owner = updates.owner;
        if (updates.estimatedHours !== undefined) row.estimated_hours = updates.estimatedHours;
        if (updates.actualHours !== undefined) row.actual_hours = updates.actualHours;
        if (updates.module !== undefined) row.module = updates.module;
        if (updates.description !== undefined) row.description = updates.description;
        if (updates.dueDate !== undefined) row.due_date = updates.dueDate;
        if (updates.startDate !== undefined) row.start_date = updates.startDate;
        if (updates.completedDate !== undefined) row.completed_date = updates.completedDate;
        if (updates.sprint !== undefined) row.sprint = updates.sprint;
        if (updates.notes !== undefined) row.notes = updates.notes;
        if (updates.hasBlocker !== undefined) row.has_blocker = updates.hasBlocker;
        if (updates.blockerNote !== undefined) row.blocker_note = updates.blockerNote;
        row.updated_at = new Date().toISOString();
        return updateRow('tasks', id, row);
    },
    deleteTask: (id: string) => deleteRow('tasks', id),

    // ── Bugs ──
    addBug: (b: Bug) => upsertRow('bugs', bugToRow(b)),
    updateBug: (id: string, updates: Partial<Bug>) => {
        const row: any = {};
        if (updates.title !== undefined) row.title = updates.title;
        if (updates.module !== undefined) row.module = updates.module;
        if (updates.priority !== undefined) row.priority = updates.priority;
        if (updates.status !== undefined) row.status = updates.status;
        if (updates.reportedBy !== undefined) row.reported_by = updates.reportedBy;
        if (updates.reportedDate !== undefined) row.reported_date = updates.reportedDate;
        if (updates.assignedTo !== undefined) row.assigned_to = updates.assignedTo;
        if (updates.fixedDate !== undefined) row.fixed_date = updates.fixedDate;
        if (updates.description !== undefined) row.description = updates.description;
        if (updates.stepsToReproduce !== undefined) row.steps_to_reproduce = updates.stepsToReproduce;
        if (updates.expectedBehavior !== undefined) row.expected_behavior = updates.expectedBehavior;
        if (updates.actualBehavior !== undefined) row.actual_behavior = updates.actualBehavior;
        if (updates.notes !== undefined) row.notes = updates.notes;
        row.updated_at = new Date().toISOString();
        return updateRow('bugs', id, row);
    },
    deleteBug: (id: string) => deleteRow('bugs', id),

    // ── Sprints ──
    addSprint: (s: Sprint) => upsertRow('sprints', sprintToRow(s)),
    updateSprint: (id: string, updates: Partial<Sprint>) => {
        const row: any = {};
        if (updates.number !== undefined) row.number = updates.number;
        if (updates.name !== undefined) row.name = updates.name;
        if (updates.startDate !== undefined) row.start_date = updates.startDate;
        if (updates.endDate !== undefined) row.end_date = updates.endDate;
        if (updates.goal !== undefined) row.goal = updates.goal;
        if (updates.teamCapacityHours !== undefined) row.team_capacity_hours = updates.teamCapacityHours;
        if (updates.status !== undefined) row.status = updates.status;
        if (updates.notes !== undefined) row.notes = updates.notes;
        return updateRow('sprints', id, row);
    },
    deleteSprint: (id: string) => deleteRow('sprints', id),

    // ── Time Entries ──
    addTimeEntry: (te: TimeEntry) => upsertRow('time_entries', timeEntryToRow(te)),
    updateTimeEntry: (id: string, updates: Partial<TimeEntry>) => {
        const row: any = {};
        if (updates.date !== undefined) row.date = updates.date;
        if (updates.teamMember !== undefined) row.team_member = updates.teamMember;
        if (updates.taskId !== undefined) row.task_id = updates.taskId;
        if (updates.taskName !== undefined) row.task_name = updates.taskName;
        if (updates.hoursLogged !== undefined) row.hours_logged = updates.hoursLogged;
        if (updates.activityDescription !== undefined) row.activity_description = updates.activityDescription;
        if (updates.blockers !== undefined) row.blockers = updates.blockers;
        return updateRow('time_entries', id, row);
    },
    deleteTimeEntry: (id: string) => deleteRow('time_entries', id),

    // ── Team Members ──
    addTeamMember: (m: TeamMember) => upsertRow('team_members', teamMemberToRow(m)),
    updateTeamMember: (id: string, updates: Partial<TeamMember>) => {
        const row: any = {};
        if (updates.name !== undefined) row.name = updates.name;
        if (updates.role !== undefined) row.role = updates.role;
        if (updates.hoursPerWeek !== undefined) row.hours_per_week = updates.hoursPerWeek;
        if (updates.currentLoad !== undefined) row.current_load = updates.currentLoad;
        if (updates.avatar !== undefined) row.avatar = updates.avatar;
        return updateRow('team_members', id, row);
    },
    deleteTeamMember: (id: string) => deleteRow('team_members', id),

    // ── Modules ──
    addModule: (m: Module) => upsertRow('modules', moduleToRow(m)),
    updateModule: (id: string, updates: Partial<Module>) => {
        const row: any = {};
        if (updates.name !== undefined) row.name = updates.name;
        if (updates.description !== undefined) row.description = updates.description;
        if (updates.owner !== undefined) row.owner = updates.owner;
        return updateRow('modules', id, row);
    },
    deleteModule: (id: string) => deleteRow('modules', id),

    // ── Deployments ──
    addDeployment: (d: Deployment) => upsertRow('deployments', deploymentToRow(d)),
    updateDeployment: (id: string, updates: Partial<Deployment>) => {
        const row: any = {};
        if (updates.deployNumber !== undefined) row.deploy_number = updates.deployNumber;
        if (updates.versionTag !== undefined) row.version_tag = updates.versionTag;
        if (updates.date !== undefined) row.date = updates.date;
        if (updates.environment !== undefined) row.environment = updates.environment;
        if (updates.deployedBy !== undefined) row.deployed_by = updates.deployedBy;
        if (updates.featuresIncluded !== undefined) row.features_included = updates.featuresIncluded;
        if (updates.bugsFixed !== undefined) row.bugs_fixed = updates.bugsFixed;
        if (updates.rollbackRequired !== undefined) row.rollback_required = updates.rollbackRequired;
        if (updates.notes !== undefined) row.notes = updates.notes;
        return updateRow('deployments', id, row);
    },
    deleteDeployment: (id: string) => deleteRow('deployments', id),

    // ── Retrospectives ──
    addRetrospective: (r: Retrospective) => upsertRow('retrospectives', retroToRow(r)),
    updateRetrospective: (id: string, updates: Partial<Retrospective>) => {
        const row: any = {};
        if (updates.sprintNumber !== undefined) row.sprint_number = updates.sprintNumber;
        if (updates.sprintId !== undefined) row.sprint_id = updates.sprintId;
        if (updates.dateHeld !== undefined) row.date_held = updates.dateHeld;
        if (updates.wentWell !== undefined) row.went_well = updates.wentWell;
        if (updates.didntGoWell !== undefined) row.didnt_go_well = updates.didntGoWell;
        if (updates.actionItems !== undefined) row.action_items = updates.actionItems;
        if (updates.status !== undefined) row.status = updates.status;
        return updateRow('retrospectives', id, row);
    },
    deleteRetrospective: (id: string) => deleteRow('retrospectives', id),

    // ── Activities ──
    addActivity: (a: ActivityEntry) => upsertRow('activities', activityToRow(a)),

    // ── Settings ──
    updateSettings: async (updates: Partial<AppSettings>) => {
        if (!supabase) return false;
        const row: any = {};
        if (updates.sprintDuration !== undefined) row.sprint_duration = updates.sprintDuration;
        const { error } = await supabase.from('app_settings').update(row).eq('id', 1);
        if (error) { console.error('Error updating settings:', error); return false; }
        return true;
    },

    // ── Bulk operations ──
    async seedDatabase(data: {
        tasks: Task[]; bugs: Bug[]; sprints: Sprint[]; timeEntries: TimeEntry[];
        teamMembers: TeamMember[]; modules: Module[]; deployments: Deployment[];
        retrospectives: Retrospective[]; activities: ActivityEntry[];
    }) {
        if (!supabase) return false;
        await Promise.all([
            supabase.from('tasks').upsert(data.tasks.map(taskToRow), { onConflict: 'id' }),
            supabase.from('bugs').upsert(data.bugs.map(bugToRow), { onConflict: 'id' }),
            supabase.from('sprints').upsert(data.sprints.map(sprintToRow), { onConflict: 'id' }),
            supabase.from('time_entries').upsert(data.timeEntries.map(timeEntryToRow), { onConflict: 'id' }),
            supabase.from('team_members').upsert(data.teamMembers.map(teamMemberToRow), { onConflict: 'id' }),
            supabase.from('modules').upsert(data.modules.map(moduleToRow), { onConflict: 'id' }),
            supabase.from('deployments').upsert(data.deployments.map(deploymentToRow), { onConflict: 'id' }),
            supabase.from('retrospectives').upsert(data.retrospectives.map(retroToRow), { onConflict: 'id' }),
            supabase.from('activities').upsert(data.activities.map(activityToRow), { onConflict: 'id' }),
        ]);
        return true;
    },

    async clearAllData() {
        if (!supabase) return false;
        await Promise.all([
            supabase.from('tasks').delete().neq('id', ''),
            supabase.from('bugs').delete().neq('id', ''),
            supabase.from('sprints').delete().neq('id', ''),
            supabase.from('time_entries').delete().neq('id', ''),
            supabase.from('team_members').delete().neq('id', ''),
            supabase.from('modules').delete().neq('id', ''),
            supabase.from('deployments').delete().neq('id', ''),
            supabase.from('retrospectives').delete().neq('id', ''),
            supabase.from('activities').delete().neq('id', ''),
            supabase.from('app_settings').update({ sprint_duration: 2 }).eq('id', 1),
        ]);
        return true;
    },
};
