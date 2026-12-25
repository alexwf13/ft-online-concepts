'use strict';
// Offline prototype. A verified bot URL is deliberately not inferred from its display name.
const BOT_URL = '';
const $ = selector => document.querySelector(selector);
const all = selector => [...document.querySelectorAll(selector)];
const icon = name => `<svg class="icon" aria-hidden="true"><use href="#${name}"/></svg>`;
const avatar = '<img alt="" width="40" height="40" class="avatar" src="assets/face.jpg">';
const animate = element => {
  element.classList.remove('fresh');
  void element.offsetWidth;
  element.classList.add('fresh');
};
const choose = (buttons, active) => buttons.forEach(button => button.setAttribute('aria-pressed', button === active));

// Keep navigation accessible without trapping scroll in the product demonstration.
const header = $('#header');
const menuButton = $('.menu-trigger');
function menu(open) {
  document.body.classList.toggle('menu-open', open);
  menuButton.setAttribute('aria-expanded', open);
  menuButton.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
  $('main').inert = open;
  $('footer').inert = open;
}
menuButton.addEventListener('click', () => menu(!document.body.classList.contains('menu-open')));
document.addEventListener('click', event => {
  if (!event.target.closest('.menu-trigger') && document.body.classList.contains('menu-open')) menu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && document.body.classList.contains('menu-open')) {
    menu(false);
    menuButton.focus();
  }
});
matchMedia('(max-width:800px)').addEventListener('change', () => menu(false));
const redrawHeader = () => header.classList.toggle('filled', scrollY > 20);
redrawHeader();
window.addEventListener('scroll', redrawHeader, {passive:true});

// Adapted from the author's separate pre-exercise messages; these are not live replies.
const scenarios = [
  { name: 'Главное движение', cue: $('#cue').textContent },
  { name: 'В рабочем темпе', cue: 'После плеч отдохни чуть дольше. Осталось два движения на ноги. Жми в рабочем темпе. Сильно не упирайся, но и в лёгкую прогулку не превращай.' }
];
const contexts = all('[data-context]');
contexts.forEach((button,i) => button.addEventListener('click', () => {
  if (button.getAttribute('aria-pressed') === 'true') return;
  choose(contexts, button);
  $('.press-photo').classList.toggle('alt', i === 1);
  $('#effort').textContent = scenarios[i].name;
  $('#cue').textContent = scenarios[i].cue;
  animate($('#cue'));
  animate($('#effort'));
}));

const answers = [
  $('#answer').textContent,
  'Допустим, в карточке стоит 8–12 повторений. Если уверенно делаешь 13 с хорошей техникой, попробуй вес чуть больше. Не получается и восьми чистых? На следующий подход возьми поменьше.',
  'В профиле можно отметить плечи, локти, поясницу или колени. Например, если отметишь плечи, бот исключит движения с высокой нагрузкой на них. Какие нагрузки тебе разрешены, обсуди с врачом.',
  'Тренируешься два-три раза в неделю уже два месяца, высыпаешься, добираешь белок, а результат стоит на месте? Напиши мне, помогу разобраться.'
];
const topics = all('[data-ask]');
topics.forEach((button,i) => button.addEventListener('click', () => {
  if (button.getAttribute('aria-pressed') === 'true') return;
  choose(topics, button);
  $('#answer').textContent = answers[i];
  animate($('#answer'));
}));

// This is a compact walkthrough of two illustrative paths, not a workout generator.
// No account, medical information, local storage, analytics or network calls.
const profiles = [
  { label:'Пол', options:[
    ['Мужской','В мужской программе чередуются грудь и бицепс, спина и трицепс, ноги и плечи.'],
    ['Женский','В женской программе больше внимания ягодицам и осанке. Посмотри порядок занятий.']
  ]},
  { label:'Возраст', options:[
    ['18–49 лет','Бот учитывает возраст при подборе упражнений вместе со стажем и ограничениями.'],
    ['До 18 лет','Из подбора исключаются упражнения с большой осевой нагрузкой на позвоночник.'],
    ['50 лет и старше','Для этой группы действует отдельный возрастной фильтр. Стаж тоже учитывается.']
  ]},
  { label:'Стаж', options:[
    ['Более 3 месяцев','С опытом выбор упражнений становится шире. Ориентир для веса — число чистых повторений.'],
    ['Без опыта','Сначала простые движения. Перед подходом можно свериться с видео, а после — с разбором ошибок.'],
    ['До 3 месяцев','Можно отметить, что ты уже знаком с залом, но пока осваиваешь технику.']
  ]},
  { label:'Травмы', options:[
    ['Нет травм','В этом примере нет дополнительных ограничений по плечам, локтям, коленям или пояснице.'],
    ['Плечи','В боте из подбора уйдут движения с высокой нагрузкой на плечи.']
  ]}
];
const defaults = () => ({stage:0, field:0, program:0, alternate:0, done:false, choices:[0,0,0,0]});
const programs = [
  {
    name:'Мужская', cycle:['Грудь и бицепс','Спина и трицепс','Ноги и плечи'],
    workouts:[
      {name:'Разведение гантелей лёжа', reps:'12–15', rest:'75–90 с',
       cue:'Финишируем с гантелями. Не гонись тут за весом, просто сделай чисто.',
       tip:'Разводи на вдохе, своди на выдохе. Не меняй угол в локтях во время движения.'},
      {name:'Отжимания от скамьи', reps:'15–20',
       cue:'Закончим грудные отжиманиями. Чем выше скамья, на которую ты опираешься, тем легче.',
       tip:'Следи за положением кистей относительно груди. Число повторений здесь ориентировочное.'}
    ]
  },
  {
    name:'Женская', cycle:['Ноги и ягодицы','Верх тела и ягодицы','Ноги, ягодицы и верх тела'],
    workouts:[
      {name:'Ягодичный мостик в тренажёре', reps:'15–17',
       cue:'Дальше сделаем ягодичный мостик. Если такого тренажёра нет, жми «Заменить».',
       tip:'Найди такое положение стоп, в котором хорошо чувствуешь работу ягодиц.'},
      {name:'Ягодичный мостик со штангой', reps:'15–17',
       cue:'Теперь отдельно поработаем над ягодицами. Подбери вес, с которым хорошо их чувствуешь.',
       tip:'Не пытайся увеличить амплитуду за счёт прогиба в пояснице.'}
    ]
  }
];
const state = defaults();
const steps = all('[data-step]');
const preview = $('#preview');
const next = (action, text, symbol='') => `<button class="preview-button next" data-action="${action}">${symbol ? icon(symbol) : ''}${text}</button>`;
function profileView() {
  return `<div class="message"><h3>Тренировочный профиль</h3><p>Меняй значения и смотри, как бот учитывает ответы.</p></div>
    <div class="sample-profile">${profiles.map(({label, options},i) => `<button class="choice" data-field="${i}" aria-pressed="${i === state.field}">${label}<strong>${options[state.choices[i]][0]}${icon('swap')}</strong></button>`).join('')}</div>
    <div class="helper" id="explain">${profiles[state.field].options[state.choices[state.field]][1]}</div>
    <div class="pre-actions">${next('plan','Пример плана')}</div>`;
}
function planView(program) {
  return `<div class="message"><h3>Порядок тренировок</h3><p>Сравни два цикла. Это примеры, а не персональный подбор.</p></div>
    <div class="programs" role="group" aria-label="Пример программы">${programs.map((p,i)=>`<button data-program="${i}" aria-pressed="${i===state.program}">${p.name}</button>`).join('')}</div>
    <div class="plan-rows">${program.cycle.map((day,i)=>`<div class="plan-row ${i===0?'active':''}">${icon(i===0?'weight':'list')}<div><span>Тренировка ${i+1}</span><b>${day}</b></div></div>`).join('')}</div>
    <div class="pre-actions">${next('exercise','Пример упражнения')}</div>`;
}
function exerciseView(program) {
  const ex = program.workouts[state.alternate];
  return `<div class="bubble">${avatar}<span>${ex.cue}</span></div>
   <div class="message">
     <span class="kicker">${program.cycle[0]} · ${state.alternate ? 'Замена' : 'Пример'}</span>
     <h3>${ex.name}</h3>
     <div class="mini-stats"><span><b>3</b>подхода</span><span><b>${ex.reps}</b>повторов</span>${ex.rest ? `<span><b>${ex.rest}</b>отдых</span>` : ''}</div>
     <p><b>Техника.</b> ${ex.tip}</p>
   </div>
   <div class="pre-actions"><button class="preview-button" data-action="swap">${icon('swap')}${state.alternate?'Вернуть упражнение':'Заменить'}</button>${next('done','Сделано','check')}</div>`;
}
function finishView(program) {
  return `<div class="message"><div class="check-circle">${icon('check')}</div>
    <h3>Упражнение отмечено</h3><p>В боте после последнего упражнения можно выбрать заминку. На этом пример заканчивается.</p></div>
    <div class="plan-row active">${icon('weight')}<div><span>Следующая тренировка</span><b>${program.cycle[1]}</b></div></div>
    <div class="pre-actions"><button class="preview-button" data-action="reset">Пройти ещё раз</button>${next('start','10 дней бесплатно','plane')}</div>`;
}
function showStage(stage, refocus = '') {
  state.stage=stage;
  choose(steps, steps[stage]);
  const program=programs[state.program];
  preview.innerHTML = stage===0 ? profileView() : stage===1 ? planView(program) : state.done ? finishView(program) : exerciseView(program);
  animate(preview);
  if (refocus && window.innerHeight < 745) {
    const device=$('#device');
    if(device.getBoundingClientRect().top < header.offsetHeight) device.scrollIntoView({block:'start'});
  }
  if(refocus){
    const target=preview.querySelector(refocus) || preview.querySelector('button');
    target?.focus({preventScroll:true});
  }
}
steps.forEach((btn,i) => btn.addEventListener('click', () => {
  state.done=false;
  showStage(i);
}));
preview.addEventListener('click', event => {
  const btn=event.target.closest('button');
  if(!btn) return;
  const {action,field,program}=btn.dataset;
  if(field !== undefined) {
    state.field=Number(field);
    choose(all('[data-field]'), btn);
    const options=profiles[state.field].options;
    const index=(state.choices[state.field]+1)%options.length;
    state.choices[state.field]=index;
    if(state.field===0){state.program=index;state.alternate=0;state.done=false}
    btn.querySelector('strong').innerHTML=options[index][0]+icon('swap');
    $('#explain').textContent=options[index][1];
    return animate($('#explain'));
  }
  if(program !== undefined) {
    state.program=Number(program);state.choices[0]=state.program;
    state.done=false;state.alternate=0;
    return showStage(1, `[data-program="${program}"]`);
  }
  switch(action){
    case 'plan': showStage(1,'[aria-pressed="true"]'); break;
    case 'exercise': state.done=false;showStage(2,'[data-action="swap"]');break;
    case 'swap': state.alternate=1-state.alternate;showStage(2,'[data-action="swap"]');break;
    case 'done': state.done=true;showStage(2,'[data-action="reset"]');break;
    case 'reset': resetPreview();showStage(0,'[data-field="0"]');break;
    case 'start': openTrial();break;
  }
});
function resetPreview() {
  Object.assign(state,defaults());
}
showStage(0);

// A live hand-off can be enabled with the approved bot URL; never use a placeholder link.
const trial = $('#trial');
function openTrial() {
  menu(false);
  $('#trial-body').innerHTML=`
    <span class="bot-badge"><svg aria-hidden="true"><use href="#mark"/></svg></span>
    <h2 id="trial-title">10 дней бесплатно</h2>
    <ol>
      <li><span>Открой FT online в Telegram и нажми «Старт».</span></li>
      <li><span>В разделе «Получить код доступа» выбери бесплатный пробный период.</span></li>
      <li><span>Заполни профиль и открой «Основную тренировку».</span></li>
    </ol>
    ${BOT_URL ?
      `<a href="${BOT_URL}" class="btn accent">${icon('plane')}Открыть в Telegram</a>` :
      `<p>Это прототип. Telegram не подключён. Можно пройти пример на сайте без регистрации и активации пробного периода.</p>
      <button class="btn accent" data-walk>Пройти пример на сайте</button>`}`;
  trial.showModal();
}
all('[data-start]').forEach(btn => btn.addEventListener('click', openTrial));
trial.addEventListener('click', event => {
  if(!event.target.closest('[data-walk]')) return;
  trial.close();
  resetPreview();
  showStage(0);
  steps[0].focus({preventScroll:true});
  const phone=$('.stage');
  if(matchMedia('(max-width:800px)').matches) {
    const top=phone.getBoundingClientRect().top + window.scrollY - header.offsetHeight - 8;
    window.scrollTo({top});
    preview.querySelector('button').focus({preventScroll:true});
  } else {
    $('#inside').scrollIntoView({block:'center'});
  }
});
$('[data-screen]').addEventListener('click',()=>$('#screen').showModal());
all('dialog').forEach(d => {
  d.querySelector('[data-close]').addEventListener('click',()=>d.close());
  d.addEventListener('click',event=>{
    if (event.target !== d) return;
    const rect=d.getBoundingClientRect();
    if(event.clientX<rect.left || event.clientX>rect.right || event.clientY<rect.top || event.clientY>rect.bottom) d.close();
  });
});
