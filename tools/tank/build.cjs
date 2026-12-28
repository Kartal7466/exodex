const fs=require('node:fs'),path=require('node:path');
process.chdir(__dirname);
const read=f=>fs.readFileSync(f,'utf8');
const f=path.dirname(require.resolve('@fontsource-variable/manrope/package.json'))+'/';
const mit=read(path.resolve(path.dirname(require.resolve('three')),'../LICENSE'));
const font=which=>fs.readFileSync(f+'files/manrope-'+which+'-wght-normal.woff2').toString('base64');
const code=require('esbuild').buildSync({entryPoints:['scene.js'],loader:{'.bin':'binary'},bundle:true,write:false,minify:true,legalComments:'inline',target:'es2020'}).outputFiles[0].text;
let h=read('layout.html').replace('BUNDLE',()=>code.replaceAll('</script','<\\/script')).replace('LATMAIN',font('latin')).replace('LATEXT',font('latin-ext'));
h+='\n<!--\n'+[mit,read(f+'LICENSE'),mit.replace(/Copyright .+/, 'Copyright (c) 2020 Arjun Barrett (fflate)')].join('\n').replaceAll('--','==')+'\n-->';
fs.writeFileSync('Exodex-Atolye.html',h)
