import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';

// Shift-board edits — AM / PM / Offday assignments, their tasks, captions,
// avatar letters and drag order — are open to every signed-in member, but only
// for today, yesterday and tomorrow (Asia/Brunei). The window is checked here on
// every write, so the rule holds whatever the screen sends.

const SHIFT_TYPES = ['AM', 'PM', 'Off'];

// An unlocked admin dashboard sends this PIN, which lifts the date window so an
// admin can schedule any day. Without it the three-day rule below still holds.
const ADMIN_PIN = '030225';

function bruneiDayKey(offsetDays) {
  const ms = Date.now() + 8 * 60 * 60 * 1000 + offsetDays * 24 * 60 * 60 * 1000;
  return new Date(ms).toISOString().slice(0, 10);
}

function allowedDays() {
  return [bruneiDayKey(-1), bruneiDayKey(0), bruneiDayKey(1)];
}

function dayOf(value) {
  return String(value || '').slice(0, 10);
}

function text(value, max) {
  return String(value ?? '').trim().slice(0, max);
}

export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e) => (e.status === 401 ? null : Promise.reject(e)));
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await req.json().catch(() => ({}));
    const action = String(body.action || '');
    const allowed = allowedDays();
    const godMode = String(body.admin_pin || '') === ADMIN_PIN;
    const canWrite = (date) => godMode || allowed.includes(date);
    const outside = () =>
      Response.json({ error: 'Only today, yesterday and tomorrow can be changed.' }, { status: 400 });

    if (action === 'create') {
      const date = dayOf(body.date);
      if (!canWrite(date)) return outside();

      const shiftType = String(body.shift_type || '');
      if (!SHIFT_TYPES.includes(shiftType)) {
        return Response.json({ error: 'Choose a shift.' }, { status: 400 });
      }

      const number = Number(body.employee_number);
      if (!Number.isInteger(number) || number < 1 || number > 14) {
        return Response.json({ error: 'Choose a team member.' }, { status: 400 });
      }

      const name = text(body.employee_name, 80);
      if (!name) return Response.json({ error: 'Choose a team member.' }, { status: 400 });

      // Appended after whatever is already on that shift for the day, so a new
      // row lands at the bottom of the card the member is looking at.
      const rows = await base44.entities.RosterDatabase.filter({ date, shift_type: shiftType });
      const sortOrder = rows.reduce((max, row) => Math.max(max, Number(row.sort_order) || 0), 0) + 10;

      const record = await base44.entities.RosterDatabase.create({
        date,
        shift_type: shiftType,
        employee_number: number,
        employee_name: name,
        daily_task: text(body.daily_task, 120),
        caption: text(body.caption, 120),
        sort_order: sortOrder,
      });
      return Response.json({ record });
    }

    if (action === 'update') {
      const id = String(body.id || '');
      if (!id) return Response.json({ error: 'Missing entry.' }, { status: 400 });

      const record = await base44.entities.RosterDatabase.get(id).catch((e) =>
        e.status === 404 ? null : Promise.reject(e)
      );
      if (!record) return Response.json({ error: 'Entry not found.' }, { status: 404 });
      if (!canWrite(dayOf(record.date))) return outside();

      const patch = {};
      if (body.employee_name !== undefined) {
        const name = text(body.employee_name, 80);
        if (!name) return Response.json({ error: 'Name cannot be empty.' }, { status: 400 });
        patch.employee_name = name;
      }
      if (body.daily_task !== undefined) patch.daily_task = text(body.daily_task, 120);
      if (body.caption !== undefined) patch.caption = text(body.caption, 120);
      if (body.abbreviation !== undefined) patch.abbreviation = text(body.abbreviation, 2).toUpperCase();

      const updated = await base44.entities.RosterDatabase.update(id, patch);
      return Response.json({ record: updated });
    }

    if (action === 'delete') {
      const id = String(body.id || '');
      if (!id) return Response.json({ error: 'Missing entry.' }, { status: 400 });

      const record = await base44.entities.RosterDatabase.get(id).catch((e) =>
        e.status === 404 ? null : Promise.reject(e)
      );
      if (!record) return Response.json({ error: 'Entry not found.' }, { status: 404 });
      if (!canWrite(dayOf(record.date))) return outside();

      await base44.entities.RosterDatabase.delete(id);
      return Response.json({ deleted: id });
    }

    if (action === 'reorder') {
      const date = dayOf(body.date);
      if (!canWrite(date)) return outside();

      const ids = Array.isArray(body.ids) ? body.ids.map((value) => String(value)).slice(0, 60) : [];
      if (!ids.length) return Response.json({ error: 'Nothing to reorder.' }, { status: 400 });

      const rows = await base44.entities.RosterDatabase.filter({ date });
      const known = new Set(rows.map((row) => row.id));
      if (ids.some((id) => !known.has(id))) return outside();

      await base44.entities.RosterDatabase.bulkUpdate(
        ids.map((id, index) => ({ id, sort_order: index * 10 }))
      );
      return Response.json({ reordered: ids.length });
    }

    return Response.json({ error: 'Unknown action.' }, { status: 400 });
  } catch (error) {
    if (error.status === 429) {
      const { headers } = error.originalError?.response ?? error.response ?? error;
      return Response.json({ error: error.message }, { status: 429, headers: { 'Retry-After': headers?.get?.('retry-after') ?? '60' } });
    }
    return Response.json({ error: error.message }, { status: 500 });
  }
}