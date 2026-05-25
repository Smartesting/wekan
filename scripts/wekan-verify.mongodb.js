function assert(condition, message) {
  if (!condition) throw new Error(message);
}

const boardId = 'seedBoardAtlas';
const admin = db.users.findOne({ username: 'admin' });
assert(admin, 'admin user missing');
assert(admin.isAdmin === true, 'admin user is not marked isAdmin');
assert(admin.emails && admin.emails[0] && admin.emails[0].address === 'admin@atlas.example.test', 'admin email mismatch');
assert(admin.services && admin.services.password && admin.services.password.bcrypt === '$2b$10$OAXIhTRexYYIhUS6/h3w5egFIU.QCE7kOTordcTk54isQDjAGlwTO', 'admin password hash mismatch');

const board = db.boards.findOne({ _id: boardId });
assert(board, 'Atlas Launch Readiness board missing');
assert(board.title === 'Atlas Launch Readiness', 'board title mismatch');
assert(board.slug === 'atlas-launch-readiness', 'board slug mismatch');
assert(board.members && board.members.some(member => member.userId === admin._id && member.isAdmin === true), 'admin board membership missing');
assert((board.labels || []).length === 4, 'expected 4 board labels');
assert(board.labels.some(label => label.name === 'Milestone' && label.color === 'green'), 'Milestone label missing');
assert(board.labels.some(label => label.name === 'Risk' && label.color === 'red'), 'Risk label missing');

assert(db.swimlanes.countDocuments({ boardId }) === 1, 'expected 1 swimlane');
assert(db.lists.countDocuments({ boardId }) === 4, 'expected 4 lists');
assert(db.cards.countDocuments({ boardId }) === 8, 'expected 8 cards');
assert(db.cards.countDocuments({ boardId, listId: 'seedListBacklog' }) === 2, 'Backlog should have 2 cards');
assert(db.cards.countDocuments({ boardId, listId: 'seedListProgress' }) === 2, 'In Progress should have 2 cards');
assert(db.cards.countDocuments({ boardId, listId: 'seedListReview' }) === 2, 'Review should have 2 cards');
assert(db.cards.countDocuments({ boardId, listId: 'seedListDone' }) === 2, 'Done should have 2 cards');

const checklistCard = db.cards.findOne({ _id: 'seedCardChecklist' });
assert(checklistCard && checklistCard.title === 'Finalize launch checklist', 'checklist card missing');
assert(checklistCard.labelIds.includes('seedLabelMilestone'), 'checklist card missing Milestone label');
assert(checklistCard.labelIds.includes('seedLabelDocs'), 'checklist card missing Docs label');
assert(checklistCard.dueAt && checklistCard.dueAt.toISOString() === '2026-05-13T17:00:00.000Z', 'checklist card due date mismatch');

assert(db.checklists.countDocuments({ cardId: /^seedCard/ }) === 2, 'expected 2 seeded checklists');
assert(db.checklistItems.countDocuments({ cardId: /^seedCard/ }) === 5, 'expected 5 seeded checklist items');
assert(db.checklistItems.countDocuments({ cardId: /^seedCard/, isFinished: true }) === 2, 'expected 2 finished checklist items');

print('Verified Wekan seed: admin user, Atlas Launch Readiness board, 4 lists, 8 cards, 4 labels, 2 checklists, 5 checklist items.');
