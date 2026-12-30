import assert from 'node:assert/strict';
import {readdir,readFile,stat} from 'node:fs/promises';
import path from 'node:path';
const root=path.resolve('dist');
async function walk(dir){const entries=await readdir(dir,{withFileTypes:true});return (await Promise.all(entries.map(e=>e.isDirectory()?walk(path.join(dir,e.name)):path.join(dir,e.name)))).flat();}
const files=await walk(root);const pages=files.filter(f=>f.endsWith('.html'));const origin='https://www.apps308.com';const htmls=new Map();
for(const file of pages)htmls.set(file,await readFile(file,'utf8'));
let articleCount=0,links=0,imageCount=0;const titles=new Set();const articleDates=new Map();
const retiredRoutes=new Map([
 ['/en/arrow-win-download/','/en/arrow-win-money-making-game/'],['/en/arrow-win-invite-code/','/en/arrow-win-money-making-game/'],
 ['/es/descargar-arrow-win/','/es/arrow-win-app-ganar-dinero/'],['/es/codigo-de-invitacion-arrow-win/','/es/arrow-win-app-ganar-dinero/'],
 ['/pt/baixar-arrow-win/','/pt/arrow-win-jogo-ganhar-dinheiro/'],['/pt/codigo-de-convite-arrow-win/','/pt/arrow-win-jogo-ganhar-dinheiro/'],
 ['/en/dramabox-recharge-coin-prices-vs-vip-subscription/','/en/dramabox-subscription-cost-how-to-cancel/'],
 ['/es/dramabox-precio-monedas-recarga-vs-suscripcion-vip/','/es/dramabox-cuanto-cuesta-como-cancelar-suscripcion/'],
 ['/pt/dramabox-preco-moedas-recarga-vs-assinatura-vip/','/pt/dramabox-quanto-custa-como-cancelar-assinatura/']
,
 // 2026-12-16: low-value guides consolidated into the main guide of each app
 ['/en/pinedrama-vs-dramastack-which-short-drama-app-is-better/','/en/short-drama-apps-that-claim-to-pay-real-money-compared/'],['/es/pinedrama-vs-dramastack-cual-es-mejor-y-paga/','/es/apps-de-novelas-cortas-que-pagan-por-ver-videos/'],['/pt/pinedrama-vs-dramastack-qual-melhor-paga-mais/','/pt/apps-de-novelas-curtas-que-pagam-comparativo/'],
 ['/en/google-opinion-rewards-vs-prime-opinion-cash-surveys/','/en/reward-apps-cash-points-credit/'],['/es/google-opinion-rewards-vs-prime-opinion-cual-paga-mejor/','/es/apps-recompensas-dinero-puntos-credito/'],['/pt/google-opinion-rewards-vs-prime-opinion-qual-paga-mais/','/pt/apps-recompensas-dinheiro-pontos-credito/'],
 ['/en/prime-opinion-vs-swagbucks-survey-sites-compared/','/en/reward-apps-cash-points-credit/'],['/es/prime-opinion-vs-swagbucks-comparativa-encuestas/','/es/apps-recompensas-dinero-puntos-credito/'],['/pt/prime-opinion-vs-swagbucks-qual-o-melhor-site-de-pesquisas/','/pt/apps-recompensas-dinheiro-pontos-credito/'],
 ['/en/swagbucks-vs-freecash-reward-sites-comparison/','/en/reward-apps-cash-points-credit/'],['/es/swagbucks-vs-freecash-comparativa-sitios-recompensas/','/es/apps-recompensas-dinero-puntos-credito/'],['/pt/swagbucks-ou-freecash-comparativo-sites-recompensas/','/pt/apps-recompensas-dinheiro-pontos-credito/'],
 ['/en/pawns-app-vs-freecash-rewards-compared/','/en/pawns-app-review-how-it-works/'],['/es/pawns-app-vs-freecash-comparativa-recompensas/','/es/pawns-app-como-funciona-guia-completo/'],['/pt/pawns-app-vs-freecash-qual-o-melhor-para-ganhar-dinheiro/','/pt/pawns-app-como-funciona-guia-completo/'],
 ['/en/prime-opinion-surveys-best-match-highest-payout/','/en/prime-opinion-review-how-it-works-is-it-legit/'],['/es/encuestas-en-prime-opinion-trucos-calificar/','/es/prime-opinion-opiniones-como-funciona-paga/'],['/pt/pesquisas-no-prime-opinion-como-aprovar-ganhos/','/pt/prime-opinion-como-funciona-e-confiavel-paga-mesmo/'],
 ['/en/prime-opinion-games-offers-rise-of-kingdoms/','/en/prime-opinion-review-how-it-works-is-it-legit/'],['/es/juegos-en-prime-opinion-ofertas-altas-ganancias/','/es/prime-opinion-opiniones-como-funciona-paga/'],['/pt/jogos-no-prime-opinion-ofertas-e-grandes-recompensas/','/pt/prime-opinion-como-funciona-e-confiavel-paga-mesmo/'],
 ['/en/nordvpn-vs-surfshark-2026-comparison/','/en/surfshark-vpn-how-it-works-devices-guide/'],['/es/nordvpn-vs-surfshark-comparativa-2026/','/es/surfshark-vpn-como-funciona-dispositivos-guia/'],['/pt/nordvpn-vs-surfshark-comparativo-2026/','/pt/surfshark-vpn-como-funciona-dispositivos-guia/'],
 ['/en/freecash-reviews-is-it-legit-or-scam/','/en/freecash-offers-referrals-guide/'],['/es/freecash-opiniones-es-confiable-si-paga/','/es/freecash-ofertas-invitaciones/'],['/pt/freecash-e-confiavel-paga-mesmo-avaliacoes/','/pt/freecash-ofertas-convites/'],
 ['/en/freecash-bonus-codes-withdrawal-methods-guide/','/en/freecash-offers-referrals-guide/'],['/es/freecash-codigo-de-bono-como-retirar-dinero/','/es/freecash-ofertas-invitaciones/'],['/pt/freecash-codigo-bonus-como-sacar-dinheiro/','/pt/freecash-ofertas-convites/'],
 ['/en/freecash-games-and-offers-how-to-earn-more/','/en/freecash-offers-referrals-guide/'],['/es/freecash-juegos-y-ofertas-como-ganar-mas/','/es/freecash-ofertas-invitaciones/'],['/pt/freecash-jogos-e-ofertas-como-ganhar-mais/','/pt/freecash-ofertas-convites/'],
 ['/en/pawns-app-payout-methods-referral-bonus/','/en/pawns-app-review-how-it-works/'],['/es/pawns-app-metodos-de-pago-bono-invitacion/','/es/pawns-app-como-funciona-guia-completo/'],['/pt/pawns-app-como-sacar-metodos-bono-convite/','/pt/pawns-app-como-funciona-guia-completo/'],
 ['/en/pawns-app-games-offers-guide/','/en/pawns-app-review-how-it-works/'],['/es/pawns-app-juegos-ofertas-niveles/','/es/pawns-app-como-funciona-guia-completo/'],['/pt/pawns-app-jogos-e-ofertas-passo-a-passo/','/pt/pawns-app-como-funciona-guia-completo/'],
 ['/en/pawns-app-surveys-daily-earnings/','/en/pawns-app-review-how-it-works/'],['/es/pawns-app-encuestas-pagadas-ganancias/','/es/pawns-app-como-funciona-guia-completo/'],['/pt/pawns-app-pesquisas-remuneradas-ganhos/','/pt/pawns-app-como-funciona-guia-completo/'],
 ['/en/swagbucks-surveys-and-cashback-shopping-guide/','/en/swagbucks-review-how-it-works-is-it-legit/'],['/es/encuestas-pagadas-y-cashback-en-swagbucks/','/es/como-funciona-swagbucks-opiniones-paga/'],['/pt/pesquisas-remuneradas-e-cashback-swagbucks/','/pt/como-funciona-swagbucks-e-confiavel-paga/'],
 ['/en/how-to-cash-out-swagbucks-paypal-gift-cards/','/en/swagbucks-review-how-it-works-is-it-legit/'],['/es/como-retirar-dinero-swagbucks-paypal-tarjetas/','/es/como-funciona-swagbucks-opiniones-paga/'],['/pt/como-sacar-no-swagbucks-paypal-gift-cards/','/pt/como-funciona-swagbucks-e-confiavel-paga/'],
 ['/en/swagbucks-games-guide-milestones-tracking/','/en/swagbucks-review-how-it-works-is-it-legit/'],['/es/juegos-swagbucks-como-ganar-seguimiento/','/es/como-funciona-swagbucks-opiniones-paga/'],['/pt/jogos-swagbucks-como-ganhar-rastreamento/','/pt/como-funciona-swagbucks-e-confiavel-paga/'],
 ['/en/attapoll-payout-proof-paypal/','/en/attapoll-cash-out-paypal/'],['/es/attapoll-pago-paypal-comprobante/','/es/como-retirar-dinero-attapoll/'],['/pt/attapoll-pagou-paypal-comprovante/','/pt/como-sacar-no-attapoll/'],
 ['/en/download-tiktok-lite/','/en/tiktok-lite-rewards-cashout/'],['/es/descargar-tiktok-lite/','/es/tiktok-lite-recompensas-retiro/'],['/pt/baixar-tiktok-lite/','/pt/tiktok-lite-recompensas-saque/'],
 ['/en/how-to-get-free-dramabox-coins-unlock-episodes/','/en/dramabox-app-review-free-or-paid-safe/'],['/es/como-ver-dramabox-gratis-conseguir-monedas/','/es/dramabox-es-confiable-gratis-o-de-paga/'],['/pt/como-assistir-dramabox-gratis-ganhar-moedas/','/pt/dramabox-e-pago-ou-gratuito-confiavel-review/'],
 ['/pt/dramagood-paga-mesmo/','/pt/dramagood-saque-minimo/']
]);
const noindexRoutes=new Set(['/en/run-team-invite-code/','/es/codigo-de-invitacion-run-team/','/pt/codigo-de-convite-run-team/','/en/banco-inter-invite-code/','/es/codigo-invitacion-banco-inter/','/en/nordvpn-how-it-works-public-wifi-guide/','/es/nordvpn-como-funciona-guia-wifi-publico/','/pt/nordvpn-como-funciona-guia-wifi-publico/','/en/kaspersky-antivirus-mobile-pc-protection-guide/','/es/kaspersky-antivirus-proteccion-movil-pc-guia/','/pt/kaspersky-antivirus-protecao-celular-pc-guia/']);
const arrowWinStore='https://play.google.com/store/apps/details?id=com.qrgame.arrowwin';
const arrowWinEarnRoutes=new Set(['en/arrow-win-money-making-game/index.html','es/arrow-win-app-ganar-dinero/index.html','pt/arrow-win-jogo-ganhar-dinheiro/index.html']);
const arrowWinEarnInviteUrl='https://aw.shareearn1.com/?code=V15TT';
const arrowWinEarnPlayUrl='https://play.google.com/store/apps/details?id=com.qrgame.arrowwin&amp;referrer=code%3DV15TT';
const runTeamRoutes=new Set(['en/run-team-invite-code/index.html','es/codigo-de-invitacion-run-team/index.html','pt/codigo-de-convite-run-team/index.html']);
const meloloRoutes=new Set(['en/does-melolo-pay-real-money/index.html','es/melolo-paga-de-verdad/index.html','pt/melolo-paga-mesmo/index.html']);
const meloloStore='https://play.google.com/store/apps/details?id=com.worldance.drama';
const runTeamInviteUrl='https://d3oi8atn0xpwup.cloudfront.net/rt/index_3.html?id=67080261';
const attr=(tag,name)=>tag.match(new RegExp(`(?:^|\\s)${name}="([^"]*)"`))?.[1];
function targetFile(url){const pathname=decodeURIComponent(url.pathname);return path.join(root,pathname.endsWith('/')?pathname+'index.html':pathname);}
for(const [file,html] of htmls){
 const relative=path.relative(root,file);if(relative==='404.html')continue;
 const locale=relative.split(path.sep)[0];assert.equal((html.match(/<h1\b/g)||[]).length,1,`${relative}: one h1`);
 const title=html.match(/<title>(.*?)<\/title>/s)?.[1];assert(title,relative+' title');assert(!titles.has(title),relative+' unique title');titles.add(title);assert(html.includes('property="og:site_name" content="apps308"'),relative+' og:site_name');
 const canonical=[...html.matchAll(/<link\b[^>]*>/g)].map(m=>m[0]).find(t=>attr(t,'rel')==='canonical');assert(canonical,relative+' canonical');const canonicalUrl=attr(canonical,'href');assert(canonicalUrl?.startsWith(origin),relative+' canonical origin');
 const alternates=[...html.matchAll(/<link\b[^>]*>/g)].map(m=>m[0]).filter(t=>attr(t,'rel')==='alternate');
 const unpairedWithdrawal=relative==='en/dramagood-minimum-withdrawal/index.html'||relative==='es/como-retirar-dinero-de-dramagood/index.html';
 assert.equal(alternates.length,unpairedWithdrawal?3:4,relative+' alternate count');
 for(const lang of ['en','es','pt','x-default']){if(unpairedWithdrawal&&lang==='pt'){assert(!alternates.some(t=>attr(t,'hreflang')==='pt'),relative+' no unpaired pt hreflang');continue;}const tag=alternates.find(t=>attr(t,'hreflang')===lang);assert(tag,relative+' '+lang);const url=new URL(attr(tag,'href'));assert(files.includes(targetFile(url)),relative+' alternate exists '+url);if(lang!=='x-default'&&['en','es','pt'].includes(locale)){const counterpart=htmls.get(targetFile(url));assert(counterpart?.includes(`hreflang="${locale}" href="${canonicalUrl}"`),relative+' reciprocal alternate');}}
 if(unpairedWithdrawal)assert(html.includes('href="/pt/dramagood-saque-minimo/"'),relative+' language switcher points pt to unified dramagood guide');
 for(const match of html.matchAll(/<(?:a|img|script|link)\b[^>]*>/g)){const tag=match[0];const raw=attr(tag,'href')||attr(tag,'src');if(!raw||raw.startsWith('#')||raw.startsWith('data:')||raw.startsWith('mailto:'))continue;const url=new URL(raw,canonicalUrl);if(url.origin!==origin)continue;assert(files.includes(targetFile(url)),relative+' internal target '+raw);links++;}
 const schemas=[...html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)].flatMap(m=>JSON.parse(m[1]));
 const articleSchema=schemas.find(s=>s['@type']==='Article');
 if(!articleSchema)assert(title.includes('apps308'),relative+' branding');
 if(articleSchema){
  assert(/^\d{4}-\d{2}-\d{2}$/.test(articleSchema.datePublished),relative+' publication date');
  assert(/^\d{4}-\d{2}-\d{2}$/.test(articleSchema.dateModified)&&articleSchema.dateModified>=articleSchema.datePublished,relative+' modification date');
  const visibleDate=html.match(/<time\b[^>]*datetime="([^"]+)"/i)?.[1];
  assert.equal(visibleDate,articleSchema.dateModified,relative+' visible/schema updated date');
  articleDates.set(canonicalUrl,articleSchema.dateModified);
 }
 const analyticsTag='<script>\n  window.dataLayer = window.dataLayer || [];\n  window.dataLayer.push({\'gtm.start\': new Date().getTime(), event: \'gtm.js\'});\n</script><script async src="https://www.googletagmanager.com/gtm.js?id=GTM-NZJRRRLM"></script>';
 assert(html.includes(analyticsTag),relative+' analytics tag');
 if(schemas.some(s=>s['@type']==='Article')){assert(!title.includes(' | apps308'),relative+' article title without site suffix');articleCount++;assert.equal(/<meta name="robots" content="noindex,follow"\/?>/.test(html),noindexRoutes.has('/'+relative.split(path.sep).join('/').replace(/index\.html$/,'')),relative+' noindex only on guides kept out of search');assert(schemas.some(s=>s['@type']==='FAQPage'),relative+' faq');if(!arrowWinEarnRoutes.has(relative)&&!runTeamRoutes.has(relative)&&!relative.includes('freecash')&&!relative.includes('pawns')&&!relative.includes('prime')&&!relative.includes('attapoll')&&!relative.includes('tiktok-lite'))assert(!/<script(?![^>]*type="application\/ld\+json")[^>]*>/g.test(html.replace(analyticsTag,'')),relative+' zero client JS');assert(html.includes('srcset=')||html.includes('<img'),relative+' screenshot included');if(relative.includes('swagbucks')&&!relative.includes('prime')){assert(html.includes('https://www.swagbucks.com/p/register?rb=NPHSOu1zhQuqNHgx&amp;rp=1'),relative+' swagbucks affiliate link');assert(html.includes('rel="sponsored noopener"'),relative+' sponsored rel');}if(relative.includes('pawns')){assert(html.includes('https://discoverpawns.eu/6823713'),relative+' pawns affiliate link');}if(relative.includes('prime')){assert(html.includes('https://primeopinion.com/register?ref=a32dad65-3bc5-4c37-af10-4f7590595b0d'),relative+' primeopinion affiliate link');}if(relative.includes('attapoll')){assert(html.includes('https://attapoll.app/join/cgfky'),relative+' attapoll invite link');assert(html.includes('rel="sponsored noopener"'),relative+' attapoll sponsored rel');}if(relative.includes('bloop-pop')){assert(html.includes('https://blooppop.silentgujranwala.com/invite.br.html?code=xaw6mm'),relative+' blooppop invite link');assert(html.includes('rel="sponsored noopener"'),relative+' blooppop sponsored rel');}if(relative.includes('banco-inter')){assert(html.includes('https://inter-co.onelink.me/Qyu7/ste2n6tb'),relative+' bancointer invite link');assert(html.includes('rel="sponsored noopener"'),relative+' bancointer sponsored rel');}if(relative.includes('tiktok-lite')){assert(html.includes('https://www.tiktok.com/d/4/ZS9fcGCx9xhYn-v2KXS/'),relative+' tiktoklite invite link');assert(html.includes('rel="sponsored noopener"'),relative+' tiktoklite sponsored rel');}}
 if(arrowWinEarnRoutes.has(relative)){
  assert(articleSchema,relative+' Arrow Win earn article schema');
  assert(articleSchema.about?.url===arrowWinStore,relative+' verified Arrow Win store in Article about');
  const copyButtons=[...html.matchAll(/<button\b[^>]*>/g)].filter(([tag])=>attr(tag,'data-copy')==='V15TT');
  assert.equal(copyButtons.length,1,relative+' arrowwin earn copy button');
  assert(html.includes(arrowWinEarnInviteUrl),relative+' arrowwin invite link');
  assert(html.includes(arrowWinEarnPlayUrl),relative+' arrowwin play store referrer link');
  assert(html.includes('rel="sponsored noopener"'),relative+' arrowwin sponsored rel');
  const scripts=html.replace(analyticsTag,'').match(/<script(?![^>]*type="application\/ld\+json")[^>]*>/g)||[];
  assert.equal(scripts.length,1,relative+' script only for invite copy button');
  assert.equal((html.match(/<figure class="article-figure"/g)||[]).length,10,relative+' ten editorial screenshots');
 }
 if(runTeamRoutes.has(relative)){
  assert(articleSchema,relative+' Run Team article schema');
  assert(articleSchema.about?.url==='https://play.google.com/store/apps/details?id=com.runteam.android',relative+' verified Run Team store in Article about');
  const copyButtons=[...html.matchAll(/<button\b[^>]*>/g)].filter(([tag])=>attr(tag,'data-copy')==='67080261');
  assert.equal(copyButtons.length,1,relative+' runteam copy button');
  assert(html.includes(runTeamInviteUrl),relative+' runteam invite link');
  assert(html.includes('rel="sponsored noopener"'),relative+' runteam sponsored rel');
  const scripts=html.replace(analyticsTag,'').match(/<script(?![^>]*type="application\/ld\+json")[^>]*>/g)||[];
  assert.equal(scripts.length,1,relative+' script only for invite copy button');
  assert.equal((html.match(/<figure class="article-figure"/g)||[]).length,7,relative+' seven editorial screenshots');
 }
 if(meloloRoutes.has(relative)){
  assert(articleSchema,relative+' Melolo article schema');
  assert(articleSchema.about?.url===meloloStore,relative+' verified Melolo store in Article about');
  assert.equal((html.match(/<figure class="article-figure[" ]/g)||[]).length,3,relative+' three Melolo screenshots');
  assert(html.includes(`href="${meloloStore}"`),relative+' Melolo Google Play link');
 }
 for(const m of html.matchAll(/<img\b[^>]*>/g)){assert(attr(m[0],'alt'),relative+' alt');assert(attr(m[0],'width')&&attr(m[0],'height'),relative+' dimensions');assert(attr(m[0],'loading')==='lazy',relative+' lazy image');imageCount++;}
 for(const schema of schemas)assert(!schema.aggregateRating,relative+' no invented ratings');
 assert(!schemas.some(s=>s['@type']==='SoftwareApplication'),relative+' no SoftwareApplication item (it requires ratings)');
}
assert.equal(articleCount,128,'128 localized articles');
for(const route of noindexRoutes){const home=htmls.get(path.join(root,route.split('/')[1],'index.html'));assert(home&&!home.includes(`href="${route}"`),route+' not listed on home');}
for(const route of meloloRoutes)assert(htmls.has(path.join(root,route)),route+' generated');
const redirects=await readFile(path.join(root,'_redirects'),'utf8');
assert(!redirects.includes('/ /en/ 302'),'root language redirect is handled by the Worker, not a fixed /en/ rule');
assert(redirects.includes('/pt/dramagood-paga-mesmo/ /pt/dramagood-saque-minimo/ 301'),'retired dramagood pt redirect');
const {localeFromAcceptLanguage}=await import('../worker/index.js');
assert.equal(localeFromAcceptLanguage('pt-BR,pt;q=0.9,en;q=0.8'),'pt');
assert.equal(localeFromAcceptLanguage('es-MX,es;q=0.9'),'es');
assert.equal(localeFromAcceptLanguage('fr-FR,fr;q=0.9'),'en');
assert.equal(localeFromAcceptLanguage('en-US,pt;q=0.8'),'en');
assert.equal(localeFromAcceptLanguage(''),'en');
assert.equal(localeFromAcceptLanguage(null),'en');
for(const [from,to] of retiredRoutes){assert(!files.includes(path.join(root,from,'index.html')),from+' retired');assert(redirects.includes(`${from} ${to} 301`),from+' 301 redirect');assert(files.includes(path.join(root,to,'index.html')),to+' redirect target');for(const html of htmls.values())assert(!html.includes(`href="${from}"`),from+' no internal links');}
const sitemap=await readFile(path.join(root,'sitemap-0.xml'),'utf8');assert(sitemap.includes('x-default'),'sitemap x-default');for(const lang of ['en','es','pt'])assert(sitemap.includes(`hreflang="${lang}"`),'sitemap '+lang);
const sitemapEntries=new Map([...sitemap.matchAll(/<url>(.*?)<\/url>/gs)].map(match=>[match[1].match(/<loc>(.*?)<\/loc>/)?.[1],match[1]]));
for(const [url,date] of articleDates){if(noindexRoutes.has(new URL(url).pathname)){assert(!sitemapEntries.has(url),url+' kept out of sitemap');continue;}const entry=sitemapEntries.get(url);assert(entry,url+' sitemap entry');assert.equal(entry.match(/<lastmod>(.*?)<\/lastmod>/)?.[1]?.slice(0,10),date,url+' sitemap modification date');}
assert(files.includes(path.join(root,'robots.txt')));assert(files.includes(path.join(root,'social.png')));
console.log(`PASS: ${pages.length} HTML pages, ${articleCount} articles, ${links} local references, ${imageCount} optimized images; canonical, reciprocal hreflang, schema and sitemap verified.`);
