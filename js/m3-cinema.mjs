const powers = [
  ['jp', 'Japonia'], ['ru', 'Errusia'], ['us', 'Estatu Batuak'],
];
const field = (id, title, device, action, options) => ({ id, title, device, action, options });

export const FILMS = [
  {
    id: 'a', name: 'Errusia', poster: 'siberia', mode: 'train',
    summary: 'Errusiak Siberia hartu, Himalaiara eta Indiara zabaldu eta Txinako lurraldeetara heldu zen.',
    fields: [
      field('t_a_sender', 'Zein potentzia?', 'dial', 'MUNTATU', powers),
      field('t_a_siberia', 'Zer hartu?', 'lever', 'HARTU', [['formosa', 'Formosa'], ['puerto-rico', 'Puerto Rico'], ['siberia', 'Siberia']]),
      field('t_a_direction', 'Norantz zabaldu?', 'switch', 'ZABALDU', [['himalaya-india', 'Himalaiara eta Indiara'], ['cuba-puerto-rico', 'Kubara eta Puerto Ricora'], ['libya-eritrea', 'Libiara eta Eritreara']]),
      field('t_a_china', 'Nora heldu?', 'lever', 'HELDU', [['cape-verde', 'Cabo Verdera'], ['china', 'Txinako lurraldeetara'], ['sahara', 'Saharara']]),
    ],
  },
  {
    id: 'b', name: 'Estatu Batuak', poster: 'philippines', mode: 'ship',
    summary: 'Estatu Batuek Filipinak eta Puerto Rico okupatu eta Kuba kontrolatu zuten. Testuingurua: 1898an Espainiaren aurkako gerra.',
    fields: [
      field('t_b_sender', 'Zein potentzia?', 'dial', 'MUNTATU', powers),
      field('t_b_occupation', 'Zer okupatu?', 'wheel', 'OKUPATU', [['siberia-india', 'Siberia eta India'], ['philippines-puerto-rico', 'Filipinak eta Puerto Rico'], ['formosa-korea', 'Formosa eta Korea']]),
      field('t_b_cuba', 'Zer egin Kuban?', 'buttons', '', [['annex', 'ANEXIONATU'], ['transfer', 'ERRUSIARI EMAN'], ['control', 'KONTROLATU']]),
      field('t_b_war', 'Zein testuinguru?', 'film', 'MUNTATU', [['war-1898', '1898an Espainiaren aurkako gerra'], ['berlin-1884', '1884an Berlingo Konferentzia'], ['fachoda-1898', '1898an Fachodako gatazka']]),
    ],
  },
  {
    id: 'c', name: 'Japonia', poster: 'japan', mode: 'ship',
    summary: 'Japoniak Txina eta Errusia izan zituen aurkari. Formosa eta Korea anexionatu zituen eta Mantxurian protektoratua sortu zuen.',
    fields: [
      field('t_c_sender', 'Zein potentzia?', 'dial', 'MUNTATU', powers),
      field('t_c_annex', 'Zer anexionatu?', 'lever', 'ANEXIONATU', [['angola-mozambique', 'Angola eta Mozambike'], ['formosa-korea', 'Formosa eta Korea'], ['philippines-puerto-rico', 'Filipinak eta Puerto Rico']]),
      field('t_c_manchuria', 'Zein protektoratu?', 'shield', 'AKTIBATU', [['cuba', 'Kuban protektoratua sortu'], ['siberia', 'Siberia hartu'], ['manchuria', 'Mantxurian protektoratua sortu']]),
      field('t_c_rivals', 'Zein aurkari?', 'beams', 'ARGIZTATU', [['china-russia', 'Txina eta Errusia'], ['spain-portugal', 'Espainia eta Portugal'], ['belgium-italy', 'Belgika eta Italia']]),
    ],
  },
];

// Teacher preview only. A student release must obtain results from an authorized server.
const previewKey = {
  t_a_sender: 'ru', t_a_siberia: 'siberia', t_a_direction: 'himalaya-india', t_a_china: 'china',
  t_b_sender: 'us', t_b_occupation: 'philippines-puerto-rico', t_b_cuba: 'control', t_b_war: 'war-1898',
  t_c_sender: 'jp', t_c_annex: 'formosa-korea', t_c_manchuria: 'manchuria', t_c_rivals: 'china-russia',
};

export function createCinema() {
  return { active: 'a', answers: {}, results: {}, previewed: {}, introsSeen: new Set(), filmsChecked: new Set(), completed: [] };
}

export function available(state, filmId) {
  const index = FILMS.findIndex(film => film.id === filmId);
  return index >= 0 && FILMS.slice(0, index).every(film => state.completed.includes(film.id));
}

export function selectFilm(state, filmId) {
  if (!available(state, filmId)) return false;
  state.active = filmId;
  return true;
}

export function markIntroSeen(state, filmId) {
  if (filmId === state.active) state.introsSeen.add(filmId);
}

export function currentField(state, film = FILMS.find(item => item.id === state.active)) {
  return film?.fields.find(({id}) => state.results[id] !== 'right') || null;
}

export function configure(state, fieldId, optionId) {
  const film = FILMS.find(item => item.id === state.active);
  const field = film?.fields.find(item => item.id === fieldId);
  if (!field?.options.some(([id]) => id === optionId) || state.answers[fieldId] === optionId ||
      !state.introsSeen.has(film.id) || state.completed.includes(film.id)) return false;
  if (currentField(state,film)?.id !== fieldId) return false;

  state.answers[fieldId] = optionId;
  delete state.results[fieldId];
  if (state.previewed) delete state.previewed[fieldId];
  return true;
}

export function previewSeen(state, fieldId) {
  return Boolean(state.answers[fieldId] && state.previewed?.[fieldId] === state.answers[fieldId]);
}
export function markPreviewSeen(state, fieldId, optionId) {
  const film = FILMS.find(item => item.id === state.active);
  if (!film?.fields.some(field => field.id === fieldId) || state.answers[fieldId] !== optionId || !state.introsSeen.has(film.id)) return false;
  (state.previewed ||= {})[fieldId] = optionId;
  return true;
}
export function readyToCheck(state, film, identityOnly = false) {
  if (!film || film.id !== state.active || !state.introsSeen.has(film.id)) return false;
  const field = currentField(state,film);
  return Boolean(field && (field.id === film.fields[0].id) === identityOnly && previewSeen(state,field.id));
}

export function checkIdentity(state, filmId = state.active) {
  if (filmId !== state.active || !state.introsSeen.has(filmId)) return false;
  const identity = FILMS.find(film => film.id === filmId)?.fields[0].id;
  if (!identity || currentField(state)?.id !== identity || !previewSeen(state,identity)) return false;
  const correct = state.answers[identity] === previewKey[identity];
  state.results[identity] = correct ? 'right' : 'wrong';
  return correct;
}

// Verify only the current decision; a wrong answer never unlocks the next one.
export function checkFilm(state, filmId = state.active) {
  if (filmId !== state.active || state.completed.includes(filmId)) return false;
  const film = FILMS.find(item => item.id === filmId);
  if (!film || !readyToCheck(state,film)) return false;
  const field = currentField(state,film);
  const correct = state.answers[field.id] === previewKey[field.id];
  state.results[field.id] = correct ? 'right' : 'wrong';
  state.filmsChecked.add(filmId);
  if (correct && !currentField(state,film)) state.completed.push(filmId);
  return correct;
}

export function filmProgress(state, film) {
  const fields = film.fields.map(({ id }) => id);
  const identity = fields[0];
  return {
    configured: fields.filter(id => state.answers[id]).length,
    right: fields.filter(id => state.results[id] === 'right').length,
    intro_seen: state.introsSeen.has(film.id),
    identity_answered: Object.hasOwn(state.answers,identity),
    identity_correct: state.results[identity] === 'right',
    film_checked: state.filmsChecked.has(film.id),
    film_complete: state.completed.includes(film.id),
  };
}

export const finished = state => state.completed.length === FILMS.length;
