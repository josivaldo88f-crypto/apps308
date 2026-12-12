import sharp from 'sharp';
import {fileURLToPath} from 'node:url';
import {copyFile,mkdir,readFile,writeFile} from 'node:fs/promises';

// Melolo captures sent by the site owner on 2026-12-11 (Android, 900x2000 JPEG,
// Brazilian account, app in Portuguese). Originals stay outside the project:
// set MELOLO_SOURCE to the folder that holds 1.jpg, 2.jpg and 3.jpg.
// The status bar (clock, VPN and battery icons) and the bottom navigation bar
// are cropped out. No interface or value is edited or fabricated.
const source=process.env.MELOLO_SOURCE||'/tmp/claude-1000/-home-josivaldof-Projetos-apps308-2026-12-11/957e60a6-cdad-47cd-9b15-87823f30ad9c/images';
const output=new URL('../src/assets/screenshots/',import.meta.url);await mkdir(output,{recursive:true});
const captures=[
 {key:'melolo-recompensas',file:'3.jpg',crop:{left:0,top:100,width:900,height:1690},note:'Rewards tab: 1,762 coins, R$4.26 balance with Pix, 30-day check-in (day 1 264, today 1,056, then 396, 396, 528; 5 days to the D7 prize), drama challenge 6,054 coins (1 minute 1,402; 29 episodes 1,798; finish 1 season 2,854), daily viewing bonus 0/1,218.'},
 {key:'melolo-saque',file:'1.jpg',crop:{left:0,top:100,width:900,height:1220},note:'Withdrawal screen: estimated balance R$4.26 = 140,580 coins (33,000 coins = R$1); levels R$2.50 and R$25.00, both "Faça login por 7 dias consecutivos" with the counter at 2; Obter minhas recompensas button greyed out; Withdraw via Pix.'},
 {key:'melolo-historico',file:'2.jpg',crop:{left:0,top:100,width:900,height:740},note:'Reward history, cash tab: automatic coin exchange +R$0.0416 on 10/12/2026 and completed cash withdrawal -R$0.50 on 22/11/2026; only the last 30 days are listed.'}
];
const manifestPath=new URL('../docs/capture-manifest.json',import.meta.url);
const manifest=JSON.parse(await readFile(manifestPath,'utf8')).filter(entry=>!captures.some(capture=>capture.key===entry.app));
for(const capture of captures){
 const pt=new URL(`pt-${capture.key}.webp`,output);
 await sharp(`${source}/${capture.file}`).extract(capture.crop).resize({width:640,withoutEnlargement:true}).webp({quality:82}).toFile(fileURLToPath(pt));
 for(const locale of ['en','es'])await copyFile(fileURLToPath(pt),fileURLToPath(new URL(`${locale}-${capture.key}.webp`,output)));
 manifest.push({app:capture.key,captureMethod:'Android screenshot sent by the site owner (900x2000 JPEG)',captured:'2026-12-11',sourceLanguage:'pt',crop:capture.crop,privacy:'Status bar and bottom navigation cropped; no name, Pix key or other personal data on screen',note:capture.note});
 console.log(capture.key,JSON.stringify(capture.crop));
}
await writeFile(manifestPath,JSON.stringify(manifest,null,2)+'\n');
console.log('Melolo screenshots written for en/es/pt and manifest updated.');
