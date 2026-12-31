import test from 'node:test';
import assert from 'node:assert/strict';
import { Event } from './src/models/event.model.js';
import { canManageEvent, eventSummary } from './src/utils/eventAccess.js';
import { getEventParticipants, updateEvent, deleteEvent, registerForEvent } from './src/controllers/event.controller.js';
import { createAnnouncement } from './src/controllers/announcement.controller.js';
import { updateScore } from './src/controllers/leaderboard.controller.js';

const owner = { id: 'a'.repeat(24), role: 'participant' };
const member = { id: 'b'.repeat(24), role: 'organizer' };
const event = new Event({
  createdBy: owner.id, meetingLink: 'https://example.org/session',
  participants: [{ userId: member.id, email: 'private@example.org' }]
});

test('ownership changes with the event, even for legacy organizer accounts', () => {
  assert.equal(canManageEvent(owner, event), true);
  assert.equal(canManageEvent(member, event), false);
  assert.equal(canManageEvent(member, { createdBy: member.id }), true);
  assert.equal(canManageEvent({ role: 'admin' }, event), true);
  assert.equal(canManageEvent(null, event), false);
});

test('event summaries expose registration status without exposing the roster', () => {
  const summary = eventSummary(event, member);
  assert.equal(summary.participantCount, 1);
  assert.equal(summary.isRegistered, true);
  assert.equal(summary.meetingLink, event.meetingLink);
  assert.equal(summary.participants, undefined);
  assert.equal(eventSummary(event).meetingLink, undefined);
  assert.equal(eventSummary(event, owner).isRegistered, false);
});

test('controllers reject cross-event management and self-registration by owners', async t => {
  t.mock.method(Event, 'findById', async () => event);
  const id = event.id;
  const req = { user: member, params: { id, eventId: id, userId: member.id }, body: { eventId: id } };
  const res = { status(code) { this.code = code; return this; }, json() {} };
  const fail = error => { throw error; };
  for (const handler of [getEventParticipants, updateEvent, deleteEvent, createAnnouncement, updateScore]) {
    res.code = null;
    await handler(req, res, fail);
    assert.equal(res.code, 403, handler.name);
  }
  req.user = owner;
  await getEventParticipants(req, res, fail);
  assert.equal(res.code, 200);
  await registerForEvent(req, res, fail);
  assert.equal(res.code, 403);
  await createAnnouncement({ ...req, body: {} }, res, fail);
  assert.equal(res.code, 403);
});
