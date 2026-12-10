import fs from'node:fs';import path from'node:path';import{fileURLToPath}from'node:url';
const root=path.dirname(fileURLToPath(import.meta.url));
const read=f=>fs.readFileSync(path.join(root,'dist',f),'utf8');
const code=['bank.js','cloud-merge.js','animals.js','engine.js','setup.js','official.js','finance.js','cheat.js','prism.js','terms.js','question-coaching.js','setup-choices.js','formula-blocks.js','bottom-up.js','term-examples.js','learn-progress.js','practice-progress.js','app.js'].map(f=>read(f).replace(/^import .*?;\s*$/gm,'').replace(/\bexport (?=(?:const|function|class)\b)/g,'')).join('\n');
fs.mkdirSync(path.join(root,'qa'),{recursive:true});
fs.writeFileSync(path.join(root,'qa','combined.js'),code);
const icon='data:image/svg+xml,'+encodeURIComponent(read('icon.svg'));
const html=read('index.html').replace(/<link rel="manifest"[^>]+>/,'').replace(/<link rel="stylesheet" href="\.\/styles\.css(?:\?[^"]*)?">/,`<style>${read('styles.css')}</style>`).replace(/<link rel="stylesheet" href="\.\/liquid\.css(?:\?[^"]*)?">/,`<style>${read('liquid.css')}</style>`).replace(/<link rel="stylesheet" href="\.\/controls\.css(?:\?[^"]*)?">/,`<style>${read('controls.css')}</style>`).replace(/href="\.\/icon.svg"/g,`href="${icon}"`).replace(/<script type="module" src="\.\/(?:app|boot)\.js(?:\?[^"]*)?"><\/script>/,`<script>\n(()=>{\n${code.replaceAll('src="./icon.svg"',`src="${icon}"`).replace(/<\/script/gi,'<\\/script')}\n})();\n</script>`);
const out=path.resolve(process.argv[2]||path.join(root,'portable','Exam_Studio_V2.html'));fs.mkdirSync(path.dirname(out),{recursive:true});fs.writeFileSync(out,html);console.log(JSON.stringify({file:out,bytes:fs.statSync(out).size}));
