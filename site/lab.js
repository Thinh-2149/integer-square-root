function rootUnit() {
  const init=(n=81)=>({n,q:0,rem:0,step:0,log:[]});
  function tick(s) {
    if(s.step===4) return;
    const pair=(s.n>>(6-2*s.step))&3;
    const shifted=4*s.rem+pair, trial=4*s.q+1, bit=Number(shifted>=trial);
    s.rem=shifted-bit*trial; s.q=2*s.q+bit; s.step++;
    s.log.push({pair,shifted,trial,bit,q:s.q,rem:s.rem});
  }
  return {init,tick};
}
const m=rootUnit();
const repeat=(n,fn)=>{for(let i=0;i<n;i++) fn(i);};
const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const hex=n=>n.toString(16).toUpperCase().padStart(2,'0');
const bin=(n,w)=>n.toString(2).padStart(w,'0');

function runScenario(which){let s=m.init(),pass=false,actual='';const ticks=n=>repeat(n,()=>m.tick(s));
    let success=true;
    const values=which===0?[0]:which===1?[80,81]:Array.from({length:256},(_,i)=>i);
    for(const v of values) {s=m.init(v);ticks(4); success=success&&s.q*s.q<=v&&(s.q+1)**2>v&&s.rem===v-s.q*s.q;}
    pass=success;actual=which===2?'256 input values checked':which===1?'80 → 8, 81 → 9':'Root 0 · remainder 0';
return {s,pass,actual};}
const esc=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const btn=(label,action,kind='',disabled=false)=>'<button data-act="'+esc(action)+'" class="'+kind+'" '+(disabled?'disabled':'')+'>'+esc(label)+'</button>';
const num=(label,key,value,min,max)=>'<label class="field">'+label+'<input type="number" data-field="'+key+'" min="'+min+'" max="'+max+'" step="1" value="'+value+'"></label>';
const select=(label,key,values,current)=>'<label class="field">'+label+'<select data-field="'+key+'">'+values.map(([v,l])=>'<option value="'+v+'" '+(String(v)===String(current)?'selected':'')+'>'+esc(l)+'</option>').join('')+'</select></label>';
const group=(...parts)=>'<div class="group">'+parts.join('')+'</div>';
const hint=t=>'<p class="hint">'+esc(t)+'</p>';
const tags=a=>'<div class="tags">'+a.map(t=>'<span class="tag">'+esc(t)+'</span>').join('')+'</div>';
const svg=(w,h,label,body,cls='svgplot')=>'<svg class="'+cls+'" role="img" aria-label="'+esc(label)+'" viewBox="0 0 '+w+' '+h+'">'+body+'</svg>';
const line=(x,y,a,b,col='var(--accent)',sw=2,extra='')=>'<line x1="'+x+'" y1="'+y+'" x2="'+a+'" y2="'+b+'" stroke="'+col+'" stroke-width="'+sw+'" '+extra+'/>';
const dot=(x,y,r,col)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+col+'"/>';
const label=(x,y,t,size=12,col='var(--dark)')=>'<text x="'+x+'" y="'+y+'" text-anchor="middle" font-family="Consolas,monospace" font-size="'+size+'" fill="'+col+'">'+esc(t)+'</text>';
const pathline=(pts,color,width=3)=>'<polyline fill="none" stroke="'+color+'" stroke-width="'+width+'" stroke-linejoin="round" points="'+pts.join(' ')+'"/>';
const kicker=t=>`<span class="eyebrow">${esc(t)}</span>`;
const metric=(k,v)=>`<div class="metric"><small>${esc(k)}</small><output>${esc(v)}</output></div>`;
const btns=(...a)=>`<div class="buttons">${a.join('')}</div>`;
const note=t=>`<p class="note">${esc(t)}</p>`;
const fmt=(n)=>String(n).padStart(2,'0');
const seq=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
const info=(tag,title,description)=>`<div class="copy">${kicker(tag)}<h1>${title}</h1>${note(description)}</div>`;
const gridLines=(w,h,nx,ny,color)=>seq(nx+1,i=>line(w*i/nx,0,w*i/nx,h,color,1))+seq(ny+1,i=>line(0,h*i/ny,w,h*i/ny,color,1));
function rootPage(s){
  const side=Math.ceil(Math.sqrt(s.n))||1;let cells='',j=0;
  for(let k=0;k<side;k++){const put=(x,y)=>{const on=j++<s.n;cells+=`<rect x="${x*9}" y="${y*9}" width="7.4" height="7.4" fill="${on?(x<s.q&&y<s.q?'#604824':'#c2914a'):'#e8dbc3'}"/>`;};for(let x=0;x<=k;x++)put(x,k);for(let y=0;y<k;y++)put(k,y);}
  const pairs=bin(s.n,8).match(/../g).map((p,i)=>`<span class="${i<s.step?'inked':''}">${p}</span>`).join('');
  const ledger=seq(4,i=>{const r=s.log[i];return `<tr><th>${i+1}</th><td>${r?bin(r.pair,2):'·'}</td><td>${r?r.trial:'·'}</td><td>${r?r.bit:'·'}</td><td>${r?r.rem:'·'}</td></tr>`;});
  return `<div class="folio"><div class="folio-head">${kicker('Arithmetic notebook')}<h1>Integer square root</h1><span>q² ≤ n &lt; (q + 1)²</span></div><div class="book"><div class="leaf"><h2>Extract the root</h2>${note('Bring down the next pair of bits to decide one root digit.')}<div class="radical"><span>√</span>${num('Radicand','n',s.n,0,255)}<b>≈ ${s.q}</b></div><div class="pair-strip">${pairs}</div><table><caption>Digit-by-digit calculation</caption><thead><tr><th>Step</th><th>Pair</th><th>Trial</th><th>Bit</th><th>Rem.</th></tr></thead><tbody>${ledger}</tbody></table></div><div class="leaf diagram-leaf"><figure>${svg(side*9,side*9,'Current square of side '+s.q+' inside '+s.n+' cells',cells)}<figcaption>Figure 1. The dark square contains q² cells.</figcaption></figure><div class="math-note">${metric('Root',s.q)}${metric('Remainder',s.rem)}</div></div></div><div class="book-foot"><span>Step ${s.step} of 4</span>${btns(btn('Bring down pair','step','primary',s.step===4),btn('Finish calculation','finish','',s.step===4))}</div></div>`;
}
const $=id=>document.getElementById(id);
const cases=[["Zero input","Root and remainder both zero"],["Square boundary","Compare inputs 80 and 81"],["All byte values","Check the root and remainder for 0–255"]];
let u={s:m.init(),chosen:-1,result:'',pulses:0,word:0};


function clearResult(){u.chosen=-1;u.result='';}
function draw(){
  $('lab').innerHTML=rootPage(u.s,m,u);
  $('result').textContent=u.result;
  $('cases').innerHTML=cases.map(([name,goal],i)=>'<button class="case" data-case="'+i+'"><b>'+esc(name)+'</b><span>'+esc(goal)+'</span></button>').join('');
}
$('reset').onclick=()=>{u.s=m.init();u.pulses=0;u.word=0;clearResult();draw();};
$('cases').onclick=e=>{const b=e.target.closest('[data-case]');if(!b)return;
  const id=+b.dataset.case, r=runScenario(id);u.s=r.s;u.pulses=0;u.word=u.s.prev??0;u.chosen=id;
  u.result=(r.pass?'Passed':'Failed')+' · '+r.actual;draw();$('testpop').hidePopover();$('testmenu').focus();};
$('all').onclick=()=>{$('dlgTitle').textContent='All 10 demos';$('dlgBody').innerHTML="<nav class=\"catalog\"><a href=\"https://thinh-2149.github.io/matrix-keypad-scanner/\"><img loading=\"lazy\" src=\"https://thinh-2149.github.io/matrix-keypad-scanner/preview.jpg\" alt=\"\"><span>Matrix Keypad Scanner</span></a><a href=\"https://thinh-2149.github.io/quadrature-decoder/\"><img loading=\"lazy\" src=\"https://thinh-2149.github.io/quadrature-decoder/preview.jpg\" alt=\"\"><span>Quadrature Dial Decoder</span></a><a href=\"https://thinh-2149.github.io/four-lane-sorter/\"><img loading=\"lazy\" src=\"https://thinh-2149.github.io/four-lane-sorter/preview.jpg\" alt=\"\"><span>Four-Lane Sorting Network</span></a><a href=\"https://thinh-2149.github.io/integer-square-root/\"><img loading=\"lazy\" src=\"https://thinh-2149.github.io/integer-square-root/preview.jpg\" alt=\"\"><span>Integer Square Root</span></a><a href=\"https://thinh-2149.github.io/run-length-encoder/\"><img loading=\"lazy\" src=\"https://thinh-2149.github.io/run-length-encoder/preview.jpg\" alt=\"\"><span>Run-Length Stream Encoder</span></a><a href=\"https://thinh-2149.github.io/dds-wave-generator/\"><img loading=\"lazy\" src=\"https://thinh-2149.github.io/dds-wave-generator/preview.jpg\" alt=\"\"><span>Digital Waveform Synthesizer</span></a><a href=\"https://thinh-2149.github.io/sram-self-test/\"><img loading=\"lazy\" src=\"https://thinh-2149.github.io/sram-self-test/preview.jpg\" alt=\"\"><span>SRAM Self-Test Controller</span></a><a href=\"https://thinh-2149.github.io/interrupt-controller/\"><img loading=\"lazy\" src=\"https://thinh-2149.github.io/interrupt-controller/preview.jpg\" alt=\"\"><span>Priority Interrupt Controller</span></a><a href=\"https://thinh-2149.github.io/byte-copy-dma/\"><img loading=\"lazy\" src=\"https://thinh-2149.github.io/byte-copy-dma/preview.jpg\" alt=\"\"><span>Byte-Copy DMA Engine</span></a><a href=\"https://thinh-2149.github.io/triggered-logic-analyzer/\"><img loading=\"lazy\" src=\"https://thinh-2149.github.io/triggered-logic-analyzer/preview.jpg\" alt=\"\"><span>Triggered Logic Analyzer</span></a></nav>";$('dialog').showModal();};
$('close').onclick=()=>$('dialog').close();
$('prev').onclick=()=>location.assign('https://thinh-2149.github.io/four-lane-sorter/');
$('next').onclick=()=>location.assign('https://thinh-2149.github.io/run-length-encoder/');
function act(action){const s=u.s,[what,arg]=action.split(':');clearResult();
repeat(what==='finish'?4:1,()=>m.tick(s));
  draw();
}
function change(key,value){const s=u.s;clearResult();
u.s=m.init(value);
  draw();
}
$('lab').onclick=e=>{const b=e.target.closest('[data-act]');if(!b)return;const a=b.dataset.act;act(a);if(e.detail===0)$('lab').querySelector('[data-act="'+CSS.escape(a)+'"]')?.focus({preventScroll:true});};

$('lab').onchange=e=>{
  const t=e.target;if(!t.dataset.field)return;
  const v=t.tagName==='INPUT'?Math.max(+t.min,Math.min(+t.max,Math.trunc(Number(t.value)||0))):Number(t.value);
  change(t.dataset.field,v);
};


draw();
const samplePanel=document.querySelector('.record');
let recording;
function showSamples(){
    if(!recording)return;
    const first=document.querySelector('#first-cycle');
    const offset=Math.min(recording.rows.length-1,Math.max(0,Math.floor(Number(first.value)||1)-1));
    first.value=offset+1;
    const rows=recording.rows.slice(offset,offset+16);
    document.querySelector('#recorded').innerHTML='<table><thead><tr>'+recording.signals.map(s=>'<th>'+esc(s)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(row=>'<tr>'+row.map(x=>'<td>'+esc(x)+'</td>').join('')+'</tr>').join('')+'</tbody></table>';
    document.querySelector('#trace-status').textContent=`Icarus Verilog · cycles ${offset+1}–${offset+rows.length} of ${recording.rows.length}. Port values are hexadecimal.`;
}
samplePanel.addEventListener('toggle',async()=>{
    if(!samplePanel.open || recording)return;
    try{
        const revision=document.querySelector('meta[name="revision"]').content;
        const response=await fetch('samples.json?v='+encodeURIComponent(revision));
        if(!response.ok)throw Error('HTTP '+response.status);
        const data=await response.json();
        if(data.revision!==revision || !data.rows.length)throw Error('Trace revision unavailable');
        recording=data;
        document.querySelector('#first-cycle').max=recording.rows.length;
        showSamples();
    }catch(error){document.querySelector('#trace-status').textContent='Trace unavailable. Close and reopen to retry.';}
});
document.querySelector('#first-cycle').addEventListener('change',showSamples);
