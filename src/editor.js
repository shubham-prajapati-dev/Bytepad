import {EditorState,Compartment} from '@codemirror/state';
import {EditorView,keymap,drawSelection,lineNumbers,highlightActiveLine,highlightActiveLineGutter} from '@codemirror/view';
import {history,defaultKeymap,historyKeymap,indentWithTab} from '@codemirror/commands';
import {indentUnit,indentOnInput,bracketMatching,syntaxHighlighting,HighlightStyle} from '@codemirror/language';
import {searchKeymap,highlightSelectionMatches} from '@codemirror/search';
import {closeBrackets,closeBracketsKeymap} from '@codemirror/autocomplete';
import {cpp} from '@codemirror/lang-cpp';
import {python} from '@codemirror/lang-python';
import {javascript} from '@codemirror/lang-javascript';
import {java,javaLanguage} from '@codemirror/lang-java';
import {tags as t} from '@lezer/highlight';

const syntax={cpp,c:cpp,py:python,js:javascript,java};

// Resolve the entry point from syntax nodes, so a class in a comment
// or string never becomes the entry point.
export function javaEntry(source){
    const root=javaLanguage.parser.parse(source).topNode;
    const text=node=>node ? source.slice(node.from,node.to) : '';
    const pkg=text(root.getChild('PackageDeclaration')).replace(/^package\s+|;$/g,'').trim();
    let first;
    for(let node=root.firstChild;node;node=node.nextSibling){
        if(!['ClassDeclaration','RecordDeclaration','InterfaceDeclaration','EnumDeclaration'].includes(node.name))continue;
        const name=text(node.getChild('Definition'));
        if(!name)continue;
        const qualified=pkg?pkg+'.'+name:name;
        first??=qualified;
        const body=node.getChild('ClassBody')||node.getChild('InterfaceBody')||node.getChild('RecordBody');
        if(body?.getChildren('MethodDeclaration').some(method=>text(method.getChild('Definition'))==='main'))return qualified;
    }
    return first||'Main';
}
const colors = HighlightStyle.define([
    {tag:[t.keyword,t.processingInstruction,t.modifier],color:'var(--kw)'},
    {tag:[t.typeName,t.namespace],color:'var(--type)'},
    {tag:[t.string,t.character],color:'var(--string)'},
    {tag:[t.number,t.bool,t.null,t.escape],color:'var(--num)'},
    {tag:t.comment,color:'var(--comment)'},
    {tag:t.operator,color:'var(--op)'},
    {tag:[t.function(t.variableName),t.function(t.propertyName)],color:'var(--func)'},
    {tag:[t.brace,t.paren],color:'var(--mid)'}
]);
const config = new Compartment();
function settings(prefs){
    return [
        EditorState.tabSize.of(prefs.spaces),
        indentUnit.of(' '.repeat(prefs.spaces)),
        prefs.wrap ? EditorView.lineWrapping : [],
        prefs.numbers ? [lineNumbers(),highlightActiveLineGutter()] : []
    ];
}
export function createEditor(parent, prefs, change, move){
    const sessions = new WeakMap();
    let current;
    const extensions = [history(),bracketMatching(),closeBrackets(),drawSelection(),
        indentOnInput(),highlightActiveLine(),highlightSelectionMatches(),syntaxHighlighting(colors),
        EditorView.contentAttributes.of({'aria-label':'Source code',spellcheck:'false',autocapitalize:'off'}),
        keymap.of([...closeBracketsKeymap,...defaultKeymap,...historyKeymap,...searchKeymap,indentWithTab]),
        EditorView.updateListener.of(update => {
            if(update.docChanged) {
                current.source = update.state.doc.toString();
                change();
            }
            if(update.selectionSet || update.docChanged) position(update.state);
        })];
    function position(state){
        const pos = state.selection.main.head;
        const line = state.doc.lineAt(pos);
        move(line.number, pos-line.from+1);
    }
    const view = new EditorView({parent});
    function configure(){
        view.dispatch({effects:config.reconfigure(settings(prefs))});
        view.requestMeasure();
    }
    function open(file){
        if(current) sessions.set(current, {state:view.state,scroll:view.scrollDOM.scrollTop});
        current = file;
        const saved = sessions.get(file);
        view.setState(saved?.state ?? EditorState.create({doc:file.source,extensions:[...extensions,syntax[file.lang](),config.of(settings(prefs))]}));
        if(saved) configure();
        view.scrollDOM.scrollTop = saved?.scroll || 0;
        position(view.state);
    }
    function replace(source){
        view.dispatch({changes:{from:0,to:view.state.doc.length,insert:source},selection:{anchor:0},scrollIntoView:true});
    }
    return {open,replace,configure,focus:()=>view.focus()};
}
