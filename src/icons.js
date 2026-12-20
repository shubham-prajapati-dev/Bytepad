import {Coffee} from 'lucide';
import {createElement, BookOpen,ChevronDown,ChevronUp,History,Sun,Settings,Share2,Ellipsis,Play,Plus,RotateCcw,Copy,Download,Maximize,Minimize,CloudCheck,Keyboard,Trash2,SquareTerminal,X,Moon,Check,CloudOff,Square,CircleCheck,CircleAlert,CircleStop,FileCode2,Link,CodeXml} from 'lucide';
const icons = {BookOpen,ChevronDown,ChevronUp,History,Sun,Settings,Share2,Ellipsis,Play,Plus,RotateCcw,Copy,Download,Maximize,Minimize,CloudCheck,Keyboard,Trash2,SquareTerminal,X,Moon,Check,CloudOff,Square,CircleCheck,CircleAlert,CircleStop,FileCode2,Link,CodeXml};
export function icon(name){
    return createElement(icons[name],{class:'lucide-'+name.replace(/([a-z])([A-Z])/g,'$1-$2').toLowerCase(),'aria-hidden':'true'});
}
export function logo(lang){
    if(lang==='java'){
        const coffee=createElement(Coffee,{class:'lang-logo java-logo','aria-hidden':'true'});
        return coffee;
    }
    const svg = document.createElementNS('http://www.w3.org/2000/svg','svg');
    svg.setAttribute('class','lang-logo');
    svg.setAttribute('aria-hidden','true');
    svg.setAttribute('viewBox','0 0 28 31');
    if(lang==='js'){
        svg.innerHTML='<rect x="1" y="2" width="26" height="26" rx="3" fill="#f6d54c"/><text x="5" y="24" font-size="15" font-weight="800" font-family="Inter,sans-serif" fill="#201d13">JS</text>';
        return svg;
    }
    if(lang==='py'){
        const snake='M14 2C7 2 7 4 7 7v2h8v1H5C1 10 0 13 0 17c0 4 2 6 5 6h1v-3c0-4 2-6 6-6h5c3 0 5-1 5-4V7c0-4-2-5-8-5ZM11 5a1.3 1.3 0 1 1-.01 0Z';
        svg.innerHTML='<path fill-rule="evenodd" fill="#66b1f1" d="'+snake+'"/><path fill-rule="evenodd" fill="#ffd55a" transform="rotate(180 14 15)" d="'+snake+'"/>';
        return svg;
    }
    svg.innerHTML = '<path fill="#75b7fc" d="M12 1q2-1 4 0l11 6q1 1 1 3v12q0 1-2 2L15 30q-1 1-3 0L1 24q-1-1-1-3V9q0-1 1-2Z"/><path fill="#2874c5" d="M1 24 27 8l1 2v12l-2 2-11 6h-3Z"/><path fill="#184a96" d="M14 15.5 27.6 8l.4 1v13l-1 1Z"/><path fill="none" stroke="#f7faff" stroke-width="4.5" d="M18.8 11.5a7.4 7.4 0 1 0 0 8"/>' +
        (lang === 'cpp' ? '<path fill="none" stroke="#fff" stroke-width="1.3" d="M17 15.5h4m-2-2v4m3-2h4m-2-2v4"/>' : '');
    return svg;
}
document.querySelectorAll('[data-i]').forEach(el=>el.replaceWith(icon(el.dataset.i)));
