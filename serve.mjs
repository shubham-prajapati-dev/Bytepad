import http from 'node:http';
import {createReadStream} from 'node:fs';
import {stat} from 'node:fs/promises';
import {extname,resolve,sep} from 'node:path';
import {quizHandler} from './server/quiz.mjs';
import {memoryStore} from './server/common.mjs';
import {accountHandler} from './server/accounts.mjs';
const store=memoryStore();
const quiz=quizHandler(store),account=accountHandler(store);
const root = resolve('dist');
const types = {'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.wasm':'application/wasm',
    '.svg':'image/svg+xml','.woff2':'font/woff2','.gz':'application/gzip','.json':'application/json','.txt':'text/plain'};
const port = Number(process.env.PORT || 4173);
const server = http.createServer(async (req,res) => {
    try {
        const path = new URL(req.url,'http://localhost').pathname;
        if(path==='/api/quiz')return quiz(req,res);
        if(path==='/api/account')return account(req,res);
        const file = resolve(root, '.'+(path==='/' ? '/index.html' : path));
        if (!file.startsWith(root+sep) || !['GET','HEAD'].includes(req.method)) throw Error();
        const info = await stat(file);
        if (!info.isFile()) throw Error();
        res.writeHead(200, {'Content-Type':types[extname(file)]||'application/octet-stream',
            'Cache-Control':path.startsWith('/assets/')?'public, max-age=31536000, immutable':
                file.endsWith('.gz')?'private, max-age=3600':'no-cache','Content-Length':info.size});
        if(req.method==='HEAD') return res.end();
        createReadStream(file).on('error',()=>res.destroy()).pipe(res);
    } catch {
        res.writeHead(404);
        res.end('File unavailable');
    }
});
server.listen(port, '127.0.0.1',()=>console.log('Local: http://127.0.0.1:'+port+'/'));
