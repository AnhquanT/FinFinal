import fs from 'node:fs';
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.svg':'image/svg+xml','.webmanifest':'application/manifest+json'};
const assets={};for(const entry of fs.readdirSync('dist',{withFileTypes:true}))if(entry.isFile()){
 const extension=entry.name.slice(entry.name.lastIndexOf('.'));if(types[extension])assets[entry.name]={type:types[extension],body:fs.readFileSync('dist/'+entry.name,'utf8')};
}
fs.mkdirSync('dist/server',{recursive:true});
fs.writeFileSync('dist/server/index.js',fs.readFileSync('worker/index.js','utf8').replace('/* ASSET_MAP */ {}',()=>JSON.stringify(assets)));
console.log('Worker built with '+Object.keys(assets).length+' assets');
