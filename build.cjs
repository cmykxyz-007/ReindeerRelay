// Build with `node build.cjs` (no network or package installation).
// It writes the download and the web page in docs/. Given a path, it writes only the download, there.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const read=f=>fs.readFileSync(path.join(__dirname,f),'utf8');
const font=f=>fs.readFileSync(path.join(__dirname,'assets',f+'.ttf')).toString('base64');
const sha=s=>crypto.createHash('sha256').update(s).digest('base64');
const js=['flight','party','paint','deer','village','props','obstacles','effects','postcard','lesson','scene','sound','icons','scores','menus','app'].map(f=>read('src/'+f+'.js')).join('\n;\n');
const style=`@font-face{font-family:Lilita;src:url(data:font/ttf;base64,${font('lilita')}) format('truetype');font-weight:400;font-display:swap}
@font-face{font-family:Nunito;src:url(data:font/ttf;base64,${font('nunito')}) format('truetype');font-weight:200 1000;font-display:swap}
${read('src/game.css')}\n${read('src/menus.css')}\n${read('src/reward.css')}\n${read('src/lesson.css')}\n${read('src/scores.css')}`;
if (/<\/script/i.test(js))throw Error('inline script terminator');
const site='https://cmykxyz-007.github.io/ReindeerRelay/',about='A Christmas game for the whole family. Un juego de Navidad para toda la familia.';
// Chat apps read only the start of a page, so the link preview goes ahead of the fonts.
const preview=`<meta name="description" content="${about}"><link rel="canonical" href="${site}">
<meta property="og:type" content="website"><meta property="og:url" content="${site}"><meta property="og:title" content="Reindeer Relay"><meta property="og:description" content="${about}">
<meta property="og:image" content="${site}title.jpg"><meta property="og:image:width" content="1280"><meta property="og:image:height" content="720"><meta name="twitter:card" content="summary_large_image">
`;
// Only the web page knows where the scoreboard is, and may talk to nothing else.
const address='https://arcade-scores.cmykxyz.workers.dev',code=web=>`const SCORES='${web?address+'/reindeer-relay':''}';\n${js}`;
const page=web=>`<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'none';script-src 'sha256-${sha(code(web))}';style-src 'unsafe-inline';font-src data:;img-src data: blob:;connect-src ${web?address:"'none'"};base-uri 'none';object-src 'none';form-action 'none'">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="#0c214c"><title>Reindeer Relay</title>
${web?preview:''}<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='16' fill='%230c214c'/%3E%3Cpath d='M32 4L40 22L61 25L46 39L49 59L32 49L15 59L18 39L3 25L24 22Z' fill='%23ffdd67'/%3E%3C/svg%3E">
<style>${style}</style></head>
<body><canvas id="stage" aria-hidden="true"></canvas><main id="ui"></main><div id="live" class="sr" role="status" aria-live="polite" aria-atomic="true"></div>
<noscript>Open this file in a web browser with JavaScript enabled. / Abre este archivo en un navegador con JavaScript activado.</noscript>
<script>${code(web)}</script>
<!-- Reindeer Relay, its drawings and its music are under the MIT License. The two fonts keep their own licenses, which follow it. -->
<template id="notices">${['LICENSE','assets/lilita-license.txt','assets/nunito-license.txt'].map(f=>read(f).replace(/&/g,'&amp;').replace(/</g,'&lt;')).join('\n\n')}</template>
</body></html>\n`;
function write(file,html){fs.writeFileSync(file,html);console.log(file,Buffer.byteLength(html),'bytes',sha(html))}
const out=process.argv[2];
write(path.resolve(out||path.join(__dirname,'Reindeer Relay.html')),page(false));
if(!out)write(path.join(__dirname,'docs','index.html'),page(true));
