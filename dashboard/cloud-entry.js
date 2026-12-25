import { createClient } from '@supabase/supabase-js';

// These values are intentionally browser-visible. Never put secret/service_role keys here.
const client = createClient(VISION_CONFIG.url, VISION_CONFIG.publishableKey, {
  auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: false }
});
const TABLE = 'vision_records';
const columns = 'id,kind,payload,revision';
function unwrap({ data, error }) {
  if (error) {
    if (error.code === '23505') throw new Error('This record already exists. Refresh and try again.');
    throw new Error(error.message || 'Cloud request failed.');
  }
  return data;
}
async function fingerprint(value) {
  const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value));
  return Array.from(new Uint8Array(bytes), b => b.toString(16).padStart(2, '0')).join('');
}
function changed(row) {
  if (!row) throw new Error('This record was changed or removed on another device. Refresh before trying again.');
  return row;
}
window.visionCloud = {
  subscribe(fn) {
    // Auth callbacks must not await another Supabase operation.
    return client.auth.onAuthStateChange((event, session) => fn(event, session));
  },
  async signIn(email, password) {
    return unwrap(await client.auth.signInWithPassword({ email, password }));
  },
  async signOut() {
    unwrap(await client.auth.signOut({ scope: 'local' }));
  },
  async hasAccess() {
    return unwrap(await client.rpc('vision_access')) === true;
  },
  async list(kind) {
    const result = [];
    let cursor;
    for (;;) {
      let query = client.from(TABLE).select(columns).eq('kind', kind).order('id').limit(500);
      if (cursor) query = query.gt('id', cursor);
      const rows = unwrap(await query);
      result.push(...rows);
      if (rows.length < 500) return result;
      cursor = rows[rows.length - 1].id;
    }
  },
  async insert(kind, items) {
    const rows = await Promise.all(items.map(async ({ payload, identity }) => ({
      kind, payload, identity: await fingerprint(identity)
    })));
    return unwrap(await client.from(TABLE).insert(rows).select(columns));
  },
  async update(kind, id, revision, payload, identity) {
    return changed(unwrap(await client.from(TABLE)
      .update({ payload, identity: await fingerprint(identity), revision: revision + 1 })
      .eq('kind', kind).eq('id', id).eq('revision', revision).select(columns).maybeSingle()));
  },
  async remove(kind, id, revision) {
    changed(unwrap(await client.from(TABLE).delete().eq('kind', kind).eq('id', id)
      .eq('revision', revision).select('id').maybeSingle()));
  }
};
