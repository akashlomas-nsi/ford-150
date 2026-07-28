/**
 * Opaque platform body-option ids → PartMap part keys (asset schema, not commerce).
 */
export const BODY_PART_BY_OPTION = {
  'hide-skirts': 'sideSkirts',
  'hide-mirrors': 'mirrors',
  'hide-exhaust': 'exhaust',
  'open-bed': 'trunk',
  'hide-rear-bumper': 'bumperB',
  'hide-front-bumper': 'bumperF',
  'hide-fender-f': 'fenderF',
  'hide-fender-b': 'fenderB',
  'hide-light-f': 'lightF',
  'hide-light-b': 'lightB',
  'engine-bay': 'hood',
};

export const BODY_OPTION_ENTRIES = Object.entries(BODY_PART_BY_OPTION).map(([id, part]) => ({
  id,
  part,
}));
