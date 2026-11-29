import test from 'node:test';
import assert from 'node:assert/strict';
import * as M from '../js/m3-cinema.mjs';
import {finalStory, intros, preview, stories} from '../js/m3-cinema-animation.mjs';
import {itineraryState} from '../js/m3-itinerary.mjs';

const key = {
  t_a_sender: 'ru', t_a_siberia: 'siberia', t_a_direction: 'himalaya-india', t_a_china: 'china',
  t_b_sender: 'us', t_b_occupation: 'philippines-puerto-rico', t_b_cuba: 'control', t_b_war: 'war-1898',
  t_c_sender: 'jp', t_c_annex: 'formosa-korea', t_c_manchuria: 'manchuria', t_c_rivals: 'china-russia',
};

test('the twelve decisions require verification and unlock their films in order', () => {
  const cinema = M.createCinema();
  assert.deepEqual(M.FILMS.flatMap(({fields}) => fields.map(({id}) => id)),Object.keys(key));
  assert.equal(M.selectFilm(cinema,'b'),false);
  assert.equal(M.selectFilm(cinema,'c'),false);
  assert.equal(M.configure(cinema,'t_b_cuba','control'),false);
  for (const film of M.FILMS) {
    const [identity,...decisions] = film.fields;
    const progress = () => M.filmProgress(cinema,film);
    assert.equal(M.selectFilm(cinema,film.id),true);
    assert.equal(progress().intro_seen,false);
    assert.equal(M.configure(cinema,identity.id,key[identity.id]),false);
    M.markIntroSeen(cinema,film.id);
    assert.equal(progress().intro_seen,true);
    assert.equal(M.checkIdentity(cinema),false);
    assert.equal(M.checkFilm(cinema),false);
    assert.equal(M.configure(cinema,decisions[0].id,key[decisions[0].id]),false);
    const wrongIdentity = identity.options.find(([option]) => option !== key[identity.id])[0];
    assert.equal(M.configure(cinema,identity.id,wrongIdentity),true);
    assert.equal(progress().identity_answered,true);
    assert.equal(M.checkIdentity(cinema,film.id),false);
    assert.equal(cinema.results[identity.id],undefined);
    M.markPreviewSeen(cinema,identity.id,wrongIdentity);
    assert.equal(M.checkIdentity(cinema,film.id),false);
    assert.equal(progress().identity_correct,false);
    assert.equal(M.configure(cinema,decisions[0].id,key[decisions[0].id]),false);
    assert.equal(cinema.results[decisions[0].id],undefined);
    assert.equal(M.configure(cinema,identity.id,key[identity.id]),true);
    assert.equal(M.checkIdentity(cinema,film.id),false);
    M.markPreviewSeen(cinema,identity.id,key[identity.id]);
    assert.equal(M.checkIdentity(cinema,film.id,true),true);
    assert.equal(progress().identity_correct,true);
    assert.equal(progress().film_checked,false);
    assert.equal(progress().film_complete,false);
    assert.equal(M.configure(cinema,identity.id,wrongIdentity),false);

    for (const [index,{id,options}] of decisions.entries()) {
      const next = decisions[index+1];
      const wrong = options.find(([option])=>option!==key[id])[0];
      assert.equal(M.currentField(cinema,film).id,id);
      if (next) assert.equal(M.configure(cinema,next.id,key[next.id]),false);
      assert.equal(M.configure(cinema,id,wrong),true);
      assert.equal(M.checkFilm(cinema,film.id),false);
      assert.equal(M.markPreviewSeen(cinema,id,wrong),true);
      assert.equal(M.checkFilm(cinema,film.id),false);
      assert.equal(cinema.results[id],'wrong');
      if (next) assert.equal(M.configure(cinema,next.id,key[next.id]),false);
      assert.equal(M.configure(cinema,id,key[id]),true);
      assert.equal(M.previewSeen(cinema,id),false);
      assert.equal(M.checkFilm(cinema,film.id),false);
      assert.equal(M.markPreviewSeen(cinema,id,key[id]),true);
      assert.equal(M.checkFilm(cinema,film.id,true),true);
      assert.equal(M.configure(cinema,id,wrong),false);
      assert.equal(M.checkFilm(cinema,film.id),false);
    }
    assert.deepEqual(progress(),{
      configured:4,right:4,intro_seen:true,identity_answered:true,identity_correct:true,
      film_checked:true,film_complete:true,
    });
  }
  assert.equal(M.finished(cinema),true);
  assert.equal(M.selectFilm(cinema,'a'),true);
  assert.equal(M.finished(cinema),true);
});

test('introductory clips are short, visual and give the prescribed clues without naming a film’s power', () => {
  assert.deepEqual(Object.values(intros).map(({clue}) => clue),[
    'Nire inperioa Asiako kontinentean barrena hedatu zen, batez ere lurrez.',
    'Nire hedapena Karibera eta Ozeano Barera iritsi zen.',
    'Asiako ekialdeko uharteetatik abiatu zen nire hedapena.',
  ]);
  assert.deepEqual(intros.a.frames.map(frame => frame.mode),['train']);
  assert.deepEqual(intros.b.frames.map(frame => frame.art),['cuba','philippines']);
  assert.deepEqual(intros.c.frames.map(frame => frame.art),['japan','formosa']);
  for (const {clue,frames} of Object.values(intros)) {
    const duration = frames.reduce((total,frame) => total + frame.duration,0);
    assert.ok(duration >= 5000 && duration <= 8000);
    assert.ok(frames.every(frame => frame.title === '' && frame.clue === clue));
  }
});

test('verified historical scenes distinguish direction, occupation, control, annexation and protectorate', () => {
  assert.deepEqual(stories.a.map(({effect}) => effect),['take','direction','arrive']);
  assert.deepEqual(stories.b.filter(({effect}) => effect === 'occupy').map(({art}) => art),['philippines','puerto-rico']);
  assert.equal(stories.b.find(({art}) => art === 'cuba').effect,'control');
  assert.deepEqual(stories.c.filter(({effect}) => effect === 'annex').map(({art}) => art),['formosa','korea']);
  assert.equal(stories.c.find(({art}) => art === 'manchuria').effect,'protect');
  const cuba = M.FILMS[1].fields[2];
  assert.equal(preview(cuba,'annex','ANEXIONATU')[0].effect,'');
  assert.equal(preview(cuba,'control','KONTROLATU')[0].effect,'control');
  const length = finalStory.reduce((sum,{duration}) => sum + duration,0);
  assert.ok(length >= 20000 && length <= 30000);
});

test('only the teacher preview can use exercise five and exercise six remains pending', () => {
  const get = (teacher, options) => itineraryState(5,false,false,teacher,options);
  assert.equal(get(false,{cinemaPreview:true}).rooms[4].available,false);
  assert.equal(get(true,{}).rooms[4].available,false);
  assert.equal(get(true,{cinemaPreview:true}).rooms[4].available,true);
  assert.equal(get(true,{cinemaPreview:true}).count,0);
  const finished = get(true,{cinemaPreview:true,cinemaDone:true});
  assert.equal(finished.count,1);
  assert.equal(finished.rooms[5].available,false);
  assert.equal(finished.rooms[5].complete,false);
});

test('preview scenery follows selected destinations and uses mapped alternatives', () => {
  const fields = new Map(M.FILMS.flatMap(film => film.fields.map(field => [field.id,field])));
  const take = (id,option) => preview(fields.get(id),option,'Aukera');
  assert.deepEqual(take('t_a_siberia','formosa').map(frame => frame.art),['formosa']);
  assert.deepEqual(take('t_a_china','cape-verde').map(frame=>frame.art),['cape-verde']);
  assert.deepEqual(take('t_b_occupation','philippines-puerto-rico').map(frame => frame.art),['philippines','puerto-rico']);
  assert.deepEqual(take('t_b_occupation','siberia-india').map(frame=>frame.art),['siberia','india']);
  assert.deepEqual(take('t_c_annex','formosa-korea').map(frame => frame.art),['formosa','korea']);
  assert.equal(take('t_c_manchuria','cuba')[0].art,'cuba');
  assert.equal(take('t_c_manchuria','siberia')[0].effect,'');
  assert.deepEqual(take('t_c_rivals','spain-portugal').map(frame=>frame.art),['spain','portugal']);
});

test('all twelve decision headings are explicit questions and verified scenes distinguish expansion from conquest',()=>{assert.ok(M.FILMS.every(f=>f.fields.every(q=>q.title.endsWith('?'))));assert.match(JSON.stringify(stories.a),/ez Indiaren konkista/);assert.match(JSON.stringify(stories.b),/ez anexioa/);assert.match(JSON.stringify(stories.c),/Ez da anexio zuzena/);});

 test('HARTU alternatives show the chosen landscape without any evaluative overlay',()=>{
 const field=M.FILMS[0].fields[1];
 for(const [id,label] of field.options){const [frame]=preview(field,id,label);assert.equal(frame.art,id);assert.equal(frame.title,label);assert.equal(frame.note,'HARTU');assert.equal(frame.effect,'');}
 assert.equal(stories.a[0].effect,'take');
 });

test('all 36 draft alternatives have illustrated scenes and no map fallback',()=>{for(const film of M.FILMS)for(const field of film.fields)for(const [id,label] of field.options){const frames=preview(field,id,label);assert.ok(frames.length);assert.ok(frames.every(f=>f.art&&f.mode!=='map'),field.id+': '+id);}});

 test('power choices are geographic photographs rather than flag symbols',()=>{for(const film of M.FILMS)for(const [id,label] of film.fields[0].options){const frame=preview(film.fields[0],id,label)[0];assert.equal(frame.art,id);assert.equal(frame.mode,'land');}});

 test('rival choices project landscapes instead of flags',()=>{const field=M.FILMS[2].fields[3];for(const [id,label] of field.options)assert.ok(preview(field,id,label).every(frame=>frame.mode==='land'));});

test('a completed viewing is insufficient without an affirmative verdict',()=>{const s=M.createCinema();M.markIntroSeen(s,'a');const f=M.FILMS[0].fields[0];M.configure(s,f.id,f.options[0][0]);M.markPreviewSeen(s,f.id,f.options[0][0]);assert.equal(M.checkIdentity(s,'a'),false);assert.equal(M.currentField(s).id,f.id);});
