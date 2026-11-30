/* Future feature contracts; UI/features are not activated in Phase 1. */
(function (global) {
  'use strict';
  const contracts = Object.freeze([
    { id: 'inner-map', status: 'planned', store: 'inner_maps' },
    { id: 'choice-lab', status: 'planned', store: 'decision_trials' },
    { id: 'growth-constellation', status: 'planned', store: 'growth_milestones' },
    { id: 'memory-capsule', status: 'planned', store: 'memory_capsules' },
    { id: 'emotional-rhythm', status: 'planned', store: 'emotion_checkins' },
    { id: 'sanctuary-shield', status: 'planned', store: 'safety_events' },
    { id: 'scenario-universe', status: 'planned', store: 'scenario_progress' }
  ]);
  global.OISA = global.OISA || {};
  global.OISA.featureContracts = contracts;
})(window);
