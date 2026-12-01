# Tracker

A small static web app for planning your days: time blocks in Google Calendar, a task board, daily habits and a distraction log. You can add time blocks to Google Calendar in batches. You enter several blocks, the app checks them against your calendars and flags conflicts, and it saves the blocks straight into your **Time Blocking** calendar. There is no backend and no Apps Script: the app runs entirely in your browser and is hosted on GitHub Pages.

- **Batch entry.** Type blocks into a grid. Pressing <kbd>Enter</kbd> adds a new row that starts when the previous block ends.
- **Conflict check.** New blocks are checked against your primary calendar, Time Blocking, and any other calendars you tick. Any calendar in your Google Calendar list can be added, including shared calendars and ones subscribed from a URL (for example a gig or sessions feed): click it in the legend under the calendar (unticked calendars show there dimmed, with a **+**), or tick it in the **Save to** bar above the block list. Ticked calendars appear in the week and day view. A calendar you add in Google Calendar later is picked up when you come back to the tab and is ticked automatically; untick it in **Save to** if you don't want it. Blocks also overlap-check each other. Events marked Free, events you declined, and all-day events are ignored (you can switch on all-day events).
- **Recurring blocks.** Set Repeat to Daily, Weekdays or Weekly (pick the days), with an optional end date. A recurring block is saved as one real repeating event, so in Google Calendar you can edit or delete "this / following / all events". Every occurrence is conflict-checked: through the end date if there is one, otherwise over the next 4 weeks.
- **Saves to Time Blocking.** Saved blocks are real Google Calendar events, so they sync to every device. You never pick the calendar by hand, and there's an **Undo** after each save.
- **Week and day view.** The calendar opens in the week view (Monday–Sunday) and takes the right half of the screen on desktop, next to the habits and distractions. Switch to Day above the calendar; `#view=day` in the URL opens the day view directly. In the week view you can also drag a new one-off block to another day.
- **Day agenda.** The panel shows your existing events and the new blocks side by side, including Time Blocking events you've hidden in Google Calendar. Click a calendar in the legend under the panel to hide or show its events (click again to bring them back); the choice is remembered, and a hidden calendar is still checked for conflicts. Like Google Calendar, drag on an empty slot to draw a block, drag a new block to move it, or drag its bottom edge to change its length (15-minute steps). Click an empty slot for a 1-hour block.
- **Event details.** Click an existing event (or press <kbd>Enter</kbd> on it) to see its time, calendar, location, video call link, guests and description, with a link to open it in Google Calendar. Like Google Calendar's own illustrations, an event whose title mentions something like a concert, dinner, gym or birthday gets a matching picture. Events also show the colour you gave them in Google Calendar. From the card you can **Edit** the title, time, location and description, or **Delete** the event; for a repeating event you choose between this event and all events. Invitations from someone else can only be deleted from your calendar, not edited.
- **Task board.** The task panel has four lanes: Backlog, Waiting, Doing and Done. Done is collapsed until you click it. Drag cards between lanes. Waiting cards show who you're waiting on and how long you've been waiting, which turns amber after a week. Drag a task onto the calendar to schedule it as a 1-hour block that saves to your **Tasks** calendar. Tasks sync between your devices through a hidden app folder in your Google Drive (see below).
- **Subtasks.** Click **+** on a task to add subtasks, or drop a task onto another one. The parent shows how many it has (`▸ 3`); click that to show them. A task and its subtasks always share a lane: drag the parent and the whole group moves (to Done, Waiting, …), while dragging a subtask into another lane takes it out of the group. **⇱** also makes a subtask a normal task again. A subtask dropped on the calendar is saved as "Parent: Subtask".
- **Habits.** The left column holds **Habits** above **Distractions**; tasks sit above the block list in the middle. Add a habit and check in every day with **✓**. A day without a check-in counts as broken. Each habit shows its current streak, best streak and number of broken days. One shared GitHub-style heatmap covers the last 26 weeks of all habits: dark means you kept them all, red means something broke (darker red = more habits broken), and hovering a day shows which ones. Today doesn't count as broken until it's over. Click a habit to show only its days on the heatmap; there you can still check in for yesterday if you forgot, but older days are locked. Double-click a habit's name to rename it.
- **Distraction log.** When you get the urge to look something up mid-work, type it into the Distractions panel and press <kbd>Enter</kbd>. The panel starts fresh every day: it lists what you logged today and counts today's triggers. Earlier days move to **History**, which shows a heatmap of triggers per day over the last 26 weeks (darker = more) and the entries of past days, so you can look things up later if you still want to know. Click a day on the heatmap to see only that day. Tick an entry when you're done with it and add a note (e.g. the answer). You can change the shortcut at the bottom of the panel. It's saved per device, and it only works while the Tracker tab is focused.
- **Fitness.** Switch the top bar from **Plan** to **Fitness** (or open `#app=fitness`) for the workout tracker from Iron Log. Pick a split day (the day named after today opens by itself), type weight × reps for each set and **Save session**; each exercise shows your last session. **Progress** charts the heaviest set per session for the day's exercises, and **Body weight** charts your weigh-ins with a dashed 7-day trend. The range buttons (1M–All) in the top bar apply to every chart. Under **Splits & data** you can edit your split days, fix any past session or weigh-in in **Raw data**, and run **Import from Iron Log**. On a phone the three panels become tabs. On a device that can't sign in to Google, such as a work phone where the admin blocks personal accounts, you can still log workouts: they're kept in that browser. Use **Export to file** there (on a phone it opens the share sheet) and **Import file** on a device where you're signed in, which merges them like a sync: the newest change wins and importing the same file twice adds nothing. It works the other way too, to bring your splits and history onto that device.
- **Budget.** Switch the top bar to **Budget** (or open `#app=budget`) and import a ZKB account statement exported as CSV in English. **Overview** shows income, spending, savings and what's left per month, with spending per category. Standing orders are split into their separate payments, 3a and broker payments count as saving rather than spending, and importing an overlapping file adds nothing twice. In **Transactions**, fix a category (you can apply it to everything from that merchant) and mark holidays and deposits as one-offs with **1×**, so you can leave them out of the totals. Set money sent to your own accounts to **Transfer** so it isn't counted as spending. **Leaks** lists recurring charges, frequent small purchases and categories creeping up, with their cost per month and year, once you have 3 complete months of statements. Credit card statements can't be imported yet, so a card bill paid from ZKB shows as one not-itemised amount.
- **Bookmarkable.** Use `…/#date=tomorrow` (or `today`, `mon`, `+2`, `2026-10-01`) to open straight into planning a given day. Unsaved rows are kept as a draft in your browser.

## Task sync

The task board is saved in your browser and in a `tasks.json` file in your Google Drive's hidden app data folder. Habits and distractions sync the same way, in `habits.json` and `distractions.json`, so does Fitness, in `programs.json`, `lifts.json` and `bodyweight.json`, and so does Budget, in `budget-tx.json` and `budget-rules.json`. Check-ins merge per day, so checking in on two devices never loses one. Only this app can see that folder; it doesn't appear in your Drive and the app can't see your other files. The app syncs after every change, when you sign in, and when you come back to the tab, so each device picks up what you did on the others. If two devices change the same task, the most recent change wins. A task deleted on one device is deleted everywhere.

The Drive permission is optional. If you leave it unticked, tasks stay on that device and the board shows an **Allow sync** link. Since sync was added, you'll be asked to sign in once more the first time you open the app.

## Moving over from Iron Log

Open **Fitness → Splits & data → Import from Iron Log** once. It signs in to Iron Log's Firebase project with Google (a popup) and reads your splits, sessions and weigh-ins, plus anything Iron Log saved in this browser that never reached Firebase. Records you already have here are kept, so running it again only adds what's missing. Iron Log's own data is left untouched.

## Keeping blocks out of the month view

Google Calendar has no setting to hide a calendar only in the month view. The usual workflow is to **untick "Time Blocking"** in Google Calendar's sidebar when you look at the month, and tick it again for day or week views. This app still checks against Time Blocking while it's hidden, because hiding a calendar only affects what Google Calendar displays; the events remain available through the API. The agenda panel here shows those blocks too, unless you hide Time Blocking by clicking it in the legend under the calendar. Hidden there, it's still checked for conflicts.

## One-time setup (~5 minutes)

### 1. Google Cloud: OAuth Client ID
1. Go to <https://console.cloud.google.com/> and create a project (e.g. "Tracker").
2. **APIs & Services → Library** → enable **Google Calendar API** and **Google Drive API**.
3. **APIs & Services → OAuth consent screen** (Google Auth Platform):
   - User type **External**. Fill in the app name and your email.
   - **Data access → Add or remove scopes**: add these three (paste them into *Manually add scopes* if they aren't listed; the Calendar and Drive APIs must be enabled first):
     ```
     https://www.googleapis.com/auth/calendar.events
     https://www.googleapis.com/auth/calendar.calendarlist.readonly
     https://www.googleapis.com/auth/drive.appdata
     ```
   - **Audience → Test users**: add your own Google account. For personal use you can leave the app in *Testing*, and no verification is needed.
4. **APIs & Services → Credentials → Create credentials → OAuth client ID**:
   - Application type: **Web application**
   - Authorized JavaScript origins:
     - `https://<your-github-username>.github.io`
     - `http://localhost:8080` (for local testing)
   - No redirect URIs are needed.
5. Copy the Client ID into [`config.js`](config.js):
   ```js
   export const CLIENT_ID = '1234567890-abc.apps.googleusercontent.com';
   ```
   A Client ID is public by design, so it's safe to commit. The app uses no client secret.

### 2. Google Calendar
Make sure you have a calendar named **Time Blocking**. You can use a different name by changing `TARGET_CALENDAR_NAME` in `config.js`, or by picking another calendar under ⚙ in the app. Scheduled tasks go to a calendar named **Tasks** (`TASKS_CALENDAR_NAME`).

### 3. GitHub Pages
1. Push this repo to GitHub.
2. **Settings → Pages → Build and deployment**: Source *Deploy from a branch*, branch `main`, folder `/ (root)`.
3. Open `https://<user>.github.io/<repo>/` and bookmark it. Optionally, also bookmark `…/#date=tomorrow` for evening planning.

## Keyboard

| Key | Action |
|---|---|
| <kbd>Enter</kbd> | Go to the next row, or add a new row after the last one |
| <kbd>Shift+Enter</kbd> | Go to the previous row |
| <kbd>Backspace</kbd> on an empty title | Remove the row |
| <kbd>Ctrl/⌘+Enter</kbd> | Check conflicts; if everything is already checked, save |
| <kbd>Alt+←/→</kbd> | Change the planning date |

## Local development

```bash
python -m http.server 8080
```

Open <http://localhost:8080>. Unit tests for the parsing and conflict logic:

```bash
node --test
```

## Privacy

Your Google access token stays in this browser tab's `sessionStorage` and expires after about an hour. The page talks only to Google's APIs. Drafts and settings are saved in your browser's `localStorage`. The app has no server of its own. Imported bank transactions are read in the browser and stored only in `localStorage` and your Drive app folder, in plain text: anyone with access to this browser profile or your Google account could read them.
