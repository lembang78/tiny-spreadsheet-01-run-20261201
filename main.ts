import{mkdirSync as A,readdirSync as B,readFileSync as C,writeFileSync as D}from'node:fs';
const P=process.env,I=P.MAKEFUN_INPUT_DIR??'/input',O=P.MAKEFUN_OUTPUT_DIR??'/output',M=Math;
const TOK=/\s*(?:(\d+(?:\.\d+)?)|("(?:[^"]|"")*")|(\$?[A-Z]\$?\d+(?::\$?[A-Z]\$?\d+)?)(?![\w.(])|([A-Za-z_][\w.]*)|(<>|<=|>=|[-+*/^&=<>%(),]))/y;
const at=s=>[s.charCodeAt(0)-64,+s.slice(1)];
const E=c=>({e:c}),X=v=>v?.e,U=v=>v===+v,J=v=>v===!0||v===!1,H=v=>''+v===v;
const V=E('#VALUE!'),NA=E('#N/A'),DV=E('#DIV/0!'),NU=E('#NUM!'),NM=E('#NAME?'),RF=E('#REF!'),CI=E('#CIRC!');
const N=v=>U(v)?v:v==null?0:X(v)?v:J(v)?+v:(m=>m?+m[1]/(m[2]?100:1):V)(/^\s*([+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?)\s*(%?)\s*$/.exec(v));
const T=v=>H(v)?v:v==null?'':X(v)?v:J(v)?v?'TRUE':'FALSE':''+ +v.toPrecision(15);
const Q=v=>J(v)?v:X(v)?v:v==null?!1:U(v)?v!==0:(u=>u=='TRUE'?1:u=='FALSE'?0:V)(v.toUpperCase());
const Y=v=>isFinite(v)?v:NU;
const G=v=>X(v)?v:M.trunc(v);
const rk=v=>U(v)?0:H(v)?1:2;
const K=(a,b)=>{a??=U(b)?0:H(b)?'':!1;b??=U(a)?0:H(a)?'':!1;const x=rk(a),y=rk(b);if(x!=y)return x<y?-1:1;if(x==1)a=a.toLowerCase(),b=b.toLowerCase();return(a>b)-(a<b);};
const W=(a,b)=>a!=null&&b!=null&&!X(a)&&!X(b)&&rk(a)==rk(b);
function p(s){
const t=[];let m,i=0;
TOK.lastIndex=0;
while(TOK.lastIndex<s.length&&(m=TOK.exec(s)))t.push(m);
const o=v=>t[i]?.[5]==v;
const bin=(n,o)=>()=>{let a=n();while(t[i]&&o.includes(t[i][5]))a=['b',t[i++][5],a,n()];return a;};
const prim=()=>{
const x=t[i++];
if(x[1])return['l',+x[1]];
if(x[2])return['l',x[2].slice(1,-1).replaceAll('""','"')];
if(x[3]){const[a,b=a]=x[3].replaceAll('$','').split(':').map(at);return['g',{c1:M.min(a[0],b[0]),r1:M.min(a[1],b[1]),c2:M.max(a[0],b[0]),r2:M.max(a[1],b[1])},a===b];}
if(x[4]){const w=x[4].toUpperCase(),a=[];if(!o('('))return['l',w=='TRUE'?!0:w=='FALSE'?!1:NM];for(i++;!o(')');o(',')&&i++)a.push(cmp());i++;return['f',w,a];}
const e=cmp();return i++,e;
};
const un=()=>(o('-')||o('+')?['n',t[i++][5],un()]:prim());
const pct=()=>{let a=un();for(;o('%');i++)a=['p',a];return a;};
const cmp=bin(bin(bin(bin(bin(pct,'^'),'*/'),'+-'),'&'),'=<> < > <= >=');
return cmp();
}
const EP=-2209161600000;
function z(x){
const y=new Map(),o=[],S=[];
for(const l of x.split('\n')){
if(!l)continue;
const[ref,s]=l.split('\t'),[c,r]=at(ref),v={};
if(s[0]=='=')(v.ast=p(s.slice(1))),o.push(ref),S.push(v);
else v.v=s[0]=="'"?s.slice(1):s=='TRUE'?!0:s=='FALSE'?!1:/^-?\d+(\.\d+)?$/.test(s)?+s:s;
y.set(r*32+c,v);
}
const d=new Map(),q=new Set();
for(const f of S){
const s=new Set(),w=n=>{if(!n.map)return;if(n[0]=='g'){const v=n[1];for(let r=v.r1;r<=v.r2;r++)for(let c=v.c1;c<=v.c2;c++){const a=y.get(r*32+c);a?.ast&&s.add(a);}}else for(const c of n)w(c);};
w(f.ast);d.set(f,s);
}
for(const f of S){const e=new Set(),t=[...d.get(f)];while(t.length){const w=t.pop();if(w===f){q.add(f);break;}if(e.has(w))continue;e.add(w);t.push(...d.get(w));}}
const g=(c,r)=>{const v=y.get(r*32+c);return!v?null:!v.ast?v.v:q.has(v)?CI:v.v??=e(v.ast);};
const R=n=>n[0]=='g'?n[1]:null;
const L=v=>{const a=[];for(let r=v.r1;r<=v.r2;r++)for(let c=v.c1;c<=v.c2;c++)a.push(g(c,r));return a;};
const u=a=>{const o=[];for(const n of a){const v=R(n);if(v){for(const x of L(v)){if(X(x))return x;U(x)&&o.push(x);}}else{const x=N(e(n));if(X(x))return x;o.push(x);}}return o;};
const h=(v,l,t)=>{let f=-1;for(let k=0;k<l.length;k++){const x=l[k];if(!W(x,v))continue;const n=K(x,v);if(t==0){if(!n)return k;}else if(t>0?n<=0:n>=0)f=k;else break;}return f;};
const b=(a,left)=>{if(!a[0]||a[2])return V;const t=T(e(a[0]));if(X(t))return t;const n=a[1]?G(N(e(a[1]))):1;if(X(n))return n;if(n<0)return V;return left?t.slice(0,n):n==0?'':t.slice(-n);};
const j=(a,k)=>{if(a[1])return V;const n=N(e(a[0]));if(X(n))return n;const s=M.floor(n);if(s<61||s>2958465)return NU;const d=new Date(EP+s*864e5);return[d.getUTCFullYear(),d.getUTCMonth()+1,d.getUTCDate()][k];};
const F={
SUM:a=>{const x=u(a);return X(x)?x:Y(x.reduce((s,y)=>s+y,0));},
AVERAGE:a=>{const x=u(a);if(X(x))return x;return x.length?Y(x.reduce((s,y)=>s+y,0)/x.length):DV;},
MIN:a=>{const x=u(a);return X(x)?x:x.length?M.min(...x):0;},
MAX:a=>{const x=u(a);return X(x)?x:x.length?M.max(...x):0;},
COUNT:a=>{let n=0;for(const x of a){const v=R(x);if(v){for(const c of L(v))U(c)&&n++;continue;}const w=e(x);(U(w)||J(w)||H(w)&&N(w)!=V)&&n++;}return n;},
IF:a=>{if(!a[1]||a[3])return V;const c=Q(e(a[0]));if(X(c))return c;return c?e(a[1]):a[2]?e(a[2]):!1;},
VLOOKUP:a=>{if(!a[2]||a[4])return V;const v=e(a[0]);if(X(v))return v;if(v==null)return NA;const q=R(a[1]);if(!q)return V;const c=G(N(e(a[2])));if(X(c))return c;const ap=a[3]?Q(e(a[3])):!0;if(X(ap))return ap;if(c<1)return V;if(c>q.c2-q.c1+1)return RF;const k=h(v,L({...q,c2:q.c1}),ap?1:0);return k<0?NA:g(q.c1+c-1,q.r1+k);},
INDEX:a=>{if(!a[1]||a[3])return V;const q=R(a[0]);if(!q)return V;let r=G(N(e(a[1])));if(X(r))return r;let c=1;if(a[2]){c=G(N(e(a[2])));if(X(c))return c;}else if(q.r1==q.r2&&q.c2>q.c1){c=r;r=1;}if(r<1||c<1)return V;if(r>q.r2-q.r1+1||c>q.c2-q.c1+1)return RF;return g(q.c1+c-1,q.r1+r-1);},
MATCH:a=>{if(!a[1]||a[3])return V;const v=e(a[0]);if(X(v))return v;if(v==null)return NA;const q=R(a[1]);if(!q)return V;let t=1;if(a[2]){t=G(N(e(a[2])));if(X(t))return t;t=M.sign(t);}if(q.r1!=q.r2&&q.c1!=q.c2)return NA;const k=h(v,L(q),t);return k<0?NA:k+1;},
CONCAT:a=>{let s='';for(const n of a){const q=R(n);for(const v of q?L(q):[e(n)]){const t=T(v);if(X(t))return t;s+=t;}}return s;},
LEFT:a=>b(a,1),RIGHT:a=>b(a,0),
LEN:a=>{if(a[1])return V;const t=T(e(a[0]));return X(t)?t:t.length;},
DATE:a=>{if(!a[2]||a[3])return V;const p=[];for(const n of a){const x=G(N(e(n)));if(X(x))return x;p.push(x);}const[y,m,d]=p;const s=(Date.UTC(y,m-1,d)-EP)/864e5;return s<61||s>2958465?NU:s;},
YEAR:a=>j(a,0),MONTH:a=>j(a,1),DAY:a=>j(a,2),
};
const Z=(op,a,b)=>{
if(op=='&'){const s=T(a);if(X(s))return s;const t=T(b);return X(t)?t:s+t;}
if('+-*/^'.includes(op)){const x=N(a);if(X(x))return x;const y=N(b);if(X(y))return y;if(op=='/')return y?Y(x/y):DV;if(op=='+')return Y(x+y);if(op=='-')return Y(x-y);if(op=='*')return Y(x*y);if(x==0&&y==0)return NU;if(x==0&&y<0)return DV;const w=x**y;return isNaN(w)?NU:Y(w);}
if(X(a))return a;if(X(b))return b;const o=K(a,b);return{'=':o==0,'<>':o!=0,'<':o<0,'>':o>0,'<=':o<=0,'>=':o>=0}[op];
};
function e(n){
const[k,a,b,c]=n;
if(k=='l')return a;
if(k=='g')return b?g(a.c1,a.r1):V;
if(k=='n'){const v=e(b);if(a=='+')return v;const x=N(v);return X(x)?x:-x;}
if(k=='p'){const x=N(e(a));return X(x)?x:x/100;}
if(k=='f')return F[a]?F[a](b):NM;
return Z(a,e(b),e(c));
}
const $=v=>X(v)?v.e:H(v)?JSON.stringify(v):J(v)?v?'TRUE':'FALSE':v==null?'0':''+v;
return o.map(r=>`${r}\t${$(g(at(r)[0],at(r)[1]))}\n`).join('');
}
for(const id of B(I).sort()){const o=O+'/'+id;A(o,{recursive:!0});D(o+'/values.txt',z(C(I+'/'+id+'/workbook.txt','utf8')));}
