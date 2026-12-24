// Keep these identifiers stable. Drafts, share links and history use them.
export const languages = {
    cpp: {label:'C++', standards:[17,20,23,14,11], engine:'worker', runtime:'Clang 22', size:'29 MB'},
    py: {label:'Python', standards:['3.12'], engine:'python', runtime:'CPython 3.12', size:'12 MB'},
    js: {label:'JavaScript', standards:['quickjs'], engine:'javascript', runtime:'QuickJS', size:'1 MB'},
    java: {label:'Java', standards:['teavm'], engine:'java', runtime:'javac + TeaVM', size:'8 MB'},
    c: {label:'C', standards:[17,23,11], engine:'worker', runtime:'Clang 22', size:'29 MB'}
};

export function versionName(lang, std) {
    const info=languages[lang];
    return info.label+(info.standards.length>1 ? std : '');
}

export function validProgram(x) {
    return x && Object.hasOwn(languages,x.lang) && languages[x.lang].standards.includes(x.std) &&
        (x.problem===undefined || (typeof x.problem==='string' &&
            /^(?:[a-z]+-\d{3}|lc-[a-z0-9-]{1,32}-\d{1,6})$/.test(x.problem))) &&
        typeof x.input==='string' && typeof x.source==='string' && typeof x.name==='string' &&
        /^[\w-]{1,48}\.[a-z]+$/.test(x.name) && x.name.endsWith('.'+x.lang);
}
