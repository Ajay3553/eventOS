# EventOS

EventOS is a React and Express application for organizing events, managing registrations, publishing announcements and tracking scores. MongoDB stores the data and Socket.IO delivers live updates.

## Event roles

Every signed-in user can create events. The server assigns the authenticated account to `createdBy`. That account is the organizer for that event. The same person can register as a participant elsewhere. Existing events use their stored owner without a migration.

| Action | Participant | Event organizer | Admin |
| --- | --- | --- | --- |
| Create another event | Yes | Yes | Yes |
| Register or cancel own registration | Yes | Cannot join own event | Other events only |
| Edit or delete this event | No | Yes | Yes |
| See the full roster and update registered participants' scores | No | Yes | Yes |
| Manage this event's announcements | No | Yes | Yes |
| Manage users, system settings and global announcements | No | No | Yes |

An older account with the organizer label still needs to own the event. Event summaries include `participantCount` and the viewer's `isRegistered` status. The roster is available separately at `GET /api/events/:id/participants`. Meeting links are limited to registered users, the owner and admins.

## Run locally

Use Node.js 22 or newer with npm and a running MongoDB server. Run the commands below from the repository root in two terminals. Copy the example files only on initial setup.

### API

```sh
cd backend
npm ci
cp .env.sample .env
```

Edit `backend/.env` before starting the API. For a local database set `MONGODB_URI=mongodb://127.0.0.1:27017/` including the final slash. The connector appends `eventOS`. Set distinct random values for `JWT_SECRET` and `JWT_REFRESH_SECRET`. Configure the email settings for password resets. Keep local environment files private.

Run `npm run dev` in backend and check [API health](http://localhost:8000/health).

### Web app

```sh
cd frontend
npm ci
cp .env.example .env
npm run dev
```

Open [EventOS](http://localhost:5173). Register an account, choose **Create Event**, then open **Organizer Hub** to manage it. A second account can register under **Events** and find registrations with **Joined**.

## Verification

From the repository root run `node --test backend/eventAccess.test.js` for the access tests. These use in-memory model instances and mocked database reads. In frontend run `npm run lint` and `npm run build`.

For a manual check, create one event per account. Verify each owner can view only their own roster, post event updates and score a registered attendee. Verify the other account can register and cancel without seeing management controls.
