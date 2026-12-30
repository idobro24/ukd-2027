(()=>{'use strict';
const {people,quiz,romaQuiz}=window.UKD;
const $=id=>document.getElementById(id),detail=$('detail'),roster=$('people'),preview=$('preview');
const el=(tag,text,cls)=>{const n=document.createElement(tag);if(text!==null&&text!==undefined)n.textContent=text;if(cls)n.className=cls;return n};
const btn=(text,fn,cls='btn')=>{const b=el('button',text,cls);b.type='button';b.addEventListener('click',fn);return b};
const path=i=>'memes/'+String(i).padStart(2,'0')+'.jpg';
let current=null,step=0,guess=null,picks=new Set(),qs=[],answers=[],currentQ=0,selection=null,previewNo=null;
let opened=new Set();try{opened=new Set(JSON.parse(localStorage.getItem('ukd-opened')||'[]'))}catch{}
const titles=['Угадай мем','QA-аттестация','Номинация','Личное письмо'];
const scroll=()=>{detail.focus({preventScroll:true});detail.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'})};
function updateRoster(){ $('openedCount').textContent=opened.size+' / '+people.length+' открыто';roster.querySelectorAll('button').forEach(b=>{b.setAttribute('aria-pressed',String(current?.id===b.dataset.id));b.querySelector('small').textContent=(opened.has(b.dataset.id)?'✓ ':'')+people.find(x=>x.id===b.dataset.id).role}) }
for(const p of people){const b=btn('',()=>start(p),'person');b.dataset.id=p.id;b.append(el('span',p.icon,'icon'),el('b',p.name),el('small',p.role));roster.append(b)}updateRoster();
function start(p){current=p;step=0;guess=null;picks=new Set();qs=p.id==='roma'?romaQuiz:quiz;answers=[];currentQ=0;selection=null;detail.hidden=false;updateRoster();render();scroll()}
function advance(n){step=n;render();scroll()}
function render(){detail.className='panel';detail.replaceChildren();const steps=el('div',null,'steps');titles.forEach((t,i)=>steps.append(el('span',(i+1)+'. '+t,i===step?'current':'')));detail.append(steps);
 if(step===0)memes();if(step===1)questions();if(step===2)award();if(step===3)letter();
}
function memes(){const need=current.memes.length;
 detail.append(el('h2',current.short+', какие мемы про тебя?'),el('p','В коллекции спрятано несколько мемов, которые я выбрала специально для тебя. Выбери '+need+' шт. Нажми на изображение, чтобы рассмотреть его крупнее.'));
 const wrap=el('div',null,'memes');
 const tally=el('strong','Выбрано: '+picks.size+' из '+need);
 const check=btn('Проверить',()=>{if(picks.size!==need)return;guess=[...picks];render();scroll()});
 check.disabled=picks.size!==need;
 function refresh(){tally.textContent='Выбрано: '+picks.size+' из '+need;check.disabled=picks.size!==need;wrap.querySelectorAll('.meme').forEach(card=>{const id=Number(card.dataset.no),sel=picks.has(id),b=card.querySelector('.pick');card.classList.toggle('selected',sel);if(b){b.textContent=sel?'✓ Выбрано':'Выбрать';b.setAttribute('aria-pressed',String(sel));b.disabled=!sel&&picks.size>=need;}})}
 function toggle(i){if(guess!==null)return;if(picks.has(i))picks.delete(i);else if(picks.size<need)picks.add(i);refresh()}
 for(let i=1;i<=38;i++){const card=el('div',null,'meme');card.dataset.no=i;card.style.setProperty('--tilt',((i%5)-2)*.45+'deg');const im=el('img');im.src=path(i);im.alt='Мем №'+i;im.loading='lazy';const zoom=btn('',()=>showPreview(i,toggle),'zoom');zoom.setAttribute('aria-label','Увеличить мем '+i);zoom.append(im);card.append(zoom);const row=el('div',null,'meme-meta');row.append(el('small','№'+String(i).padStart(2,'0')));if(guess===null)row.append(btn('Выбрать',()=>toggle(i),'pick'));else{if(current.memes.includes(i))card.classList.add('good');else if(guess.includes(i))card.classList.add('wrong')}card.append(row);wrap.append(card)}
 if(guess!==null){const hits=guess.filter(i=>current.memes.includes(i)).length;const r=el('div',null,'result');r.append(el('h3',hits===need?'Идеальное попадание! 😆':'Совпало '+hits+' из '+need+' 😆'),el('p',current.why));const pics=el('div',null,'reveal-pics');for(const i of current.memes){const im=el('img');im.src=path(i);im.alt='Твой мем №'+i;pics.append(im)}r.append(pics,btn('Перейти к QA-аттестации',()=>advance(1)));detail.append(r);const d=el('details');d.append(el('summary','Посмотреть всю коллекцию ещё раз'),wrap);detail.append(d)}else{const controls=el('div',null,'selection-controls');controls.append(tally,check);detail.append(controls,wrap);refresh()}
}
function showPreview(i,toggle){previewNo=i;$('previewImage').src=path(i);$('previewImage').alt='Мем №'+i;$('previewCaption').textContent='Мем №'+i;const b=$('pickPreview');b.hidden=guess!==null;b.textContent=picks.has(i)?'Убрать из выбранных':'Выбрать этот мем';b.disabled=!picks.has(i)&&picks.size>=current.memes.length;b.onclick=()=>{toggle(i);preview.close()};preview.showModal();preview.focus({preventScroll:true})}
$('closePreview').onclick=()=>preview.close();
preview.addEventListener('click',e=>{if(e.target===preview)preview.close()});
// Prevent inadvertent copying, long-press text selection and double-tap zoom.
for(const event of ['selectstart','copy','cut','contextmenu','dragstart','dblclick'])document.addEventListener(event,e=>{if(e.cancelable)e.preventDefault()});
let recentTap=null,multiTouch=false;
document.addEventListener('touchstart',e=>{multiTouch=e.touches.length>1;if(multiTouch)recentTap=null},{passive:true});
document.addEventListener('touchend',e=>{
 if(multiTouch||e.touches.length||e.changedTouches.length!==1){recentTap=null;return}
 const t=e.changedTouches[0],now=performance.now();
 if(recentTap&&now-recentTap.time<320&&Math.hypot(t.clientX-recentTap.x,t.clientY-recentTap.y)<24&&e.cancelable&&!e.target.closest('button')){e.preventDefault();recentTap=null}
 else recentTap={time:now,x:t.clientX,y:t.clientY};
},{passive:false});

function retryMentor(){answers=answers.slice(0,qs.length-1);currentQ=qs.length-1;selection=null;advance(1)}
function questions(){detail.append(el('p',current.id==='roma'?'СПЕЦРЕЖИМ · QA ПОСЛЕ УХОДА НАСТАВНИЦЫ':'КАКОЙ ИЗ ТЕБЯ ТЕСТИРОВЩИК?','label'),el('h2',currentQ+1+' / '+qs.length),el('h3',qs[currentQ].q));const wrap=el('div',null,'questions');
 if(qs[currentQ].mentor){
  const q=qs[currentQ];let wrongTested=false,answered=false;
  q.a.forEach((a,i)=>{const b=btn(a,()=>{
    if(i!==q.correct){wrongTested=true;b.remove();return;}
    if(answered)return;answered=true;answers.push(i);b.setAttribute('aria-pressed','true');
    const feedback=el('div',null,'result');feedback.setAttribute('role','status');
    feedback.append(el('h3',wrongTested?'Негативный кейс проверен. Наставница одобряет 😁':'ну Ром, а другие имена протыкать?! Bad case где?😁'));
    const actions=el('div',null,'actions');actions.append(btn('Перепройти вопрос',retryMentor,'secondary'),btn('Завершить аттестацию',()=>{currentQ++;advance(2)}));feedback.append(actions);
    detail.append(feedback);feedback.scrollIntoView({block:'nearest',behavior:'smooth'});
  },'choice');wrap.append(b)});detail.append(wrap);return;
 }
 qs[currentQ].a.forEach((a,i)=>{const b=btn(String.fromCharCode(1040+i)+'. '+a,()=>{selection=i;wrap.querySelectorAll('button').forEach((b,j)=>b.setAttribute('aria-pressed',String(j===i)));next.disabled=false},'choice');b.setAttribute('aria-pressed','false');wrap.append(b)});detail.append(wrap);
 const next=btn(currentQ===qs.length-1?'Получить квалификацию':'Следующий вопрос',()=>{if(selection===null)return;answers.push(selection);currentQ++;selection=null;if(currentQ>=qs.length)advance(2);else{render();scroll()}});next.disabled=true;detail.append(next)
}
function qualification(){if(current.id==='roma')return 'Проект передан. Наставница гордится. Выгорание не прошло приёмку.';const a=[0,0,0];answers.forEach(i=>a[i]++);const top=a.indexOf(Math.max(...a));return ['Главный специалист по невоспроизводимым чудесам','Senior по душноте','QA-мистик: прод пережил ещё один день'][top]}
function award(){detail.append(el('p','ТЕСТ ПРОЙДЕН · РЕЗУЛЬТАТ НЕ ЯВЛЯЕТСЯ ЮРИДИЧЕСКИ ЗНАЧИМЫМ','label'),el('h2',qualification()));const a=el('div',null,'award');a.append(el('p','🏆 ПЕРСОНАЛЬНАЯ НАГРАДА 2026','label'),el('h3',current.award),el('p',current.awardReason));detail.append(a);const actions=el('div',null,'actions');if(current.id==='roma')actions.append(btn('Перепройти последний вопрос',retryMentor,'secondary'));actions.append(btn('Открыть настоящее письмо',()=>advance(3)));detail.append(actions)}
function letter(){opened.add(current.id);try{localStorage.setItem('ukd-opened',JSON.stringify([...opened]))}catch{}updateRoster();detail.append(el('p','БЕЗ ШУТОК. ОТ СЕБЯ.','label'),el('h2',current.short+', с Новым годом!'),el('div',current.letter,'letter'),el('p','Обнимаю, Ирина ❤️','sign'));const a=el('div',null,'actions');a.append(btn('Вернуться к команде',()=>{detail.hidden=true;current=null;updateRoster();roster.scrollIntoView({block:'start'});roster.querySelector('button')?.focus({preventScroll:true})}),btn('Пройти ещё раз',()=>start(current),'secondary'));if(current.id==='roma')a.append(btn('Перепройти последний вопрос',retryMentor,'secondary'));detail.append(a)}
})();
