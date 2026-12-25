'use strict';
const $ = (selector, root=document) => root.querySelector(selector);
const $$ = (selector, root=document) => [...root.querySelectorAll(selector)];
const setText = (selector, value) => $(selector).textContent = value;
const number = n => String(n).padStart(2, '0');
const motion = matchMedia('(prefers-reduced-motion: no-preference)');
function appear(el, cls='moving') {
  el.classList.remove(cls);
  if (!motion.matches) return;
  void el.offsetWidth;
  el.classList.add(cls);
}
function radio(group,key,choose){
  const btns=$$('button',$(group));
  function select(n) {
    btns.forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset[key])===n)));
    choose(n);
  }
  btns.forEach(b=>b.addEventListener('click',()=>select(Number(b.dataset[key]))));
  select(0);
  return select;
}
const sessions = [
 [
  { id:'curl',name:'Подъём гантелей на бицепс',tab:'Бицепс',reps:'8–12',rest:'90 с',
    cue:'Начнём с гантелей. Не помогай себе корпусом. Сегодня важно почувствовать, как работает бицепс.',
    hint:'Прижми локти к корпусу. Не раскачивайся, когда поднимаешь гантель.',
    steps:[['Стойка','Руки с гантелями вдоль тела. Плечи опущены, корпус неподвижен.'],['Подъём','Сгибай руки по очереди. Следи, чтобы локоть оставался у корпуса.'],['Возвращение','Плавно опускай гантель. Не бросай вес вниз.']]},
  { id:'seated',name:'«Молот» сидя',tab:'Молот',reps:'10–12',rest:'90 с',
    cue:'Сядь на скамью. Так проще не раскачиваться и сосредоточиться на движении руки.',
    hint:'Ладони обращены друг к другу. Сохраняй этот хват на протяжении движения.',
    steps:[['Положение','Сядь на скамью. Поставь стопы на пол, опусти руки с гантелями.'],['Хват','Ладони смотрят друг на друга. Не разворачивай кисть во время подъёма.'],['Контроль','Сгибай и разгибай руки без рывков. Держи локти рядом с корпусом.']]}
 ],
 [
  {id:'pec',name:'Сведения в «бабочке»',tab:'Бабочка',reps:'15–20',rest:'75–90 с',
    cue:'Бицепс сделали. Дальше работаем над грудью. Стартуем с «бабочки». Следи за темпом и за временем отдыха.',
    hint:'Своди руки на выдохе, разводи на вдохе. Не отрывай лопатки от спинки.',
    steps:[['Посадка','Отрегулируй сиденье. Рукояти на уровне груди. Таз и лопатки прижаты к спинке.'],['Сведение','Чуть согни руки в локтях. На выдохе сведи их перед собой без рывка.'],['Возврат','На вдохе плавно разведи руки. Сохраняй положение корпуса.']]},
  {id:'fly',name:'Разведение гантелей лёжа',tab:'Разведение',reps:'12–15',rest:'75–90 с',
    cue:'Бицепс сделали. Теперь грудные. Если «бабочка» занята, возьми гантели и найди свободную скамью.',
    hint:'Сохраняй небольшой сгиб в локтях. Разводи на вдохе, своди на выдохе.',
    steps:[['Положение','Ляг на ровную скамью. Гантели над грудью, руки слегка согнуты.'],['Разведение','На вдохе разведи руки в стороны, не меняя угол в локтях.'],['Сведение','На выдохе верни гантели над грудью. Двигайся плавно, без рывков.']]}
 ],
 [
  {id:'press',name:'Жим сидя в тренажёре',tab:'Жим сидя',reps:'8–12',rest:'90 с',
    cue:'Последним номером сделаем жим сидя на грудные. Старайся выжимать вес именно грудными, а не плечами.',
    hint:'Держи лопатки у спинки, не поднимай плечи к ушам.',
    steps:[['Настройка','Проверь высоту сиденья. Стопы на полу, рукояти на уровне груди.'],['Жим','На выдохе плавно выжми рукояти перед собой. Не поднимай плечи.'],['Возврат','На вдохе верни рукояти в исходное положение. Сохраняй контроль над движением.']]},
  {id:'bench',name:'Жим гантелей лёжа',tab:'Жим лёжа',reps:'8–12',rest:'90 с',
    cue:'Закончим жимом с гантелями. После сведений грудные уже поработали. Теперь следи за тем, чтобы обе руки двигались одинаково.',
    hint:'Опирайся стопами на пол. Держи кисти над локтями.',
    steps:[['Опора','Лопатки на скамье, обе стопы на полу. Гантели по бокам от груди.'],['Движение','Плавно выжми гантели вверх. Следи, чтобы руки двигались симметрично.'],['Возвращение','На вдохе контролируй опускание гантелей, не своди плечи вперёд.']]}
 ]
];
const work={current:0,alternate:[0,0,0],done:[false,false,false],profile:null};
function changed(n){return work.alternate[n] !== (n===0 && work.profile ? work.profile.start : 0)}
function selected(n=work.current){return sessions[n][work.alternate[n]]}
const checkMark='<svg aria-hidden="true"><use href="#check"/></svg>';
function showExercise(announce='', keepFinished=false){
  const i=work.current, item=selected(), finished=keepFinished&&work.done.every(Boolean);
  $('#task').hidden=finished;$('#finish').hidden=!finished;$('#swap').hidden=finished;
  setText('#done span', finished?'Пройти ещё раз':work.done[i]?'К следующему':'Сделано');
  $('#done use').setAttribute('href',finished?'#repeat':'#check');
  setText('#swap span',changed(i)?'Вернуть':'Заменить');
  setText('#work-num',finished?'Готово':number(i+1)+' / 03');
  setText('#exercise-name',item.name);
  setText('#cue',work.profile && i===0 && !work.alternate[0]?work.profile.cue:item.cue);
  const photo=$('#exercise-photo');
  photo.src='assets/'+item.id+'.jpg';
  photo.alt=item.name;
  setText('#sets','3');setText('#reps',item.reps);setText('#rest',item.rest);setText('#hint',item.hint);
  $$('.segments i').forEach((s,n)=>s.classList.toggle('seen',work.done[n]||i===n));
  $$('#moves button').forEach((b,n)=>{
    b.innerHTML=(work.done[n]?checkMark:'')+'<span>'+selected(n).tab+'</span>';
    b.setAttribute('aria-pressed',String(n===i&&!finished));
    b.setAttribute('aria-label',selected(n).name+(work.done[n]?', выполнено':''));
  });
  setText('#work-status',announce);
  appear(photo,'swap-photo');appear(finished?$('#finish'):$('#task'));
}
function restart(){
  work.current=0;work.alternate=[0,0,0];work.done=[false,false,false];
  if(work.profile)work.alternate[0]=work.profile.start;
  showExercise();
}
sessions.forEach((list,n)=>{
  let b=document.createElement('button');
  b.addEventListener('click',()=>{work.current=n;showExercise()});
  $('#moves').append(b);
});
$('#swap').onclick=()=>{
  let i=work.current;
  work.alternate[i]=1-work.alternate[i];work.done[i]=false;
  showExercise(changed(i)?'Замена: '+selected().name:'Исходное упражнение возвращено');
};
$('#done').onclick=()=>{
  if(!$('#finish').hidden){restart();recenter();return}
  const i=work.current;
  work.done[i]=true;
  if(work.done.every(Boolean)){
    showExercise('',true);
    $('#finish h3').focus({preventScroll:true});
  } else {
    let n=(i+1)%3;
    while(work.done[n]) n=(n+1)%3;
    work.current=n;showExercise();
  }
  recenter();
};
function recenter(){
  const el=$('#playground');
  if(el.getBoundingClientRect().top < -65)el.scrollIntoView({block:'start'});
}
showExercise();

const contexts=[
 ['Начинаем работу над грудью','«Бицепс сделали, дальше 4 движения на грудные. Стартуем с бабочки».'],
 ['Второе упражнение на грудь','«Это изоляция, которая хорошо доработает грудную мышцу. После жимов самое то».'],
 ['Заканчиваем занятие','«Закончим тренировку сведениями на бабочке. Наша задача — прочувствовать каждое повторение».']
];
radio('#contexts-tabs','scene',n=>{
  setText('#order',contexts[n][0]);setText('#phrase',contexts[n][1]);appear($('.stage-notes'));
});
const profiles=[
 ['Не гонимся за старым весом','Даже если раньше ты много занимался, после перерыва нагрузку снизим. Начнём со знакомых движений и посмотрим, сколько повторений получается без потери техники.'],
 ['Начнём с базовых движений','Перед первым подходом покажу, как сесть в тренажёр и куда вести руки. В карточке останутся подсказки по дыханию, повторам и отдыху.'],
 ['Учтём ограничения','Отметь в профиле, какие зоны нужно беречь. Это повлияет и на основной план, и на замены. Если сейчас что-то болит, сначала обсуди нагрузку с врачом.'],
 ['Смотрим не только на вес','С теми же гантелями ты делал восемь чистых повторений, а теперь одиннадцать? Это тоже прогресс. Если и он остановился, напиши мне, разберёмся вместе.']
];
radio('.situations','sit',n=>{
  setText('#reply h3',profiles[n][0]);setText('#reply p',profiles[n][1]);appear($('#reply'));
  if(navigator.userActivation?.isActive&&matchMedia('(max-width:740px)').matches&&$('.reply').getBoundingClientRect().top>innerHeight-150)
    $('.reply').scrollIntoView({block:'center'});
});
const progression=[
 'Восемь чистых повторений. Это нижняя граница диапазона. В следующий раз есть к чему стремиться с тем же весом.',
 'Вес тот же, а чистых повторений уже на три больше. Это прогресс, даже если цифра на гантели не изменилась.',
 'Тринадцать раз без потери техники. Верхняя граница пройдена. В этом примере пора немного увеличить рабочий вес.'
];
radio('.weights','day',n=>{setText('#growth',progression[n]);appear($('#growth'))});

const head=$('.head'),menu=$('.menu');
function setMenu(open){
  head.classList.toggle('open',open);
  menu.setAttribute('aria-expanded',String(open));
  menu.setAttribute('aria-label',open?'Закрыть меню':'Открыть меню');
  $('use',menu).setAttribute('href',open?'#close':'#bolt');
}
menu.onclick=()=>setMenu(!head.classList.contains('open'));
document.addEventListener('click',e=>{if(!menu.contains(e.target)&&head.classList.contains('open'))setMenu(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&head.classList.contains('open')){setMenu(false);menu.focus()}});
const mobileBar=$('#mobile-bar');
function sticky(){
 const show=$('#top').getBoundingClientRect().bottom<0&&$('#price').getBoundingClientRect().top>innerHeight-60;
 mobileBar.classList.toggle('shown',show);
}
window.addEventListener('scroll',sticky,{passive:true});
window.addEventListener('resize',sticky);
sticky();
const story=$('#story'),trial=$('#trial');
function openModal(dialog){
 setMenu(false);
 dialog.showModal();document.body.classList.add('locked');
}
for(let dialog of [trial,story]){
 $('.x',dialog).onclick=()=>dialog.close();
 dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});
 dialog.addEventListener('close',()=>{
   if(!document.querySelector('dialog[open]'))document.body.classList.remove('locked');
   if(dialog===story)pauseStory();
 });
}
const overview=[
 ['detail','Настройка','Расскажи о себе','Бот спросит о твоём опыте, целях и ограничениях. По ответам соберёт занятие для зала.'],
 ['curl','План тренировки','Начнём с бицепса','Первое упражнение под рукой. Ты видишь, сколько сделать подходов, сколько повторений и когда отдохнуть.'],
 ['pec','Комментарий Александра','«Бицепс сделали»','«Дальше 4 движения на грудные. Стартуем с бабочки». К каждому движению есть подсказка именно для этого занятия.'],
 ['alexander','Личный разбор','А если прогресс встал?','Напиши Сане. Он поможет разобраться, что поменять в тренировках, питании или восстановлении.']
];
let frames=[],seconds=0,duration=0,run=false,phase=-1,clockStart=0,frameId=0;
let seek=$('.player input'),toggle=$('.toggle');
function timer(t){return number(Math.floor(t/60))+':'+number(Math.floor(t%60))}
function showFrame(){
 let i=Math.min(frames.length-1,Math.floor(seconds*frames.length/duration));
 if(phase!==i){
   phase=i;
   $$('.story-shot').forEach(img=>img.classList.toggle('current',Number(img.dataset.slide)===i));
   $$('.chapters button').forEach((b,n)=>b.setAttribute('aria-pressed',String(n===i)));
   const [file,label,h,p]=frames[i];
   setText('.story-caption .kicker',label);setText('.story-caption h3',h);setText('.story-caption p',p);
   appear($('.story-caption'));
 }
 seek.value=seconds;
 setText('.elapsed',timer(seconds)+' / '+timer(duration));
}
function pauseStory(){
  run=false;cancelAnimationFrame(frameId);
  toggle.setAttribute('aria-label',seconds>=duration?'Повторить':'Продолжить');
  $('use',toggle).setAttribute('href',seconds>=duration?'#repeat':'#play');
}
function tick(){
 if(!run)return;
 seconds=Math.min(duration,(performance.now()-clockStart)/1000);
 showFrame();
 if(seconds>=duration) pauseStory();else frameId=requestAnimationFrame(tick);
}
function playStory(){
 if(seconds>=duration)seconds=0;
 clockStart=performance.now()-seconds*1000;run=true;
 toggle.setAttribute('aria-label','Пауза');$('use',toggle).setAttribute('href','#pause');
 tick();
}
function showStory(items,len){
 pauseStory();frames=items;seconds=0;phase=-1;duration=len;seek.max=duration;
 const track=$('.story-track');
 const chapters=$('.chapters');
 chapters.replaceChildren();
 items.forEach((entry,i)=>{
   const ch=document.createElement('button');
   ch.setAttribute('aria-label','Кадр '+(i+1)+': '+entry[2]);
   ch.onclick=()=>{
     seconds=i*duration/items.length;
     clockStart=performance.now()-seconds*1000;
     showFrame();if(!run)pauseStory();
   };
   chapters.append(ch);
 });
 track.innerHTML=items.map(([img],n)=>'<img class="story-shot" data-slide="'+n+'" alt="" src="assets/'+img+'.jpg">').join('');
 showFrame();openModal(story);playStory();
}
toggle.onclick=()=>run?pauseStory():playStory();
seek.oninput=()=>{seconds=Number(seek.value);clockStart=performance.now()-seconds*1000;showFrame();if(!run)pauseStory()};
story.addEventListener('keydown',e=>{if(e.code==='Space'&&e.target!==seek&&e.target!==toggle&&!e.target.matches('.x')){e.preventDefault();toggle.click()}});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&story.open)pauseStory()});
$('[data-tour]').onclick=()=>showStory(overview,24);
$('#tech').onclick=()=>{
 const item=selected();
 showStory(item.steps.map(([name,txt],i)=>[item.id,'Техника · '+(i+1)+' / 3',name,txt]),15)
};

let trialStep=0,choices=[-1,-1];
const steps=[
 {title:'Как давно ты в зале?',list:['Только начинаю','Возвращаюсь после перерыва','Тренируюсь регулярно']},
 {title:'Что для тебя важно?',list:['Набрать мышечную массу','Снизить вес','Поддерживать форму']}
];
const loadAdvice=[
 'Начнём с базовых движений. Перед подходом посмотри разбор техники и подсказку к упражнению.',
 'После перерыва снизим нагрузку. Первое время сосредоточимся на технике, а не на прежних весах.',
 'Проследим за рабочими весами и чистыми повторениями. Так видно прогресс даже с теми же гантелями.'
];
const goalAdvice=[
 'В гиде по питанию есть примеры меню для набора массы.',
 'В гиде по питанию найдёшь примеры меню для снижения веса.',
 'В профиле можно отметить любимые движения и заменить те, что не подходят.'
];
function trialPage(){
 const container=$('#trial-content');
 container.replaceChildren();
 $('#trial-back').hidden=trialStep===0;
 if(trialStep<2){
   setText('#trial-label','Знакомство · '+(trialStep+1)+' из 2');
   setText('#trial-heading',steps[trialStep].title);
   steps[trialStep].list.forEach((name,i)=>{
     let b=document.createElement('button');b.className='btn plain'+(choices[trialStep]===i?' chosen':'');b.textContent=name;
     b.onclick=()=>{choices[trialStep]=i;trialStep++;trialPage()};
     container.append(b);
   });
 } else {
   setText('#trial-label','Пример профиля');
   setText('#trial-heading',steps[1].list[choices[1]]);
   let p=document.createElement('p');p.className='trial-result';p.textContent=loadAdvice[choices[0]]+' '+goalAdvice[choices[1]];
   let b=document.createElement('button');b.className='btn hot';b.textContent='Пройти пример тренировки';
   b.onclick=()=>{
     work.profile={start:choices[0]===0?1:0,cue:[
       'Начнём с гантелей. Перед первым подходом разберись с движением, не торопись.',
       'После перерыва начнём с гантелей полегче. Посмотри, сколько повторений получится без раскачки.',
       'Начнём с гантелей. Вспомни, сколько повторений получилось в прошлый раз. Сегодня считаем только чистые.'
     ][choices[0]]};
     setText('#selection span','Пример · '+steps[0].list[choices[0]]+' · '+steps[1].list[choices[1]]);
     $('#selection').hidden=false;
     trial.close();restart();$('#training').scrollIntoView({block:'start'});
   };
   container.append(p,b);
 }
 if(trial.open)$('#trial-heading').focus({preventScroll:true});
}
$('#trial-back').onclick=()=>{if(trialStep>0)trialStep--;trialPage()};
$$('[data-trial]').forEach(b=>b.addEventListener('click',()=>{
 trialStep=0;trialPage();openModal(trial);
}));
