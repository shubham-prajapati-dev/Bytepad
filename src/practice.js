import {companies} from './bank.js';

let logos;
export function companyMark(company){
    const img=document.createElement('img');
    img.className='company-mark';
    img.alt='';
    img.decoding='async';
    // Fetch only on the first visit to company practice. No third-party image requests.
    logos??=fetch('./logos.json').then(response=>response.json()).catch(()=>null);
    logos.then(map=>{
        if(map?.[company])img.src=map[company];
        else img.hidden=true;
    });
    return img;
}

export function leetcodeLink(q){
    const link=document.createElement('a');
    link.className='leetcode-link';
    link.href=q.source;
    link.target='_blank';
    link.rel='noopener noreferrer';
    link.textContent='LeetCode ↗';
    link.setAttribute('aria-label','Open '+q.title+' on LeetCode in a new tab');
    return link;
}

export function questionBody(q,restore){
    const make=(tag,text='',cls='')=>{
        const node=document.createElement(tag);
        node.textContent=text;
        node.className=cls;
        return node;
    };
    const company=companies[q.company];
    const box=make('div','','problem-body');
    if(q.lc){
        const rank=q.rank?'Rank '+q.rank:'Additional';
        box.append(make('p',rank+' · '+q.difficulty+' · Relative frequency '+q.frequency+'/100','problem-meta'));
        if(q.recent)box.append(make('p','Reported in the six months before the workbook snapshot. The snapshot date is unknown.','problem-meta'));
        const prompt=make('p','Read the problem and examples on ');
        prompt.append(leetcodeLink(q));
        box.append(prompt,make('p','Use the Input panel to test your own console program in Bytepad. Submit your solution on LeetCode for judging.'));
        return box;
    }
    box.append(make('p',[q.section,q.topic,q.kind].join(' · '),'problem-meta'),make('p',q.statement));
    if(q.section==='Digital Command-Line Archive'){
        box.append(make('p','In Bytepad, read the arguments from standard input.','problem-meta'));
    }
    for(const [label,value] of [['Input',q.inputFormat],['Output',q.outputFormat],['Constraints and notes',q.constraints]]){
        const p=make('p');
        p.append(make('strong',label+'  '),value);
        box.append(p);
    }
    const samples=make('div','','samples');
    for(const [label,value] of [['Sample input',q.input],['Expected output',q.expected]]){
        const part=make('div');
        part.append(make('strong',label),make('pre',value));
        samples.append(part);
    }
    box.append(samples);
    if(restore){
        const button=make('button','Use sample input','bordered');
        button.onclick=restore;
        box.append(button);
    }
    if(q.example)box.append(make('p','PDF example · '+q.example,'problem-meta'));
    const note=make('p',q.page?'TCS NQT PDF · p. '+q.page+' · ':'Practice adaptation · ','problem-meta');
    const link=make('a',company.type==='Service-based'?'PrepInsta':'GeeksforGeeks');
    link.href=q.source||company.source;
    link.target='_blank';
    link.rel='noopener noreferrer';
    note.append(link);
    box.append(note);
    return box;
}
