export type Priority = 'Critical' | 'High' | 'Medium' | 'Low';
export type TaskStatus = 'Backlog' | 'To Do' | 'In Progress' | 'In Review' | 'Done';
export type TaskType = 'Feature' | 'Bug' | 'Task';
export type BugStatus = 'Open' | 'In Progress' | 'Fixed' | 'Closed';
export type SprintStatus = 'Planned' | 'In Progress' | 'Completed';
export type Environment = 'Production' | 'Staging' | 'Development';
export type RetroStatus = 'Pending' | 'In Progress' | 'Completed' | 'Implemented';
export type CapacityStatus = 'Good capacity' | 'Underutilized' | 'Near capacity' | 'Overloaded';

export interface Task {
    id: string;
    name: string;
    type: TaskType;
    priority: Priority;
    status: TaskStatus;
    owner: string;
    estimatedHours: number;
    actualHours: number;
    module: string;
    description: string;
    dueDate: string;
    startDate: string;
    completedDate: string;
    sprint: string;
    notes: string;
    hasBlocker: boolean;
    blockerNote: string;
    createdAt: string;
    updatedAt: string;
}

export interface Bug {
    id: string;
    title: string;
    module: string;
    priority: Priority;
    status: BugStatus;
    reportedBy: string;
    reportedDate: string;
    assignedTo: string;
    fixedDate: string;
    description: string;
    stepsToReproduce: string;
    expectedBehavior: string;
    actualBehavior: string;
    notes: string;
    createdAt: string;
    updatedAt: string;
}

export interface Sprint {
    id: string;
    number: number;
    name: string;
    startDate: string;
    endDate: string;
    goal: string;
    teamCapacityHours: number;
    status: SprintStatus;
    notes: string;
    createdAt: string;
}

export interface TimeEntry {
    id: string;
    date: string;
    teamMember: string;
    taskId: string;
    taskName: string;
    hoursLogged: number;
    activityDescription: string;
    blockers: string;
    createdAt: string;
}

export interface TeamMember {
    id: string;
    name: string;
    role: string;
    hoursPerWeek: number;
    currentLoad: number;
    avatar: string;
}

export interface Module {
    id: string;
    name: string;
    description: string;
    owner: string;
    createdAt: string;
}

export interface Deployment {
    id: string;
    deployNumber: number;
    versionTag: string;
    date: string;
    environment: Environment;
    deployedBy: string;
    featuresIncluded: string;
    bugsFixed: string;
    rollbackRequired: boolean;
    notes: string;
    createdAt: string;
}

export interface ActionItem {
    id: string;
    text: string;
    owner: string;
    completed: boolean;
}

export interface Retrospective {
    id: string;
    sprintNumber: number;
    sprintId: string;
    dateHeld: string;
    wentWell: string[];
    didntGoWell: string[];
    actionItems: ActionItem[];
    status: RetroStatus;
    createdAt: string;
}

export interface ActivityEntry {
    id: string;
    action: string;
    entity: string;
    entityId: string;
    timestamp: string;
    user: string;
}

export interface AppSettings {
    sprintDuration: 1 | 2;
}

export type NavItem =
    | 'dashboard'
    | 'sprint-backlog'
    | 'bug-tracker'
    | 'sprint-planning'
    | 'time-log'
    | 'team-capacity'
    | 'module-breakdown'
    | 'deployment-log'
    | 'retrospectives'
    | 'settings';
