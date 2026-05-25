const FIXED_NOW = ISODate('2026-05-01T09:00:00.000Z');
const admin = {
  _id: 'seedUserAdmin',
  createdAt: FIXED_NOW,
  username: 'admin',
  emails: [{ address: 'admin@atlas.example.test', verified: true }],
  isAdmin: true,
  authenticationMethod: 'password',
  profile: {
    fullname: 'Morgan Admin',
    boardView: 'board-view-lists',
    dateFormat: 'YYYY-MM-DD',
    showWeekOfYear: true,
    keyboardShortcuts: false,
    verticalScrollbars: true,
    starredBoards: ['seedBoardAtlas'],
    listWidths: {},
    listConstraints: {},
    autoWidthBoards: {},
    swimlaneHeights: {},
    collapsedLists: {},
    collapsedSwimlanes: {},
    zoomLevel: 1,
    mobileMode: false,
    cardZoom: 1,
  },
  services: {
    // Fixed bcrypt hash for password: WekanSeedAdmin!2026
    password: { bcrypt: '$2b$10$OAXIhTRexYYIhUS6/h3w5egFIU.QCE7kOTordcTk54isQDjAGlwTO' },
    resume: { loginTokens: [] },
  },
};

const boardId = 'seedBoardAtlas';
const swimlaneId = 'seedSwimlaneDefault';
const listIds = {
  backlog: 'seedListBacklog',
  progress: 'seedListProgress',
  review: 'seedListReview',
  done: 'seedListDone',
};
const labels = {
  milestone: 'seedLabelMilestone',
  risk: 'seedLabelRisk',
  customer: 'seedLabelCustomer',
  docs: 'seedLabelDocs',
};

db.users.deleteMany({ $or: [{ _id: admin._id }, { username: 'admin' }, { 'emails.address': 'admin@atlas.example.test' }] });
db.users.insertOne(admin);

db.activities.deleteMany({ boardId });
db.checklistItems.deleteMany({ cardId: /^seedCard/ });
db.checklists.deleteMany({ cardId: /^seedCard/ });
db.cards.deleteMany({ boardId });
db.lists.deleteMany({ boardId });
db.swimlanes.deleteMany({ boardId });
db.boards.deleteOne({ _id: boardId });

db.boards.insertOne({
  _id: boardId,
  title: 'Atlas Launch Readiness',
  slug: 'atlas-launch-readiness',
  permission: 'private',
  migrationVersion: 1,
  archived: false,
  createdAt: FIXED_NOW,
  modifiedAt: FIXED_NOW,
  stars: 1,
  labels: [
    { _id: labels.milestone, name: 'Milestone', color: 'green' },
    { _id: labels.risk, name: 'Risk', color: 'red' },
    { _id: labels.customer, name: 'Customer', color: 'blue' },
    { _id: labels.docs, name: 'Docs', color: 'purple' },
  ],
  members: [{
    userId: admin._id,
    isAdmin: true,
    isActive: true,
    isNoComments: false,
    isCommentOnly: false,
    isWorker: false,
    isReadOnly: false,
    isReadAssignedOnly: false,
  }],
  color: 'belize',
  allowsCardCounterList: true,
  allowsBoardMemberList: true,
  subtasksDefaultBoardId: null,
  subtasksDefaultListId: null,
  dateSettingsDefaultBoardId: null,
  dateSettingsDefaultListId: null,
  allowsSubtasks: true,
  allowsAttachments: true,
  allowsChecklists: true,
  allowsComments: true,
  allowsDescriptionTitle: true,
  allowsDescriptionText: true,
  allowsDescriptionTextOnMinicard: true,
  allowsCoverAttachmentOnMinicard: true,
  allowsBadgeAttachmentOnMinicard: true,
  allowsCardSortingByNumberOnMinicard: true,
  allowsCardNumber: true,
  allowsCardNumberOnMinicard: true,
  allowsActivities: true,
  allowsLabels: true,
  allowsLabelsOnMinicard: true,
  allowsCreator: true,
  allowsCreatorOnMinicard: false,
  allowsAssignee: true,
  allowsAssigneeOnMinicard: true,
  allowsMembers: true,
  allowsRequestedBy: true,
  allowsCardSortingByNumber: true,
  allowsShowLists: true,
  allowsAssignedBy: true,
  allowsShowListsOnMinicard: true,
  allowsChecklistAtMinicard: true,
  allowsReceivedDate: true,
  allowsStartDate: true,
  allowsEndDate: true,
  allowsDueDate: true,
  presentParentTask: 'no-parent',
  isOvertime: false,
  type: 'board',
  sort: -1,
  showActivities: true,
});

db.swimlanes.insertOne({
  _id: swimlaneId,
  title: 'Launch Workstream',
  boardId,
  archived: false,
  createdAt: FIXED_NOW,
  updatedAt: FIXED_NOW,
  modifiedAt: FIXED_NOW,
  type: 'swimlane',
  height: -1,
  sort: 0,
});

db.lists.insertMany([
  { _id: listIds.backlog, title: 'Backlog', boardId, sort: 1, type: 'list', swimlaneId, starred: false, archived: false, wipLimit: { value: 0, enabled: false, soft: false }, width: 272, createdAt: FIXED_NOW, updatedAt: FIXED_NOW, modifiedAt: FIXED_NOW },
  { _id: listIds.progress, title: 'In Progress', boardId, sort: 2, type: 'list', swimlaneId, starred: true, archived: false, wipLimit: { value: 3, enabled: true, soft: true }, width: 272, createdAt: FIXED_NOW, updatedAt: FIXED_NOW, modifiedAt: FIXED_NOW },
  { _id: listIds.review, title: 'Review', boardId, sort: 3, type: 'list', swimlaneId, starred: false, archived: false, wipLimit: { value: 2, enabled: true, soft: false }, width: 272, createdAt: FIXED_NOW, updatedAt: FIXED_NOW, modifiedAt: FIXED_NOW },
  { _id: listIds.done, title: 'Done', boardId, sort: 4, type: 'list', swimlaneId, starred: false, archived: false, wipLimit: { value: 0, enabled: false, soft: false }, width: 272, createdAt: FIXED_NOW, updatedAt: FIXED_NOW, modifiedAt: FIXED_NOW },
]);

function card(_id, title, listId, sort, labelIds, dueAt, description) {
  return {
    _id,
    title,
    members: [admin._id],
    labelIds,
    customFields: [],
    listId,
    boardId,
    swimlaneId,
    type: 'cardType-card',
    cardNumber: sort,
    archived: false,
    parentId: '',
    coverId: '',
    description,
    requestedBy: 'Product leadership',
    assignedBy: admin._id,
    assignees: [admin._id],
    spentTime: sort === 7 ? 6 : 0,
    isOvertime: false,
    userId: admin._id,
    sort: sort * 100,
    subtaskSort: -1,
    linkedId: '',
    vote: { question: '', positive: [], negative: [], end: null, public: false, allowNonBoardMembers: false },
    targetId_gantt: [],
    linkType_gantt: [],
    linkId_gantt: [],
    showActivities: true,
    showListOnMinicard: true,
    showChecklistAtMinicard: true,
    createdAt: FIXED_NOW,
    modifiedAt: FIXED_NOW,
    dateLastActivity: FIXED_NOW,
    dueAt,
  };
}

db.cards.insertMany([
  card('seedCardAudit', 'Confirm production access audit', listIds.backlog, 1, [labels.risk], ISODate('2026-05-08T17:00:00.000Z'), 'Review launch permissions and remove stale vendor accounts before release.'),
  card('seedCardBeta', 'Collect beta customer sign-off', listIds.backlog, 2, [labels.customer], ISODate('2026-05-11T17:00:00.000Z'), 'Gather written approval from the Lighthouse and Northwind beta contacts.'),
  card('seedCardChecklist', 'Finalize launch checklist', listIds.progress, 3, [labels.milestone, labels.docs], ISODate('2026-05-13T17:00:00.000Z'), 'Single source of truth for launch-day readiness tasks.'),
  card('seedCardLoad', 'Run checkout load rehearsal', listIds.progress, 4, [labels.risk, labels.milestone], ISODate('2026-05-15T17:00:00.000Z'), 'Exercise the checkout path at expected launch traffic.'),
  card('seedCardNotes', 'Publish release notes draft', listIds.review, 5, [labels.docs], ISODate('2026-05-16T17:00:00.000Z'), 'Marketing and support review the customer-facing release notes.'),
  card('seedCardTraining', 'Support team readiness review', listIds.review, 6, [labels.customer, labels.docs], ISODate('2026-05-17T17:00:00.000Z'), 'Confirm support macros, escalation paths, and known limitations.'),
  card('seedCardFlags', 'Enable staged feature flags', listIds.done, 7, [labels.milestone], ISODate('2026-05-03T17:00:00.000Z'), 'Initial internal rollout flags are enabled and documented.'),
  card('seedCardArchive', 'Archive old launch board', listIds.done, 8, [], ISODate('2026-05-04T17:00:00.000Z'), 'Previous quarter launch board was exported and archived.'),
]);

db.checklists.insertMany([
  { _id: 'seedChecklistLaunch', cardId: 'seedCardChecklist', title: 'Launch-day checklist', sort: 1, createdAt: FIXED_NOW, modifiedAt: FIXED_NOW, hideCheckedChecklistItems: false, hideAllChecklistItems: false, showChecklistAtMinicard: true },
  { _id: 'seedChecklistTraining', cardId: 'seedCardTraining', title: 'Support readiness', sort: 1, createdAt: FIXED_NOW, modifiedAt: FIXED_NOW, hideCheckedChecklistItems: false, hideAllChecklistItems: false, showChecklistAtMinicard: true },
]);

db.checklistItems.insertMany([
  { _id: 'seedItemFreeze', checklistId: 'seedChecklistLaunch', cardId: 'seedCardChecklist', title: 'Freeze launch scope', sort: 1, isFinished: true, createdAt: FIXED_NOW, modifiedAt: FIXED_NOW, userId: admin._id },
  { _id: 'seedItemRollback', checklistId: 'seedChecklistLaunch', cardId: 'seedCardChecklist', title: 'Confirm rollback owner', sort: 2, isFinished: false, createdAt: FIXED_NOW, modifiedAt: FIXED_NOW, userId: admin._id },
  { _id: 'seedItemBanner', checklistId: 'seedChecklistLaunch', cardId: 'seedCardChecklist', title: 'Schedule customer banner', sort: 3, isFinished: false, createdAt: FIXED_NOW, modifiedAt: FIXED_NOW, userId: admin._id },
  { _id: 'seedItemMacros', checklistId: 'seedChecklistTraining', cardId: 'seedCardTraining', title: 'Review support macros', sort: 1, isFinished: true, createdAt: FIXED_NOW, modifiedAt: FIXED_NOW, userId: admin._id },
  { _id: 'seedItemEscalation', checklistId: 'seedChecklistTraining', cardId: 'seedCardTraining', title: 'Confirm escalation channel', sort: 2, isFinished: false, createdAt: FIXED_NOW, modifiedAt: FIXED_NOW, userId: admin._id },
]);

print('Seeded Wekan Atlas Launch Readiness board: 1 board, 4 lists, 8 cards, 4 labels, 2 checklists, 5 checklist items.');
