const fs=require('fs'),vm=require('vm'),assert=require('assert');
const html=fs.readFileSync('index.html','utf8'),css=fs.readFileSync('styles.css','utf8'),js=fs.readFileSync('app.js','utf8');
const dict=vm.runInNewContext(js.split('const SUPPORTED')[0]+';translations');
let n=0;function t(name,fn){try{assert(fn());console.log('PASS | '+name)}catch(e){console.log('FAIL | '+name)}n++}
const keys=[...html.matchAll(/data-i18n(?:-aria|-alt|-title)?="([^"]+)"/g)].map(x=>x[1]);
t('T01 Internal anchors resolve',()=>[...html.matchAll(/href="#([^"]+)"/g)].every(x=>html.includes('id="'+x[1]+'"')));
for(const l of ['en','ru','kk'])t('T0'+(2+['en','ru','kk'].indexOf(l))+' Complete '+l+' translation keys',()=>keys.every(k=>typeof dict[l][k]==='string'&&dict[l][k].length));
t('T05 metadata in all languages',()=>Object.values(dict).every(d=>d['meta.title']&&d['meta.desc']));
t('T06 local assets exist',()=>[...html.matchAll(/(?:src|href)="([^"]+\.(?:jpg|css|js))(?:\?[^"]*)?"/g)].every(x=>fs.existsSync(x[1])));
t('T07 viewport',()=>html.includes('name="viewport"'));
t('T08 media queries',()=>css.includes('@media'));
t('T09 keyboard focus and skip',()=>css.includes(':focus-visible')&&html.includes('href="#main"'));
t('T10 image alt',()=>[...html.matchAll(/<img\b[^>]+>/g)].every(x=>/alt="[^"]+"/.test(x[0])));
t('T11 secure external tabs',()=>[...html.matchAll(/<a\b[^>]*target="_blank"[^>]*>/g)].every(x=>x[0].includes('noopener')));
t('T12 deferred Instagram',()=>html.includes('data-src="https://www.instagram.com')&&!/<iframe[^>]+\ssrc=/.test(html));
t('T13 storage failure handling',()=>/try\s*\{\s*localStorage.setItem/.test(js)&&/try\s*\{\s*const saved/.test(js));
t('T14 no form/auth backend',()=>!/<form\b/.test(html));
