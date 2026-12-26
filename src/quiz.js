import {createEditor} from './editor.js';
import {post,signIn,currentUser} from './session.js';
import {practiceDraft} from './practice-draft.js';
import {languages} from './languages.js';
import {createElement,Timer,Users,BookOpen,ArrowRight,Play,Copy,Check,Search,Plus,Shuffle,LogIn,Trophy,CheckCircle2,Clock3} from 'lucide';

const $=selector=>document.querySelector(selector);
const page=$('#page'),tools=$('#tools'),modal=$('#modal');
const icons={Timer,Users,BookOpen,ArrowRight,Play,Copy,Check,Search,Plus,Shuffle,LogIn,Trophy,CheckCircle2,Clock3};
const icon=name=>createElement(icons[name],{width:18,height:18,'aria-hidden':true}).outerHTML;
const escape=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const link=code=>location.origin+location.pathname+'#'+code;
const valid=s=>/^[a-f0-9]{36}\.[a-f0-9]{36}$/.test(s);
const code=location.hash.slice(1);
window.addEventListener('hashchange',()=>location.reload());
let bank,noticeTimer,offset=Date.now()-performance.now();
const now=()=>performance.now()+offset;
function notify(message){
    const box=$('#notice');
    box.textContent=message;
    box.hidden=false;
    clearTimeout(noticeTimer);
    noticeTimer=setTimeout(()=>box.hidden=true,6000);
}
async function api(action,options={}){
    const start=performance.now();
    const result=await post(action,{code,...options},'/api/quiz');
    if(action!=='grade')offset=result.serverNow-performance.now()+Math.min((performance.now()-start)/2,500);
    return result;
}
function dialog(title,body){
    modal.innerHTML='<h2 id="dialog-title">'+escape(title)+'</h2>'+body;
    modal.showModal();
    $('#cancel').onclick=()=>modal.close();
}
function join(){
    dialog('Join a quiz','<form><label>Invitation link or code<input id="invite" autocomplete="off" required autofocus placeholder="Paste your personal invitation"></label>'+
        '<div class="row end"><button type="button" id="cancel">Cancel</button><button class="primary">Join quiz '+icon('ArrowRight')+'</button></div></form>');
    modal.querySelector('form').onsubmit=e=>{
        e.preventDefault();
        const input=$('#invite'),key=input.value.trim().split('#').pop();
        if(valid(key))location.hash=key;
        else{input.setCustomValidity('Paste the full link or invitation code from your host.');input.reportValidity();}
    };
    $('#invite').oninput=e=>e.target.setCustomValidity('');
}
const tag=q=>'<span class="tag '+q.level+'">'+q.level+'</span>';
function problem(q){
    return '<p class="prompt">'+escape(q.task)+'</p><div class="io"><div>Sample input<pre>'+escape(q.input)+
        '</pre></div><div>Expected output<pre>'+escape(q.expected)+'</pre></div></div>'+
        '<p class="muted small">Read standard input to EOF. Lists use spaces. Use a new line per matrix row or operation. '+
        'Unless specified, index from 0, print 1 for yes or 0 for no, separate results with spaces and print - for an empty result.'+
        (q.tree?' Trees use level order with # for missing nodes. Skip their children and omit trailing #.':'')+'</p>';
}
function builder(recent){
    const cached=recent.filter(r=>r.host && valid(r.code)).slice(0,5);
    tools.innerHTML='<a class="small" href="./account.html">Account</a><button id="join">'+icon('LogIn')+' Join quiz</button>';
    $('#join').onclick=join;
    page.innerHTML='<section class="intro"><div class="eyebrow">'+icon('Timer')+' TIMED PRACTICE</div>'+
        '<h1>Create a <span>coding quiz.</span></h1><p>Pick your questions, invite your group and start one shared timer.</p></section>'+
        (cached.length?'<details class="recent"><summary>My hosted quizzes · '+cached.length+'</summary>'+
        cached.map(r=>'<a href="#'+r.code+'">'+escape(r.title)+' ↗</a>').join('')+'</details>':'')+
        '<div class="grid"><section class="card library"><div class="row"><h2>'+icon('BookOpen')+' Question bank</h2>'+
        '<span class="spacer"></span><button id="random">'+icon('Shuffle')+' Random</button></div>'+
        '<div class="search">'+icon('Search')+'<input type="search" id="find" placeholder="Search questions or patterns…" aria-label="Search questions"></div>'+
        '<div class="filters"><select aria-label="Difficulty" id="level"><option value="">All levels</option><option>Easy</option><option>Medium</option><option>Hard</option></select>'+
        '<select aria-label="Topic" id="group"><option value="">All topics</option>'+
        [...new Set(bank.map(q=>q.group))].sort().map(g=>'<option>'+escape(g)+'</option>').join('')+'</select></div>'+
        '<div id="count" class="muted small"></div><div id="list"></div><div class="row between" id="pagination"></div></section>'+
        '<aside class="card settings"><h2>'+icon('Timer')+' Quiz setup</h2>'+
        '<label>Title<input id="title" maxlength="70" value="DSA practice"></label>'+
        '<div class="row between"><strong id="selected-count"></strong><button id="clear" class="quiet">Clear</button></div>'+
        '<div id="chosen"></div><div class="row between"><label for="minutes">Time limit (minutes)</label><button id="auto" class="quiet"></button></div>'+
        '<input id="minutes" aria-label="Time limit in minutes" type="number" min="1" max="180" required>'+
        '<label>'+icon('Users')+' Participants<textarea id="names" rows="3" placeholder="Ananya&#10;Rahul">Player 1</textarea></label>'+
        '<p class="muted small">One name per line, up to 12. Include yourself to play.</p>'+
        '<button class="primary wide" id="create">Create lobby '+icon('ArrowRight')+'</button>'+
        '<p class="muted small center">You’ll get personal invite links before the clock starts.</p></aside></div>'+
        '<footer>Based on the AlgoMaster AM-600 list. Bytepad uses its own prompts and test cases. Quiz links and results expire after 30 days.</footer>';
    let current=0,custom=false;
    const selected=new Set(),size=15;
    const filtered=()=>bank.filter(q=>(!$('#level').value||q.level===$('#level').value) &&
        (!$('#group').value||q.group===$('#group').value) &&
        (q.id+' '+q.title+' '+q.group).toLowerCase().includes($('#find').value.trim().toLowerCase()));
    function display(){
        const all=filtered(),start=current*size;
        $('#count').textContent=all.length+' of '+bank.length+' questions · AM-600';
        $('#list').innerHTML=all.slice(start,start+size).map(q=>{
            const has=selected.has(q.id);
            return '<article class="'+(has?'selected':'')+'"><div class="row"><button data-pick="'+q.id+'" aria-label="'+
                (has?'Remove ':'Add ')+escape(q.title)+'" aria-pressed="'+has+'">'+icon(has?'Check':'Plus')+'</button>'+
                '<button class="question" aria-expanded="false" data-preview="'+q.id+'"><span>'+escape(q.title)+
                '<small>'+escape(q.group)+'</small></span>'+tag(q)+'</button></div><div class="preview" hidden>'+problem(q)+'</div></article>';
        }).join('')||'<p class="center muted">No matches. Try a different topic.</p>';
        $('#pagination').innerHTML='<button id="previous" '+(current?'':'disabled')+'>Previous</button><span class="muted small">'+
            (all.length?current+1:0)+' / '+Math.ceil(all.length/size)+'</span><button id="next" '+(start+size>=all.length?'disabled':'')+'>Next</button>';
        $('#previous').onclick=()=>move(-1);
        $('#next').onclick=()=>move(1);
        function move(by){current+=by;display();$('.library').scrollIntoView({block:'start'});}
        const picks=[...selected].map(id=>bank[id-1]);
        $('#selected-count').textContent='Selected · '+picks.length+'/5';
        $('#chosen').innerHTML=picks.map(q=>'<button data-pick="'+q.id+'" title="Remove question">'+escape(q.title)+'<b>×</b></button>').join('')||
            '<p class="small muted">Use + to add a question. Select its title to preview it.</p>';
        const mins=picks.reduce((sum,q)=>sum+({Easy:10,Medium:20,Hard:35})[q.level],0)||20;
        $('#auto').textContent='Suggested · '+mins;
        if(!custom)$('#minutes').value=mins;
        $('#create').disabled=!picks.length;
    }
    for(const id of ['find','level','group'])$('#'+id).oninput=()=>{current=0;display();};
    $('#minutes').oninput=()=>custom=true;
    $('#auto').onclick=()=>{custom=false;display();};
    $('#clear').onclick=()=>{selected.clear();display();};
    function toggle(id){
        if(!selected.delete(id)){
            if(selected.size>=5)return notify('A quiz can have up to five questions.');
            selected.add(id);
        }
        display();
    }
    page.onclick=e=>{
        const b=e.target.closest('button');
        if(b?.dataset.pick)toggle(Number(b.dataset.pick));
        if(b?.dataset.preview){
            const section=b.closest('article').querySelector('.preview');
            section.hidden=!section.hidden;
            b.setAttribute('aria-expanded',!section.hidden);
        }
    };
    $('#random').onclick=()=>{
        const pool=filtered().filter(q=>!selected.has(q.id));
        if(!pool.length)return notify('No more questions match these filters.');
        toggle(pool[Math.floor(Math.random()*pool.length)].id);
    };
    $('#create').onclick=async e=>{
        if(!$('#minutes').reportValidity())return;
        const title=$('#title').value.trim(),names=$('#names').value.split(/\n/).map(s=>s.trim()).filter(Boolean);
        const button=e.currentTarget;
        button.disabled=true;
        try{
            const r=await api('create',{names,title,ids:[...selected],minutes:Number($('#minutes').value)});
            location.hash=r.code;
        }catch(error){notify(error.message);button.disabled=false;}
    };
    display();
}

let state,poll,version='',view='',clock,loading=false;
const clockHTML='<span id="clock">'+icon('Clock3')+'<b id="time"></b></span>';
function tick(){
    if(!state?.end)return;
    const left=state.end-now(),wait=state.start-now();
    const seconds=Math.max(0,Math.ceil((wait>0?wait:left)/1000));
    if($('#clock')){
        $('#clock').classList.toggle('urgent',left<=60000);
        $('#time').textContent=wait>0?'Starts in '+seconds:Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0');
    }
    if(wait<=0 && view==='waiting' && !loading)refresh();
    if(left<=0 && view==='exam'){
        clearTimeout(saveTimer);
        stopRun();
        if(modal.open)modal.close();
        view='locked';
        tools.innerHTML='';
        page.innerHTML='<div class="center"><h2>Time’s up</h2><p>Checking your last saved answers…</p></div>';
        refresh();
    }
}
function heading(s){
    return '<div class="eyebrow">'+icon('Timer')+' '+s.minutes+' MIN · '+s.count+' QUESTION'+(s.count===1?'':'S')+
        '</div><h1>'+escape(s.title)+'</h1>';
}
function host(s){
    const ended=s.end && now()>=s.end;
    const key=JSON.stringify([s.roster,s.start,ended]);
    if(version===key)return;
    version=key;
    view='host';
    tools.innerHTML=ended?'<strong>Time’s up</strong>':s.start?clockHTML:'<button class="primary" id="start">'+icon('Play')+' Start quiz</button>';
    const ranked=s.roster.map((p,i)=>({...p,i})).sort((a,b)=>b.solved-a.solved);
    const rows=ranked.map(({i,...p})=>{
        const status=!s.start?'Invited':p.submitted?p.pending?'Grading…':p.solved+' / '+s.count+' solved':
            p.answered+' / '+s.count+' saved';
        const position=p.submitted&&!p.pending?'#'+(1+ranked.filter(t=>t.solved>p.solved).length)+' · ':'';
        const actions=p.claimed && !p.mine?'<span class="small muted">Joined</span>':
            '<button data-copy="'+i+'">'+icon('Copy')+' Copy link</button><a class="btn" target="_blank" rel="noopener" href="#'+p.code+'">'+
            (p.submitted?'Results':'Open test')+'</a>';
        return '<article class="row seat"><div class="spacer"><strong>'+position+escape(p.name)+'</strong><small>'+status+'</small></div>'+actions+'</article>';
    });
    page.innerHTML='<section class="narrow">'+heading(s)+'<div class="card"><h2>'+icon('Users')+
        (s.start?' Live leaderboard':' Host lobby')+'</h2><p class="muted">'+(s.start?
        'One point per problem. Every public and private check must pass.':
        'Share one personal link per player. To take part, open your own test in a new tab. Start quiz begins a five-second countdown for everyone.')+
        '</p>'+rows.join('')+'</div><div class="card"><h2>'+icon('BookOpen')+' Questions</h2>'+
        s.ids.map(id=>'<article class="row between">'+escape(bank[id-1].title)+tag(bank[id-1])+'</article>').join('')+
        '</div><p class="small muted">Keep this host link private. Save it to check results on another device. Links expire after 30 days.</p></section>';
    for(const b of page.querySelectorAll('[data-copy]'))b.onclick=async()=>{
        const url=link(s.roster[Number(b.dataset.copy)].code);
        try{await navigator.clipboard.writeText(url);notify('Personal link copied.');}
        catch{
            dialog('Copy this invitation','<input readonly id="share" value="'+escape(url)+'"><button id="cancel">Done</button>');
            $('#share').select();
        }
    };
    if($('#start'))$('#start').onclick=async e=>{
        const b=e.currentTarget;
        b.disabled=true;
        try{await api('start');await refresh();}
        catch(err){notify(err.message);b.disabled=false;}
    };
}
function waiting(s){
    if(view==='waiting' && version===String(s.start))return;
    view='waiting';version=String(s.start);
    tools.innerHTML=s.start?clockHTML:'';
    page.innerHTML='<section class="narrow">'+heading(s)+'<div class="card"><h2>'+icon('Users')+' Welcome, '+escape(s.name)+
        '</h2><p class="muted">'+(s.start?'The quiz is about to begin.':'Waiting for the host to start. This page will open the test automatically.')+
        '</p><p>Use one tab. Run the sample as often as you like. Submit once for private grading. If time runs out, your last saved answers count.</p>'+
        '<p class="small muted">Score one point per question by passing all checks.</p></div></section>';
}
function results(s){
    view='results';
    clearTimeout(saveTimer);
    stopRun();
    if(modal.open)modal.close();
    tools.innerHTML='<a class="btn" href="./quiz.html">Quiz home</a>';
    page.innerHTML='<section class="narrow">'+heading(s)+'<div class="card"><div class="eyebrow">'+
        (s.submitted===s.end?'TIME EXPIRED · AUTO-SUBMITTED':'SUBMITTED')+' · '+escape(s.name)+'</div><h2>'+icon('Trophy')+
        (s.pending?' Grading answers…':' '+s.solved+' / '+s.count+' solved')+'</h2>'+
        s.ids.map(id=>{
            const r=s.results[id],q=bank[id-1];
            const correct=r?.sample && r.passed===r.privateCount && !r.issue;
            return '<article><strong>'+escape(q.title)+'</strong><small class="'+(correct?'Easy':'')+'">'+
                (!s.answers[id]?'Unanswered':!r?'Grading…':'Public '+Number(r.sample)+'/1 · Private '+r.passed+'/'+r.privateCount+
                (r.issue?' · '+escape(r.issue):correct?' · Solved':''))+'</small></article>';
        }).join('')+'<p class="small muted">Your answers are locked. One point for each question that passes all checks.</p></div></section>';
}
async function refresh(){
    if(loading)return;
    loading=true;
    clearTimeout(poll);
    let delay=0;
    try{
        state=await api('state');
        const s=state;
        document.title=s.title+' · Bytepad Quiz';
        if(s.invite){
            view='invite';
            page.innerHTML='<section class="narrow">'+heading(s)+'<div class="card"><h2>Invitation for '+escape(s.name)+'</h2>'+
                '<p>Accept only if this invitation is yours. This seat will be linked to your account.</p>'+
                '<button class="primary" id="accept">Accept invitation</button></div></section>';
            $('#accept').onclick=async e=>{
                const b=e.currentTarget;b.disabled=true;
                try{await api('join');await refresh();}
                catch(error){notify(error.message);b.disabled=false;}
            };
            return;
        }
        if(s.host)host(s);
        else if(s.submitted)results(s);
        else if(!s.ids.length)waiting(s);
        else if(view!=='exam')exam(s);
        tick();
        const seat=s.host?s.roster.findIndex(p=>p.pending):s.pending?0:-1;
        if(seat>=0){
            const {busy}=await api('grade',{seat});
            delay=busy?3500:150;
        }else if(s.host){
            if(!s.roster.every(p=>p.submitted))delay=s.start?6500:15000;
        }else if(!s.submitted)delay=view==='exam'?20000:s.start?1000:2500;
    }catch(error){
        if(!view){
            page.innerHTML='<section class="narrow"><h2>Couldn’t open quiz</h2><p>'+escape(error.message)+
                '</p><a class="btn" href="./quiz.html">Quiz home</a> <button id="retry">Retry</button></section>';
            $('#retry').onclick=refresh;
        }else{notify(error.message);delay=5000;}
    }finally{
        loading=false;
        if(delay)poll=setTimeout(refresh,delay);
    }
}

let worker,runTimer,saveTimer;
function stopRun(){
    clearTimeout(runTimer);
    worker?.terminate();
    worker=null;
    if($('#run'))$('#run').disabled=false;
}
function runSample(q,file){
    stopRun();
    const output=$('#output'),engine=languages[file.lang];
    $('#run').disabled=true;
    output.textContent='Loading '+engine.label+'…';
    worker=new Worker('./'+engine.engine+'.js',{type:'module'});
    const finish=text=>{output.textContent=text;stopRun();};
    const limit=ms=>{
        clearTimeout(runTimer);
        runTimer=setTimeout(()=>finish('Time limit exceeded.'),ms);
    };
    limit(90000);
    worker.onerror=()=>finish('Runtime could not load. Try again.');
    worker.onmessage=({data})=>{
        if(data.type==='stage'){
            output.textContent=data.stage+'…';
            limit(data.stage==='Running'?3500:30000);
        }
        if(data.type==='progress')output.textContent='Loading runtime · '+Math.round(100*data.received/data.total)+'%';
        if(data.type==='fatal')finish(data.message);
        if(data.type==='result'){
            const norm=s=>s.trim().replace(/\s+/g,' ');
            const match=data.kind==='success' && norm(data.output)===norm(q.expected);
            finish((match?'Sample passed':data.kind==='success'?'Sample failed':data.title)+'\n'+data.output);
        }
    };
    worker.postMessage({type:'run',lang:file.lang,std:engine.standards[0],name:'main.'+file.lang,
        mainClass:'Main',source:file.source,input:q.input+'\n'});
}
function exam(s){
    view='exam';
    const questions=s.ids.map(id=>bank[id-1]),answers=s.answers;
    let revision=s.revision,index=0,submitting=false,dirty=false,saving,conflict=false;
    const drafts={};
    tools.innerHTML=clockHTML+'<button class="primary" id="submit">'+icon('CheckCircle2')+' Submit quiz</button>';
    page.innerHTML='<section class="exam"><div class="row between strip"><div><strong>'+escape(s.title)+'</strong><small>'+
        escape(s.name)+' · '+s.minutes+' min</small></div><div class="row" id="tabs"></div></div>'+
        '<div class="split"><div class="card statement"><div id="task"></div>'+
        '<p class="small muted">Pass the public sample and all private cases to earn one point. Private checks run on submission.</p>'+
        '<div class="row between"><button id="prev">Previous</button><button id="next">Next '+icon('ArrowRight')+'</button></div></div>'+
        '<section class="card code"><div class="row action"><select aria-label="Coding language" id="lang">'+
        Object.entries(languages).map(([id,l])=>'<option value="'+id+'">'+l.label+'</option>').join('')+
        '</select><span class="spacer small muted" role="status" id="saved"></span>'+
        '<button id="run">'+icon('Play')+' Run sample</button></div><div id="editor"></div>'+
        '<div class="console"><strong>Output</strong><pre id="output" aria-live="polite"></pre></div></section></div></section>';
    const saveLabel=message=>{if($('#saved'))$('#saved').textContent=message;};
    const editor=createEditor($('#editor'),{size:15,spaces:4,wrap:true,numbers:true},changed,()=>{});
    const current=()=>questions[index];
    function file(){
        const q=current(),lang=$('#lang').value;
        return drafts[q.id+'-'+lang]??=answers[q.id]?.lang===lang?answers[q.id]:
            practiceDraft({...q,id:'quiz-'+q.id,number:'Q'+(index+1)},lang);
    }
    function serialize(){
        return Object.fromEntries(Object.entries(answers).map(([id,f])=>[id,{lang:f.lang,source:f.source}]));
    }
    function tabs(){
        $('#tabs').innerHTML=questions.map((q,i)=>'<button class="'+(answers[q.id]?'answered':'')+'" aria-current="'+
            (i===index)+'" data-index="'+i+'" aria-label="Question '+(i+1)+'">'+(i+1)+'</button>').join('');
        $('#tabs').onclick=e=>{if(e.target.dataset.index)open(Number(e.target.dataset.index));};
    }
    function changed(){
        if(submitting||view!=='exam')return;
        const q=current(),f=file();
        if(f.source.trim())answers[q.id]=f;
        else delete answers[q.id];
        tabs();
        dirty=true;
        saveLabel('Saving…');
        if(!saveTimer)saveTimer=setTimeout(save,1200);
    }
    async function save(){
        clearTimeout(saveTimer);saveTimer=null;
        if(saving||!dirty||submitting||conflict||view!=='exam')return;
        dirty=false;
        saving=api('save',{answers:serialize(),revision});
        try{
            revision=(await saving).revision;
            if(!dirty)saveLabel('Saved');
        }catch(error){
            dirty=true;
            conflict=error.status===409;
            if(conflict){notify(error.message);refresh();}
            saveLabel(conflict?'Refresh needed':'Unsaved · retrying');
        }finally{
            saving=null;
            if(dirty && !conflict && !submitting && view==='exam' && !saveTimer)saveTimer=setTimeout(save,1200);
        }
    }
    window.addEventListener('visibilitychange',()=>{
        if(view!=='exam')return;
        if(document.hidden)save();
        else refresh();
    });
    window.addEventListener('beforeunload',e=>{
        if(view==='exam' && (dirty||saving) && !submitting){e.preventDefault();e.returnValue=true;}
    });
    function open(i){
        index=i;
        const q=current();
        stopRun();
        tabs();
        $('#prev').disabled=!i;
        $('#next').disabled=i===questions.length-1;
        $('#task').innerHTML='<div class="row between"><span class="eyebrow">QUESTION '+(i+1)+' OF '+questions.length+'</span>'+tag(q)+
            '</div><h2>'+escape(q.title)+'</h2>'+problem(q);
        $('#lang').value=answers[q.id]?.lang||$('#lang').value;
        editor.open(file());
        $('#output').textContent='Run the sample to check your answer.';
    }
    $('#lang').onchange=()=>{
        stopRun();
        editor.open(file());
        $('#output').textContent='Run the sample to check your answer.';
        if(answers[current().id])changed();
    };
    $('#run').onclick=()=>runSample(current(),file());
    $('#prev').onclick=()=>open(index-1);
    $('#next').onclick=()=>open(index+1);
    $('#submit').onclick=()=>{
        dialog('Submit quiz?','<p>'+Object.keys(answers).length+' of '+questions.length+' answers entered. Submission is final, including any unanswered questions.</p>'+
            '<div class="row end"><button id="cancel">Keep working</button><button id="finish" class="primary">Submit now</button></div>');
        $('#finish').onclick=async()=>{
            submitting=true;
            clearTimeout(saveTimer);
            $('#finish').disabled=true;
            $('#cancel').disabled=true;
            try{
                if(saving)await saving;
                await api('submit',{answers:serialize(),revision});
                modal.close();
                stopRun();
                view='locked';
                tools.innerHTML='';
                page.innerHTML='<p class="center">Submitted. Checking your answers…</p>';
                if(loading)setTimeout(refresh,500);
                else refresh();
            }catch(error){
                modal.close();
                submitting=false;
                notify(error.message);
                refresh();
                if(dirty)save();
            }
        };
    };
    modal.oncancel=e=>{if(submitting)e.preventDefault();};
    saveTimer=null;
    open(0);
}

try{
    const response=await fetch('./quiz-questions.json');
    if(!response.ok)throw Error();
    bank=await response.json();
    const viewer=await currentUser();
    if(!viewer){
        page.innerHTML='<section class="narrow"><div class="eyebrow">'+icon('Timer')+' TIMED QUIZZES</div>'+
            '<h1>Sign in to '+(code?'join this quiz':'take a quiz')+'.</h1><p class="muted">Your account keeps your answers and results together across devices.</p>'+
            '<div class="row" style="margin-top:22px"><button id="login" class="primary">Sign in or create account '+icon('ArrowRight')+'</button>'+
            '<a href="./editor.html">Open editor</a></div></section>';
        $('#login').onclick=()=>signIn('quiz.html'+(valid(code)?'#'+code:''));
    }else if(code){
        clock=setInterval(tick,250);
        await refresh();
    }else builder((await post('recent')).items);
}catch{
    page.innerHTML='<section class="narrow">Unable to load the quiz. <button onclick="location.reload()">Reload</button></section>';
}
