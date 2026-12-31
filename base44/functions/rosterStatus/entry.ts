import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';

// Offday / PL status entries on the roster, editable by any signed-in member —
// but only for today, yesterday and tomorrow (Asia/Brunei). The window is
// checked here on every write, so the rule holds whatever the screen sends.

const STATUS_TASKS = { offday: 'OFFDAY', pl: 'PL' };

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

export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e) => (e.status === 401 ? null : Promise.reject(e)));
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await req.json().catch(() => ({}));
    const action = String(body.action || '');
    const allowed = allowedDays();

    if (action === 'create') {
      const date = dayOf(body.date);
      if (!allowed.includes(date)) {
        return Response.json({ error: 'Only today, yesterday and tomorrow can be changed.' }, { status: 400 });
      }

      const number = Number(body.employee_number);
      if (!Number.isInteger(number) || number < 1 || number > 14) {
        return Response.json({ error: 'Choose a team member.' }, { status: 400 });
      }

      const status = String(body.status || '');
      if (!STATUS_TASKS[status]) {
        return Response.json({ error: 'Choose Offday or PL.' }, { status: 400 });
      }

      const name = String(body.employee_name || '').trim().slice(0, 80);
      if (!name) return Response.json({ error: 'Choose a team member.' }, { status: 400 });

      const existing = await base44.entities.RosterDatabase.filter({ date });
      const clash = existing.find(
        (row) => row.employee_number === number && (row.shift_type === 'Off' || /PL|paid leave/i.test(row.daily_task || ''))
      );
      if (clash) {
        return Response.json({ error: 'That member already has a status for this day.' }, { status: 400 });
      }

      const record = await base44.entities.RosterDatabase.create({
        date,
        shift_type: 'Off',
        employee_number: number,
        employee_name: name,
        daily_task: STATUS_TASKS[status],
      });
      return Response.json({ record });
    }

    if (action === 'update' || action === 'delete') {
      const id = String(body.id || '');
      if (!id) return Response.json({ error: 'Missing entry.' }, { status: 400 });

      const record = await base44.entities.RosterDatabase.get(id).catch((e) => (e.status === 404 ? null : Promise.reject(e)));
      if (!record) return Response.json({ error: 'Entry not found.' }, { status: 404 });
      if (!allowed.includes(dayOf(record.date))) {
        return Response.json({ error: 'Only today, yesterday and tomorrow can be changed.' }, { status: 400 });
      }

      if (action === 'delete') {
        await base44.entities.RosterDatabase.delete(id);
        return Response.json({ deleted: id });
      }

      const status = String(body.status || '');
      if (!STATUS_TASKS[status]) {
        return Response.json({ error: 'Choose Offday or PL.' }, { status: 400 });
      }

      // Only the status text moves: the member's shift assignment stays as it is.
      const updated = await base44.entities.RosterDatabase.update(id, { daily_task: STATUS_TASKS[status] });
      return Response.json({ record: updated });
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