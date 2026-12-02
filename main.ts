import{mkdirSync as A,readdirSync as B,readFileSync as C,writeFileSync as D}from'node:fs';
const I=process.env.MAKEFUN_INPUT_DIR??'/input',O=process.env.MAKEFUN_OUTPUT_DIR??'/output';
const TOK=/\s*(?:(\d+(?:\.\d+)?)|("(?:[^"]|"")*")|(\$?[A-Z]\$?\d+(?::\$?[A-Z]\$?\d+)?)(?![\w.(])|([A-Za-z_][\w.]*)|(<>|<=|>=|[-+*/^&=<>%(),]))/y;
const at=s=>[s.charCodeAt(0)-64,+s.slice(1)];
const E=c=>({e:c}),X=v=>v&&typeof v.e=='string';
const U=v=>typeof v=='number',J=v=>typeof v=='boolean',H=v=>typeof v=='string';
const V=E('#VALUE!'),NA=E('#N/A'),DV=E('#DIV/0!'),NU=E('#NUM!');
const R=/^\s*([+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?)\s*(%?)\s*$/;
function N(v){if(U(v))return v;if(v==null)return 0;if(X(v))return v;if(J(v))return v?1:0;const m=R.exec(v);return m?m[2]?+m[1]/100:+m[1]:V;}
const T=v=>H(v)?v:v==null?'':X(v)?v:J(v)?v?'TRUE':'FALSE':v===0?'0':''+Number(v.toPrecision(15));
const Q=v=>J(v)?v:X(v)?v:v==null?false:U(v)?v!==0:v.toUpperCase()==='TRUE'?true:v.toUpperCase()==='FALSE'?false:V;
const Y=v=>Number.isFinite(v)?v:NU;
const G=v=>X(v)?v:Math.trunc(v);
const rk=v=>U(v)?0:H(v)?1:2;
const K=(a,b)=>{if(a==null||b==null){if(a==null&&b==null)return 0;if(a==null)a=U(b)?0:H(b)?'':false;else b=U(a)?0:H(a)?'':false;}const x=rk(a),y=rk(b);if(x!=y)return x<y?-1:1;if(x==1)a=a.toLowerCase(),b=b.toLowerCase();return a<b?-1:a>b?1:0;};
const W=(a,b)=>a!=null&&b!=null&&!X(a)&&!X(b)&&rk(a)==rk(b);
function parse(src){
  const ts=[];let m,i=0;
  TOK.lastIndex=0;
  while(TOK.lastIndex<src.length&&(m=TOK.exec(src)))ts.push([...m]);
  const op=v=>ts[i]?.[5]===v;
  const bin=(next,ops)=>()=>{let a=next();while(ts[i]&&ops.includes(ts[i][5]))a=['b',ts[i++][5],a,next()];return a;};
  const prim=()=>{
    const t=ts[i++];
    if(t[1])return['l',+t[1]];
    if(t[2])return['l',t[2].slice(1,-1).replaceAll('""','"')];
    if(t[3]){const[p,q=p]=t[3].replaceAll('$','').split(':').map(at);return['g',{c1:Math.min(p[0],q[0]),r1:Math.min(p[1],q[1]),c2:Math.max(p[0],q[0]),r2:Math.max(p[1],q[1])},p===q];}
    if(t[4]){const w=t[4].toUpperCase(),args=[];if(!op('('))return['l',w==='TRUE'?true:w==='FALSE'?false:E('#NAME?')];for(i++;!op(')');op(',')&&i++)args.push(cmp());i++;return['f',w,args];}
    const e=cmp();i++;return e;
  };
  const un=()=>(op('-')||op('+')?['n',ts[i++][5],un()]:prim());
  const pct=()=>{let a=un();for(;op('%');i++)a=['p',a];return a;};
  const cmp=bin(bin(bin(bin(bin(pct,['^']),['*','/']),['+','-']),['&']),['=','<>','<','>','<=','>=']);
  return cmp();
}
const EP=Date.UTC(1899,11,30);
function workbook(text){
  const cells=new Map(),order=[];
  for(const line of text.split('\n')){
    if(!line)continue;
    const[ref,s]=line.split('\t'),[c,r]=at(ref),x={};
    if(s[0]==='=')(x.ast=parse(s.slice(1))),order.push(ref);
    else x.v=s[0]==="'"?s.slice(1):s==='TRUE'?true:s==='FALSE'?false:/^-?\d+(\.\d+)?$/.test(s)?+s:s;
    cells.set(r*32+c,x);
  }
  const Fs=[...cells.values()].filter(x=>x.ast),dep=new Map(),circ=new Set();
  for(const f of Fs){
    const s=new Set();
    const walk=n=>{if(!Array.isArray(n))return;if(n[0]=='g'){const q=n[1];for(let r=q.r1;r<=q.r2;r++)for(let c=q.c1;c<=q.c2;c++){const g=cells.get(r*32+c);if(g&&g.ast)s.add(g);}}else for(const c of n)walk(c);};
    walk(f.ast);dep.set(f,[...s]);
  }
  for(const f of Fs){const seen=new Set(),st=[...dep.get(f)];while(st.length){const w=st.pop();if(w===f){circ.add(f);break;}if(seen.has(w))continue;seen.add(w);for(const u of dep.get(w))st.push(u);}}
  const get=(c,r)=>{const x=cells.get(r*32+c);if(!x)return null;if(!x.ast)return x.v;if(circ.has(x))return E('#CIRC!');if(x.v===undefined)x.v=ev(x.ast);return x.v;};
  const rect=n=>n[0]=='g'?n[1]:null;
  const all=q=>{const o=[];for(let r=q.r1;r<=q.r2;r++)for(let c=q.c1;c<=q.c2;c++)o.push(get(c,r));return o;};
  const nums=a=>{const o=[];for(const n of a){const q=rect(n);if(q){for(const v of all(q)){if(X(v))return v;if(U(v))o.push(v);}}else{const v=N(ev(n));if(X(v))return v;o.push(v);}}return o;};
  const look=(v,l,t)=>{let f=-1;for(let k=0;k<l.length;k++){const x=l[k];if(!W(x,v))continue;const o=K(x,v);if(t==0){if(!o)return k;}else if(t>0?o<=0:o>=0)f=k;else break;}return f;};
  const side=(a,left)=>{if(a.length<1||a.length>2)return V;const t=T(ev(a[0]));if(X(t))return t;const n=a.length==2?G(N(ev(a[1]))):1;if(X(n))return n;if(n<0)return V;return left?t.slice(0,n):n==0?'':t.slice(-n);};
  const part=(a,k)=>{if(a.length!=1)return V;const n=N(ev(a[0]));if(X(n))return n;const s=Math.floor(n);if(s<61||s>2958465)return NU;const d=new Date(EP+s*864e5);return[d.getUTCFullYear(),d.getUTCMonth()+1,d.getUTCDate()][k];};
  const F={
    SUM:a=>{const x=nums(a);return X(x)?x:Y(x.reduce((s,y)=>s+y,0));},
    AVERAGE:a=>{const x=nums(a);if(X(x))return x;return x.length?Y(x.reduce((s,y)=>s+y,0)/x.length):DV;},
    MIN:a=>{const x=nums(a);return X(x)?x:x.length?Math.min(...x):0;},
    MAX:a=>{const x=nums(a);return X(x)?x:x.length?Math.max(...x):0;},
    COUNT:a=>{let n=0;for(const x of a){const q=rect(x);if(q){for(const v of all(q))if(U(v))n++;continue;}const v=ev(x);if(U(v))n++;else if(J(v)||(H(v)&&!X(N(v))))n++;}return n;},
    IF:a=>{if(a.length<2||a.length>3)return V;const c=Q(ev(a[0]));if(X(c))return c;return c?ev(a[1]):a.length==3?ev(a[2]):false;},
    VLOOKUP:a=>{if(a.length<3||a.length>4)return V;const v=ev(a[0]);if(X(v))return v;if(v==null)return NA;const q=rect(a[1]);if(!q)return V;const col=G(N(ev(a[2])));if(X(col))return col;const ap=a.length==4?Q(ev(a[3])):true;if(X(ap))return ap;if(col<1)return V;if(col>q.c2-q.c1+1)return E('#REF!');const k=look(v,all({...q,c2:q.c1}),ap?1:0);return k<0?NA:get(q.c1+col-1,q.r1+k);},
    INDEX:a=>{if(a.length<2||a.length>3)return V;const q=rect(a[0]);if(!q)return V;let r=G(N(ev(a[1])));if(X(r))return r;let c=1;if(a.length==3){c=G(N(ev(a[2])));if(X(c))return c;}else if(q.r1==q.r2&&q.c2>q.c1){c=r;r=1;}if(r<1||c<1)return V;if(r>q.r2-q.r1+1||c>q.c2-q.c1+1)return E('#REF!');return get(q.c1+c-1,q.r1+r-1);},
    MATCH:a=>{if(a.length<2||a.length>3)return V;const v=ev(a[0]);if(X(v))return v;if(v==null)return NA;const q=rect(a[1]);if(!q)return V;let t=1;if(a.length==3){t=G(N(ev(a[2])));if(X(t))return t;t=Math.sign(t);}if(q.r1!=q.r2&&q.c1!=q.c2)return NA;const k=look(v,all(q),t);return k<0?NA:k+1;},
    CONCAT:a=>{let s='';for(const n of a){const q=rect(n);for(const v of q?all(q):[ev(n)]){const t=T(v);if(X(t))return t;s+=t;}}return s;},
    LEFT:a=>side(a,1),RIGHT:a=>side(a,0),
    LEN:a=>{if(a.length!=1)return V;const t=T(ev(a[0]));return X(t)?t:t.length;},
    DATE:a=>{if(a.length!=3)return V;const p=[];for(const n of a){const x=G(N(ev(n)));if(X(x))return x;p.push(x);}const[y,m,d]=p;if(y<1900||y>9999)return NU;const s=(Date.UTC(y,m-1,d)-EP)/864e5;return s<61||s>2958465?NU:s;},
    YEAR:a=>part(a,0),MONTH:a=>part(a,1),DAY:a=>part(a,2),
  };
  const Z=(op,a,b)=>{
    if(op=='&'){const s=T(a);if(X(s))return s;const t=T(b);return X(t)?t:s+t;}
    if('+-*/^'.includes(op)){const x=N(a);if(X(x))return x;const y=N(b);if(X(y))return y;if(op=='+')return Y(x+y);if(op=='-')return Y(x-y);if(op=='*')return Y(x*y);if(op=='/')return y==0?DV:Y(x/y);if(x==0&&y==0)return NU;if(x==0&&y<0)return DV;const p=Math.pow(x,y);return Number.isNaN(p)?NU:Y(p);}
    if(X(a))return a;if(X(b))return b;const o=K(a,b);return op=='='?o==0:op=='<>'?o!=0:op=='<'?o<0:op=='>'?o>0:op=='<='?o<=0:o>=0;
  };
  function ev(n){
    const[k,a,b,c]=n;
    if(k=='l')return a;
    if(k=='g')return b?get(a.c1,a.r1):V;
    if(k=='n'){const v=ev(b);if(a=='+')return v;const x=N(v);return X(x)?x:x==0?0:-x;}
    if(k=='p'){const x=N(ev(a));return X(x)?x:x/100;}
    if(k=='f')return F[a]?F[a](b):E('#NAME?');
    return Z(a,ev(b),ev(c));
  }
  const fmt=v=>X(v)?v.e:H(v)?JSON.stringify(v):J(v)?v?'TRUE':'FALSE':v==null?'0':''+(v===0?0:v);
  return order.map(ref=>`${ref}\t${fmt(get(at(ref)[0],at(ref)[1]))}\n`).join('');
}
for(const id of B(I).sort()){
  const o=O+'/'+id;A(o,{recursive:true});
  D(o+'/values.txt',workbook(C(I+'/'+id+'/workbook.txt','utf8')));
}
