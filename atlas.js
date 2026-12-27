'use strict';
const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)];
const icons={
 search:'<circle cx="10.6" cy="10.6" r="7.3"/><path d="m16 16 5 5"/>',
 book:'<path d="M2 4q5-2 10 1q5-3 10-1v16q-5-2-10 1q-5-3-10-1ZM12 5v16"/>',
 filter:'<path d="M3 7h6m4 0h8M3 17h11m4 0h3"/><circle cx="11" cy="7" r="2"/><circle cx="16" cy="17" r="2"/>',
 down:'<path d="m6 9 6 6 6-6"/>',up:'<path d="m6 15 6-6 6 6"/>',
 plus:'<path d="M4 12h16M12 4v16"/>',minus:'<path d="M4 12h16"/>',
 focus:'<circle cx="12" cy="12" r="7.6"/><circle cx="12" cy="12" r="2"/><path d="M12 1v4m0 14v4M1 12h4m14 0h4"/>',
 full:'<path d="M4 10V4h6m4 0h6v6m0 4v6h-6m-4 0H4v-6"/>',shrink:'<path d="M10 4v6H4m16 0h-6V4M4 14h6v6m4 0v-6h6"/>',
 left:'<path d="m15 5-7 7 7 7"/>',right:'<path d="m9 5 7 7-7 7"/>',arrow:'<path d="M4 12h16m-6-6 6 6-6 6"/>',
 out:'<path d="M5 19 19 5M6 5h13v13"/>',close:'<path d="m5 5 14 14M5 19 19 5"/>',
 pin:'<path d="M12 22Q4 14 4 9a8 8 0 0 1 16 0q0 5-8 13Z"/><circle cx="12" cy="9" r="2.6"/>',
 download:'<path d="M12 2v14m-6-6 6 6 6-6M4 16v5h16v-5"/>',
 enlarge:'<circle cx="10" cy="10" r="7.5"/><path d="M7 10h6m-3-3v6m6 3 6 6"/>',
 route:'<path d="M2 20Q12-9 22 20"/>'
};
function icon(k){return '<svg viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.6" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+icons[k]+'</svg>'}
all('[data-icon]').forEach(x=>x.outerHTML=icon(x.dataset.icon));
const ext=(url,t)=>url?'<a target="_blank" rel="noopener noreferrer" href="'+url+'">'+t+icon('out')+'</a>':'';
const escapeText=t=>String(t).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
const img=(key,alt,cls='')=>pictures[key]?'<img alt="'+escapeText(alt)+'" data-pic="'+key+'" class="'+cls+'" draggable="false">':'<span class="line-icon" aria-hidden="true">'+icon('book')+'</span>';
function paint(root=document){
 root.querySelectorAll('[data-pic]').forEach(el=>{
  const k=el.dataset.pic;
  const preview=el.closest('.pic,.disc,.mini,.institute');
  if(el.closest('#catalog,#institutions,#history'))el.loading='lazy';
  el.decoding='async';
  el.src=preview?rights[k].thumb:pictures[k];el.removeAttribute('data-pic')
 })
}
function attribution(key){
 const a=rights[key];
 const text=escapeText(a.credit),name=a.homepage?ext(a.homepage,text):text;
 return name+'　'+ext(a.url,'图源')+'　'+(a.rights?ext(a.rights,a.tag):a.tag)
}
const hasPhoto=r=>r.gallery.length>0;
function photoLink(r){
 const t=r.project&&r.id!==152?'芝加哥大学项目照片':r.id===152?'《故宫博物院院刊》图一':r.id>=2005?'查看考证文章配图':"Sotheby's";
 return ext(r.photoURL,t)
}
const closeButton='<button class="close" aria-label="关闭" data-close>'+icon('close')+'</button>';
const getRec=id=>data.find(r=>r.id==id), inst=r=>museums[r.key], distinct=a=>[...new Set(a)], pub=data.filter(r=>r.scope=='机构馆藏');
const mainPic=r=>r.main||r.id;
const originalSite=data.filter(r=>r.key=='XTS'),unmapped=data.filter(r=>['UNK','PRV'].includes(r.key));
const isUnknown=r=>['UNK','PRV'].includes(r.key);
const scopeLabel=r=>r.key=='XTS'?'原址参照':isUnknown(r)?r.scope:inst(r)[0]+' · '+inst(r)[1];
const mapEl=$('#stage'),sheet=$('#sheet'), light=$('#lightbox'), drawer=$('#drawer');
const institutionURL=m=>'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(m[3]+', '+m[6]);
function address(m){return m[4]==null?'':'<a class="address" target="_blank" rel="noopener noreferrer" href="'+institutionURL(m)+'">'+m[6]+' '+icon('out')+'</a>'}
const typeList=['全部文物','立像','坐像','头像','手与躯干','经变与浮雕','飞天与伎乐','护法与神兽','造像碑','台座','佛首'];
const caveList=['北响堂山北洞','北响堂山中洞','北响堂山南洞','南响堂山第一窟','南响堂山第二窟','南响堂山第三至六窟','原窟未定'];
const filterBy=(records,typ)=>records.filter(r=>!typ||r.kind==typ||r.site==typ||(typ=='佛首'&&r.type=='佛首')||(typ=='推定与异说'&&r.uncertain)||(typ=='境外馆藏'&&inst(r)[0]!='中国'&&r.scope=='机构馆藏'));
const subjects=distinct(data.map(r=>r.subject));
opts($('#subject'),[['','全部题材'],...subjects.map(v=>[v,v])]);
let category='',page='',visible=data,featured=pub,offset=0,detailList=[],detailIndex=0,activePicture;
function opts(el,rows){el.replaceChildren(...rows.map(([value,title])=>new Option(title,value)))}
const mapSelect=$('#maptype');
mapSelect.add(new Option('全部文物',''));
for(const [label,values] of [['文物类别',typeList.slice(1)],['原窟或窟群',caveList],['其他范围',['境外馆藏','推定与异说']]]){
 const group=document.createElement('optgroup');
 group.label=label;
 for(const n of values)if(filterBy(pub,n).length)group.append(new Option(n,n));
 mapSelect.append(group);
}
$('#catalogIntro').innerHTML='图录共 '+data.length+' 条，其中机构馆藏 '+pub.length+' 条、私人收藏 '+data.filter(r=>r.key=="PRV").length+' 条、去向未公开 '+data.filter(r=>r.key=="UNK").length+' 条、原址参照 '+originalSite.length+' 条。<br>国家文物局刊文提及至少 148 件流散文物。本目录含待考作品和原址参照，统计范围不同。 <button data-about>查看资料说明</button>';
opts($('#scope'),[['','全部范围'],['public','机构馆藏'],['abroad','境外馆藏'],['away','原址以外'],['private','私人收藏'],['unknown','去向未公开'],['site','原址参照'],['uncertain','推定与异说'],['confirmedSite','已列原窟或窟群'],['supplement','目录外补录'],['seated','争议坐佛四尊'],['models','有三维模型'],['photo','有站内照片'],['link','外部图源'],...distinct(pub.map(r=>inst(r)[0])).map(s=>[s,s])]);
opts($('#cave'),[['','全部洞窟'],...caveList.map(x=>[x,x])]);
function matchesScope(r,s){
 if(!s)return true;
 return ({public:r.scope=='机构馆藏',abroad:r.scope=='机构馆藏'&&inst(r)[0]!='中国',private:r.key=='PRV',unknown:r.key=='UNK',site:r.key=='XTS',away:r.key!='XTS',uncertain:r.uncertain,confirmedSite:r.site!='原窟未定',supplement:!r.project,seated:r.id>=2005,photo:hasPhoto(r),link:!hasPhoto(r),models:!!r.model})[s]??(inst(r)[0]==s&&r.key!='XTS')
}
function museumOpts(){
 const s=$('#scope').value, old=$('#museum').value;
 opts($('#museum'),[['','全部机构'],...distinct(data.filter(r=>matchesScope(r,s)&&!isUnknown(r)&&r.key!='XTS').map(r=>r.key)).map(k=>[k,museums[k][2]])]);
 if([...$('#museum').options].some(o=>o.value==old))$('#museum').value=old;
 $('#museum').disabled=$('#museum').options.length<=1;
}
museumOpts();
function card(r){
 const m=inst(r),label=scopeLabel(r);
 if(!hasPhoto(r))return '<button class="card archive-line" data-item="'+r.id+'"><span class="text-entry"><span class="place">'+label+'</span><strong>'+r.title+'</strong><span>'+r.uid+(r.uncertain?' · 推定或异说':'')+'</span></span>'+icon('right')+'</button>';
 return '<button class="card" data-item="'+r.id+'"><span class="pic">'+img(mainPic(r),r.title+' '+r.uid)+'<small>'+(isUnknown(r)?'':icon('pin'))+label+'</small>'+(r.uncertain?'<em class="flag">推定或异说</em>':'')+'</span><strong>'+r.title+'</strong><span title="'+m[2]+'">'+((isUnknown(r)||r.key=='XTS')?r.uid:m[2])+'</span></button>'
}
function strip(n=0){
 if(!featured.length){$("#strip").replaceChildren();$(".move").hidden=true;return}
 const count=innerWidth<575?2:innerWidth<920?3:innerWidth<1160?4:6;
 offset=(offset+n*count+Math.ceil(count/featured.length+1)*featured.length)%featured.length;
 const list=Array.from({length:Math.min(count,featured.length)},(_,k)=>featured[(k+offset)%featured.length]);
 $('#strip').innerHTML=list.map(card).join('');paint($('#strip'));
 $('.move').hidden=featured.length<=count;
}
function catalog(){
 const norm=s=>s.toLowerCase().replaceAll('佛头','佛首').replaceAll('乐伎','伎乐').replaceAll('大佛洞','北响堂山北洞').replaceAll('般若洞','南响堂山第二窟').replaceAll('刻经洞','北响堂山南洞').replace(/[\s.·_-]+/g,'');
 const s=$('#scope').value,k=$('#museum').value,c=$('#cave').value,q=norm($('#query').value.trim());
 const subject=$('#subject').value;
 visible=filterBy(data,category).filter(r=>matchesScope(r,s)&&(!subject||subject==r.subject)&&(!k||k==r.key)&&(!c||c==r.site)&&(!q||norm([r.title,r.original,r.kind,r.type,r.subject,r.uid,r.number,r.site,r.cave,r.note,r.date,r.material,r.status,r.scope,...inst(r)].join(' ')).includes(q)));
 $('#scopeLabel').textContent=[s?$('#scope').selectedOptions[0].text:'',c,subject,category].filter(Boolean).join(' · ')||'全部记录';
 $('#types').innerHTML=typeList.map((t,i)=>'<button data-type="'+(i?t:'')+'" class="'+((i?t:'')==category?'active':'')+'">'+t+'</button>').join('');
 $('#count').textContent=visible.length+' 条';
 $('#csv').disabled=!visible.length;
 const local=visible.filter(hasPhoto),external=visible.filter(r=>!hasPhoto(r));
 $('#catalog').innerHTML=local.map(card).join('')+(external.length?'<div class="source-row"><h3>外部图源 · '+external.length+' 条</h3><p>打开条目，可在来源网站查看文物照片。</p></div>'+external.map(card).join(''):'')||'<div class="empty">没有符合条件的记录。<button data-clear>查看全部文物</button></div>';
 paint($('#catalog'));
}
function clearFilters(){
 category='';$('#subject').value=$('#query').value=$('#scope').value=$('#cave').value='';museumOpts();$('#museum').value='';catalog()
}
function goto(p){
 if(sheet.open)sheet.close();
 if(mapEl.classList.contains('expanded'))expandMap();
 if(location.hash!='#'+p)location.hash=p;else navigate();
}
function navigate(){
 page=['map','collection','caves','history'].includes(location.hash.slice(1))?location.hash.slice(1):'map';
 all('main').forEach(el=>el.hidden=el.id!=page);
 all('nav a').forEach(el=>{el.classList.toggle('active',el.hash=='#'+page);if(el.hash=='#'+page)el.setAttribute('aria-current','page');else el.removeAttribute('aria-current')});
 if(sheet.open)sheet.close();if(light.open)light.close();
 closeDrawer();
 if(page=='map'){resizeMap();strip()}
 if(page=='collection')catalog();
 if(page=='history')historyPage();if(page=='caves')cavesPage();
 scrollTo(0,0);
}
function download(){
 const rows=[['项目或补录编号','文物名称','类别','题材','收藏范围','国家','城市','机构','机构英文名','经度','纬度','机构地址','馆藏号','年代','材质','尺寸','原窟或窟群','著录与归属','作品说明与流传','项目链接','馆藏或展览链接','补充资料','三维模型','主图署名','图像来源页','图片许可或查看方式','其他资料链接'],...visible.map(r=>[r.uid,r.title,r.kind,r.subject,r.scope,...inst(r),r.number,r.date,r.material,r.dim,r.cave,r.status,r.note,r.project,r.source,r.extra,r.model,r.credit,r.photoURL,r.altCredit,r.museumURL])];
 const csv=rows.map(row=>row.map(c=>'"'+String(c??'').replaceAll('"','""')+'"').join(',')).join('\r\n');
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff',csv],{type:'text/csv;charset=utf-8'}));a.download='响堂山文物目录-'+visible.length+'条.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000);
}
function directory(country){
 const by=distinct(featured.map(r=>inst(r)[0])).map(k=>{
  const rs=featured.filter(r=>inst(r)[0]==k);
  return [k,rs.length,distinct(rs.map(r=>r.key))];
 }).sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0],'zh-Hans'));
 const choice=by.find(k=>k[0]==country)||by[0];
 const typ=$('#maptype').value;
 const unclear=featured.filter(r=>r.uncertain).length;
 $('#countryText').textContent=(typ?'已选“'+typ+'”。':'')+'地图展示 '+by.length+' 个国家的 '+distinct(featured.map(r=>r.key)).length+' 家机构，共 '+featured.length+' 条馆藏记录。'+(unclear?'其中 '+unclear+' 条含推定或异说。':'')+'选择国家和馆名可定位。';
 $('#countries').innerHTML=by.map(([c,n,keys])=>'<button data-country="'+c+'" aria-pressed="'+(c==choice[0])+'">'+c+'<span>'+keys.length+' 家 · '+n+' 条</span></button>').join('');
 $('#institutions').innerHTML=choice[2].map(k=>{
  const m=museums[k],rs=featured.filter(r=>r.key==k);
  return '<button class="institute" data-inst="'+k+'">'+img(mainPic(rs[0]),m[2])+'<span><small>'+m[1]+' · '+rs.length+' 条</small>'+m[2]+'</span>'+icon('pin')+'</button>'
 }).join('');paint($('#institutions'))
}

const plane=$('#geo'),terrain=$('#terrain'),lines=$('#lines'),spots=$('#spots'),tooltip=$('#tooltip');
// The 360° raster starts at 180°W. Move its seam to the Atlantic.
const west=-30,origin=museums.XTS.slice(4,6),span=2*(west+360-origin[0]);
const imageShift=(west+180)/360;
const world=$('#world'), continuation=world.cloneNode();
continuation.removeAttribute('id');continuation.alt='';continuation.setAttribute('aria-hidden','true');
world.style.left=(-100*imageShift)+'%';continuation.style.left=(100*(1-imageShift))+'%';
terrain.append(continuation);
world.src=continuation.src=pictures.world;
let zoom=1,dx=0,dy=0,W=0,H=0,bw=0,bh=0,ox=0,oy=0,groups=[],showRoutes=true,prevW=0;

function mapMid(){return H/2}
function resizeMap(){
 if(page!='map')return;
 W=plane.clientWidth;H=plane.clientHeight;
 bw=W*360/span;bh=Math.min(bw*.52,H*1.03);
 if(W<740)bh=Math.min(bw*.63,H*.84);
  if(prevW!=W){strip();prevW=W}
 drawMap();
}
function project(lon,lat){
 const u=((lon-west)%360+360)%360;
 return [ox+u*bw*zoom/360,oy+(90-lat)*bh*zoom/180]
}
// Spherical interpolation follows the short arc. The project() wrap keeps
// 179°E and 179°W adjacent and leaves the North American coast on the right.
const rad=Math.PI/180,arcCache=new Map();
function unit(lon,lat){
 const p=lat*rad,l=lon*rad;
 return [Math.cos(p)*Math.cos(l),Math.cos(p)*Math.sin(l),Math.sin(p)]
}
function greatCircle([lon,lat]){
 const key=lon+','+lat;
 if(arcCache.has(key))return arcCache.get(key);
 const a=unit(...origin),b=unit(lon,lat);
 const angle=Math.acos(Math.max(-1,Math.min(1,a.reduce((s,x,i)=>s+x*b[i],0))));
 const steps=Math.max(2,Math.ceil(angle/rad*1.6)),points=[origin];
 for(let i=1;i<steps;i++){
  const t=i/steps,s=Math.sin((1-t)*angle),e=Math.sin(t*angle);
  const [x,y,z]=a.map((v,j)=>v*s+b[j]*e);
  points.push([Math.atan2(y,x)/rad,Math.atan2(z,Math.hypot(x,y))/rad])
 }
 points.push([lon,lat]);
 const route={points,km:6371.0088*angle};
 arcCache.set(key,route);return route;
}
function distanceText(coords){
 const km=10*Math.round(greatCircle(coords).km/10);
 return '距响堂山约 '+km.toLocaleString('zh-CN')+' 千米';
}
function arcPath(destination){
 let lastX;
 return greatCircle(destination).points.map(p=>{
  const [x,y]=project(...p);
  const command=lastX===undefined||Math.abs(x-lastX)>bw*zoom/2?'M':'L';
  lastX=x;
  return command+x.toFixed(2)+' '+y.toFixed(2)
 }).join(' ')
}
const xy=(x,y)=>' style="left:'+x+'px;top:'+y+'px"';
function setupMap(){
 featured=filterBy(pub,$('#maptype').value);
 const nums=[distinct(featured.map(r=>inst(r)[0])).length,distinct(featured.map(r=>r.key)).length,featured.length];
 $('#stats').innerHTML=nums.map((n,i)=>'<span><em>'+n+'</em>'+['个国家','家机构','条馆藏记录'][i]+'</span>').join('');
 const typ=$('#maptype').value;
 $('#seeall').innerHTML=(typ?'查看图录':'全部图录')+' · '+filterBy(data,typ).length+' 条 '+icon('arrow');
 offset=0;strip();directory();closeDrawer();resetMap();
}
function resetMap(){dx=dy=0;zoom=1;drawMap()}
function buildGroups(){
 const small=W<740;
 const byCity=distinct(featured.map(r=>inst(r)[1])).map(city=>{
  const entries=featured.filter(r=>inst(r)[1]===city);
  const m=inst(entries[0]), [x,y]=project(m[4],m[5]);
  return {name:city,country:m[0],entries,x,y,coords:m.slice(4,6),places:[city]}
 });
 const groups=[];
 const pre=zoom<1.55;
 for(const c of byCity){
  const n=c.country;
  let zone=n;
  if(small){
   if(['美国','加拿大'].includes(n))zone='北美洲';
   if(['瑞士','瑞典','意大利','法国','英国'].includes(n))zone='欧洲';
   if(n=='澳大利亚')zone='澳洲';
  }else if(n=='美国'){
   zone=['波特兰','旧金山','圣迭戈','丹佛'].includes(c.name)?'美国西部':['芝加哥','堪萨斯城','底特律','克利夫兰'].includes(c.name)?'美国中西部':'美国东部'
  }
  if(!pre&&(c.x<0||c.x>W||c.y<0||c.y>H))continue;
  const g=groups.find(g=>pre?g.zone==zone:Math.hypot(c.x-g.x,c.y-g.y)<(small?33:27));
  if(g){
   g.children.push(c);g.entries.push(...c.entries);g.places.push(c.name)
  }else groups.push({...c,zone,children:[c],entries:[...c.entries],places:[c.name]});
 }
 const sample={'美国西部':56,'美国中西部':15,'美国东部':21,'北美洲':15,'加拿大':52,'英国':62,'法国':151,'瑞士':145,'意大利':64,'瑞典':61,'欧洲':69,'中国':152,'日本':39,'澳大利亚':137,'澳洲':137};
 const anchor={'美国西部':'旧金山','美国中西部':'芝加哥','美国东部':'纽约','北美洲':'芝加哥','欧洲':'巴黎','中国':'上海','日本':'大阪'};
 for(const g of groups){
  const main=g.children.find(c=>c.name===anchor[g.zone])||g.children[0];
  g.x=main.x;g.y=main.y;g.coords=main.coords;
  g.name=pre?g.zone:g.places.length>1?g.places[0]+'等'+g.places.length+'城':g.places[0];
  g.entries.sort((a,b)=>(b.id==sample[g.zone])-(a.id==sample[g.zone]))
 }
 return groups
}
function drawMap(){
 if(!W||!H)return;
 tooltip.hidden=true;
 const small=W<740,base=zoom<1.55;
 mapEl.classList.toggle('regional',!base);
 $('.linekey').hidden=!showRoutes||zoom>=3.2;$('#toggle-lines').hidden=zoom>=3.2;
 const mid=mapMid(),westWidth=(origin[0]-west)*bw/360,top=mid-bh*zoom*(90-origin[1])/180;
 dx=Math.max(-W*.5*(zoom-1),Math.min(westWidth*(zoom-1),dx));
 const maxY=Math.max(0,mid-bh*(90-origin[1])/180);
 const minY=Math.min(0,H-bh*zoom);
 dy=Math.max(minY-top,Math.min(maxY-top,dy));
 if(zoom===1){dy=0;dx=0}
 ox=W*.5-westWidth*zoom+dx;oy=top+dy;
 terrain.style.cssText='width:'+bw+'px;height:'+bh+'px;transform:translate('+ox+'px,'+oy+'px) scale('+zoom+')';
 $('[data-map="-"]').disabled=zoom<=1;$('[data-map="+"]').disabled=zoom>=42;
 const [sx,sy]=project(...origin);
 let marks='',paths='',leaders='';
 groups=buildGroups();
 const free=[];
 const size=small?41:base?Math.min(62,Math.max(41,W*.042)):40;
 spots.style.setProperty('--size',size+'px');
 const targets=small?{'北美洲':[.889,.644],'欧洲':[.113,.603],'中国':[.296,.676],'日本':[.691,.602],'澳洲':[.464,.737]}:{
  '英国':[.071,.538],'法国':[.155,.699],'瑞士':[.229,.601],'瑞典':[.34,.526],'意大利':[.307,.743],
  '中国':[.421,.723],'日本':[.606,.598],'澳大利亚':[.63,.82],
  '美国西部':[.706,.702],'美国中西部':[.799,.62],'美国东部':[.902,.65],'加拿大':[.826,.812]
 };
 for(const [idx,g] of groups.entries()){
  const {name,x,y,entries}=g;
  const active=g.name===drawer.dataset.location;
  const id=' data-index="'+idx+'" aria-label="'+name+'，'+entries.length+'条，查看收藏机构"';
  const [fx,fy]=targets[g.zone]||[.55,.67];
  if(showRoutes&&zoom<3.2){
   const destinations=[g.coords];
   if(small&&base&&g.zone=='北美洲'){
    for(const c of g.children)if(['纽约','旧金山'].includes(c.name)&&c.coords!==g.coords)destinations.push(c.coords)
   }
   for(const dest of destinations)paths+='<path data-line="'+idx+'" d="'+arcPath(dest)+'" fill="none"/>';
  }
  for(const [j,p] of g.children.entries()){
   const sub=p.x!=x||p.y!=y;
   const desc=p.name+'，'+p.entries.length+' 条馆藏记录';
   marks+='<button class="point'+(sub?' subpoint':'')+(active?' active':'')+'" aria-label="'+desc+'" data-index="'+idx+'" data-city="'+j+'"'+xy(p.x,p.y)+'></button>';
  }
  let px=fx*W,py=fy*H;
  if(base&&zoom!==1){px+=(x-(x-dx-W/2)/zoom-W/2);py+=(y-(y-dy-mid)/zoom-mid)}
  if(!base){
   const canFit=(a,b)=>a>48&&a<W-48&&b>58&&b<H-88&&!(a<335&&b<128)&&!(a>W-300&&b<110)&&!(a>W-105&&b>H-240)&&!free.some(([u,v])=>Math.abs(a-u)<100&&Math.abs(b-v)<84)&&!groups.some(c=>Math.abs(a-c.x)<52&&Math.abs(b-c.y)<50)&&!(Math.abs(a-sx)<70&&Math.abs(b-sy)<60);
   const option=[[0,84],[80,66],[-80,66],[95,0],[-95,0],[0,-93],[98,-64],[-98,-64],[135,80],[-135,80],[0,165],[-160,20],[155,20]].find(([u,v])=>canFit(x+u,y+v));
   if(!option)continue;
   px=x+option[0];py=y+option[1];
  }
  free.push([px,py]);
  leaders+='<path d="M'+x+' '+y+' L'+px+' '+(py-10)+'" fill="none" stroke="#e8c187" stroke-opacity=".65" stroke-width=".95"/>';
  const rep=entries.find(hasPhoto);
  const face=rep?img(mainPic(rep),'',['立像','造像碑','坐像'].includes(rep.kind)?'tall':''):'<span class="medallion" aria-hidden="true">'+entries.length+'</span>';
  marks+='<button class="pin'+(active?' active':'')+'"'+id+xy(px,py)+'><span class="disc">'+face+'</span><span>'+name+'<small'+(rep?'':' hidden')+'>'+entries.length+'</small></span></button>';
 }
 if(zoom===1&&!small)marks+='<span class="sea-name" aria-hidden="true"'+xy(...project(-177,29))+'>太平洋</span>';
 lines.innerHTML=paths+leaders;
 if(sx>=0&&sx<=W&&sy>=0&&sy<=H)marks+='<button class="origin" aria-label="河北邯郸响堂山石窟原址"'+xy(sx,sy)+'><b></b><span>响堂山</span></button>';
 const focused=document.activeElement?.dataset.index;
 spots.innerHTML=marks;paint(spots);
 if(!drawer.hidden)markSelected();
 if(focused!==undefined)spots.querySelector('[data-index="'+focused+'"]')?.focus({preventScroll:true})
}

function spotInfo(pt){const g=groups[pt.dataset.index];return pt.dataset.city===undefined?g:g?.children[pt.dataset.city]}
function zoomTo(val,x=W*.5,y=mapMid()){
 const k=Math.max(1,Math.min(42,val));
 if(k==1)return resetMap();
 const r=k/zoom;
 dx=x-W*.5-(x-W*.5-dx)*r;
 const mid=mapMid();
 dy=y-mid-(y-mid-dy)*r;zoom=k;drawMap();
}
function expandMap(){
 closeDrawer();const full=mapEl.classList.toggle('expanded'),b=$('[data-map="full"]');
 b.innerHTML=icon(full?'shrink':'full');b.title=full?'收起地图':'展开地图';b.setAttribute('aria-label',b.title);resetMap();resizeMap()
}
function closeDrawer(){delete drawer.dataset.institution;highlightRoutes();drawer.classList.remove('focus-top','focus-bottom');$('#focusDot')?.remove();drawer.hidden=true;delete drawer.dataset.location;all('.point.active,.pin.active').forEach(el=>el.classList.remove('active'));tooltip.hidden=true}
let localRecords=[];
function highlightRoutes(destinations=[]){
 lines.querySelector('.route-selection')?.remove();
 const show=showRoutes&&zoom<3.2&&destinations.length>0;
 lines.classList.toggle('highlight',show);
 if(!show)return;
 const stroke=destinations.length>1?1.35:2.1;
 lines.insertAdjacentHTML('beforeend','<g class="route-selection" fill="none" stroke-width="'+stroke+'">'+destinations.map(p=>'<path d="'+arcPath(p)+'"/>').join('')+'</g>')
}
function markSelected(){
 const key=drawer.dataset.institution;
 const selected=distinct((localRecords||[]).map(r=>inst(r)[1]));
 const destinations=key?[museums[key].slice(4,6)]:groups.flatMap(g=>g.children).filter(c=>selected.includes(c.name)).map(c=>c.coords);
 highlightRoutes(destinations);
 if(destinations.length){
  const [mx,my]=project(...destinations[0]);
  const placeAbove=my>H*.62;
  drawer.classList.toggle('focus-top',placeAbove);
  drawer.classList.toggle('focus-bottom',!placeAbove);
  drawer.style.setProperty('--panel-start',Math.max(H*.56,my+22)+'px');
  if(key)spots.insertAdjacentHTML('beforeend','<span id="focusDot"'+xy(mx,my)+'></span>')
 }
 all('.pin,.point').forEach(el=>el.classList.toggle('active',!key&&spotInfo(el).name===drawer.dataset.location))
}
function placePanel(entries,title,x,focusKey){
 closeDrawer();drawer.hidden=false;drawer.dataset.location=title;localRecords=entries;
 drawer.style.left=x>W*.5?(W<740?'12px':'var(--pad)'):'auto';
 drawer.style.right=x>W*.5?'auto':(W<740?'12px':'var(--pad)');
 let html=closeButton;
 if(!entries){
  html+='<div class="eyebrow">中国 · 河北邯郸</div><h2>响堂山石窟</h2>'+img('facade',rights.facade.label,'site-pic')+'<div class="byline">'+attribution('facade')+'</div>'+'<p>北齐时期，工匠在古都邺城附近的石灰岩崖壁凿窟造像。今天，北响堂山、南响堂山与水峪寺一带仍保存着这一时期的遗迹。</p><h3>响堂山石窟艺术博物馆</h3>'+address(['','','','响堂山石窟艺术博物馆',114.19071,36.42563,'河北省邯郸市峰峰矿区太行西路12号'])+'<button class="textlink" data-show-scope="site">查看原址参照 '+icon('arrow')+'</button><button class="textlink" data-goto="caves">按原窟查找文物 '+icon('arrow')+'</button><button class="textlink" data-goto="history">了解流散史 '+icon('arrow')+'</button>';
 }else{
  const keys=distinct(entries.map(r=>r.key));
  html+='<div class="eyebrow">'+(distinct(entries.map(r=>inst(r)[0])).length>1?'多国馆藏':inst(entries[0])[0]+'馆藏')+'　'+keys.length+' 家机构 · '+entries.length+' 条</div><h2>'+title+'</h2>';
  if(distinct(entries.map(r=>inst(r)[1])).length>1&&!focusKey)html+='<button class="textlink zoom-in" data-zoomlocal>'+icon('enlarge')+'放大这片区域</button>';
  for(const k of keys){
   const m=museums[k];
   html+='<h3>'+m[2]+'</h3><span class="eyebrow">'+m[0]+' · '+m[1]+'</span><span class="map-distance">'+distanceText(m.slice(4,6))+'</span>'+address(m)+entries.filter(r=>r.key==k).map(r=>'<button class="mini" data-item="'+r.id+'">'+img(mainPic(r),r.title)+'<span>'+r.title+'<small>'+r.uid+(r.uncertain?' · '+r.status:'')+'</small></span>'+icon('right')+'</button>').join('')
  }
  if(focusKey){const m=museums[focusKey];drawer.dataset.institution=focusKey;
   html+='<span class="address">机构位置约 '+Math.abs(m[5]).toFixed(4)+'° '+(m[5]>=0?'N':'S')+'，'+Math.abs(m[4]).toFixed(4)+'° '+(m[4]>0?'E':'W')+'</span>';

  }
 }
 drawer.innerHTML=html;paint(drawer);drawer.scrollTop=0;
 drawer.querySelector('.close').focus({preventScroll:true});
 markSelected();
}
function zoomLocal(){
 const coords=localRecords.map(r=>project(inst(r)[4],inst(r)[5]));
 const xs=coords.map(p=>p[0]),ys=coords.map(p=>p[1]);
 const cx=(Math.max(...xs)+Math.min(...xs))/2,cy=(Math.max(...ys)+Math.min(...ys))/2;
 const k=Math.min(42,zoom*Math.min(10,W*.51/Math.max(1,Math.max(...xs)-Math.min(...xs)),H*.36/Math.max(1,Math.max(...ys)-Math.min(...ys))));
 closeDrawer();dx=(dx+W*.5-cx)*k/zoom;dy=(dy+mapMid()-cy)*k/zoom;zoom=k;drawMap()
}

function showDialog(content){
 sheet.innerHTML=content;paint(sheet);
 if(!sheet.open)sheet.showModal();
 sheet.scrollTop=0;
}
function viewsOf(r){return r.gallery.map(k=>[k,rights[k].label])}
function viewerFor(r,views){
 if(!views.length)return '';
 return '<div class="viewer"><button class="bigphoto" aria-label="放大照片" data-large="'+r.id+'">'+img(r.id,r.title)+icon('enlarge')+'</button>'+
 (views.length>1?'<div class="views">'+views.map(([k,t],i)=>'<button class="'+(i?'':'active')+'" data-view="'+k+'">'+escapeText(t)+'</button>').join('')+'</div>':'')+
 '<div id="credit">'+attribution(r.id)+'</div></div>'
}
function detail(id,list){
 detailList=list;detailIndex=list.findIndex(v=>v.id==id);
 const r=getRec(id),m=inst(r),place=scopeLabel(r);
 const rows=[['类别',r.kind+' · '+r.subject],['年代',r.date],['材质',r.material],['尺寸',r.dim],['原窟',r.cave],[r.project?'项目编号':'补录编号',r.uid],...(r.number?[['馆藏号',r.number]]:[])];
 const views=viewsOf(r);
 const label=r.id>=2005?'考证文章':r.key=='UNK'?'拍卖图录':r.id==152?'故宫院刊':r.source?.includes('isaw.nyu')?'展览图录':'馆藏记录';
 const other=r.id>=2005?'相关研究':r.extra?.includes('isaw.nyu')?'展览图录':r.id==152?'研究全文':r.id==2001?'参考书目':'补充资料';
 const source=u=>u&&(views.length||u!==r.photoURL)?u:'';
 showDialog(closeButton+'<div class="detail'+(views.length?'':' remote')+'">'+viewerFor(r,views)+'<section class="info"><div class="place">'+place+'</div><h2>'+r.title+'</h2><h3>'+m[2]+'</h3>'+address(m)+
 (views.length?'':'<div class="archive-link">在来源网站查看照片'+photoLink(r)+'</div>')+
 '<dl>'+rows.map(([t,v])=>'<dt>'+t+'</dt><dd>'+v+'</dd>').join('')+'</dl><span class="chip">'+r.status+'</span><p>'+r.note+'</p><div class="links">'+
 (!isUnknown(r)?'<button data-locate="'+r.key+'">'+icon('pin')+'地图定位</button>':'')+
 (r.site!='原窟未定'?'<button data-site="'+r.site+'">同窟记录 '+icon('arrow')+'</button>':'')+ext(source(r.project),'项目档案')+ext(source(r.source),label)+ext(source(r.extra),other)+ext(r.museumURL,r.id==2002?'管理中心访谈':'馆藏记录')+ext(r.model,'三维模型')+'</div>'+
 (list.length>1?'<div class="paging"><button data-step="-1">'+icon('left')+'上一件</button><span>'+(detailIndex+1)+' / '+list.length+'</span><button data-step="1">下一件'+icon('right')+'</button></div>':'')+'</section></div>')
}
function turn(d){detail(detailList[(detailIndex+d+detailList.length)%detailList.length].id,detailList)}
function switchPic(id){
 const r=detailList[detailIndex];
 $('.bigphoto img').src=pictures[id];$('.bigphoto').dataset.large=id;
 $('#credit').innerHTML=attribution(id);
 all('[data-view]').forEach(el=>el.classList.toggle('active',el.dataset.view==id));
}
function enlarge(id,alt){
 light.innerHTML=closeButton+img(id,alt,'big');paint(light);light.showModal()
}
const totalSource='http://www.ncha.gov.cn/art/2021/11/7/art_2683_178121.html';
function about(){
 showDialog(closeButton+'<div class="about"><h2>资料说明</h2>'+
 '<h3>已知规模与可查目录</h3><p>国家文物局 2021 年 11 月 7 日刊载的《昔日回响》提到，至少有 148 件文物散落在世界各地的博物馆和私人藏家手中。2026 年 7 月 10 日，《北京青年报》采访响堂山石窟文物管理中心时，受访者提到已掌握 100 多件文物的信息，涉及 29 个国家。两份资料均未附完整清单。</p><p>本图只标出能逐件对应到具体收藏机构的地点，覆盖 '+distinct(pub.map(r=>inst(r)[0])).length+' 个国家。图录还包含原址参照和待考作品，无法据此推算尚缺件数。</p>'+
 '<p>全图录共 '+data.length+' 条，包含芝加哥大学响堂山项目的 129 条造像记录和 '+data.filter(r=>!r.project).length+' 条补录。补录包括一件造像碑、三条拍卖资料和四尊有争议的坐佛。同一对象的正背面、局部图及不同来源照片合并显示。馆藏号与研究项目编号分别记录。</p>'+
 '<h3>地图上能看到哪些文物？</h3><p>地图展示 '+pub.length+' 条机构馆藏记录，包括可能出自响堂山和有不同意见的材料。按国家统计时，香港慈山寺归入中国。另有 '+unmapped.length+' 条私人收藏或去向未公开的记录，仅收入图录。署为响堂山原址的 '+originalSite.length+' 条残件单列，供对照。原址参照表示项目记录的保存地点，未必仍在原龛。</p>'+
 '<p>红色菱形代表河北邯郸响堂山石窟群，以南响堂一带为参考。世界地图以响堂山为中心，太平洋两岸在同一侧。金线沿地球表面较短的大圆弧绘制，距离按球面估算。连线仅表示地理关系，文物实际流转经过的城市与时间以单件史料为准。全图按地区选取代表城市，点选具体城市或机构可查看对应连线。圆点表示城市或馆舍的大致位置。点击圆点查看该城的机构，点击圆形照片或数字查看整个地区。图上位置无法反映实时展出或库房情况。</p>'+
 '<h3>如何阅读有异议的条目</h3><p>原窟筛选优先依照芝加哥大学项目，另在说明中补充其他研究意见。四尊大佛洞坐佛按李柏华的定位假说归组，单列为争议资料。苏黎世 RCH 137 的机构栏在两份目录中有冲突，暂按里特贝格博物馆列入。大阪 008499 佛手另有唐代龙门说，芝加哥两件弟子立像另有隋代说。题材或时代相似不能单独证明原址。</p>'+
 '<div class="links"><button data-show-scope="uncertain">查看推定与异说 '+icon('arrow')+'</button><button data-show-scope="supplement">查看补录 '+icon('arrow')+'</button><button data-show-scope="site">查看原址参照 '+icon('arrow')+'</button></div>'+
 '<h3>图像与研究资料</h3><p>本站用于非商业教育和研究。'+data.filter(hasPhoto).length+' 条文物记录可直接查看照片，另有 '+data.filter(r=>!hasPhoto(r)).length+' 条可通过详情页链接查看图像。宾大博物馆普通馆藏图仅供非商业教育和研究。照片已等比缩小或转为 WebP，缩略显示可能局部裁切，CC BY-SA 作品及相应缩略图保留相同许可。底图据 Natural Earth 1:50m 灰阶地形图 2.0.0 重新配色。来源及三维模型链接需联网打开。</p>'+
 '<div class="links">'+ext('credits.html','逐图署名与许可')+ext('https://www.penn.museum','宾大博物馆')+ext(totalSource,'国家文物局')+ext(getRec(2002).museumURL,'北京青年报访谈')+ext('https://xts.uchicago.edu/sculptures','造像数据库')+ext('https://xts.uchicago.edu/institutions','参与机构')+ext('https://www.naturalearthdata.com/downloads/50m-raster-data/50m-gray-earth/','地图来源')+'</div><button class="textlink" data-goto="history">流散史与待核线索 '+icon('arrow')+'</button></div>')
}

function historicalImage(keys){
 const images=keys.filter(k=>pictures[k]);
 if(!images.length)return '';
 return '<figure class="'+(images.length>1?'pair':'')+'">'+images.map(id=>'<button data-large="'+id+'" aria-label="查看大图">'+img(id,getRec(id)?.title||rights[id].label)+'</button>').join('')+'<figcaption>'+images.map(id=>(getRec(id)?.title||rights[id].label)+'　'+attribution(id)).join('<br>')+'</figcaption></figure>'
}
function historyPage(){
 const article=$('#history');
 if(article.innerHTML)return;
 const chapters=[
 ['550 — 577 年','邺城附近的石窟群','北齐定都邺城。皇室和官员支持工匠在今天河北邯郸峰峰矿区一带的石灰岩山崖上凿窟。北响堂山的北洞又称大佛洞，是规模最大、开凿最早的洞窟。南响堂山有七座较小的石窟，水峪寺一带还保留着俗称“小响堂”的石窟。',['facade'],'',ext('https://xts.uchicago.edu/content/north-site-north-cave','北洞研究')],
 ['约 1909 年起','被切离的头像与双手','二十世纪初，古董市场需求推动了对石窟的盗凿。独立造像被搬走，许多浮雕被切下，留在洞内的造像大多失去头部和双手。二三十年代拍摄的早期洞窟照片中，已经能看到修补过的造像。',['cave4-1','cave4'],'',ext('https://xts.uchicago.edu/zh-hans','石窟近代史')],
 ['1913 年起','从古董商到博物馆','约从 1913 年起，造像和残件陆续见于博物馆与私人收藏。弗利尔在纽约山中商会购得一件佛首和一件阿难头像。另一件现藏苏黎世的佛首，1909 年已有在北京经手的记录，1952 年由冯·德·海特捐给里特贝格博物馆。两件佛首都被研究者联系到北响堂山南洞。',['25','27'],'','<button data-story="25">查看弗利尔佛首 '+icon('arrow')+'</button><button data-story="69">查看苏黎世佛首 '+icon('arrow')+'</button>'],
 ['1920 年前后','两块三米多宽的浮雕','南响堂山第二窟的两块浮雕曾占据不同位置。《诸佛菩萨集会》位于中心柱上，《阿弥陀佛西方净土图》在洞口上方。弗利尔美术馆记载，两件在 1920 年以前已被移走，1921 年由该馆分期从来远公司购入。',['20','21'],'','<button data-story="20" data-ids="20,21">对照两块浮雕 '+icon('arrow')+'</button>'],
 ['1950 年代','大佛洞的畏兽分藏多地','大佛洞四壁龛下曾排列着姿态各异的石畏兽。北京故宫博物院所藏一件源自陈鉴塘旧藏，1959 年入藏。研究者将左足残存石片与窟壁的印痕比对，推断它原在第 18 号位置。第 9 和第 10 号则被对应到华盛顿的两件半侧身畏兽。',['pillar-4','pillar-2'],'','<button data-story="152" data-ids="152,31,30">查看三件畏兽 '+icon('arrow')+'</button>'+ext('https://www.dpm.org.cn/journal/246964.html','原位考证')],
 ['2005 — 2013 年','从断口与尺度寻找原位','芝加哥大学团队先后拍摄、扫描流散造像。2009 年，团队与北京大学合作扫描北响堂山南洞，将弗利尔所藏的佛首和阿难头像对应到同一座佛坛。2010 年起，巡展以数字投影展示复原后的洞窟。影像把分散的造像放回原来的空间，实物仍由各机构收藏。',['cave2'],'',ext('https://asia-archive.si.edu/exhibition/south-cave/','三维比对记录')+ext('https://isaw.nyu.edu/exhibitions/echoes/Digital%20Cave','数字石窟')+ext('https://xts.uchicago.edu/content/exhibitions','展览史')],
 ['2012 年 8 月','南响堂旧墙里的三尊头像','修缮南响堂山寺院旧墙时，工作人员发现三尊造像头部。公开报道记录了发现现场和当时的入库情况。其年代、原窟及后续保管情况还需考证，故未计入海外馆藏。',['overview'],'',ext('http://collection.sina.com.cn/tqfx/20120824/115281435.shtml','现场报道')+ext('https://www.hebgcdy.com/shengzhi/system/2021/08/20/030513479.shtml','保护工作回顾')],
 ['2017 年 9 月','千佛洞立佛在邯郸重新拼合','南响堂山第七窟又称千佛洞。1986 年清理洞窟时，工作人员找到了立佛躯干和莲座。三十多年后，响堂山石窟艺术博物馆布展时，人们在另一处库房找到一件颈部断口相合的佛首。比对旧照和试拼后，头像与躯干重聚。',['cave6'],'',ext('http://www.handanwenhua.net/feiyi/2018-08-31/224.php','拼合经过')+'<button data-origin>在地图上查看 '+icon('arrow')+'</button>']
 ];
 article.innerHTML='<h1>石窟与流散史</h1><p class="desc">从北齐开窟到数字复原，沿着有记录的时间节点，追踪造像、浮雕与残件的去向。</p>'+chapters.map(([date,title,copy,photos,cap,links])=>'<section>'+historicalImage(photos)+'<div><time>'+date+'</time><h2>'+title+'</h2><p>'+copy+'</p><div class="links">'+links+'</div></div></section>').join('');
 article.insertAdjacentHTML('beforeend','<section>'+historicalImage(['cave2-1'])+'<div><time>2026 年 5 月</time><h2>旧照片里的菩萨手</h2><p>香港拍卖出现一件戴双镯的石雕右手。响堂山石窟工作人员受访时介绍，团队通过三维建模、断痕和旧照比对及实测，认定这是北响堂山南洞东壁胁侍菩萨的右手。买家和现藏地点未公开。</p><div class="links"><button data-story="2002" data-ids="2002">查看拍品记录 '+icon('arrow')+'</button>'+ext(getRec(2002).extra,'研究人员采访')+ext(getRec(2002).museumURL,'管理中心访谈')+'</div></div></section>'+references());
 paint(article)
}

const originalCaves=[
 ['北响堂山北洞','大佛洞','pillar','北洞中心柱正面佛坛','north-site-north-cave','中心柱三面开龛，洞窟四壁佛龛下方排列着形态各异的石畏兽。弥勒左手、胁侍菩萨头像和龛下畏兽今天分藏多地。对照它们原先在佛坛和龛座的位置，可以看出这些雕刻的尺度关系。',[59,50,51,152,30,31]],
 ['北响堂山中洞','中心柱与胁侍','cave1','中洞中心柱正面大龛','north-site-middle-cave','主龛位于中心柱正面，坐佛两侧有弟子与菩萨。塔柱基座还雕有神王、狮子和香炉。香港慈山寺的弟子双手像通过旧照与这组造像联系起来，张口和闭口的两尊石狮则分藏费城与苏黎世。',[83,18,6,130,145,131]],
 ['北响堂山南洞','刻经洞与伎乐','cave2','南洞北壁佛坛现状','north-site-south-cave','洞内三面设坛，主佛两侧有弟子、菩萨与辟支佛。佛坛下部的伎乐分别吹笛、吹笙、吹埙、奏排箫和弹琵琶。今天可在日本四家机构及一份私人收藏记录中看到这一组乐人。',[12,144,42,39,70,41]],
 ['南响堂山第一窟','中心柱与佛龛','cave3','第一窟中心柱正面','south-site-cave-1','第一窟中心柱上有佛龛与供养图像，正壁上方保留小型佛教集会浮雕。项目把纽约的净瓶冠菩萨头像、里士满的菩萨立像与底特律的辟支佛立像归在这座洞窟。',[133,65,19]],
 ['南响堂山第二窟','般若洞的两幅大浮雕','cave4','第二窟受损的中心柱','south-site-cave-2','原中心柱的龛像受到严重损毁。今天，洞口上方和中心柱上的大型浮雕同藏华盛顿，部分胁侍立像及佛坛正面浮雕见于费城。还可对照旧金山的佛像上身。',[21,20,47,49,86,57]],
 ['南响堂山第三至六窟','分离的坐像与莲座','cave5','第四至第六窟外景','south-site-caves-3-6','第四窟和第六窟曾有坐在莲座上的佛与菩萨。造像与石座、墙壁分离，许多已被搬走。资料常把第三至第六窟合写为一组，部分留在原址的躯干与衣褶仍可供比较。',[26,10,35,28,110,113]],
 ['南响堂山第七窟','千佛洞','cave6','第七窟后壁佛龛','south-site-cave-7','洞外保留仿木构的石檐、斗拱和柱子。2017 年，工作人员试拼本地库房残件，并对照旧照片，找到了这座洞窟一尊立佛的头部与躯干之间的联系。详见流散史。',[]],
 ['小响堂山','水峪寺','cave7','水峪寺西洞中心柱','shuiyusi-little-xiangtangshan','水峪寺西洞规模较小，中心柱的形制与北响堂相近。现有目录中没有可按此窟逐件定位的流散记录，保留原窟照片供比较。',[]]
];
let caveIndex=0;
function cavePicture(key){
 const list=photoGroups[key];
 return '<figure class="cave-view"><button data-large="'+key+'">'+img(key,rights[key].label)+icon('enlarge')+'</button>'+
 (list.length>1?'<div class="cave-choices">'+list.map((k,i)=>'<button data-cave-photo="'+k+'" title="'+rights[k].label+'" aria-pressed="'+(i==0)+'">'+img(k,rights[k].label)+'</button>').join('')+'</div>':'')+
 '<figcaption class="byline">'+rights[key].label+' · '+attribution(key)+'</figcaption></figure>'
}
function showCavePhoto(key){
 const el=$('.cave-view>button');
 el.dataset.large=key;el.innerHTML=img(key,rights[key].label)+icon('enlarge');paint(el);
 $('.cave-view figcaption').innerHTML=rights[key].label+' · '+attribution(key);
 all('[data-cave-photo]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.cavePhoto===key)))
}
function cavesPage(index=caveIndex){
 caveIndex=index;
 const [name,tag,key,caption,endpoint,desc,focus]=originalCaves[index];
 const rs=data.filter(r=>r.site==name),org=rs.filter(r=>r.scope=='机构馆藏');
 const ordered=focus.slice().sort((a,b)=>Number(hasPhoto(getRec(b)))-Number(hasPhoto(getRec(a))));
 const section=$('#caves');
 section.innerHTML='<div class="row"><h1>原窟寻踪</h1><button class="textlink" data-site="原窟未定">原窟未定 '+data.filter(r=>r.site=='原窟未定').length+' 条 '+icon('arrow')+'</button></div><p class="desc">从洞窟出发，查看与各窟相关的造像、浮雕和残件。窟位采用响堂山项目的分类，另有考证的记录在详情中说明。</p>'+
 '<div class="caveTabs">'+originalCaves.map(([n],i)=>'<button data-cave-tab="'+i+'" aria-pressed="'+(i==index)+'">'+n.replace('响堂山','响堂')+'</button>').join('')+'</div>'+
 '<div class="caveFeature">'+cavePicture(key)+'<div><span class="eyebrow">'+name+'</span><h2>'+tag+'</h2><p>'+desc+'</p>'+
 (rs.length?'<p class="caveCount">共 '+rs.length+' 条记录，其中 '+org.length+' 条分藏于 '+distinct(org.map(r=>r.key)).length+' 家机构</p>':'')+
 '<div class="links">'+ext('https://xts.uchicago.edu/content/'+endpoint,'原窟研究')+(rs.length?'<button data-site="'+name+'">本组图录 '+icon('arrow')+'</button><button data-map-cave="'+name+'">'+icon('pin')+'在地图上看分布</button>':'<button data-goto="history">阅读流散史 '+icon('arrow')+'</button>')+'</div></div></div>'+
 (focus.length?'<div class="row"><h2>同窟选览</h2><span class="rule"></span></div><div class="grid">'+ordered.map(i=>card(getRec(i)).replace('data-item=','data-group-list="'+ordered.join(',')+'" data-group-item=')).join('')+'</div>':'');
 if(index==0)section.insertAdjacentHTML('beforeend','<div class="dispute"><h2>四尊坐佛与大佛洞</h2><p class="desc">这些坐佛是否曾安放在大佛洞，学者仍有不同意见。赵立春依据石材和龛壁痕迹提出质疑。李柏华比对榫孔、背光与龛形，提出它们可能是十二世纪仿北齐风格的后配像。四条记录都标明争议，东京仅为旧藏线索。</p><div class="grid">'+[2005,2006,2007,2008].map(i=>card(getRec(i)).replace('data-item=','data-group-list="2005,2006,2007,2008" data-group-item=')).join('')+'</div></div>');
 paint(section)
}
function references(){
 return '<section class="text-chapter"><div><time>研究资料</time><h2>流传在外的拓本</h2><p>北响堂山南洞西壁的《无量义经》刻于石壁，研究者把经文捶拓到纸上，带到异地比勘。弗利尔美术馆记录了两组 2010 年所拓的纸本。拓本单列为研究资料，不计入离开石窟的原石。</p><div class="links">'+ext('https://asia-archive.si.edu/object/FSC-R-499.1-2/','第一组拓片')+ext('https://asia-archive.si.edu/object/FSC-R-500.1-2/','第二组拓片')+ext('https://isaw.nyu.edu/exhibitions/echoes/copy_of_Kneeling%20Winged%20Monster','展览拓本')+'</div></div></section>'+
 '<section>'+historicalImage(['sogdian'])+'<div><time>未计入图录的线索</time><h2>来源与现藏仍待核对</h2><p>弗利尔所藏的石床前挡曾被联系到北响堂山第四窟，馆方产地栏却记河南，另有安阳石床的说法。日本的私人借展目录也曾列出响堂山如来头像、菩萨立像、佛手等。缺少足以排除重复的图像或尺寸，暂不另计。</p><div class="links">'+ext('https://asia-archive.si.edu/object/F1915.110/','石床前挡')+ext('https://www.tnm.jp/modules/r_exhibition/index.php?controller=item&id=3662','东京展览')+ext('https://info.pref.fukui.lg.jp/bunka/bijutukan/h22_kikaku_butukyo_list.html','福井展览')+ext('https://info.pref.fukui.lg.jp/bunka/bijutukan/tenrankai/image/kikaku/h24-h25/h24_jyosetu06_list.pdf','寄托展品表')+'</div></div></section>'
}

let drag=null,ignoreClick=false,activePointers=new Map(),pinch=0;
function onPoint(ev){
 const pt=ev.target.closest('[data-index]');
 if(!pt||!drawer.hidden||drag||ev.pointerType=='touch')return;
 const g=spotInfo(pt);if(!g)return;
 highlightRoutes(g.children?g.children.map(c=>c.coords):[g.coords]);
 const box=pt.getBoundingClientRect(),stage=mapEl.getBoundingClientRect();
 tooltip.innerHTML='<b>'+g.name+' · '+g.entries.length+' 条</b>'+(g.places.length==1?'<small>'+distanceText(g.coords)+'</small>':'')+distinct(g.entries.map(r=>inst(r)[2])).slice(0,5).map(v=>'<small>'+v+'</small>').join('');
 tooltip.hidden=false;tooltip.style.left=Math.max(10,Math.min(W-10-tooltip.offsetWidth,box.left+box.width/2-stage.left-tooltip.offsetWidth/2))+'px';
 const y=box.top-stage.top-tooltip.offsetHeight-12;tooltip.style.top=(y>0?y:box.bottom-stage.top+12)+'px';
}
plane.addEventListener('pointerdown',e=>{
 if(e.button!=0)return;
 activePointers.set(e.pointerId,[e.clientX,e.clientY]);
 if(activePointers.size===2){
  const [a,b]=activePointers.values();pinch=Math.hypot(a[0]-b[0],a[1]-b[1]);drag=null;ignoreClick=true;
 }else if(activePointers.size===1){ignoreClick=false;drag=[e.clientX,e.clientY,dx,dy]}
});
window.addEventListener('pointermove',e=>{
 if(!activePointers.has(e.pointerId))return;
 activePointers.set(e.pointerId,[e.clientX,e.clientY]);
 if(activePointers.size===2){
  const [a,b]=activePointers.values(),d=Math.hypot(a[0]-b[0],a[1]-b[1]),rect=plane.getBoundingClientRect();
  if(pinch>0)zoomTo(zoom*d/pinch,(a[0]+b[0])/2-rect.left,(a[1]+b[1])/2-rect.top);
  pinch=d;return
 }
 if(!drag)return;
 const x=e.clientX-drag[0],y=e.clientY-drag[1];
 if(zoom==1&&!mapEl.classList.contains('expanded')&&e.pointerType=='touch')return;
 if(Math.hypot(x,y)>5||ignoreClick){ignoreClick=true;dx=drag[2]+x;dy=drag[3]+y;closeDrawer();drawMap()}
});
for(const evt of ['pointerup','pointercancel'])window.addEventListener(evt,e=>{activePointers.delete(e.pointerId);drag=null;pinch=0});
plane.addEventListener('wheel',e=>{
 if(!(e.ctrlKey||e.metaKey||mapEl.classList.contains('expanded')))return;
 e.preventDefault();const box=plane.getBoundingClientRect();zoomTo(zoom*Math.exp(-e.deltaY*.005),e.clientX-box.left,e.clientY-box.top)
},{passive:false});
spots.onpointerover=onPoint;spots.onpointerout=()=>{tooltip.hidden=true;if(drawer.hidden)highlightRoutes()};
plane.onclick=e=>{
 if(ignoreClick&&e.detail)return;
 const pt=e.target.closest('[data-index]');
 if(pt){
  const g=spotInfo(pt);placePanel(g.entries,g.name,g.x)
 }else if(e.target.closest('.origin'))placePanel(null,'原址',W);else closeDrawer()
};
plane.onkeydown=e=>{
 if(['+','=','-'].includes(e.key)){zoomTo(zoom*(e.key=='-'?1/1.5:1.5));return}
 if(!e.key.startsWith('Arrow'))return;e.preventDefault();
 if(e.key=='ArrowUp')dy+=55;if(e.key=='ArrowDown')dy-=55;if(e.key=='ArrowLeft')dx+=55;if(e.key=='ArrowRight')dx-=55;
 drawMap()
};
$('#toggle-lines').onclick=e=>{showRoutes=!showRoutes;e.currentTarget.setAttribute('aria-pressed',String(showRoutes));$('.linekey').hidden=!showRoutes;drawMap()};
$('#maptype').onchange=setupMap;
$('#left').onclick=()=>strip(-1);$('#right').onclick=()=>strip(1);
$('#seeall').onclick=()=>{
 const typ=mapSelect.value;
 if(caveList.includes(typ))return openFiltered('',typ);
 if(typ=='推定与异说'||typ=='境外馆藏')return openFiltered(typ=='推定与异说'?'uncertain':'abroad');
 clearFilters();category=typ;goto('collection')
};
$('#csv').onclick=download;
$('#scope').onchange=()=>{museumOpts();catalog()};$('#subject').onchange=$('#cave').onchange=$('#museum').onchange=$('#query').oninput=catalog;
$('#clear').onclick=clearFilters;
$('#about').onclick=$('#footnote').onclick=about;
function openFiltered(scope,cave=''){
 clearFilters();$('#scope').value=scope;$('#cave').value=cave;museumOpts();goto('collection')
}
function search(){clearFilters();goto('collection');setTimeout(()=>$('#query').focus(),75)}
$('#search-btn').onclick=search;
function locate(key,respectType=false){
 const reveal=()=>{
  if(!respectType){$('#maptype').value='';setupMap()}else{closeDrawer();resetMap()}
  scrollTo(0,0);
  if(key=='origin'||key=='XTS'){placePanel(null,'原址',W);return}
  const m=museums[key];
  const [x,y]=project(m[4],m[5]);
  const g=groups.find(g=>g.entries.some(r=>r.key==key));
  placePanel(featured.filter(r=>r.key==key),g?g.name:m[1],x,key);
  $('#drawer h2').textContent=m[1]
 };
 if(page!='map'){addEventListener('hashchange',reveal,{once:true});goto('map')}
 else{if(sheet.open)sheet.close();reveal()}
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button');
 if(!b)return;
 const d=b.dataset;
 if(d.map){
  closeDrawer();
  if(d.map=='+')zoomTo(zoom*1.7);
  if(d.map=='-')zoomTo(zoom/1.7);
  if(d.map=='reset')resetMap();if(d.map=='full')expandMap()
 }
 if('about' in d)about();
 if('country' in d)directory(d.country);
 if('inst' in d)locate(d.inst,true);
 if('item' in d)detail(d.item,b.closest('#strip')?featured:b.closest('#drawer')?localRecords:visible);
 if('close' in d){const dlg=b.closest('dialog');if(dlg)dlg.close();else closeDrawer()}
 if('type' in d){category=d.type;catalog()}
 if('clear' in d)clearFilters();
 if('view' in d)switchPic(d.view);
 if('step' in d)turn(Number(d.step));
 if('large' in d)enlarge(d.large,b.querySelector('img').alt);
 if('locate' in d)locate(d.locate);
 if('origin' in d)locate('origin');
 if('showScope' in d)openFiltered(d.showScope);
 if('site' in d)openFiltered('',d.site);
 if('mapCave' in d){mapSelect.value=d.mapCave;setupMap();goto('map')}
 if('cavePhoto' in d)showCavePhoto(d.cavePhoto);
 if('caveTab' in d)cavesPage(Number(d.caveTab));
 if('groupItem' in d)detail(d.groupItem,b.dataset.groupList.split(',').map(getRec));
 if('tutorial' in d)goto('caves');
 if('private' in d){clearFilters();$('#scope').value='private';museumOpts();goto('collection')}
 if('story' in d)detail(d.story,(b.dataset.ids||'25,69').split(',').map(getRec));
 if('zoomlocal' in d)zoomLocal();
 if('goto' in d)goto(d.goto)
});
light.onclick=e=>{
 const t=e.target;
 if(!t.classList.contains('big'))return;
 const x=e.clientX/innerWidth,y=e.clientY/innerHeight;
 if(t.classList.toggle('magnified'))light.scrollTo(x*t.offsetWidth-innerWidth/2,y*t.offsetHeight-innerHeight/2)
};
sheet.onclick=e=>{if(e.target==sheet){const b=sheet.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)sheet.close()}};
window.addEventListener('keydown',e=>{
 if(light.open)return;
 if(sheet.open){
  if($('.detail')&&['ArrowLeft','ArrowRight'].includes(e.key))turn(e.key=='ArrowLeft'?-1:1);return;
 }
 if(e.key=='Escape'){if(!drawer.hidden)closeDrawer();else if(mapEl.classList.contains('expanded'))expandMap()}
 if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()=='k'){e.preventDefault();search()}
});
addEventListener('hashchange',navigate);
new ResizeObserver(resizeMap).observe(plane);
setupMap();navigate();
