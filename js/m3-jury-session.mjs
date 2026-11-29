import {CASES,TOTAL,compareDrafts,normalizeDraft,progress,same} from './m3-jury.mjs';

export const SAVE_ERROR = 'Ezin izan da lana gorde. Berriro konektatu.';
export const SAVE_CONFLICT = 'Taldekide batek erantzun berak aldatu ditu. Aukeratu zein bertsio gorde.';
const rooms = CASES.map((_,index) => index + 1);

function approved(result, preview) {
  const receipt = result?.receipt;
  return result?.status === 'approved' && receipt?.scope === (preview ? 'preview' : 'mission') &&
    same(receipt.rooms,rooms) && typeof receipt.completedAt === 'string' &&
    Number.isFinite(Date.parse(receipt.completedAt));
}

// Team adapter contract is supplied by an authorized host. The teacher preview has no save adapter.
export function createJurySession({transport, preview = false, pending} = {}) {
  let base = {}, revision = 0, history = [], saving, submitting, timer, loading, loaded = preview;
  const listeners = new Set();
  const state = {draft:{},save:preview ? 'preview' : 'pending',conflict:null,checking:false,receipt:null};
  const emit = () => { for (const notify of listeners) notify(state); };
  const needsSave = () => [...new Set([...Object.keys(base),...Object.keys(state.draft)])]
    .some(key => !same(base[key],state.draft[key]));
  const stash = () => {
    if (preview || !pending) return;
    if (needsSave()) pending.write({base,revision,draft:state.draft});
    else pending.clear();
  };
  function accept(current) {
    if (!Number.isSafeInteger(current?.revision) || current.revision<0) throw Error('Invalid draft revision');
    loaded = true;
    base = normalizeDraft(current.draft);
    revision = current.revision;
    if (approved(current,false)) state.receipt = current.receipt;
  }
  function change(draft, checkpoint = true) {
    if (state.receipt || state.checking || same(state.draft,draft)) return;
    if (checkpoint) history.push(state.draft);
    state.draft = draft;
    if (!preview) {
      if (!state.conflict) state.save = 'pending';
      stash();
      if (!state.conflict) {
        clearTimeout(timer);
        timer = setTimeout(flush,250);
      }
    }
    emit();
  }
  function load() {
    if (preview || loaded || !transport?.load) return Promise.resolve();
    if (!loading) loading = restore().finally(() => { loading = undefined; });
    return loading;
  }
  async function restore() {
    const starting = state.draft;
    try {
      const current = await transport.load();
      const cached = pending?.read();
      const live = state.draft;
      accept(current);
      state.draft = base;
      if (cached && !state.receipt) {
        const {merged,conflicts} = compareDrafts(normalizeDraft(cached.base),normalizeDraft(cached.draft),base);
        state.draft = merged;
        if (conflicts.length) state.conflict = {keys:conflicts,remote:base};
      }
      if (!state.receipt && !same(starting,live)) {
        const {merged,conflicts} = compareDrafts(starting,live,state.draft);
        state.draft = merged;
        if (conflicts.length) state.conflict = {keys:[...new Set([...(state.conflict?.keys || []),...conflicts])],remote:base};
      }
      state.save = state.conflict ? 'conflict' : needsSave() ? 'pending' : 'confirmed';
      stash();
      emit();
      if (!state.conflict && needsSave()) void flush();
    } catch {
      const cached = pending?.read();
      if (cached) {
        base = normalizeDraft(cached.base);
        revision = cached.revision;
        state.draft = compareDrafts(starting,state.draft,normalizeDraft(cached.draft)).merged;
      }
      state.save = 'error';
      emit();
    }
  }
  function flush() {
    clearTimeout(timer);
    if (preview) return Promise.resolve(true);
    if (saving) return saving;
    if (state.conflict) return Promise.resolve(false);
    if (!transport?.save) return Promise.resolve(false);
    if (loading && !loaded) return loading.then(() => flush());
    if (!loaded && !needsSave()) return load().then(() => loaded);
    saving = (async () => {
      // Each write uses its confirmed revision; subsequent edits are never replaced by that response.
      while (needsSave() && !state.receipt) {
        const sent = state.draft;
        const previous = base;
        try {
          const current = await transport.save({revision,draft:sent});
          if (!Number.isSafeInteger(current?.revision) || !['saved','conflict','approved'].includes(current.status)) {
            throw Error('Invalid save response');
          }
          accept(current);
          if (state.receipt) {
            state.draft = base;
            break;
          }
          const {merged,conflicts} = compareDrafts(current.status === 'conflict' ? previous : sent,state.draft,base);
          state.draft = merged;
          if (current.status === 'conflict') history = [];
          if (conflicts.length) {
            state.conflict = {keys:conflicts,remote:base};
            state.save = 'conflict';
            stash();
            emit();
            return false;
          }
        } catch {
          state.save = 'error';
          stash();
          emit();
          return false;
        }
      }
      state.save = 'confirmed';
      stash();
      emit();
      return true;
    })().finally(() => { saving = undefined; });
    return saving;
  }

  return {
    state, load, flush,
    async refresh() {
      if (preview || !transport?.load || state.receipt || state.checking || state.conflict || saving || loading) return false;
      if (!loaded) { await load(); return loaded; }
      const previous = base;
      const originalRevision = revision;
      try {
        const current = await transport.load();
        // A save or submit may have started while the read was in flight.
        if (state.checking || state.conflict || state.receipt || saving || revision !== originalRevision) return false;
        if (!Number.isSafeInteger(current?.revision) || current.revision < revision) return false;
        accept(current);
        if (state.receipt) {
          state.draft = base; state.conflict = null; state.save = 'confirmed'; history = [];
        } else {
          const {merged,conflicts} = compareDrafts(previous,state.draft,base);
          state.draft = merged;
          if (current.revision !== originalRevision) history = [];
          state.conflict = conflicts.length ? {keys:conflicts,remote:base} : null;
          state.save = state.conflict ? 'conflict' : needsSave() ? 'pending' : 'confirmed';
        }
        stash(); emit();
        if (!state.conflict && needsSave()) void flush();
        return true;
      } catch { return false; }
    },
    subscribe(notify) { listeners.add(notify); return () => listeners.delete(notify); },
    edit: change,
    canUndo: () => history.length > 0 && !state.receipt && !state.checking,
    undo() { if (history.length && !state.receipt && !state.checking) change(history.pop(),false); },
    reset() { change({}); },
    resolve(version) {
      if (!state.conflict || !['local','remote'].includes(version)) return;
      if (version === 'remote') {
        const draft = {...state.draft};
        for (const key of state.conflict.keys) {
          if (Object.hasOwn(base,key)) draft[key] = base[key];
          else delete draft[key];
        }
        state.draft = draft;
      }
      state.conflict = null;
      state.save = 'pending';
      stash();
      emit();
      void flush();
    },
    submit() {
      if (submitting) return submitting;
      if (state.receipt) return Promise.resolve('approved');
      if (progress(state.draft) !== TOTAL) return Promise.resolve('incomplete');
      if (!transport?.verify) return Promise.resolve('unavailable');
      state.checking = true;
      emit();
      submitting = (async () => {
        if (!await flush()) return 'save-error';
        try {
          if (state.receipt) return 'approved';
          if (progress(state.draft) !== TOTAL) return 'incomplete';
          const result = await transport.verify({revision,draft:state.draft});
          if (!preview && result?.status === 'conflict') {
            // Another teammate saved between the flush and verification.
            // Reconcile with the last confirmed revision, never silently re-submit.
            const previous = base;
            const local = state.draft;
            accept(result);
            const {merged,conflicts} = compareDrafts(previous,local,base);
            state.draft = merged;
            history = [];
            state.conflict = conflicts.length ? {keys:conflicts,remote:base} : null;
            state.save = state.conflict ? 'conflict' : needsSave() ? 'pending' : 'confirmed';
            stash();
            return 'save-error';
          }
          if (approved(result,preview)) {
            state.receipt = result.receipt;
            return 'approved';
          }
          return result?.status === 'rejected' ? 'rejected' : 'unavailable';
        } catch {
          return 'unavailable';
        }
      })().finally(() => {
        submitting = undefined;
        state.checking = false;
        emit();
      });
      return submitting;
    },
  };
}

export function teacherPreviewTransport(db) {
  if (!['localhost','127.0.0.1','[::1]'].includes(location.hostname)) return undefined;
  return {
    async verify(payload) {
      const {data} = await db.auth.getSession();
      const token = data?.session?.access_token;
      if (!token) return {status:'unavailable'};
      const response = await fetch('./__room6_preview/verify',{
        method:'POST',
        headers:{'Content-Type':'application/json',Authorization:'Bearer '+token},
        body:JSON.stringify(payload),
      });
      return response.ok ? response.json() : {status:'unavailable'};
    },
  };
}
