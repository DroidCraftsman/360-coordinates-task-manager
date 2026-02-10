import type {
    Task, Bug, Sprint, TimeEntry, TeamMember, Module,
    Deployment, Retrospective, ActivityEntry, AppSettings,
} from '../types';

const now = new Date().toISOString();

export const seedTasks: Task[] = [
    {
        id: 'T001', name: 'Implement OAuth2 login', type: 'Feature', priority: 'High',
        status: 'In Progress', owner: 'Aniket', estimatedHours: 8, actualHours: 6,
        module: 'User Authentication', description: 'Implement OAuth2 login flow with Google and GitHub providers.',
        dueDate: '2026-02-18', startDate: '2026-02-11', completedDate: '', sprint: 'SP3',
        notes: '', hasBlocker: false, blockerNote: '', createdAt: now, updatedAt: now,
    },
    {
        id: 'T002', name: 'Fix image upload timeout', type: 'Bug', priority: 'Critical',
        status: 'To Do', owner: 'Dev 1', estimatedHours: 4, actualHours: 0,
        module: 'Property Listings', description: 'Image upload times out for files larger than 5MB.',
        dueDate: '2026-02-14', startDate: '', completedDate: '', sprint: 'SP3',
        notes: '', hasBlocker: false, blockerNote: '', createdAt: now, updatedAt: now,
    },
    {
        id: 'T003', name: 'Add filter by price range', type: 'Feature', priority: 'Medium',
        status: 'Done', owner: 'Dev 2', estimatedHours: 6, actualHours: 7.5,
        module: 'Search Module', description: 'Add price range slider filter to property search.',
        dueDate: '2026-02-16', startDate: '2026-02-10', completedDate: '2026-02-13', sprint: 'SP3',
        notes: 'Completed ahead of schedule.', hasBlocker: false, blockerNote: '', createdAt: now, updatedAt: now,
    },
    {
        id: 'T004', name: 'Refactor dashboard API calls', type: 'Task', priority: 'Medium',
        status: 'In Review', owner: 'Aniket', estimatedHours: 5, actualHours: 5,
        module: 'Dashboard', description: 'Refactor API calls to use centralized service layer.',
        dueDate: '2026-02-17', startDate: '2026-02-11', completedDate: '', sprint: 'SP3',
        notes: '', hasBlocker: false, blockerNote: '', createdAt: now, updatedAt: now,
    },
    {
        id: 'T005', name: 'Email notifications not sending', type: 'Bug', priority: 'High',
        status: 'To Do', owner: 'Dev 1', estimatedHours: 3, actualHours: 0,
        module: 'Contact Form', description: 'Email notifications are not being sent after form submission.',
        dueDate: '2026-02-15', startDate: '', completedDate: '', sprint: 'SP3',
        notes: 'SMTP settings may need updating.', hasBlocker: true, blockerNote: 'Waiting for SMTP credentials from devops.', createdAt: now, updatedAt: now,
    },
    {
        id: 'T006', name: 'Add pagination to listings', type: 'Feature', priority: 'Low',
        status: 'Backlog', owner: 'Dev 2', estimatedHours: 4, actualHours: 0,
        module: 'Property Listings', description: 'Add infinite scroll pagination to property listing pages.',
        dueDate: '2026-02-23', startDate: '', completedDate: '', sprint: 'SP3',
        notes: '', hasBlocker: false, blockerNote: '', createdAt: now, updatedAt: now,
    },
    {
        id: 'T007', name: 'Allow users to save favorites', type: 'Feature', priority: 'Medium',
        status: 'Backlog', owner: 'Aniket', estimatedHours: 8, actualHours: 0,
        module: 'User Profile', description: 'Let users save properties to a favorites list.',
        dueDate: '2026-02-23', startDate: '', completedDate: '', sprint: 'SP3',
        notes: '', hasBlocker: false, blockerNote: '', createdAt: now, updatedAt: now,
    },
    {
        id: 'T008', name: 'Location autocomplete broken on mobile', type: 'Bug', priority: 'High',
        status: 'To Do', owner: 'Dev 2', estimatedHours: 4, actualHours: 0,
        module: 'Search Module', description: 'Location autocomplete dropdown does not show on mobile browsers.',
        dueDate: '2026-02-16', startDate: '', completedDate: '', sprint: 'SP3',
        notes: '', hasBlocker: false, blockerNote: '', createdAt: now, updatedAt: now,
    },
];

export const seedBugs: Bug[] = [
    {
        id: 'B001', title: 'Fix image upload timeout', module: 'Property Listings',
        priority: 'Critical', status: 'Open', reportedBy: 'Aniket', reportedDate: '2026-02-10',
        assignedTo: 'Dev 1', fixedDate: '', description: 'Image upload times out for large files.',
        stepsToReproduce: '1. Go to listing creation\n2. Upload image > 5MB\n3. Observe timeout error',
        expectedBehavior: 'Image should upload successfully', actualBehavior: 'Request times out after 30s',
        notes: '', createdAt: now, updatedAt: now,
    },
    {
        id: 'B002', title: 'Email notifications not sending', module: 'Contact Form',
        priority: 'High', status: 'Open', reportedBy: 'Dev 2', reportedDate: '2026-02-11',
        assignedTo: 'Dev 1', fixedDate: '', description: 'Email notifications fail silently.',
        stepsToReproduce: '1. Submit contact form\n2. Check email inbox\n3. No email received',
        expectedBehavior: 'User should receive confirmation email', actualBehavior: 'No email sent',
        notes: 'SMTP config issue suspected', createdAt: now, updatedAt: now,
    },
    {
        id: 'B003', title: 'Location autocomplete broken on mobile', module: 'Search Module',
        priority: 'High', status: 'Open', reportedBy: 'Aniket', reportedDate: '2026-02-09',
        assignedTo: 'Dev 2', fixedDate: '', description: 'Autocomplete dropdown hidden on mobile.',
        stepsToReproduce: '1. Open search on mobile\n2. Type location\n3. Dropdown not visible',
        expectedBehavior: 'Dropdown should appear below input', actualBehavior: 'Dropdown hidden behind keyboard',
        notes: '', createdAt: now, updatedAt: now,
    },
];

export const seedSprints: Sprint[] = [
    {
        id: 'SP1', number: 1, name: 'Sprint 1 - Foundation',
        startDate: '2026-01-13', endDate: '2026-01-26',
        goal: 'Set up core infrastructure and authentication',
        teamCapacityHours: 120, status: 'Completed', notes: '', createdAt: now,
    },
    {
        id: 'SP2', number: 2, name: 'Sprint 2 - Core Features',
        startDate: '2026-01-27', endDate: '2026-02-09',
        goal: 'Build property listing and search functionality',
        teamCapacityHours: 120, status: 'Completed', notes: '', createdAt: now,
    },
    {
        id: 'SP3', number: 3, name: 'Sprint 3 - Polish & Bugs',
        startDate: '2026-02-10', endDate: '2026-02-23',
        goal: 'Fix critical bugs and improve UX based on feedback',
        teamCapacityHours: 120, status: 'In Progress', notes: '', createdAt: now,
    },
    {
        id: 'SP4', number: 4, name: 'Sprint 4 - Advanced Features',
        startDate: '2026-02-24', endDate: '2026-03-09',
        goal: 'Add favorites, notifications, and analytics',
        teamCapacityHours: 120, status: 'Planned', notes: '', createdAt: now,
    },
];

export const seedTeamMembers: TeamMember[] = [
    { id: 'TM1', name: 'Aniket', role: 'Full-Stack / Team Lead', hoursPerWeek: 40, currentLoad: 28, avatar: 'A' },
    { id: 'TM2', name: 'Dev 1', role: 'Backend Developer', hoursPerWeek: 40, currentLoad: 18, avatar: 'D' },
    { id: 'TM3', name: 'Dev 2', role: 'Frontend Developer', hoursPerWeek: 40, currentLoad: 32, avatar: 'D' },
];

export const seedModules: Module[] = [
    { id: 'M1', name: 'User Authentication', description: 'Login, signup, OAuth, and session management', owner: 'Aniket', createdAt: now },
    { id: 'M2', name: 'Property Listings', description: 'Property CRUD, image upload, and display', owner: 'Dev 1', createdAt: now },
    { id: 'M3', name: 'Search Module', description: 'Search filters, autocomplete, and results', owner: 'Dev 2', createdAt: now },
    { id: 'M4', name: 'Dashboard', description: 'Main dashboard with analytics and summaries', owner: 'Aniket', createdAt: now },
    { id: 'M5', name: 'Contact Form', description: 'Contact forms, email notifications', owner: 'Dev 1', createdAt: now },
    { id: 'M6', name: 'User Profile', description: 'User profile management and preferences', owner: 'Aniket', createdAt: now },
];

export const seedTimeEntries: TimeEntry[] = [
    { id: 'TE1', date: '2026-02-10', teamMember: 'Aniket', taskId: 'T001', taskName: 'Implement OAuth2 login', hoursLogged: 4, activityDescription: 'Set up OAuth2 provider integration', blockers: '', createdAt: now },
    { id: 'TE2', date: '2026-02-10', teamMember: 'Dev 2', taskId: 'T003', taskName: 'Add filter by price range', hoursLogged: 6, activityDescription: 'Built price range slider component', blockers: '', createdAt: now },
    { id: 'TE3', date: '2026-02-11', teamMember: 'Aniket', taskId: 'T001', taskName: 'Implement OAuth2 login', hoursLogged: 2, activityDescription: 'Implemented callback handling', blockers: '', createdAt: now },
    { id: 'TE4', date: '2026-02-11', teamMember: 'Aniket', taskId: 'T004', taskName: 'Refactor dashboard API calls', hoursLogged: 5, activityDescription: 'Moved all API calls to service layer', blockers: '', createdAt: now },
    { id: 'TE5', date: '2026-02-11', teamMember: 'Dev 2', taskId: 'T003', taskName: 'Add filter by price range', hoursLogged: 1.5, activityDescription: 'Final testing and edge cases', blockers: '', createdAt: now },
];

export const seedDeployments: Deployment[] = [
    {
        id: 'D1', deployNumber: 1, versionTag: 'v0.1.0', date: '2026-01-26T14:00:00',
        environment: 'Staging', deployedBy: 'Aniket', featuresIncluded: 'Authentication, Basic Listings',
        bugsFixed: '', rollbackRequired: false, notes: 'Initial staging deployment', createdAt: now,
    },
    {
        id: 'D2', deployNumber: 2, versionTag: 'v0.2.0', date: '2026-02-09T16:00:00',
        environment: 'Production', deployedBy: 'Aniket', featuresIncluded: 'Search filters, Property details page',
        bugsFixed: '', rollbackRequired: false, notes: 'First production release', createdAt: now,
    },
];

export const seedRetrospectives: Retrospective[] = [
    {
        id: 'R1', sprintNumber: 2, sprintId: 'SP2', dateHeld: '2026-02-09',
        wentWell: ['Completed all planned features', 'Good team collaboration', 'No major blockers'],
        didntGoWell: ['Some tasks took longer than estimated', 'Missing unit tests for search module'],
        actionItems: [
            { id: 'AI1', text: 'Add time buffer to estimates', owner: 'Aniket', completed: false },
            { id: 'AI2', text: 'Write unit tests for search module', owner: 'Dev 2', completed: false },
        ],
        status: 'Completed', createdAt: now,
    },
];

export const seedActivities: ActivityEntry[] = [
    { id: 'ACT1', action: 'completed', entity: 'task', entityId: 'T003', timestamp: '2026-02-13T16:30:00', user: 'Dev 2' },
    { id: 'ACT2', action: 'moved to In Review', entity: 'task', entityId: 'T004', timestamp: '2026-02-12T14:00:00', user: 'Aniket' },
    { id: 'ACT3', action: 'created', entity: 'bug', entityId: 'B002', timestamp: '2026-02-11T10:00:00', user: 'Dev 2' },
    { id: 'ACT4', action: 'started working on', entity: 'task', entityId: 'T001', timestamp: '2026-02-11T09:00:00', user: 'Aniket' },
    { id: 'ACT5', action: 'deployed', entity: 'deployment', entityId: 'D2', timestamp: '2026-02-09T16:00:00', user: 'Aniket' },
];

export const seedSettings: AppSettings = {
    sprintDuration: 2,
};
