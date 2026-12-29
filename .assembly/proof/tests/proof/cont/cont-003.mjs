// CONT-003: scripts/content/check-muscles.ts works in the folder it is started in and reads content/muscles.json and content/base/figure.json. content/muscles.json is given: `groups`; `muscles`, each with the shapes and grades of the source that belong to it
// (`shapes`) and, where the source draws none, an area of our own; `words`: what a source calls several muscles together; `without`: shapes of the figure without a muscle.
// Faults, one line each, code 1. For each shape in the regions of front and back, once, in their order: "<shape> belongs to no muscle", or "<shape> belongs to <muscle> and <muscle>". Then for each muscle:
// "<muscle> has no shape" when neither view draws one of its shapes and it has no area, "<muscle>: group <id> is unknown". Then "<word> stands for <id>, which is no muscle". Else "16 groups, 35 muscles", counted from the file, code 0.
import { expect, test } from '../../shared/check.mjs';
import { inFolder, ours } from '../../shared/content.mjs';

export const PROVES = ['content/muscles.json', 'scripts/content/check-muscles.ts'];
const two = (text) => ({ en: text, pl: text });
const muscle = (id, shapes, more = {}) => ({ id, name: two(id), groupId: 'leg', hidden: false, shapes, ...more });
const run = (muscles, front, back = [], more = {}) => inFolder({ files: {
  'content/muscles.json': { groups: [{ id: 'leg', name: two('Leg') }], muscles, words: {}, without: ['head'], ...more },
  'content/base/figure.json': { front: { regions: front.map((id) => ({ id, d: 'M1 1z' })) }, back: { regions: back.map((id) => ({ id, d: 'M1 1z' })) } },
} }, (place) => {
  const { lines, code } = place.start('scripts/content/check-muscles.ts');
  return [...lines, code];
});

test('S-CONT-003-1 content/muscles.json: "16 groups, 35 muscles", code 0', () => {
  const real = inFolder({ copies: ['content/muscles.json', 'content/base/figure.json'] }, (place) => place.start('scripts/content/check-muscles.ts'));
  expect([real.lines, real.code]).toEqual([['16 groups, 35 muscles'], 0]);
  const { groups, muscles } = ours('content/muscles.json');
  expect([groups.length, muscles.length, muscles.filter((m) => m.hidden).map((m) => m.id)]).toEqual([16, 35, ['rhomboids']]);
  for (const { name } of [...groups, ...muscles]) expect(Boolean(name.en && name.pl)).toBe(true);
});

test('S-CONT-003-2 "soleus" in calves and in shins: "soleus belongs to calves and shins", code 1', () => {
  expect(run([muscle('calves', ['soleus', 'calf']), muscle('shins', ['soleus'])], ['soleus', 'calf'], ['soleus'])).toEqual(['soleus belongs to calves and shins', 1]);
});

test('S-CONT-003-2 other faults of the list are named too', () => {
  const calves = muscle('calves', ['soleus']);
  expect(run([calves], ['soleus', 'head', 'tail'], ['tail'])).toEqual(['tail belongs to no muscle', 1]);
  expect(run([calves, muscle('deep', ['deep'], { hidden: true, area: { view: 'back', d: 'M1 1z' } })], [], ['soleus'])).toEqual(['1 groups, 2 muscles', 0]);
  expect(run([calves, muscle('deep', ['deep'], { groupId: 'arm' })], ['soleus'], [], { words: { calf: ['calves'], shin: ['shins'] } })).toEqual(['deep has no shape', 'deep: group arm is unknown', 'shin stands for shins, which is no muscle', 1]);
});
