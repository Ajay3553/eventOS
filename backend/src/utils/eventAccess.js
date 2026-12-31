export function canManageEvent(user, event) {
  return Boolean(user && event && (user.role === 'admin' ||
    (user.id && String(event.createdBy) === String(user.id))));
}

export function eventSummary(event, user) {
  const data = event.toJSON();
  data.participantCount = event.participants.length;
  data.isRegistered = Boolean(user && event.isUserRegistered(user.id));
  delete data.participants;
  if (!data.isRegistered && !canManageEvent(user, event)) delete data.meetingLink;
  return data;
}
