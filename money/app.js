{
const $=i=>document.getElementById(i),e=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const C={ // id:[label,group,colour]
yt:['Google / YouTube','in','#ff0074'],
hf:['','in','#38c6ff'],hb:['','in','#38c6ff'],hc:['','in','#38c6ff'],
me:['Merch','in','#a67bff'],af:['Affiliates','in','#00be00'],sp:['Other sponsors','in','#ffd23f'],dr:['Driving and coaching work','in','#ff8b3d'],oi:['Other income','in','#a29aae'],
wage:['My wages','me'],pers:['Personal spending','me'],tax:['Tax paid to HMRC','tax'],move:['Moved to or from my pots','move'],own:['My own money put in','move'],odd:["Don't recognise this",'odd'],
race:['Kart weekend: entry fees and track time','cost'],khot:['Kart weekend: accommodation','cost'],ktrav:['Kart weekend: travel and fuel','cost'],kfood:['Kart weekend: food and drink','cost'],week:['Kart weekend: other costs','cost'],part:['Kart parts, tyres and repairs','cost'],kit:['Race suits, helmets and safety kit','cost'],brand:['Branded clothing for filming','cost'],trav:['Other travel and food (not karting)','cost'],film:['Camera and computer gear','cost'],crew:['Photographers, video help and freelancers','cost'],ad:['Advertising, posters and branding','cost'],prize:['Competition prizes and giveaways','cost'],soft:['Software and subscriptions','cost'],phone:['Phone and internet','cost'],post:['Postage and stationery','cost'],ins:['Insurance and licences','cost'],train:['Training courses','cost'],acct:['Accountant and professional fees','cost'],bank:['Bank charges','cost'],oc:['Other costs','cost']};
const KW=['race','khot','ktrav','kfood','week'],KN=c=>(x=>x[0].toUpperCase()+x.slice(1))(C[c][0].slice(14));
const SRC=[['Google / YouTube',['yt']],['',['hf','hb','hc']],['Merch',['me']],['Affiliates',['af']],['Other sponsors',['sp']],['Driving and coaching work',['dr']],['Other income',['oi']]];
// Names of your own suppliers and sponsors are kept with your data on your device, never in this file
let CFG={};const SUB={hf:'sponsorship',hb:'bonus',hc:'commission'},RX={};
const X=k=>RX[k]??=new RegExp(CFG.rx?.[k]||'(?!)');
function setCfg(c){CFG=c||{};for(const k in RX)delete RX[k];const n=CFG.sponsor||'Main sponsor';SRC[1][0]=n;for(const k in SUB)C[k][0]=n+' '+SUB[k]}
setCfg();
const MN='Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ');
let U=[],NEW=[],AL=null,T=[],R={},W={},O={biz:'sole',sal:'div',pot:0,owed:0,oth:0},demo=false,ready=false;
let V={y:'',m:'',mode:'in',n:60},P=null;
const gbp=(p,d=0)=>(p<0?'-':'')+'£'+(Math.abs(p)/100).toLocaleString('en-GB',{minimumFractionDigits:d,maximumFractionDigits:d});
const nk=t=>(t.a>0?'+':'-')+t.n.toLowerCase().replace(/[^a-z ]/g,' ').replace(/\s+/g,' ').trim();
const day=d=>+d.slice(8)+' '+MN[d.slice(5,7)-1]+' '+d.slice(0,4);
const ty=d=>{const y=+d.slice(0,4);return d.slice(5)>='04-06'?y:y-1};

// t: bank text, note and reference. g: the category chosen in Mettle
function auto(t){const c=auto0(t);return c=='trav'?trip(t):fine(c,t)}
// splits travel, hotels and food. Your own note counts first, then the name. Assumed to be a kart weekend unless the note says otherwise
function trip(t){const o=(t.o||'').toLowerCase(),n=t.n.toLowerCase(),g=(t.g||'').toLowerCase();
 if(/coaching|\bawards/.test(o)||X('notkart').test(o)||X('notkartName').test(n))return'trav';if(/^(the |my |kart |car )*(fuel|charging)/.test(o))return'ktrav';
 for(const s of[o,n]){if(/food|lunch|dinner|breakfast|coffee|drink|snack|\btea\b/.test(s))return'kfood';if(/charg|fuel|petrol|toll\b|parking|flight|trophy/.test(s))return'ktrav';if(/hotel|\bhtl\b|premier inn|travelodge|booking\.com|airbnb|bedding/.test(s)||X('hotel').test(s))return'khot'}
 if(/plug inn|electra|fuuse|ev power|shell|esso|texaco|\bbp\b|\bmfg\b|service|serv\b|filling|ferr(y|ies)|easyjet|ryanair|trainline|uber|eurotunnel/.test(n)&&!/catering/.test(n)||X('travel').test(n)||/motor|travel/.test(g))return'ktrav';
 return'kfood'}
function auto0(t){const n=t.n.toLowerCase(),s=n+' '+(t.t||'').toLowerCase(),g=(t.g||'').toLowerCase(),i=t.a>0,h=r=>r.test(s),c=r=>r.test(g);
 if(h(/\bpots?\b|internal transfer/))return'move';
 if(/\bhmrc\b|hm revenue/.test(s))return'tax';
 if(i){if(X('me').test(n)||c(/another account/))return'own';if(c(/refund/))return h(/fuel|hotel|travel|food/)?'trav':'oc';
  if(h(/google|youtube|adsense/))return'yt';
  if(h(X('sponsor')))return h(/commission|affiliate/)?'hc':h(/bonus/)||t.a!=CFG.fee?'hb':'hf';
  if(h(/shopify/))return'af';if(h(/merch/)||h(X('merch')))return'me';if(h(/collabs|affiliate|awin/)||h(X('aff')))return'af';
  if(h(/sponsor/)||h(X('otherSponsor')))return'sp';if(h(/coaching/)||h(X('driving')))return'dr';if(h(X('otherCost')))return h(X('insure'))?'ins':'oc';
  if(c(/sales/)||h(/\binterest\b/))return'oi';return''}
 if(h(/\bwages?\b|\bdrawings\b|\bsalary\b/))return'wage';if(c(/personal/))return X('me').test(n)?'wage':'pers';
 if(X('me').test(n)&&!g)return'wage';
 const race=/\bentry|race fee|practice|\bnkc\b|super ?one|accesskarting|access karting|daytona|whilton mill$|red lodge karting|karting north east|race weekend|buckmore|rye house|silverstone\.co|teesside motorsports|g\.?y\.?g\.? karting|fulbeckkart|kart club|motorsport world/,
 part=/tyre|\bparts|steering|sprocket|engine|dipstick|visor|helmet|race ?suit|\bsuit\b|racewear|chassis|demon tweeks|kart tool|wheels|duct tape|chain|loom|kartpart/,
 trav=/charg|fuel|petrol|parking|toll\b|ferr(y|ies)|shell|esso|texaco|\bbp\b|\bmfg\b|fuuse|electra|plug inn|service|raststaette|hotel|\bhtl\b|\binn\b|premier inn|booking\.com|airbnb|easyjet|ryanair|airport|airside|trainline|airpo|food|lunch|dinner|breakfast|coffee|drink|starbucks|strb|costa|greggs|mcdonald|burger ?king|tesco|sainsbury|asda|morrisons|m&s|co op|pret\b|nando|subway|kfc|popeyes|tim hortons|restaurant|ristorante|\bbar\b|cafe|catering|brewery|greene king|welcome break|moto\b|roadchef|autogrill|selecta|nestle|deliveroo|just eat|farmshop|tabaccheria|terrazza|stazione|sf connec/,
 soft=/adobe|vidiq|canva|epidemic|artlist|anthropic|claude|openai|chatgpt|apple|microsoft|dropbox|discord|spotify|opus clip|mailerlite|youtube|\bgoogle\b|expressvpn|sqsp|squarespace|wondersd|mylaps|smugmug/,
 ad=/photo|video|fiverr|poster|flier|stickers|google ads/,film=/\bdji\b|gopro|insta360|camera|graphics card|amazon/;
 if(c(/accommodation|travel/))return'trav';if(c(/software/))return'soft';if(c(/advertising/))return'ad';if(c(/insurance/)||h(/insurance/)||h(X('insure')))return'ins';if(c(/bank|accountan|sundr/)||h(/accountancy|withdrawal fee/)||h(X('otherCost')))return'oc';
 if(c(/computer/))return'film';if(c(/legal/))return(h(part)||h(X('part')))&&!h(race)?'part':h(/photo/)?'ad':'race';if(c(/materials|capital/))return'part';
 if(c(/subcontract/))return h(/entry|race/)&&!h(/photo|suit/)?'race':h(/suit/)?'part':'ad';
 if(c(/motor|office|equipment/))return h(/fuel|charg|toll|ferr|parking/)&&!h(/tyre/)?'trav':h(race)&&!h(part)&&!h(X('part'))?'race':'part';
 for(const[k,r,x]of[['ad',/google ads|photo/],['trav',/\bfood\b|\bfuel\b/],['race',race],['film',film,'film'],['part',part,'part'],['soft',soft],['ad',ad,'ad'],['trav',trav,'travAny']])if(h(r)||x&&h(X(x)))return k;
 return''}
// The kart track rule: a track payment with no Mettle note or category is judged on its size
const TRK=/silverstone|whilton mill|karting|kart ?(club|track|raceway|circuit|p\b|r\b)|kartcenter|pro ?kart gmbh|red lodge|buckmore|rye house|teesside motorsport|rowrah|llandow|fulbeck|\bg\.? ?y\.? ?g\b|warden law|daytona|formula fast|shenington|clay pigeon|three sisters|larkhall|lydd|forest edge|glan y gors/,
 NOTRK=/catering|restaurant|cafe|merchandise|components|\bshop\b|parts|engineering|access ?karting|hotel|service/;
const track=t=>{const n=t.n.toLowerCase();return O.trkOff||t.a>0||t.o||t.g||!TRK.test(n)||NOTRK.test(n)||/^(part|kit|brand)$/.test(auto(t))?'':-t.a>=(O.trk??50)*100?'race':'kfood'};
const hits=(u,t)=>t.n.toLowerCase().includes(u.q)&&(C[u.c]?.[1]=='in')==(t.a>0)&&(u.op=='any'||(u.op=='min'?Math.abs(t.a)>=u.amt:Math.abs(t.a)<u.amt));
// latest say wins: one payment, then a supplier, then a rule, then what the note or name suggests
const cat=t=>{if(t.c)return t.c;if(t.a<0&&X('watch').test(t.n.toLowerCase()))return'odd';const k=nk(t);if(R[k])return R[k];const u=U.find(u=>hits(u,t));if(u)return u.c;const a=auto(t);return!a&&W[k]||track(t)||a};

function calc(L){const o={by:{},all:0,inc:0,cost:0,wage:0,tax:0,mi:0,mo:0,ui:0,uo:0,uc:0,ref:0};
 for(const t of L){const c=cat(t),g=C[c]?.[1];if(t.a>0)o.all+=t.a;o.by[c]=(o.by[c]||0)+t.a;
  if(!g){o.uc++;t.a>0?o.ui+=t.a:o.uo-=t.a}
  else if(g=='in'){o.inc+=t.a;if(t.a<0)o.ref+=t.a}
  else if(g=='odd')o.odd=(o.odd||0)-t.a;else{if(g=='cost')o.cost-=t.a;if(g=='me')o.wage-=t.a;if(g=='tax')o.tax-=t.a;
   if(c=='move')t.a>0?o.mi+=t.a:o.mo-=t.a;else if(c=='own')o.own=(o.own||0)+t.a;else if(t.a>0)o.ref+=t.a}}
 return o}
// pounds in, pounds out
function sole(profit,other){const it=x=>{const pa=Math.max(0,12570-Math.max(0,x-100000)/2),b=Math.max(0,x-pa);return Math.min(b,37700)*.2+Math.max(0,Math.min(b,125140)-37700)*.4+Math.max(0,b-125140)*.45};
 profit=Math.max(0,profit);return it(profit+other)-it(other)+Math.max(0,Math.min(profit,50270)-12570)*.06+Math.max(0,profit-50270)*.02}
function corp(p){p=Math.max(0,p);return p<=5e4?p*.19:p>=25e4?p*.25:p*.25-(25e4-p)*.015}
const ms=d=>Date.UTC(+d.slice(0,4),d.slice(5,7)-1,+d.slice(8));
function taxFor(y){const L=T.filter(t=>ty(t.d)==y),o=calc(L),a=y+'-04-06',z=(y+1)+'-04-05';
 const ds=T.map(t=>t.d).sort(),s=ds[0]>a?ds[0]:a,f=ds.at(-1)<z?ds.at(-1):z,days=Math.max(28,Math.round((ms(f)-ms(s))/864e5)+1);
 const ltd=O.biz=='ltd',p=(o.inc-o.cost-(ltd&&O.sal=='sal'?o.wage:0))/100,fn=x=>ltd?corp(x):sole(x,+O.oth||0);
 const yr=p*Math.max(1,365/days),rate=yr>0?fn(yr)/yr:0;return{p,rate,due:Math.max(0,p*rate),now:fn(p),yr,late:s>y+'-05-06',s,f,uc:o.uc}}

const span=()=>{if(V.y=='12'){const l=T.map(t=>t.d).sort().at(-1),y=+l.slice(0,4),m=+l.slice(5,7);const k=[];for(let i=11;i>=0;i--){const q=y*12+m-1-i;k.push(Math.floor(q/12)+'-'+String(q%12+1).padStart(2,'0'))}return{k,f:t=>k.includes(t.d.slice(0,7))}}
 const y=+V.y,k=[];for(let i=0;i<13;i++){const q=y*12+3+i;k.push(Math.floor(q/12)+'-'+String(q%12+1).padStart(2,'0'))}return{k,f:t=>ty(t.d)==y}};

function render(){
 const has=T.length>0;$('app').hidden=$('nav').hidden=!has;if(!has)tab('home');$('empty').hidden=has||!ready;$('period').hidden=!has;$('add').disabled=!ready;
 if(!has){$('total').textContent='';$('sub').textContent='';if(ready)$('lead').textContent='See what you really earned, where it came from and what to keep for tax.';return}
 const ys=[...new Set(T.map(t=>ty(t.d)))].sort((a,b)=>b-a);if(V.y!='12'&&!ys.includes(+V.y))V.y=String(ys[0]);
 $('period').innerHTML=ys.map(y=>`<option value="${y}">Tax year ${y}/${String(y+1).slice(2)}</option>`).join('')+'<option value="12">Last 12 months</option>';$('period').value=V.y;
 const sp=span(),Y=T.filter(sp.f);let k=sp.k;if(k.length>12&&!Y.some(t=>t.d.startsWith(k[12])))k=k.slice(0,12);
 if(V.m&&!k.includes(V.m))V.m='';
 const L=V.m?Y.filter(t=>t.d.startsWith(V.m)):Y,o=calc(L),nm=V.m?MN[V.m.slice(5)-1]+' '+V.m.slice(0,4):V.y=='12'?'the last 12 months':`tax year ${V.y}/${String(+V.y+1).slice(2)}`;
 $('lead').textContent='You earned in '+nm;$('total').textContent=gbp(o.inc);
 const act=k.filter(m=>Y.some(t=>t.d.startsWith(m))).length;
 $('sub').textContent=V.m?'':`About ${gbp(o.inc/Math.max(1,act))} a month`;
 say();
 // chart
 const M=k.map(m=>calc(Y.filter(t=>t.d.startsWith(m)))),val=x=>V.mode=='in'?SRC.reduce((s,[,c])=>s+Math.max(0,c.reduce((a,i)=>a+(x.by[i]||0),0)),0):Math.max(0,V.mode=='cost'?x.cost:x.wage);
 const mx=Math.max(100,...M.map(val)),st=(()=>{const r=mx/100/4,p=10**Math.floor(Math.log10(r));return[1,2,2.5,5,10].find(q=>q*p>=r)*p*100})(),top=Math.ceil(mx/st)*st;
 $('ax').innerHTML=Array.from({length:Math.round(top/st)+1},(_,i)=>{const v=i*st/100;return`<span style="bottom:${i*st/top*100}%">£${v>=1000?+(v/1000).toFixed(1)+'k':+v.toFixed(2)}</span>`}).join('');
 $('cols').innerHTML=k.map((m,i)=>{const x=M[i],b=V.mode=='in'?SRC.map(([,c])=>[c.reduce((a,j)=>a+(x.by[j]||0),0),C[c[0]][2]]):[[val(x),V.mode=='cost'?'#ff8b3d':'#38c6ff']];
  return`<button data-m="${m}" aria-pressed="${V.m==m}" aria-label="${MN[m.slice(5)-1]} ${m.slice(0,4)}, ${gbp(val(x))}"><div class="bar">${b.map(([v,c])=>v>0?`<div style="height:${v/top*100}%;background:${c}"></div>`:'').join('')}</div><span>${MN[m.slice(5)-1]}</span></button>`}).join('');
 for(const b of $('mode').children)b.setAttribute('aria-pressed',b.dataset.v==V.mode);
 $('hint').textContent=V.m?'Tap the month again to go back to the whole year.':'Tap a month to see just that month.';
 // sources
 $('src').innerHTML=SRC.map(([l,c])=>{const v=c.reduce((a,i)=>a+(o.by[i]||0),0);
  const d=c[0]=='hf'&&v?`<small>${c.filter(i=>o.by[i]).map(i=>SUB[i]+' '+gbp(o.by[i])).join(', ')}</small>`:'';
  return`<div class="row"><i style="background:${C[c[0]][2]}"></i><span>${l}</span><b class="num">${gbp(v)}</b>${d}</div>`}).join('')+(o.ui?`<div class="row"><i style="border:2px dashed var(--pink)"></i><span>Not sorted yet, so not counted</span><b class="num">${gbp(o.ui)}</b></div>`:'');
 const ln=(a,b,c='')=>`<div class="${c}"><span>${a}</span><span class="num">${b}</span></div>`;
 $('rec').innerHTML=ln('Everything that landed in the account',gbp(o.all))+ln('Moved back out of your own pots',gbp(-o.mi))+(o.own?ln('Your own money put in',gbp(-o.own)):'')+(o.ref?ln('Refunds and corrections',gbp(-o.ref)):'')+(o.ui?ln('Not sorted yet',gbp(-o.ui)):'')+ln('What you really earned',gbp(o.inc),'tot');
 $('out').innerHTML=ln('Wages paid to yourself',gbp(-(o.by.wage||0)),'tot')+(o.by.pers?ln('Personal spending on the card',gbp(-o.by.pers)):'')+Object.keys(C).filter(c=>C[c][1]=='cost'&&o.by[c]&&!KW.includes(c)).map(c=>ln(C[c][0],gbp(-o.by[c]))).join('')+(KW.some(c=>o.by[c])?`<div class="kw"><span>Kart weekends in total</span><span class="num">${gbp(-KW.reduce((a,c)=>a+(o.by[c]||0),0))}</span></div>`+KW.filter(c=>o.by[c]).map(c=>ln(KN(c),gbp(-o.by[c]),'sub')).join(''):'')+ln('Tax paid to HMRC',gbp(o.tax))+(o.odd?`<div class="kw"><span>Not recognised (left out of costs)</span><span class="num">${gbp(o.odd)}</span></div>`:'')+(o.uo?ln('Not sorted yet',gbp(o.uo)):'')+ln('Profit (earned minus costs)',gbp(o.inc-o.cost),'tot');
 // tax
 const y=V.y=='12'?ys[0]:+V.y,x=taxFor(y),lab=y+'/'+String(y+1).slice(2),need=x.due+(+O.owed||0),gap=need-(+O.pot||0),g=v=>gbp(v*100),ltd=O.biz=='ltd';
 $('th').textContent='Tax to have set aside by now';$('tv').textContent=g(need);
 $('tp').textContent=x.p<=0?`No profit in ${lab} so far, so nothing to set aside for this year.`:`Keep about ${Math.ceil(x.rate*100)}p of every £1 of profit in ${lab}.`;
 $('tl').innerHTML=ln(`Profit so far in ${lab}`,g(x.p))+ln(`${ltd?'Corporation Tax':'Income Tax and National Insurance'} on that`,g(x.due))+(+O.owed?ln('Still owed for earlier years',g(+O.owed)):'')+ln('In your tax pot',g(+O.pot||0))+ln(gap>0.5?'Still to put away':'You have spare',g(Math.abs(gap)),'tot');
 $('tn').textContent=(x.uc?`${x.uc} payment${x.uc>1?'s':''} in this tax year still need sorting, so this may change. `:'')+(x.late?`Your data starts on ${day(x.s)}, so earlier profit is missing. `:'')+`Based on profit continuing at this pace, about ${g(x.yr)} for the year. If you earned nothing more, the bill would be ${g(x.now)}. `+(ltd?'Uses 2026/27 Corporation Tax rates and April to April, which may not match your company year. It leaves out your own tax on salary or dividends. ':'Uses 2026/27 rates for England, Wales and Northern Ireland. Wages you pay yourself don\'t lower the bill. ')+'Treats every cost as allowable and leaves out VAT, student loans and payments on account. An estimate: check it with your accountant.';
 $('salL').hidden=!ltd;$('othL').hidden=ltd;
 for(const i of['biz','sal','pot','owed','oth'])if(document.activeElement!=$(i))$(i).value=O[i]||(i=='biz'?'sole':i=='sal'?'div':'');
 // list
 const fv=$('fc').value||'';$('fc').innerHTML='<option value="">Everything</option><option value="?">Not sorted yet</option>'+Object.keys(C).map(c=>`<option value="${c}">${C[c][0]}</option>`).join('');$('fc').value=fv;
 list(L);groups();rules();recs();$('bi').textContent=O.bk?`Last backup: ${day(O.bk)}${O.ch?'. You have made changes since.':'.'}`:'You have not saved a backup yet.';const un=T.filter(t=>ty(t.d)==AY()&&!cat(t)).length,z=AY();$('ai').textContent=`Tax year ${z}/${String(z+1).slice(2)}. `+(un?`${un} payment${un>1?'s are':' is'} still unsorted. They'll be listed separately in the file.`:'Everything is sorted, so it\'s ready to send.')}
function cur(){const s=span();return T.filter(t=>s.f(t)&&(!V.m||t.d.startsWith(V.m)))}
function list(L=cur()){const q=$('q').value.toLowerCase(),f=$('fc').value;
 const io=V.io||'',so=$('so').value;for(const b of $('io').children)b.setAttribute('aria-pressed',b.dataset.v==io);
 L=L.filter(t=>(!io||(t.a>0)==(io=='+'))&&(!f||(f=='?'?!cat(t):cat(t)==f))&&(!q||(t.n+' '+(t.t||'')).toLowerCase().includes(q))).sort((a,b)=>so=='big'?Math.abs(b.a)-Math.abs(a.a):so=='small'?Math.abs(a.a)-Math.abs(b.a):(a.d<b.d?1:a.d>b.d?-1:0)*(so=='old'?-1:1));
 const si=L.reduce((a,t)=>a+Math.max(0,t.a),0),su=L.reduce((a,t)=>a+Math.max(0,-t.a),0);$('ls').innerHTML=`${L.length} payments${si?`, <span class="pin2">${gbp(si,2)} in</span>`:''}${su?`, <span class="pout">${gbp(su,2)} out</span>`:''}`;
 $('list').innerHTML=L.slice(0,V.n).map(t=>{const c=cat(t);return`<button data-id="${e(t.id)}" class="${c?'':'un'}"><b>${e(t.n)}</b><span class="${t.a>0?'pin2':'pout'}">${t.a>0?'+':''}${gbp(t.a,2)}</span><small>${day(t.d)}, ${c?C[c][0]:'not sorted yet'}</small></button>`}).join('')||'<p>Nothing matches.</p>';
 $('more').hidden=L.length<=V.n}

// suppliers, one line each
const G={mode:'un',n:40,tick:new Set(),rows:[]};
const GEN=/^(silverstone|karting|kartcenter|hotel|zettle|visit|post|home|royal|motorsport|access|burger|premier|welcome|total|formula|other|bradley|transfer)$/;
const co=t=>{const k=nk(t),w=k.slice(1).replace(/\b(ltd|limited|gbr|usa|deu|ita|bel|uk|com|co|inc|the|sp)\b/g,' ').trim().split(/\s+/);return k[0]+(w[0]?.length>4&&!GEN.test(w[0])?w[0]:w.join(' ')||k.slice(1)||t.n)};
const opts=(inn,c,first)=>`<option value="">${first}</option>`+(inn?[['Money in','in'],['Not income','move tax'],['Refund of a cost','cost'],['Not sure','odd']]:[['Personal','me'],['Kart weekends','kw'],['Business costs','cost'],['Not a cost','move tax'],['Not sure','odd']]).map(([l,g])=>`<optgroup label="${l}">${Object.keys(C).filter(k=>g=='kw'?KW.includes(k):g.split(' ').includes(C[k][1])&&(inn||!KW.includes(k))).map(k=>`<option value="${k}" ${k==c?'selected':''}>${!inn&&KW.includes(k)?KN(k):C[k][0]}</option>`).join('')}</optgroup>`).join('');
const scope=()=>{const y=AY(),l=T.reduce((a,t)=>t.d>a?t.d:a,''),k=new Date(ms(l)-45*864e5).toISOString().slice(0,10);return t=>ty(t.d)==y||t.d>=k};
function groups(){const SC=T.length?scope():()=>0;const un=G.mode=='un',m=new Map(),q=$('gq').value.toLowerCase();
 for(const t of T){const c=cat(t),k=co(t);if(G.mode!='all'&&!SC(t))continue;if(un?c:C[c]?.[1]=='move'||G.mode=='new'&&!NEW.includes(k)||G.dir&&k[0]!=G.dir)continue;if(!m.has(k))m.set(k,[]);m.get(k).push(t)}
 G.rows=[...m].map(([k,l])=>({k,l,s:l.reduce((a,t)=>a+t.a,0)})).filter(x=>un||!q||x.l.some(t=>t.n.toLowerCase().includes(q))).sort((a,b)=>(a.k[0]=='+'?0:1)-(b.k[0]=='+'?0:1)||Math.abs(b.s)-Math.abs(a.s));
 for(const k of G.tick)if(!m.has(k))G.tick.delete(k);
 for(const b of $('gm').children)b.setAttribute('aria-pressed',b.dataset.v==G.mode);$('gq').hidden=G.mode!='all';for(const b of $('gd').children)b.setAttribute('aria-pressed',b.dataset.v==(G.dir||''));
 $('gi').textContent=un?(G.rows.length?`${(n=>n+(n>1?' payments':' payment'))(G.rows.reduce((a,x)=>a+x.l.length,0))} from ${G.rows.length} supplier${G.rows.length>1?'s':''}. Pick a category for each, or tick several, choose one category and tap Apply.`:G.dir?'Nothing left to sort here.':'All sorted. Nothing left to do here.'):G.mode=='new'?(G.rows.length?`Suppliers that first appeared in your last import. If you don't know one, set it to "Don't recognise this".`:'When you add your next Mettle file, any supplier you have never paid before will be listed here to check.'):`Changing a supplier here changes every payment with them.`;
 $('gl').innerHTML=G.rows.slice(0,G.n).map((x,i)=>{const d=x.l.map(t=>t.d).sort(),cs=[...new Set(x.l.map(cat))],nn=[...new Set(x.l.map(t=>t.n))],nt=[...new Set(x.l.map(t=>t.o||'').filter(Boolean))][0];
  const inn=x.k[0]=='+',Z=G.rows.filter(z=>z.k[0]==x.k[0]),hd=i&&G.rows[i-1].k[0]==x.k[0]?'':`<div class="gh ${inn?'i':'o'}"><h3 class="${inn?'pin2':'pout'}">${inn?'Money in':'Money out'} ${gbp(Math.abs(Z.reduce((a,z)=>a+z.s,0)),2)}<small>${Z.length} supplier${Z.length>1?'s':''}</small></h3><button data-all="${x.k[0]}">Tick all</button></div>`;
  return hd+`<div class="g"><input type="checkbox" id="g${i}" data-k="${e(x.k)}" ${G.tick.has(x.k)?'checked':''}><label for="g${i}"><b>${e(nn[0])}${nn.length>1?` and ${nn.length-1} similar`:''}</b><small>${x.l.length} payment${x.l.length>1?'s':''}, ${day(d[0])}${d[0]!=d.at(-1)?' to '+day(d.at(-1)):''}${nt?'<br>Your note: '+e(nt):''}</small></label><span class="num ${inn?'pin2':'pout'}">${inn?'+':''}${gbp(x.s,2)}</span><select data-k="${e(x.k)}" aria-label="Category for ${e(nn[0])}">${opts(x.k[0]=='+',cs.length==1?cs[0]:'',cs.length>1?'Mixed':'Choose')}</select></div>`}).join('');
 $('gmore').hidden=G.rows.length<=G.n;bulk()}
function bulk(){const n=G.tick.size,v=$('bs').value;$('bulk').hidden=!G.rows.length;$('bn').textContent=n?`${n} ticked`:'Tick some below';$('ba').hidden=!n;
 $('bs').innerHTML=opts(n>0&&[...G.tick].every(k=>k[0]=='+'),v,'Choose a category');$('bg').textContent=n?`Apply to ${n}`:'Apply';$('bg').disabled=!n}
function setG(ks,c){const X=G.rows.filter(x=>ks.includes(x.k)),L=X.flatMap(x=>x.l);if(!c||!L.length)return;const un=G.mode=='un',r0={...R},w0={...W},was=L.map(t=>[t.id,t.c]),mm=L.filter(t=>t.c).map(t=>t.d.slice(0,7));
 for(const t of L)if(un)W[nk(t)]=c;else{R[nk(t)]=c;delete t.c}
 G.tick.clear();saveM(mm);saveS();render();toast(`${X.length>1?X.length+' suppliers':X[0].l[0].n} set to ${C[c][0]}.`,'Undo',()=>{R=r0;W=w0;for(const[id,o]of was){const t=T.find(t=>t.id==id);if(t&&o)t.c=o}saveM(mm);saveS();render()})}
$('gl').onchange=ev=>{const k=ev.target.dataset.k;if(ev.target.type=='checkbox'){ev.target.checked?G.tick.add(k):G.tick.delete(k);bulk()}else setG(G.tick.has(k)?[...G.tick]:[k],ev.target.value)};
$('bg').onclick=()=>{const c=$('bs').value;if(!c)return toast('Choose a category first.');$('bs').value='';setG([...G.tick],c)};
$('ba').onclick=()=>{G.tick.clear();groups()};
$('gl').onclick=ev=>{const a=ev.target.dataset.all;if(a){for(const x of G.rows.slice(0,G.n))if(x.k[0]==a)G.tick.add(x.k);groups()}};
$('gd').onclick=ev=>{const b=ev.target.closest('button');if(b){G.dir=b.dataset.v;G.n=40;G.tick.clear();groups()}};
$('gm').onclick=ev=>{if(ev.target.dataset.v){G.mode=ev.target.dataset.v;G.n=40;G.tick.clear();groups()}};$('gq').oninput=()=>{G.n=40;groups()};$('gmore').onclick=()=>{G.n+=40;groups()};

// automatic rules
const pnd=v=>Math.round((parseFloat(String(v).replace(/[^\d.]/g,''))||0)*100);
function rules(){$('trkOn').checked=!O.trkOff;if(document.activeElement!=$('trk'))$('trk').value=O.trk??50;const n=T.filter(t=>track(t)&&cat(t)==track(t));$('trkn').textContent=O.trkOff?'Switched off.':`Sorting ${n.length} payment${n.length==1?'':'s'} now. A Mettle note or category beats this rule.`;
 $('ul').innerHTML=U.map((u,i)=>`<div class="bx"><p><b>${e(u.q)}</b>${u.op=='any'?'':u.op=='min'?`, ${gbp(u.amt,2)} or over`:`, under ${gbp(u.amt,2)}`}: ${e(C[u.c]?.[0]||'')}<br><span class="soft" style="font-size:14px">${(n=>n==1?'1 payment matches':n+' payments match')(T.filter(t=>hits(u,t)).length)}</span></p><button data-i="${i}" aria-label="Delete rule for ${e(u.q)}">Delete</button></div>`).join('');
 if(!$('uc').options.length)$('uc').innerHTML=opts(false,'','Choose a category')+opts(true,'','').replace(/^<option.*?<\/option>/,'').match(/<optgroup label="Money in">.*?<\/optgroup>/)[0];pre()}
const draft=()=>({q:$('uq').value.trim().toLowerCase(),op:$('uo').value,amt:pnd($('ua').value),c:$('uc').value});
function pre(){const u=draft();$('uaL').hidden=u.op=='any';if(u.q.length<2){$('up').textContent='';return}const l=T.filter(t=>u.c?hits(u,t):t.n.toLowerCase().includes(u.q)&&hits({...u,c:t.a>0?'yt':'oc'},t)),nm=[...new Set(l.map(t=>t.n))];$('up').textContent=l.length?`Matches ${l.length} payment${l.length>1?'s':''}: ${nm.slice(0,4).join(', ')}${nm.length>4?` and ${nm.length-4} more`:''}.`:'Nothing matches yet. It will still apply to future files.'}
$('uf').oninput=pre;
$('uf').onsubmit=ev=>{ev.preventDefault();const u=draft();if(u.q.length<2)return toast('Type at least two letters of the supplier name.');if(!u.c)return toast('Choose a category for the rule.');if(u.op!='any'&&!u.amt)return toast('Type an amount for the rule.');
 const u0=U,r0=R,w0=W;U=[u,...U.filter(x=>!(x.q==u.q&&x.op==u.op&&x.amt==u.amt))];R={...R};W={...W};for(const t of T)if(hits(u,t)){delete R[nk(t)];delete W[nk(t)]}
 $('uq').value=$('ua').value='';$('uc').value='';$('uo').value='any';saveS();render();toast(`Rule added for ${u.q}.`,'Undo',()=>{U=u0;R=r0;W=w0;saveS();render()})};
$('ul').onclick=ev=>{const i=ev.target.dataset.i;if(i==null)return;const u0=U;U=U.filter((_,j)=>j!=i);saveS();render();toast('Rule deleted.','Undo',()=>{U=u0;saveS();render()})};
$('trkOn').onchange=ev=>{O.trkOff=!ev.target.checked;saveS();render()};$('trk').onchange=ev=>{O.trk=pnd(ev.target.value)/100||50;ev.target.blur();saveS();render()};

// home screen
const home=matchMedia('(display-mode: standalone)').matches||navigator.standalone,ios=/iphone|ipad/i.test(navigator.userAgent);let ask=null;
$('hs').hidden=home;$('iosn').hidden=home||!ios;addEventListener('beforeinstallprompt',ev=>{ev.preventDefault();ask=ev});
$('hs').onclick=async()=>{if(ask){ask.prompt();ask=null;return}$('hi').innerHTML=(/android/i.test(navigator.userAgent)?['Tap the three dots in Chrome.','Tap Add to Home screen.']:['Tap the Share button in Safari. It may be behind the three dots.','Scroll down and tap Add to Home Screen.','Tap Add.']).map(x=>`<li>${x}</li>`).join('');$('dh').showModal()};

// receipts
const Z={mode:'have',n:24},url=new Map();
async function pic(n,big){const k=big?n:'t/'+n;if(!HAVE.has(k))return'';if(big)return URL.createObjectURL(new Blob([await fx('readonly',s=>s.get(k))],{type:mime(n)}));if(!url.has(k))url.set(k,URL.createObjectURL(new Blob([await fx('readonly',s=>s.get(k))],{type:'image/jpeg'})));return url.get(k)}
function thumbs(box,L){box.textContent='';for(const n of L){const b=document.createElement('button');b.type='button';b.className='th';b.dataset.f=n;b.setAttribute('aria-label',(/pdf$/i.test(n)?'Open PDF ':'Open receipt ')+n);b.textContent=!HAVE.has(n)?'File missing':/pdf$/i.test(n)?'PDF':'Photo';box.append(b);face(b,n)}}
function face(b,n){if(HAVE.has('t/'+n))pic(n).then(u=>{const i=new Image;i.alt='';i.src=u;b.textContent='';b.append(i)})}
const needs=t=>t.a<0&&!docs(t).length&&(C[cat(t)]?.[1]=='cost'||!cat(t));
function recs(){const y=AY(),Q=$('rq').value.toLowerCase(),Y=T.filter(t=>ty(t.d)==y),H=Y.filter(t=>docs(t).length),M=Y.filter(needs),all=Y.filter(t=>t.a<0&&C[cat(t)]?.[1]=='cost');
 for(const b of $('rm').children)b.setAttribute('aria-pressed',b.dataset.v==Z.mode);const got=all.filter(t=>docs(t).length),sum=L=>L.reduce((a,t)=>a-t.a,0);
 $('ri').textContent=`Tax year ${y}/${String(y+1).slice(2)}: ${H.flatMap(docs).length} receipts and invoices. ${got.length} of ${all.length} business costs have one, covering ${gbp(sum(got))} of ${gbp(sum(all))}.`;
 const L=(Z.mode=='have'?H:M).filter(t=>!Q||[t.n,t.o,t.g,C[cat(t)]?.[0],(Math.abs(t.a)/100).toFixed(2),day(t.d)].join(' ').toLowerCase().includes(Q)).sort((a,b)=>Z.mode=='have'?(a.d<b.d?1:-1):a.a-b.a);
 $('rl').innerHTML=L.slice(0,Z.n).map(t=>`<div class="rr"><div><b>${e(t.n)}</b><small>${day(t.d)}, ${e(C[cat(t)]?.[0]||'not sorted yet')}${t.o?'<br>'+e(t.o):''}</small></div><span class="${t.a>0?'pin2':'pout'}">${t.a>0?'+':''}${gbp(t.a,2)}</span>${docs(t).length?'<div class="ths"></div>':`<button type="button" class="addr" data-id="${e(t.id)}">Add receipt</button>`}</div>`).join('')||`<p>${Q?'Nothing matches.':Z.mode=='have'?'No receipts yet for this tax year. In Mettle, export Main account only with Receipts switched on, then add the file here.':'Every business cost has a receipt.'}</p>`;
 L.slice(0,Z.n).filter(t=>docs(t).length).forEach((t,i)=>thumbs($('rl').querySelectorAll('.ths')[i],docs(t)));$('rmore').hidden=L.length<=Z.n;$('rmn').hidden=Z.mode!='miss'||!L.length;$('ap').disabled=!H.length}
let AR=null,AB=null;
const pickR=(id,b)=>{AR=id;AB=b;$('rf').value='';$('rf').click()};
$('rl').addEventListener('click',ev=>{const b=ev.target.closest('.addr');if(b)pickR(b.dataset.id,b)});
$('dra').onclick=()=>{if(sel)pickR(sel.id,$('dra'))};
$('rf').onchange=async ev=>{const F=[...ev.target.files],b=AB,t=T.find(t=>t.id==AR);if(!F.length||!t)return;if(demo||!idb)return toast('Add your Mettle file first, then you can add receipts.');
 const X={'application/pdf':'pdf','image/png':'png','image/webp':'webp','image/heic':'heic','image/heif':'heic','image/jpeg':'jpg'},L=F.map(f=>({f,x:X[f.type]||(/\.(pdf|png|webp|heic|jpe?g)$/i.exec(f.name)||[])[1]?.toLowerCase()}));
 if(L.some(x=>!x.x))return toast('That needs to be a photo or a PDF.');if(F.some(f=>f.size>30e6))return toast('That file is too big. Try a photo or PDF under 30 MB.');
 const was=b.textContent;b.disabled=true;b.textContent='Saving';const names1=L.map(({f,x})=>({n:`added-${today()}-${Math.random().toString(36).slice(2,10)}.${x}`,get:()=>f.arrayBuffer()}));
 try{await keep(names1);const u=T.find(x=>x.id==t.id);u.p=[...(u.p||[]),...names1.map(x=>x.n)];saveM([u.d.slice(0,7)]);render();if(sel?.id==u.id&&$('dc').open)thumbs($('dr1'),docs(u));tidy();
  toast(`Receipt added to ${u.n}, ${gbp(Math.abs(u.a),2)}.`,'Undo',()=>unR(names1.map(x=>x.n)))}
 catch{toast("The receipt didn't save. Your phone may be short of space.")}b.disabled=false;b.textContent=was};
function unR(l){for(const t of T)if(t.p?.some(n=>l.includes(n))){t.p=t.p.filter(n=>!l.includes(n));if(!t.p.length)delete t.p;saveM([t.d.slice(0,7)])}render();drop(l).catch(()=>{})}
let VW=null,VU='';
async function show(){const{n}=VW,k=VW.raw||!HAVE.has('c/'+n)?n:'c/'+n;VW.k=k;if(VU)URL.revokeObjectURL(VU);VU=URL.createObjectURL(new Blob([await fx('readonly',s=>s.get(k))],{type:k==n?mime(n):'image/jpeg'}));$('vi').src=VU;$('vo').hidden=!HAVE.has('c/'+n);$('vo').textContent=VW.raw?'See tidied version':'See original photo'}
async function view(n){if(!HAVE.has(n))return toast('That file is not on this phone. Add your Mettle file with receipts again to get it back.');const t=T.find(t=>docs(t).includes(n)),pdf=/pdf$/i.test(n);VW={n,t,k:n,raw:false};$('vn').textContent=t?t.n:n;$('vt').textContent=t?`${gbp(t.a,2)} on ${day(t.d)}${t.o?'. '+t.o:''}`:'';const im=$('vi');im.hidden=pdf;$('vp').hidden=!pdf;$('vr').hidden=$('vo').hidden=pdf;$('vh').hidden=pdf;$('vd').hidden=!n.startsWith('added-');im.className='';im.removeAttribute('src');$('dv').showModal();if(!pdf)await show()}
$('vd').onclick=()=>{const n=VW.n,t=T.find(t=>t.p?.includes(n));if(!t)return;t.p=t.p.filter(x=>x!=n);if(!t.p.length)delete t.p;saveM([t.d.slice(0,7)]);$('dv').close();if($('dc').open)thumbs($('dr1'),docs(t));render();let kept=true;toast('Receipt removed.','Undo',()=>{kept=false;t.p=[...(t.p||[]),n];saveM([t.d.slice(0,7)]);render()});setTimeout(()=>{if(kept)drop([n]).catch(()=>{})},9500)};
$('vo').onclick=()=>{VW.raw=!VW.raw;show()};
$('vr').onclick=async()=>{const b=$('vr');b.disabled=true;try{const n=VW.n,m=await load1(VW.k),k=Math.min(1,3000/Math.max(m.width,m.height)),c=document.createElement('canvas');c.width=m.width*k;c.height=m.height*k;c.getContext('2d').drawImage(m,0,0,c.width,c.height);m.close();await setClean(n,Scan.turn(c,1));VW.raw=false;await show();recs()}catch{toast("That didn't turn. Try again.")}b.disabled=false};
document.addEventListener('click',ev=>{const b=ev.target.closest('.th');if(b)view(b.dataset.f)});
$('vi').onclick=()=>$('vi').classList.toggle('zoom');$('dv').onclose=()=>{if(VU)URL.revokeObjectURL(VU);VU=''};
const nice=(t,n,cl)=>{const q=(t.q||[]).includes(n),i=docs(t).indexOf(n);return`${t.d} ${t.n.replace(/[^\w .&-]/g,'').trim()} ${(Math.abs(t.a)/100).toFixed(2)}${i?' '+(i+1):''}${q?' invoice':''}.${cl?'jpg':n.split('.').pop().toLowerCase()}`};
$('vs').onclick=async()=>{try{const cl=VW.k!=VW.n;await handOver(VW.t?nice(VW.t,VW.n,cl):VW.n,await fx('readonly',s=>s.get(VW.k)),cl?'image/jpeg':mime(VW.n))}catch(x){if(x?.name!='AbortError')toast("That didn't save. Try again.")}};
$('rm').onclick=ev=>{if(ev.target.dataset.v){Z.mode=ev.target.dataset.v;Z.n=24;recs()}};$('rq').oninput=()=>{Z.n=24;recs()};$('rmore').onclick=()=>{Z.n+=24;recs()};
// everything an inspector would ask for: the workbook, plus each file named by date, supplier and amount
$('ap').onclick=ev=>{const y=AY();give(ev.target,`Audit pack ${y}-${String(y+1).slice(2)}.zip`,async()=>{await lib();const L=[],used=new Map(),path={};for(const t of rowsFor(y).map(x=>x.t))for(const n of docs(t))if(HAVE.has(n)){let f=nice(t,n,HAVE.has('c/'+n));const k=(used.get(f)||0)+1;used.set(f,k);if(k>1)f=f.replace(/(\.\w+)$/,` (${k})$1`);path[t.id+n]=((t.q||[]).includes(n)?'Invoices/':'Receipts/')+f}
 const wb=await book(y,(t,n)=>path[t.id+n]||'File missing');L.push([`Accounts ${y}-${String(y+1).slice(2)}.xlsx`,wb]);for(const t of rowsFor(y).map(x=>x.t))for(const n of docs(t))if(path[t.id+n]){const cl=HAVE.has('c/'+n),raw=await fx('readonly',s=>s.get(n));L.push([path[t.id+n],cl?await fx('readonly',s=>s.get('c/'+n)):raw]);if(cl)L.push([path[t.id+n].replace(/^\w+\//,'Original photos/').replace(/\.jpg$/,'.'+n.split('.').pop().toLowerCase()),raw])}return zip(L)})};

// accountant files
const ref=t=>{const r=(t.r||'').split(' : ')[0].trim();return r==t.n?'':r};
const AY=()=>V.y=='12'?Math.max(...T.map(t=>ty(t.d))):+V.y;
const KIND={in:'Income',cost:'Expense',me:'Drawings',tax:'HMRC',odd:'Query'},kind=c=>c=='move'?'Pot transfer':c=='own'?'Own money in':C[c]?KIND[C[c][1]]:'Not sorted';
const rowsFor=y=>T.filter(t=>ty(t.d)==y).sort((a,b)=>a.d<b.d?-1:a.d>b.d?1:0).map(t=>{const c=cat(t);return{t,c,lab:C[c]?.[0]||'Not sorted yet',kind:kind(c)}});
// HMRC's headings for a sole trader, with the box on the full self-employment pages (SA103F)
const HM={turn:['Turnover',15],othi:['Other business income',16],goods:['Cost of goods bought for resale or goods used',17],cis:['Construction industry: payments to subcontractors',18],staff:['Wages, salaries and other staff costs',19],trav:['Car, van and travel expenses',20],prem:['Rent, rates, power and insurance costs',21],rep:['Repairs and maintenance of property and equipment',22],off:['Phone, fax, stationery and other office costs',23],adv:['Advertising',24],ent:['Business entertainment costs',24],int:['Interest on bank and other loans',25],bank:['Bank, credit card and other financial charges',26],prof:['Accountancy, legal and other professional fees',28],oth:['Other business expenses',30]};
const TO={race:'oth',khot:'trav',ktrav:'trav',kfood:'trav',week:'oth',part:'rep',kit:'oth',brand:'oth',crew:'staff',prize:'adv',phone:'off',post:'off',train:'oth',acct:'prof',bank:'bank',trav:'trav',film:'off',ad:'adv',soft:'off'};
const COVERS={yt:'AdSense and channel memberships paid by Google',hf:'Sponsorship fees',hb:'Sponsorship bonuses',hc:'Commission on sponsor sales',me:'Commission on branded clothing sales',af:'Affiliate commission, mostly through Shopify Collabs',sp:'One-off paid adverts and sponsorship',dr:'Paid driving and coaching days',oi:'Anything else earned',race:'Race entries, practice days and track hire, for events filmed for the channel',khot:'Hotels at race events',ktrav:'Fuel, vehicle charging, tolls, ferries and flights to race events',kfood:'Meals and drinks at or travelling to race events',week:'Other costs at race events',part:'Tyres, engines, spares, tools and repairs',kit:'Race suits, helmets, visors and other safety kit',brand:'Logo clothing worn in videos and at events',prize:'Prizes for viewers',phone:'Phone and internet',post:'Postage and stationery',train:'Work-related courses',acct:'Accountancy and professional fees',bank:'Bank and cash machine charges',trav:'Travel and food for work other than karting',film:'Cameras, computers and accessories',crew:'Photographers, videographers, designers and other freelancers',ad:'Online adverts, posters, fliers, stickers and helmet artwork',soft:'Editing software and online subscriptions',ins:'Insurance, licences and registrations',oc:'Anything else'};
const head1=t=>{const c=cat(t),g=C[c]?.[1],s=(t.n+' '+(t.t||'')+' '+(t.o||'')+' '+(t.g||'')).toLowerCase();if(g=='in')return/\binterest\b/.test(s)?'othi':'turn';if(g!='cost')return'';if(c=='ins')return/licen[cs]e|registration|\bcaa\b/.test(s)?'oth':'prem';if(c!='oc')return TO[c];return/accountan|legal and professional/.test(s)?'prof':/insurance|cover/.test(s)?'prem':/withdrawal fee|bank and finance|bank charge/.test(s)?'bank':'oth'};
// How HMRC usually looks at each kind of cost. It sorts what is routine from what needs a decision; the accountant has the last word
const G1='https://www.gov.uk/expenses-if-youre-self-employed',G2='https://www.gov.uk/hmrc-internal-manuals/business-income-manual/',TR={
race:['Keep evidence',0,'Allowable where the cost is wholly and exclusively for the business. HMRC can ask this of anyone who takes part in the sport themselves, so keep the video link and sponsor agreement for each event.',G2+'bim37007'],
khot:['Usually allowable',0,'Hotel rooms on business trips are allowable. The trip itself must be for the business.',G1],
ktrav:['Usually allowable',0,'Business travel is allowable. Not home to a regular workplace, not fines, and not private mileage. A vehicle uses either actual costs or the flat mileage rate, not both.',G1],
kfood:['Usually allowable',0,'Allowable when away overnight. Also allowable on day trips if the work is itinerant, or the place is only visited occasionally and outside any normal pattern of travel. Look at venues visited often, and at shopping near home.',G2+'bim47705'],
week:['Keep evidence',0,'Same test as entry fees.',G2+'bim37007'],
part:['Keep evidence',0,'Same test as entry fees.',G2+'bim37007'],
kit:['Usually allowable',0,'Protective clothing needed for the work is allowable. ',G1],
brand:['Check use',0,'Uniforms and costumes are allowable. Everyday clothing is not, even when worn for work. The logo and on-camera use are what support a claim.',G1],
trav:['Usually allowable',0,'Business travel is allowable. Meals follow the same rule as race events.',G1],
film:['Usually allowable',0,'Under the cash basis, equipment is claimed as a normal cost. Business share only if also used privately. For finance, avoid claiming both the item and the instalments.',G1],
crew:['Usually allowable',0,'Payments to subcontractors for business work are allowable. Keep each invoice.',G1],
ad:['Usually allowable',0,'Advertising and marketing are allowable. Helmet artwork needs a link to branding or sponsors.',G1],
prize:['Usually allowable',0,'Prizes in competitions run for publicity are normally allowable. Gifts to clients follow separate rules.',G2+'bim45075'],
soft:['Usually allowable',0,'Business share only. Music, streaming and app store payments may be partly private.',G1],
phone:['Business share only',0,'Only the business part of a mixed bill is allowable.',G1],
post:['Usually allowable',0,'Office costs are allowable.',G1],
ins:['Usually allowable',0,'Business insurance is allowable. For licences, check they are needed for the business and not only for private racing.',G1],
train:['Check the course',0,'Training related to the business is allowable. Learning something for a new business may not be.',G1],
acct:['Usually allowable',0,'Allowable for the business. Personal tax advice is separate.',G1],
bank:['Usually allowable',0,'Bank charges are allowable. Loan repayments are not, only the interest.',G1],
oc:['Check',0,'Needs a decision for each payment.',G1]};
const claim=t=>{const c=cat(t);return C[c]?.[1]!='cost'?'':t.a>0?'Refund, reduces the cost':TR[c][0]};
// finer categories, worked out from the note, the name and the Mettle category
function fine(c,t){if(!['part','oc','film','ad','soft','race'].includes(c))return c;const n=t.n.toLowerCase(),o=(t.o||'').toLowerCase(),g=(t.g||'').toLowerCase(),s=n+' '+(t.t||'').toLowerCase()+' '+o;
 if(X('acct').test(n)||c!='race'&&/accountan/.test(o+g))return'acct';if(X('rent').test(n))return'film';if(/vodafone|\bo2\b|\bee\b|giffgaff|voxi|broadband/.test(n))return'phone';if(/withdrawal fee|bank charge/.test(s)||c=='oc'&&/bank and finan/.test(g))return'bank';
 if(/giveaway|competition prize/.test(o))return'prize';if(/post office|royal mail|\bevri\b/.test(n))return'post';
 if(X('merch').test(n))return'brand';if(/\bphotos?\b|photograph|videograph/.test(o))return'crew';
 if(c=='part'&&/race ?suit|\bsuit\b|helmet|visor|racewear|race boots|race gloves|rib protector/.test(n+' '+o))return'kit';
 if(c=='ad'&&!/paint|poster|flier|sticker|google ads/.test(s)&&(/subcontract|legal/.test(g)||/photo|video|fiverr/.test(s)))return'crew';return c}
const qOf=d=>{const m=d.slice(5);return m>='04-06'&&m<='07-05'?1:m>='07-06'&&m<='10-05'?2:m>='10-06'||m<='01-05'?3:4};
// what an accountant would ask about: [date, supplier, amount, category, why, note]
const isFin=t=>/prtnr fin|partner finance|finance payment|instal?ment/i.test(t.n+' '+(t.o||''));
// each line is [payment, words, kind]. q: a question. i: worth knowing. r: receipt to find
function asks(A){const L=[],big=(x,n)=>-x.t.a>=n*100;for(const x of A){const{t,c}=x,add=(w,k='q')=>L.push([x,w,k]),got=docs(t).length;if(!c)add('Not sorted yet, so it is in no total');else if(c=='odd')add('Account holder does not recognise this payment. Left out of costs');
  else if(C[c][1]=='cost'){const own=t.a<0&&X('me').test(t.n.toLowerCase());if(t.a>0)add('Refund or repayment, taken off this cost','i');
   else if(own)add(t.o?'Pays the account holder back for a business purchase made personally':'Paid to the account holder but recorded as a cost. Paying back something bought personally?',t.o?'i':'q');
   else if(!isFin(t)&&['part','film','kit'].includes(c)&&big(x,200)&&!/tyre|slick|alteration|repair|service/i.test(t.n+' '+(t.t||'')+' '+(t.o||'')))add('Equipment bought for the business and claimed in full under the cash basis','i');
   if(t.a<0&&!got&&c!='acct'&&!isFin(t)&&big(x,100))add('No receipt or invoice held yet','r')}
  else if(c=='dr'&&/wage/i.test(t.r||''))add(t.o?CFG.say?._wage||'Payer calls this wages. Counted as self-employed income':'Payer calls this wages. Self-employed income, or paid through payroll with tax already taken off?',t.o&&CFG.say?._wage?'i':'q')}
 return L}
async function book(y,link){const X=new ExcelJS.Workbook(),A=rowsFor(y).map(x=>({...x,h:head1(x.t),q:qOf(x.t.d)})),yl=y+'/'+String(y+1).slice(2),I=X.addWorksheet('Start here'),R1=X.addWorksheet('Tax return'),B1=X.addWorksheet('Business detail'),Y=X.addWorksheet('Category guide'),K=X.addWorksheet('To check'),E1=X.addWorksheet('Explained'),F1=X.addWorksheet('Receipts to find'),D=X.addWorksheet('Transactions'),N=A.length+1,cash='#,##0.00;[Red]-#,##0.00;"-"',date=d=>new Date(ms(d)),r2=v=>Math.round(v)/100;
 const fill=(c,a)=>c.fill={type:'pattern',pattern:'solid',fgColor:{argb:a}},head=(w,n)=>{const h=w.getRow(n);h.height=32;h.eachCell(c=>{c.font={name:'Calibri',size:11,bold:true,color:{argb:'FFFFFFFF'}};fill(c,'FF1C1824');c.alignment={vertical:'middle',wrapText:true,horizontal:/^(£|Q\d|To \d|Full year|Amount|Money|Payments|With)/.test(String(c.value))?'right':/^SA103F/.test(String(c.value))?'center':'left'}})},bold=(r,line)=>{r.font={name:'Calibri',size:11,bold:true};if(line)r.eachCell({includeEmpty:true},c=>c.border={top:{style:'thin'}});return r},title=(w,t,u)=>{w.addRow([t]).font={name:'Calibri',bold:true,size:16};w.addRow([u]).font={name:'Calibri',size:11,color:{argb:'FF555555'}};w.addRow([])},page=(w,ws,land)=>{ws.forEach((v,i)=>w.getColumn(i+1).width=v);w.pageSetup={orientation:land?'landscape':'portrait',fitToPage:true,fitToWidth:1,fitToHeight:0,paperSize:9}};
 const col=c=>`Transactions!$${c}$2:$${c}$${N}`,tot=f=>A.filter(f).reduce((a,x)=>a+x.t.a,0),qs=[1,2,3,4],QN=['6 Apr to 5 Jul','6 Jul to 5 Oct','6 Oct to 5 Jan','6 Jan to 5 Apr'];
 // Transactions
 const TC=[['Date',12],['Quarter',9],['Supplier or payer',34],['Reference',30],['Money in',12],['Money out',12],['Business category',36],['HMRC heading',44],['Type',15],['Note',44],['Receipt or invoice',46],['Mettle category',26],['Claim status',24]];D.addRow(TC.map(x=>x[0]));page(D,TC.map(x=>x[1]),1);
 for(const{t,lab,kind,h,q}of A)D.addRow([date(t.d),'Q'+q,t.n,ref(t),t.a>0?t.a/100:null,t.a<0?-t.a/100:null,lab,h?HM[h][0]:'Not on the tax return',kind,t.o||'',docs(t).length?(link?{text:docs(t).map(n=>link(t,n).split('/').pop()).join(', '),hyperlink:encodeURI(link(t,docs(t)[0]))}:'Held'):'',t.g||'',claim(t)]);
 D.getColumn(1).numFmt='dd/mm/yyyy';D.getColumn(5).numFmt=D.getColumn(6).numFmt='#,##0.00';head(D,1);D.views=[{state:'frozen',ySplit:1,xSplit:3}];D.autoFilter={from:'A1',to:'M1'};D.pageSetup.printTitlesRow='1:1';
 // Tax return: every figure adds up the HMRC heading column, so changing a heading there changes it here
 title(R1,`Tax return figures, ${yl}`,'HMRC\'s own headings. Cash basis. To move a payment, change its HMRC heading on the Transactions sheet and these totals follow.');page(R1,[50,13,16,16,16,16,16],1);R1.pageSetup.fitToHeight=1;
 const sf=(k,crit,sg)=>{const p=(a,b)=>`SUMIFS(${col(a)},${crit})-SUMIFS(${col(b)},${crit})`;return sg>0?p('E','F'):p('F','E')},inc=['turn','othi'],exp=Object.keys(HM).filter(k=>!inc.includes(k)),at={};
 const grid=(w,name,run)=>{w.addRow([name,'SA103F box',...QN.map((n,i)=>run?`To ${n.split(' to ')[1]}`:`Q${i+1}\n${n}`),run?'':'Full year']);head(w,w.rowCount);const lines=(ks,sg,tl,id)=>{const a=w.rowCount+1;for(const k of ks){const n=w.rowCount+1,src=at['r'+k];w.addRow([HM[k][0],HM[k][1],...qs.map(q=>run?{formula:`SUM($C${src}:${'CDEF'[q-1]}${src})`,result:r2(sg*tot(x=>x.h==k&&x.q<=q))}:{formula:sf(k,`${col('H')},$A${n},${col('B')},"Q${q}"`,sg),result:r2(sg*tot(x=>x.h==k&&x.q==q))}),...(run?[]:[{formula:`SUM(C${n}:F${n})`,result:r2(sg*tot(x=>x.h==k))}])]);if(!run)at['r'+k]=n}
   const z=w.rowCount;bold(w.addRow([tl,'',...[...qs,...(run?[]:[5])].map((q,i)=>({formula:`SUM(${'CDEFG'[i]}${a}:${'CDEFG'[i]}${z})`,result:r2(sg*tot(x=>ks.includes(x.h)&&(q==5||(run?x.q<=q:x.q==q))))}))]),1);at[id]=w.rowCount};
  lines(inc,1,'Total income',run?'ri':'i');lines(exp,-1,'Total expenses',run?'re':'e');const a=run?'ri':'i',b=run?'re':'e';const pr=bold(w.addRow(['Profit before adjustments','',...[...qs,...(run?[]:[5])].map((q,i)=>({formula:`${'CDEFG'[i]}${at[a]}-${'CDEFG'[i]}${at[b]}`,result:r2(tot(x=>x.h&&(q==5||(run?x.q<=q:x.q==q))))}))]),1);pr.eachCell({includeEmpty:true},c=>fill(c,'FFFFE3EF'));at[run?'rp':'p']=w.rowCount;w.addRow([])};
 grid(R1,'Each quarter');grid(R1,'Running total for quarterly updates',1);for(let c=3;c<8;c++)R1.getColumn(c).numFmt=cash;R1.getColumn(2).eachCell((c,n)=>{if(typeof c.value=='number')c.alignment={horizontal:'center'}});R1.views=[{state:'frozen',xSplit:1}];
 for(let n=2;n<=N;n++)if(A[n-2].h)D.getCell('H'+n).dataValidation={type:'list',allowBlank:false,formulae:[`'Tax return'!$J$2:$J$${Object.keys(HM).length+2}`]};['Headings to choose from',...Object.values(HM).map(x=>x[0]),'Not on the tax return'].forEach((v,n)=>R1.getCell('J'+(n+1)).value=v);R1.getColumn(10).hidden=true;
 // Business detail
 title(B1,`Business detail, ${yl}`,'How the business really works, and where each part goes on the tax return.');page(B1,[42,58,46,14,14,14,14,15,11,11],1);B1.addRow(['Business category','What it covers','HMRC heading',...QN.map((n,i)=>`Q${i+1}\n${n}`),'Full year','Payments','With receipt']);head(B1,4);
 for(const[g,sg,tl]of[['in',1,'Total income'],['cost',-1,'Total expenses']]){const a=B1.rowCount+1;for(const c of Object.keys(C).filter(k=>C[k][1]==g))for(const k of Object.keys(HM)){const L=A.filter(x=>x.c==c&&x.h==k);if(!L.length)continue;const n=B1.rowCount+1;B1.addRow([C[c][0],COVERS[c]||'',HM[k][0],...qs.map(q=>({formula:sf(k,`${col('G')},$A${n},${col('H')},$C${n},${col('B')},"Q${q}"`,sg),result:r2(sg*tot(x=>x.c==c&&x.h==k&&x.q==q))})),{formula:`SUM(D${n}:G${n})`,result:r2(sg*tot(x=>x.c==c&&x.h==k))},L.length,L.filter(x=>docs(x.t).length).length]).getCell(2).alignment={wrapText:true,vertical:'top'}}
  const z=B1.rowCount;bold(B1.addRow([tl,'','',...'DEFGHIJ'.split('').map((l,i)=>({formula:`SUM(${l}${a}:${l}${z})`,result:i<5?r2(sg*tot(x=>C[x.c]?.[1]==g&&(i==4||x.q==i+1))):A.filter(x=>C[x.c]?.[1]==g&&(i==5||docs(x.t).length)).length}))]),1);B1.addRow([])}
 for(let c=4;c<9;c++)B1.getColumn(c).numFmt=cash;B1.views=[{state:'frozen',xSplit:1,ySplit:4}];
 // Category guide
 title(Y,`Category guide, ${yl}`,'Why each cost was incurred and how HMRC usually treats it. A starting point for the accountant, not a decision.');page(Y,[40,14,11,22,56,64,30],1);Y.addRow(['Business category','Amount £','Payments','Claim status','Business reason','HMRC position','HMRC guidance']);head(Y,4);
 for(const c of Object.keys(C).filter(k=>C[k][1]=='cost')){const L=A.filter(x=>x.c==c);if(!L.length)continue;const n=Y.rowCount+1,w=TR[c],r=Y.addRow([C[c][0],{formula:`SUMIFS(${col('F')},${col('G')},$A${n})-SUMIFS(${col('E')},${col('G')},$A${n})`,result:r2(-tot(x=>x.c==c))},L.length,w[0],CFG.say?.[c]||COVERS[c]||'',w[2],{text:w[3].includes('manuals')?'Business Income Manual '+w[3].split('/').pop().toUpperCase():'GOV.UK expenses guide',hyperlink:w[3]}]);r.height=62;r.eachCell(x=>x.alignment={wrapText:true,vertical:'top'});r.getCell(7).font={name:'Calibri',size:11,color:{argb:'FF0563C1'},underline:true};fill(r.getCell(4),/^Usually/.test(w[0])?'FFE2F3E2':'FFFFF0CC')}
 {const z=Y.rowCount;bold(Y.addRow(['Total expenses',{formula:`SUM(B5:B${z})`,result:r2(-tot(x=>C[x.c]?.[1]=='cost'))},{formula:`SUM(C5:C${z})`,result:A.filter(x=>C[x.c]?.[1]=='cost').length}]),1);Y.addRow([]);Y.getColumn(2).numFmt=cash;Y.views=[{state:'frozen',xSplit:1,ySplit:4}];bold(Y.addRow(['Possible claims that are not bank payments']));
 for(const[p,q]of[['Working from home','Editing and admin done at home. Either a flat rate based on hours worked at home, or a fair share of household bills. Not included in these figures.'],['Business mileage','For 2026/27 the flat rate for a car or van is 55p a mile for the first 10,000 business miles and 25p after that. It replaces fuel, charging and other running costs for that vehicle, so compare it with the actual costs shown. Needs a mileage log.'],['Phone and internet paid personally','The business share of any bill paid from a personal account.'],['Items bought personally for the business','Cameras, computers or kit paid for from personal money.']]){const r=Y.addRow([p,q]);Y.mergeCells(r.number,2,r.number,6);r.height=48;r.eachCell(x=>x.alignment={wrapText:true,vertical:'top'})}}
 // To check
 const QA=asks(A),Q=QA.filter(l=>l[2]=='q'),fin=A.filter(x=>isFin(x.t)&&C[x.c]?.[1]=='cost'),food=-tot(x=>x.c=='kfood'),nf=A.filter(x=>x.c=='kfood').length;title(K,`To check, ${yl}`,'Points for the accountant to decide, so nothing is hidden inside a total.');page(K,[12,34,13,40,60,44],1);
 const G=[],GI=[];if(CFG.say?._race)G.push(CFG.say._race);if(food)G.push(`Food and drink at race events comes to £${r2(food).toLocaleString('en-GB',{minimumFractionDigits:2})} across ${nf} payments. ${CFG.say?._food||'How much is allowable?'}`);if(tot(x=>x.c=='ktrav'))G.push('Vehicle costs are recorded as actual fuel, charging and tolls. No mileage is claimed. Any private use needs taking off.');if(tot(x=>x.c=='own')){GI.push('Money the owner paid in to fund purchases is shown as owner\'s money, not income.')}if(fin.length)GI.push(`Finance payments come to £${r2(-fin.reduce((s,x)=>s+x.t.a,0)).toLocaleString('en-GB',{minimumFractionDigits:2})} across ${fin.length} payments, for camera and computer equipment. Only the payments are claimed, not the full price of the equipment as well.`);GI.push('Only the business bank account is covered. Costs paid personally or in cash are not here.');
 const table=(w,L,h)=>{w.addRow(['Date','Supplier or payer','Amount','Business category',h,'Note']);head(w,w.rowCount);for(const[x,s]of L.sort((a,b)=>(a[1]>b[1]?1:a[1]<b[1]?-1:0)||Math.abs(b[0].t.a)-Math.abs(a[0].t.a))){const r=w.addRow([date(x.t.d),x.t.n,x.t.a/100,x.lab,s,x.t.o||'']);r.eachCell(c=>c.alignment={vertical:'top',wrapText:true});r.getCell(1).numFmt='dd/mm/yyyy';r.getCell(1).alignment={horizontal:'left',vertical:'top'};r.getCell(3).numFmt='#,##0.00;[Red]-#,##0.00';r.height=15.5*Math.max(1,Math.ceil(s.length/54),Math.ceil((x.t.o||'').length/40),Math.ceil(x.t.n.length/31))}},lines=(w,L)=>{for(const g of L){const r=w.addRow([g]);w.mergeCells(r.number,1,r.number,6);r.getCell(1).alignment={wrapText:true,vertical:'top'};r.height=g.length>180?36:20}w.addRow([])},of=k=>QA.filter(l=>l[2]==k),W6=[12,34,13,40,60,44];
 bold(K.addRow(['For the accountant to decide']));lines(K,G);if(Q.length){bold(K.addRow(['Payments with an open question']));table(K,[...Q],'Question')}else K.addRow(['No payments have an open question.']);
 // Explained and receipts
 title(E1,`Explained, ${yl}`,'Payments that might raise a question, with the account holder\'s answer. Nothing to do unless you disagree.');page(E1,W6,1);lines(E1,GI);if(of('i').length)table(E1,of('i'),'Explanation');
 title(F1,`Receipts to find, ${yl}`,'Business costs of £100 and over with no receipt or invoice in the app yet. For the account holder to find, not the accountant.');page(F1,W6,1);if(of('r').length)table(F1,of('r'),'What is missing');else F1.addRow(['None missing.']);
 // Start here
 const ds=A.map(x=>x.t.d),end=`${y+1}-04-05`,hs=A.filter(x=>C[x.c]?.[1]=='cost'&&x.t.a<0),hr=hs.filter(x=>docs(x.t).length);title(I,`Accounts for the year to 5 April ${y+1}`,`Business bank account, ${day(ds[0])} to ${day(ds.at(-1))}.${ds.at(-1)<end?' Year not finished yet.':''} Cash basis.`);page(I,[52,18,70]);
 const T1="'Tax return'!",put=(l,f,v,n,b)=>{const r=I.addRow([l,{formula:f,result:v},n||'']);r.getCell(2).numFmt=cash;r.getCell(3).alignment={indent:2};r.getCell(3).font={name:'Calibri',size:11,color:{argb:'FF555555'}};if(b){r.getCell(1).font={name:'Calibri',size:11,bold:true};r.getCell(2).font={name:'Calibri',size:11,bold:true}}return I.rowCount};
 I.addRow(['The year so far','£','']);head(I,I.rowCount);put('Income',`${T1}G${at.i}`,r2(tot(x=>C[x.c]?.[1]=='in')));put('Expenses',`${T1}G${at.e}`,r2(-tot(x=>C[x.c]?.[1]=='cost')));put('Profit before adjustments',`${T1}G${at.p}`,r2(tot(x=>x.h)),'Before capital allowances, private use and disallowed costs',1);I.addRow([]);
 I.addRow(['Not on the tax return','£','']);head(I,I.rowCount);const n0=I.rowCount+1;for(const[c,n]of[['wage','Drawings, not a business cost for a sole trader'],['pers','Drawings, spent on the business card'],['own','Owner\'s money paid in, not income'],['move','Net movement to and from the owner\'s own savings pots'],['tax','Payments to HMRC'],['odd','See the To check sheet'],['','See the To check sheet']]){if(!A.some(x=>x.c==c))continue;const l=C[c]?.[0]||'Not sorted yet',r=I.rowCount+1;put(l,`SUMIFS(${col('E')},${col('G')},$A${r})-SUMIFS(${col('F')},${col('G')},$A${r})`,r2(tot(x=>x.c==c)),n)}
 const n1=I.rowCount;I.addRow([]);I.addRow(['Check against the bank','£','']);head(I,I.rowCount);const a=put('Money in less money out on the bank feed',`SUM(${col('E')})-SUM(${col('F')})`,r2(tot(()=>1))),b=put('Profit plus the items not on the tax return',`B${n0-3}+SUM(B${n0}:B${n1})`,r2(tot(()=>1)));put('Difference, which should be nil',`ROUND(B${a}-B${b},2)`,0,'',1);I.addRow([]);
 I.addRow(['What is in this file','','']);head(I,I.rowCount);for(const[t,w]of[['Tax return','Totals under HMRC\'s headings, by quarter and as a running total'],['Business detail','The same money by business activity, with what each covers'],['Category guide','The business reason for each kind of cost, how HMRC usually treats it, and other possible claims'],['To check',`${G.length} points to decide${Q.length?` and ${Q.length} payment${Q.length>1?'s':''} with an open question`:''}`],['Explained','Payments already explained by the account holder. Nothing to do unless you disagree'],['Receipts to find','Larger costs with no receipt yet, for the account holder to find'],['Transactions',`All ${A.length} payments, with notes, both categories and receipt links`]]){const r=I.addRow([{text:t,hyperlink:`#'${t}'!A1`},'',w]);r.getCell(1).font={name:'Calibri',size:11,color:{argb:'FF0563C1'},underline:true}}I.addRow([]);
 I.addRow(['Receipts','','']);head(I,I.rowCount);I.addRow([`${hr.length} of ${hs.length} business costs have a receipt or invoice`,'',link?'Included in this pack, in the Receipts and Invoices folders. Links work once the zip is unpacked.':'Kept by the account holder and available on request']);I.views=[{showGridLines:false}];
 X.calcProperties={fullCalcOnLoad:true};return X.xlsx.writeBuffer()}
const lib=()=>window.ExcelJS?Promise.resolve():new Promise((ok,no)=>{const x=document.createElement('script');x.src='lib/exceljs.min.js';x.onload=ok;x.onerror=()=>{x.remove();no({code:'lib'})};document.head.append(x)});
const BUILT=new Map();
async function give(b,name,make,done){b.disabled=true;const was=b.textContent;b.textContent='Making your file';try{const data=BUILT.get(name)||await make();BUILT.set(name,data);await handOver(name,data,name.endsWith('csv')?'text/csv':name.endsWith('zip')?'application/zip':'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');BUILT.delete(name);done?.();toast(`${name} is ready.`)}
 catch(x){if(x?.name!='NotAllowedError')BUILT.delete(name);if(x?.name=='NotAllowedError')toast('Your file is ready. Tap the button once more to save it.');else if(x?.name!='AbortError')toast(x?.code=='lib'?"Couldn't load the Excel maker. Check your connection, or use the CSV.":"Something went wrong making the file. Try the CSV instead.")}b.disabled=false;b.textContent=was}
const fn=x=>`Accounts ${AY()}-${String(AY()+1).slice(2)} for accountant.${x}`;
$('xl').onclick=ev=>give(ev.target,fn('xlsx'),async()=>{await lib();return book(AY())});
$('cs').onclick=ev=>give(ev.target,fn('csv'),async()=>{const q=v=>{v=String(v??'');if(/^[=+@-]/.test(v)&&isNaN(v))v="'"+v;return/[",\n]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v};return'\uFEFF'+[['Date','Supplier or payer','Reference','Money in','Money out','Business category','HMRC heading','Quarter','Type','Note','Receipt or invoice','Mettle category','Claim status'],...rowsFor(AY()).map(({t,lab,kind})=>[t.d.split('-').reverse().join('/'),t.n,ref(t),t.a>0?(t.a/100).toFixed(2):'',t.a<0?(-t.a/100).toFixed(2):'',lab,HM[head1(t)]?.[0]||'Not on the tax return','Q'+qOf(t.d),kind,t.o,docs(t).length?'Held':'',t.g,claim(t)])].map(r=>r.map(q).join(',')).join('\r\n')});

let note=null,tm;
function toast(m,b,f){note={m,b,f};say();clearTimeout(tm);tm=setTimeout(()=>{note=null;say()},9000)}
let warn='';
function say(){const b=$('msg');b.textContent='';let m='',l='',f=null;
 if(note)({m,b:l,f}=note);else if(AL){m=`Warning: ${AL.length} new payment${AL.length>1?'s':''} from a supplier you didn't recognise. ${AL[0].n}, ${gbp(-AL[0].a,2)} on ${day(AL[0].d)}. Check this with Mettle.`;l='Got it';f=()=>{AL=null}}else if(demo){m='These numbers are made up, just to show how it works.';l='Clear them';f=()=>{demo=false;T=[];R={};W={};V.m='';render();say()}}
 else if(warn)m=warn;else if(T.length&&O.ch&&since()>=30){m=O.bk?`Your last backup was ${since()} days ago.`:'You have not saved a backup yet.';l='Save backup';f=()=>$('bkb').click()}else{const n=T.length?T.filter(t=>!cat(t)).filter(scope()).length:0;if(n){m=`${n} payment${n>1?'s need':' needs'} sorting. Left out of your totals until you do.`;l='Sort them';f=()=>{G.mode='un';G.dir='';groups();tab('sort')}}}
 b.hidden=!m;b.className=note||AL?'pin':'';b.append(m);if(l){const x=document.createElement('button');x.textContent=l;x.onclick=()=>{note=null;f();say()};b.append(x)}}

// saving: one document per month plus one for settings, in the owner's private area
let idb=null,tmS;
const open1=()=>new Promise((ok,no)=>{const q=indexedDB.open('channel-money',2);q.onupgradeneeded=()=>{for(const n of['kv','files'])if(!q.result.objectStoreNames.contains(n))q.result.createObjectStore(n)};q.onsuccess=()=>ok(q.result);q.onerror=()=>no(q.error)});
const kv=(mode,f)=>new Promise((ok,no)=>{const x=idb.transaction('kv',mode),q=f(x.objectStore('kv'));x.oncomplete=()=>ok(q.result);x.onerror=x.onabort=()=>no(x.error)});
const pack=()=>({app:'channel-money',v:1,cfg:CFG,o:O,r:R,w:W,u:U,n:NEW,tx:T});
function unpack(d){setCfg(d.cfg);O={biz:'sole',sal:'div',pot:0,owed:0,oth:0,...d.o};R=d.r||{};W=d.w||{};U=d.u||[];NEW=d.n||[];T=d.tx||[]}
// receipts: the original file under its name, and a small picture of it under t/name
const fx=(mode,f)=>new Promise((ok,no)=>{const x=idb.transaction('files',mode),q=f(x.objectStore('files'));x.oncomplete=()=>ok(q?.result);x.onerror=x.onabort=()=>no(x.error)});
let HAVE=new Set();const names=async()=>{HAVE=new Set(await fx('readonly',s=>s.getAllKeys()))};
const mime=n=>/\.pdf$/i.test(n)?'application/pdf':/\.png$/i.test(n)?'image/png':/\.heic$/i.test(n)?'image/heic':/\.webp$/i.test(n)?'image/webp':'image/jpeg';
const docs=t=>[...(t.p||[]),...(t.q||[])];
async function small(buf,n){if(/pdf$/i.test(n))return null;try{const b=await createImageBitmap(new Blob([buf],{type:mime(n)})),k=Math.min(1,220/Math.max(b.width,b.height)),c=document.createElement('canvas');c.width=Math.max(1,b.width*k);c.height=Math.max(1,b.height*k);c.getContext('2d').drawImage(b,0,0,c.width,c.height);b.close();return await(await new Promise(ok=>c.toBlob(ok,'image/jpeg',.75))).arrayBuffer()}catch{return null}}
async function keep(list,say1){let i=0;const added=[];for(const f of list){say1?.(++i,list.length);if(HAVE.has(f.n))continue;const b=await f.get(),t=await small(b,f.n);await fx('readwrite',s=>{if(t)s.put(t,'t/'+f.n);return s.put(b,f.n)});HAVE.add(f.n);if(t)HAVE.add('t/'+f.n);added.push(f.n)}return added}
const drop=l=>fx('readwrite',s=>{for(const n of l)for(const k of['','t/','c/','k/']){s.delete(k+n);HAVE.delete(k+n)}});
// tidying up: c/name is the cleaned copy, k/name means leave this one alone. The original photo is never touched
const toJpeg=async c=>(await new Promise(ok=>c.toBlob(ok,'image/jpeg',.84))).arrayBuffer();
const load1=async n=>createImageBitmap(new Blob([await fx('readonly',s=>s.get(n))],{type:mime(n)}));
async function setClean(n,c){const b=await toJpeg(c),t=await small(b,'x.jpg');await fx('readwrite',s=>{s.put(b,'c/'+n);if(t)s.put(t,'t/'+n);return s.delete('k/'+n)});HAVE.add('c/'+n);if(t)HAVE.add('t/'+n);HAVE.delete('k/'+n);const u=url.get('t/'+n);if(u){URL.revokeObjectURL(u);url.delete('t/'+n)}}
let tidying=false;const todo=()=>[...new Set([...T].sort((a,b)=>a.d<b.d?1:-1).flatMap(docs))].filter(n=>HAVE.has(n)&&!HAVE.has('c/'+n)&&!HAVE.has('k/'+n)&&!/pdf$/i.test(n));
async function tidy(){if(tidying||demo||!idb)return;tidying=true;let L=todo(),done=0;try{for(;L.length;L=todo()){const n=L[0];$('td').hidden=false;$('td').textContent=`Tidying up photos, ${L.length} to go. You can carry on using the app.`;let m;try{m=await load1(n)}catch{}
   let o={as:'unsure'};if(m){o=await Scan.run(m,m.width,m.height);m.close()}
   if(!HAVE.has(n))continue;if(o.c){await setClean(n,o.c);o.c.width=o.c.height=0;document.querySelectorAll('#rl .th').forEach(b=>{if(b.dataset.f==n)face(b,n)})}else{await fx('readwrite',s=>s.put(new TextEncoder().encode(o.as).buffer,'k/'+n));HAVE.add('k/'+n)}done++;await new Promise(ok=>setTimeout(ok,60))}}catch{}
 $('td').hidden=true;tidying=false}
let busy=Promise.resolve();
function save(){if(demo||!idb)return;const d=structuredClone(pack());busy=busy.then(()=>kv('readwrite',s=>s.put(d,'state'))).then(()=>{if(warn){warn='';say()}},()=>{warn="That change didn't save. Your phone may be out of space. Save a backup now.";say()})}
const later=()=>{clearTimeout(tmS);tmS=setTimeout(save,0)};const saveM=later,saveS=()=>{O.ch=1;later()};
async function boot(){try{idb=await open1();const d=await kv('readonly',s=>s.get('state'));await names();if(d)unpack(d);navigator.storage?.persist?.()}catch{warn="Saving isn't available in this browser window, so anything you add will be lost when you close it. Turn off Private mode."}
 ready=true;render();say();tidy();if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{})}
// backups
const today=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const since=()=>O.bk?Math.round((ms(today())-ms(O.bk))/864e5):999;
async function handOver(name,data,type){const f=new File([data],name,{type});if(navigator.canShare?.({files:[f]})&&/iphone|ipad|android/i.test(navigator.userAgent)){await navigator.share({files:[f]});return}
 const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),6e4)}
$('bkb').onclick=async()=>{const old={bk:O.bk,ch:O.ch};O.bk=today();delete O.ch;try{await handOver(`Channel money backup ${today()}.json`,JSON.stringify(pack()),'application/json');save();render();toast('Backup saved. Keep it in Files or iCloud Drive, as it holds all your transactions.')}catch(x){Object.assign(O,old);if(x?.name!='AbortError')toast("The backup didn't save. Try again.")}};
$('bkf').onclick=ev=>give(ev.target,`Channel money full backup ${today()}.zip`,async()=>{const L=[['backup.json',new TextEncoder().encode(JSON.stringify({...pack(),o:{...O,bk:today(),ch:undefined}}))]],use=new Set(T.flatMap(docs));for(const n of HAVE)if(use.has(n.replace(/^[tck]\//,'')))L.push(['files/'+n,await fx('readonly',s=>s.get(n))]);return zip(L)},()=>{O.bk=today();delete O.ch;save();render()});
$('rsb').onclick=$('rsb2').onclick=()=>$('bf').click();
let IN=null,INF=[];
async function putBack(d){if(INF.length){let i=0;const m=$('msg');try{for(const x of INF){m.hidden=false;m.className='pin';m.textContent=`Restoring receipts, ${++i} of ${INF.length}. Keep the app open.`;const n=x.path.slice(6);if(!HAVE.has(n)){const b=await x.get();await fx('readwrite',s=>s.put(b,n));HAVE.add(n)}}}catch{return toast('Your phone ran out of space for the receipts. Free some up, then restore again.')}}
 const was=pack(),hd=demo;demo=false;unpack(d);AL=null;V.m='';V.y='';save();render();tidy();toast(`Restored ${T.length} payments.`,'Undo',()=>{unpack(was);demo=hd;save();render()})}
$('bf').onchange=async ev=>{const f=ev.target.files[0];ev.target.value='';if(!f)return;let d;INF=[];try{const hd=new Uint8Array(await f.slice(0,2).arrayBuffer());if(hd[0]==80&&hd[1]==75){const L=await unzip(f),x=L.find(x=>x.path=='backup.json');INF=L.filter(x=>x.path.startsWith('files/'));d=JSON.parse(new TextDecoder().decode(await x.get()))}else d=JSON.parse(await f.text())}catch{}
 const cat1=c=>typeof c=='string'&&c in C;if(d?.app!='channel-money'||!Array.isArray(d.tx)||!d.tx.every(t=>typeof t.id=='string'&&/^\d{4}-\d\d-\d\d$/.test(t.d)&&Number.isInteger(t.a)&&typeof t.n=='string'&&docs(t).every(x=>typeof x=='string')&&(!t.c||cat1(t.c)))||!Object.values({...d.r,...d.w}).every(cat1)||!(d.u||[]).every(u=>cat1(u.c)))return toast("That isn't a Channel money backup file.");
 if(T.length&&!demo){IN=d;$('rt').textContent=`This replaces the ${T.length} payments here with the ${d.tx.length} in the backup.`;$('dr').showModal()}else putBack(d)};
$('rok').onclick=()=>{$('dr').close();putBack(IN)};

// reading the file
function csv(s){s=s.replace(/^\uFEFF/,'');const f=s.slice(0,2000),d=[',',';','\t'].sort((a,b)=>f.split(b).length-f.split(a).length)[0],R=[];let r=[],c='',q=false;
 for(let i=0;i<s.length;i++){const h=s[i];if(q){if(h=='"'){if(s[i+1]=='"'){c+='"';i++}else q=false}else c+=h}else if(h=='"')q=true;else if(h==d){r.push(c.trim());c=''}else if(h=='\n'){r.push(c.trim());R.push(r);r=[];c=''}else if(h!='\r')c+=h}
 if(c||r.length){r.push(c.trim());R.push(r)}return R.filter(r=>r.some(Boolean))}
function pd(s=''){let m;const z=(y,mo,d)=>{y=+y<100?2000+ +y:+y;return mo>=1&&mo<=12&&d>=1&&d<=31?`${y}-${String(mo).padStart(2,'0')}-${String(d).padStart(2,'0')}`:''};
 if(m=s.match(/^(\d{4})[-\/](\d\d?)[-\/](\d\d?)/))return z(m[1],+m[2],+m[3]);if(m=s.match(/^(\d\d?)[-\/.](\d\d?)[-\/.](\d{4}|\d\d)\b/))return z(m[3],+m[2],+m[1]);
 if(m=s.match(/^(?:[a-z]{3,9},? )?(\d\d?)(?:st|nd|rd|th)?[ -]([a-z]{3})[a-z]*,?[ -](\d{4}|\d\d)\b/i)){const i=MN.findIndex(x=>x.toLowerCase()==m[2].toLowerCase());return i<0?'':z(m[3],i+1,+m[1])}return''}
function pa(s=''){const n=/^\(.*\)$/.test(s)||/[-\u2212]/.test(s),v=s.replace(/[^\d.]/g,'');return v&&/\d/.test(v)&&!/[a-z]{4}/i.test(s)?Math.round(parseFloat(v)*100)*(n?-1:1):null}
function guess(rows){let h=rows.slice(0,15).findIndex(r=>r.some(c=>/date/i.test(c)&&!pd(c))&&r.some(c=>/amount|value|paid|credit|debit|money|\bin\b|\bout\b/i.test(c)));
 const H=h>=0?rows[h]:rows[0].map((_,i)=>'Column '+(i+1)),B=rows.slice(h+1),F=(...rs)=>{for(const r of rs){const i=H.findIndex(c=>r.test(c));if(i>=0)return i}return-1};
 let m={date:-1,amt:-1,inn:-1,out:-1,name:-1};
 if(h>=0){m.date=F(/^(transaction |created |completed )?date/i,/date/i);m.inn=F(/money in|paid in|^credit|amount in|^in$/i);m.out=F(/money out|paid out|^debit|amount out|^out$/i);
  if(m.inn<0||m.out<0){m.inn=m.out=-1;m.amt=F(/^amount$/i,/^amount(?!.*(vat|local|foreign|original))/i,/^value/i,/amount|value/i)}
  m.name=F(/payee|merchant|counterpart|^name|paid (to|from)|recipient/i,/description|details|narrative/i,/reference/i)}
 else{const S=B.slice(0,40),sc=(i,f)=>S.filter(r=>f(r[i]||'')).length;const ix=H.map((_,i)=>i),best=f=>ix.map(i=>[sc(i,f),i]).sort((a,b)=>b[0]-a[0])[0];
  m.date=best(pd)[1];m.amt=best(c=>!pd(c)&&/^-?[£\d,. +-]+$/.test(c)&&/\d/.test(c))[1];m.name=ix.filter(i=>i!=m.date&&i!=m.amt).map(i=>[S.reduce((a,r)=>a+(r[i]||'').length,0),i]).sort((a,b)=>b[0]-a[0])[0]?.[1]??-1}
 return{H,B,m}}
function read({H,B,m}){const out=[],seen={};let skip=0;const num=[m.amt,m.inn,m.out],gc=H.findIndex(c=>/^category$/i.test(c)),rc=H.findIndex(c=>/^reference$/i.test(c)),oc=H.findIndex(c=>/^notes?$/i.test(c)),yc=H.findIndex(c=>/transaction type/i.test(c)),pc=H.findIndex(c=>/^receipts?$/i.test(c)),qc=H.findIndex(c=>/^invoices?$/i.test(c)),fl=c=>(c||'').split(/[\n;,|]+/).map(x=>x.trim()).filter(x=>/\.\w{3,4}$/.test(x)),st=H.findIndex(c=>/status/i.test(c));
 const flat=m.amt>=0&&!B.some(r=>pa(r[m.amt])<0),dir=flat?H.findIndex((_,i)=>B.length&&B.every(r=>/^(debit|credit|dr|cr|(money )?(in|out)|incoming|outgoing)$/i.test(r[i]||''))):-1;
 for(const r of B){const d=pd(r[m.date]);let a=m.amt>=0?pa(r[m.amt]):Math.abs(pa(r[m.inn])||0)-Math.abs(pa(r[m.out])||0);
  if(!d||!a||st>=0&&/declin|fail|cancel|reject/i.test(r[st])){skip++;continue}
  if(dir>=0&&/^(d|out|money out)/i.test(r[dir]))a=-a;
  const cl=s=>s.replace(/\d{6,}/g,'').replace(/\b\d\d-\d\d-\d\d\b/g,'').replace(/\s+/g,' ').trim();
  const x=cl(r.filter((c,i)=>i!=m.date&&i!=m.name&&i!=gc&&i!=pc&&i!=qc&&!num.includes(i)&&/[a-z]/i.test(c)&&!pd(c)).join(' ')).slice(0,160),n=(cl(r[m.name]||'')||x||'No description').slice(0,80);
  const k=d+'|'+a+'|'+n.toLowerCase();seen[k]=(seen[k]||0)+1;out.push({id:k+'#'+seen[k],d,a,n,t:x,g:gc<0?'':(r[gc]||'').replace(/\s+/g,' ').trim(),r:cl(r[rc]||''),o:cl(r[oc]||''),y:cl(r[yc]||''),...(fl(r[pc]).length?{p:fl(r[pc])}:{}),...(fl(r[qc]).length?{q:fl(r[qc])}:{})})}
 return{out,skip}}
function preview(){const{out,skip}=read(P),old=new Set(demo?[]:T.map(t=>t.id)),nw=out.filter(t=>!old.has(t.id));P.nw=nw;P.out=out;const wanted=new Set(out.flatMap(docs));P.files=LF.filter(x=>wanted.has(x.n)&&!HAVE.has(x.n));const ds=out.map(t=>t.d).sort(),s=f=>out.filter(f).reduce((a,t)=>a+t.a,0);
 $('is').textContent=out.length?`${out.length} transactions from ${day(ds[0])} to ${day(ds.at(-1))}. ${gbp(s(t=>t.a>0),2)} in and ${gbp(-s(t=>t.a<0),2)} out, before taking off your own transfers.`:"I couldn't find any transactions with these columns. Pick the right ones below.";
 const mv=out.filter(t=>C[cat(t)]?.[1]=='move').length;
 $('iw').textContent=[out.length-nw.length?`${out.length-nw.length} already here, so they'll be skipped.`:'',mv?`${mv} look like moves between your own accounts.`:'',out.length&&!out.some(t=>t.a<0)?'There is no money out in this file. Check the columns below.':'',skip?`${skip} lines without a date or amount, or declined, are left out.`:''].join(' ');
 const nf=P.files.length;if(nf)$('iw').append(` ${nf} new receipts and invoices to save.`);else if(!wanted.size)$('iw').append(' No receipts in this file. To include them in Mettle, choose Main account only, then switch on Receipts.');$('iok').disabled=!nw.length&&!nf;$('iok').textContent=nw.length?`Add ${nw.length} payments`:nf?`Add ${nf} receipts`:'Nothing new to add';if(!out.length)$('idt').open=true}
// Mettle sends a zip with a main file and a pots file; only the main one is needed
async function unzip(f){const tail=new Uint8Array(await f.slice(Math.max(0,f.size-66000)).arrayBuffer()),tv=new DataView(tail.buffer);let p=tail.length-22;while(p>=0&&tv.getUint32(p,true)!=0x06054b50)p--;if(p<0)throw 0;
 let n=tv.getUint16(p+10,true),q=0;const cs=tv.getUint32(p+12,true),co=tv.getUint32(p+16,true),c=new Uint8Array(await f.slice(co,co+cs).arrayBuffer()),v=new DataView(c.buffer),D=new TextDecoder(),L=[];
 while(n--){const nl=v.getUint16(q+28,true),z=v.getUint16(q+10,true),sz=v.getUint32(q+20,true),o=v.getUint32(q+42,true),nm=D.decode(c.subarray(q+46,q+46+nl));q+=46+nl+v.getUint16(q+30,true)+v.getUint16(q+32,true);if(nm.endsWith('/')||/__MACOSX/.test(nm))continue;
  L.push({path:nm,n:nm.split('/').pop(),get:async()=>{const h=new DataView(await f.slice(o,o+30).arrayBuffer()),a=o+30+h.getUint16(26,true)+h.getUint16(28,true),b=f.slice(a,a+sz);return z?new Response(b.stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer():b.arrayBuffer()}})}return L}
const CT=(()=>{const t=new Uint32Array(256);for(let i=0;i<256;i++){let c=i;for(let k=0;k<8;k++)c=c&1?0xedb88320^c>>>1:c>>>1;t[i]=c>>>0}return t})();
function zip(L){const E=new TextEncoder(),P=[],Cn=[];let at=0,cl=0;for(const[name,buf]of L){const b=new Uint8Array(buf),n=E.encode(name);let c=~0;for(let i=0;i<b.length;i++)c=CT[(c^b[i])&255]^c>>>8;c=~c>>>0;
  const hd=(sig,x)=>{const u=new Uint8Array(sig==0x04034b50?30:46),v=new DataView(u.buffer);v.setUint32(0,sig,true);let o=4;if(x)v.setUint16(o,20,true),o+=2;v.setUint16(o,20,true);v.setUint16(o+2,0x800,true);v.setUint16(o+8,0x21,true);v.setUint32(o+10,c,true);v.setUint32(o+14,b.length,true);v.setUint32(o+18,b.length,true);v.setUint16(o+22,n.length,true);if(x)v.setUint32(42,at,true);return u};
  P.push(hd(0x04034b50),n,b);Cn.push(hd(0x02014b50,1),n);cl+=46+n.length;at+=30+n.length+b.length}
 const e=new Uint8Array(22),v=new DataView(e.buffer);v.setUint32(0,0x06054b50,true);v.setUint16(8,L.length,true);v.setUint16(10,L.length,true);v.setUint32(12,cl,true);v.setUint32(16,at,true);return new Blob([...P,...Cn,e],{type:'application/zip'})}
let LF=[];
async function text(f){LF=[];const b=new Uint8Array(await f.slice(0,4).arrayBuffer());if(b[0]!=80||b[1]!=75){const s=await f.text();if(/^%PDF/.test(s))throw 0;return s}
 const L=await unzip(f),c=L.filter(x=>/\.csv$/i.test(x.n)),x=c.find(x=>/main/i.test(x.n))||c.find(x=>!/pots/i.test(x.n));if(!x)throw 0;LF=L.filter(y=>/\.(jpe?g|png|heic|webp|pdf)$/i.test(y.n));return new TextDecoder().decode(await x.get())}
$('file').onchange=async ev=>{const f=ev.target.files[0];ev.target.value='';if(!f)return;let s;try{s=await text(f)}catch{return toast("I couldn't open that. Export it from Mettle as a CSV and add the zip or the main CSV.")}
 const rows=csv(s);if(rows.length>1&&rows.slice(1).every(r=>r.some(c=>/^(internal transfer|interest payment)/i.test(c))))return toast('That file only holds your pots. Add the one with "main" in its name, or the whole zip.');if(rows.length<1)return toast('That file is empty.');P=guess(rows);$('idt').open=false;
 $('imap').innerHTML=[['date','Date'],['name','Who or what'],['amt','Amount (one column)'],['inn','Money in'],['out','Money out']].map(([k,l])=>`<label>${l}<select data-k="${k}"><option value="-1">None</option>${P.H.map((h,i)=>`<option value="${i}" ${P.m[k]==i?'selected':''}>${e(h||'Column '+(i+1))}</option>`).join('')}</select></label>`).join('');
 preview();$('di').showModal()};
$('imap').onchange=ev=>{P.m[ev.target.dataset.k]=+ev.target.value;preview()};
$('iok').onclick=async()=>{const n=P.nw,b=$('iok');b.disabled=true;let got=[];if(P.files.length)try{got=await keep(P.files,(i,k)=>b.textContent=`Saving ${i} of ${k}`)}catch{b.disabled=false;b.textContent='Try again';$('iw').textContent='Your phone ran out of space for the receipts. Free some up, then try again.';return}
 const old=[];for(const x of demo?[]:P.out){if(!x.p&&!x.q)continue;const t=T.find(t=>t.id==x.id);if(t){old.push([t.id,t.p,t.q]);if(x.p)t.p=[...new Set([...(t.p||[]),...x.p])];if(x.q)t.q=[...new Set([...(t.q||[]),...x.q])]}}
 if(demo){demo=false;T=[];R={};W={}}const seen=new Set(T.map(co)),first=!T.length,bad=first?[]:n.filter(t=>cat(t)=='odd'||T.some(x=>cat(x)=='odd'&&co(x)==co(t)));if(!first)NEW=[...new Set(n.filter(t=>t.a<0&&cat(t)!='move'&&ty(t.d)>=Math.max(...T.map(x=>ty(x.d)))).map(co))].filter(k=>!seen.has(k));AL=bad.length?bad:null;T.push(...n);saveS();const l=T.map(t=>t.d).sort().at(-1);V={...V,y:String(ty(l)),m:'',n:60};saveM(n.map(t=>t.d.slice(0,7)));$('di').close();render();tidy();
 toast(`Added ${n.length} payments${got.length?` and ${got.length} receipts and invoices`:''}.${NEW.length&&!first?` ${NEW.length} new supplier${NEW.length>1?'s':''} to check.`:''}`,'Undo',()=>{const s=new Set(n.map(t=>t.id));T=T.filter(t=>!s.has(t.id));for(const[id,p,q]of old){const t=T.find(t=>t.id==id);if(!t)continue;if(p)t.p=p;else delete t.p;if(q)t.q=q;else delete t.q}if(got.length)drop(got);saveM(n.map(t=>t.d.slice(0,7)));render()})};
$('add').onclick=$('add2').onclick=()=>$('file').click();

// changing what something is
let sel=null;
$('list').onclick=ev=>{const b=ev.target.closest('button');if(!b)return;sel=T.find(t=>t.id==b.dataset.id);const c=cat(sel),n=T.filter(t=>nk(t)==nk(sel)).length;
 $('dn').textContent=sel.n;$('dt').textContent=`${sel.a>0?'+':''}${gbp(sel.a,2)} on ${day(sel.d)}${sel.t?'. '+sel.t:''}${sel.g?'. Mettle category: '+sel.g:''}`;
 $('all').checked=n>0&&!X('sponsor').test(sel.n.toLowerCase());$('allt').textContent=`Do the same for every payment ${sel.a>0?'from':'to'} ${sel.n} (${n} so far, and new ones)`;
 const G=[['Money in','in'],['Costs','cost'],['Not income or a cost','me tax move odd']];if(sel.a<0)G.unshift(G.splice(2,1)[0]);
 $('cats').innerHTML=G.map(([l,g])=>`<h3>${l}</h3>`+Object.keys(C).filter(k=>g.split(' ').includes(C[k][1])).map(k=>`<button type="button" data-c="${k}" class="${k==c?'go':''}">${C[k][0]}${TR[k]?`<small>${TR[k][0]}</small>`:''}</button>`).join('')).join('');thumbs($('dr1'),docs(sel));$('dc').showModal();$('dc').scrollTop=0};
$('cats').onclick=ev=>{const c=ev.target.dataset.c;if(!c)return;const k=nk(sel),aff=$('all').checked?T.filter(t=>nk(t)==k):[sel],was=aff.map(t=>[t,t.c]),wr=R[k],all=$('all').checked;
 if(all){R[k]=c;aff.forEach(t=>delete t.c)}else sel.c=c;const mm=aff.filter((t,i)=>t.c!=was[i][1]).map(t=>t.d.slice(0,7)),sv=()=>{saveM(mm);if(all)saveS()};
 $('dc').close();sv();render();toast(`Set to ${C[c][0]}.`,'Undo',()=>{for(const[t,o]of was){const x=T.find(y=>y.id==t.id);if(!x)continue;if(o)x.c=o;else delete x.c}if(all){if(wr)R[k]=wr;else delete R[k]}sv();render()})};

$('period').onchange=ev=>{V.y=ev.target.value;V.m='';V.n=60;render()};
$('cols').onclick=ev=>{const b=ev.target.closest('button');if(b){V.m=V.m==b.dataset.m?'':b.dataset.m;V.n=60;render()}};
$('mode').onclick=ev=>{if(ev.target.dataset.v){V.mode=ev.target.dataset.v;render()}};
$('io').onclick=ev=>{const b=ev.target.closest('button');if(b){V.io=b.dataset.v;V.n=60;list()}};$('so').onchange=()=>{V.n=60;list()};
$('q').oninput=()=>{V.n=60;list()};$('fc').onchange=()=>{V.n=60;list()};$('more').onclick=()=>{V.n+=60;list()};
for(const i of['biz','sal','pot','owed','oth'])$(i).onchange=ev=>{const v=ev.target.value;O[i]=i=='biz'||i=='sal'?v:Math.max(0,parseFloat(v.replace(/[^\d.]/g,''))||0);ev.target.blur();saveS();render()};
$('wipe').onclick=()=>$('dw').showModal();
$('wok').onclick=()=>{const m=T.map(t=>t.d.slice(0,7));T=[];R={};W={};U=[];NEW=[];O={biz:'sole',sal:'div',pot:0,owed:0,oth:0};CFG={};setCfg();demo=false;save();if(idb)fx('readwrite',s=>s.clear()).then(()=>HAVE.clear());$('dw').close();note=null;render();say()};
$('demo').onclick=()=>{demo=true;T=[];const a=(d,n,v,t='')=>T.push({id:d+n+v,d,a:Math.round(v*100),n,t});
 [['04',1510],['05',1640],['06',1820],['07',2140],['08',2390],['09',2210],['10',2480],['11',2730],['12',2950]].forEach(([m,y],i)=>{const D='2026-'+m+'-';a(D+'21','Google Ireland',y,'YouTube');a(D+'14','Merch shop',180+i*34,'Merch');a(D+'18','Shopify Collabs',60+i*11);a(D+'25','My current account',-1200,'Wages');a(D+'22','Tax pot',-500);a(D+'09','Karting circuit',-(210+i%3*90),'Race entry');a(D+'11','Shell',-(85+i*6));a(D+'12','Adobe',-56.98)});
 a('2026-07-08','Main sponsor',1500,'Sponsorship');T.at(-1).c='hf';a('2026-10-07','Main sponsor',1500,'Sponsorship');T.at(-1).c='hf';a('2026-10-09','Main sponsor',750,'View bonus');T.at(-1).c='hb';a('2026-10-15','Tax pot',2000,'Transfer back');a('2026-10-28','J Smith',240);V.m='';V.y='2026';render();say()};
function tab(t){V.tab=t;document.body.dataset.tab=t;for(const s of document.querySelectorAll('[data-t]'))s.hidden=s.dataset.t!=t;for(const b of document.querySelectorAll('#nav button'))b.dataset.go==t?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current');scrollTo(0,0)}
$('nav').onclick=ev=>{const b=ev.target.closest('button');if(b)tab(b.dataset.go)};
const go=d=>{if(d?.y)V={...V,...d};tab(V.tab||'home');boot()};go();
}
