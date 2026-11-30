/* O.S.A.R Engine foundation. It structures reflection; it does not infer diagnoses. */
(function (global) {
  'use strict';
  const stages = ['observe', 'sense', 'assess', 'respond'];
  function createDraft(input) {
    const source = input && typeof input === 'object' ? input : {};
    return {
      schemaVersion: 1,
      method: 'OSAR',
      createdAt: new Date().toISOString(),
      observe: { situation: typeof source.situation === 'string' ? source.situation.slice(0, 3000) : '' },
      sense: { emotions: [], userConfirmed: false },
      assess: { needs: [], boundaries: [], options: [], userConfirmed: false },
      respond: { nextStep: '', userSelected: false },
      completion: { stages, completed: [], status: 'draft' }
    };
  }
  function confirmSection(draft, section, values) {
    if (!draft || !stages.includes(section)) throw new TypeError('Invalid O.S.A.R section');
    const allowed = {
      observe: ['situation'], sense: ['emotions'],
      assess: ['needs', 'boundaries', 'options'], respond: ['nextStep']
    }[section];
    const clean = {};
    allowed.forEach(key => {
      const value = values && values[key];
      if (Array.isArray(value)) clean[key] = value.filter(v => typeof v === 'string').slice(0, 20).map(v => v.slice(0, 500));
      else if (typeof value === 'string') clean[key] = value.slice(0, 3000);
    });
    Object.assign(draft[section], clean);
    if (section === 'sense' || section === 'assess') draft[section].userConfirmed = true;
    if (section === 'respond') draft.respond.userSelected = true;
    if (!draft.completion.completed.includes(section)) draft.completion.completed.push(section);
    draft.completion.status = draft.completion.completed.length === 4 ? 'user-reviewed' : 'in-progress';
    return draft;
  }
  global.OISA = global.OISA || {};
  global.OISA.osar = Object.freeze({ stages, createDraft, confirmSection });
})(window);
