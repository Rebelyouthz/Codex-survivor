(function(){const t=document.createElement("link").relList;if(t&&t.supports&&t.supports("modulepreload"))return;for(const i of document.querySelectorAll('link[rel="modulepreload"]'))n(i);new MutationObserver(i=>{for(const r of i)if(r.type==="childList")for(const a of r.addedNodes)a.tagName==="LINK"&&a.rel==="modulepreload"&&n(a)}).observe(document,{childList:!0,subtree:!0});function e(i){const r={};return i.integrity&&(r.integrity=i.integrity),i.referrerPolicy&&(r.referrerPolicy=i.referrerPolicy),i.crossOrigin==="use-credentials"?r.credentials="include":i.crossOrigin==="anonymous"?r.credentials="omit":r.credentials="same-origin",r}function n(i){if(i.ep)return;i.ep=!0;const r=e(i);fetch(i.href,r)}})();const Zl="182",Ld=0,Dc=1,Id=2,sr=1,Dd=2,Ks=3,vi=0,Je=1,Ze=2,Zn=0,xs=1,Ra=2,Uc=3,Nc=4,Ud=5,Ii=100,Nd=101,Fd=102,kd=103,Od=104,Bd=200,zd=201,Gd=202,Vd=203,qo=204,Yo=205,Hd=206,Wd=207,Xd=208,qd=209,Yd=210,jd=211,$d=212,Kd=213,Zd=214,jo=0,$o=1,Ko=2,Ss=3,Zo=4,Jo=5,Qo=6,tl=7,_u=0,Jd=1,Qd=2,Fn=0,yu=1,Mu=2,Su=3,Jl=4,bu=5,Eu=6,wu=7,Tu=300,ki=301,bs=302,el=303,nl=304,Ga=306,Pa=1e3,jn=1001,il=1002,Fe=1003,tf=1004,Ur=1005,ke=1006,Ka=1007,pi=1008,rn=1009,Au=1010,Cu=1011,mr=1012,Ql=1013,On=1014,wn=1015,ti=1016,tc=1017,ec=1018,gr=1020,Ru=35902,Pu=35899,Lu=1021,Iu=1022,Tn=1023,ei=1026,Ui=1027,nc=1028,ic=1029,Es=1030,sc=1031,rc=1033,ya=33776,Ma=33777,Sa=33778,ba=33779,sl=35840,rl=35841,al=35842,ol=35843,ll=36196,cl=37492,hl=37496,ul=37488,dl=37489,fl=37490,pl=37491,ml=37808,gl=37809,xl=37810,vl=37811,_l=37812,yl=37813,Ml=37814,Sl=37815,bl=37816,El=37817,wl=37818,Tl=37819,Al=37820,Cl=37821,Rl=36492,Pl=36494,Ll=36495,Il=36283,Dl=36284,Ul=36285,Nl=36286,ef=3200,Du=0,nf=1,hi="",pn="srgb",ws="srgb-linear",La="linear",se="srgb",Yi=7680,Fc=519,sf=512,rf=513,af=514,ac=515,of=516,lf=517,oc=518,cf=519,kc=35044,Zs=35048,Oc="300 es",Un=2e3,Ia=2001;function Uu(s){for(let t=s.length-1;t>=0;--t)if(s[t]>=65535)return!0;return!1}function Da(s){return document.createElementNS("http://www.w3.org/1999/xhtml",s)}function hf(){const s=Da("canvas");return s.style.display="block",s}const Bc={};function zc(...s){const t="THREE."+s.shift();console.log(t,...s)}function It(...s){const t="THREE."+s.shift();console.warn(t,...s)}function Yt(...s){const t="THREE."+s.shift();console.error(t,...s)}function xr(...s){const t=s.join(" ");t in Bc||(Bc[t]=!0,It(...s))}function uf(s,t,e){return new Promise(function(n,i){function r(){switch(s.clientWaitSync(t,s.SYNC_FLUSH_COMMANDS_BIT,0)){case s.WAIT_FAILED:i();break;case s.TIMEOUT_EXPIRED:setTimeout(r,e);break;default:n()}}setTimeout(r,e)})}class Ls{addEventListener(t,e){this._listeners===void 0&&(this._listeners={});const n=this._listeners;n[t]===void 0&&(n[t]=[]),n[t].indexOf(e)===-1&&n[t].push(e)}hasEventListener(t,e){const n=this._listeners;return n===void 0?!1:n[t]!==void 0&&n[t].indexOf(e)!==-1}removeEventListener(t,e){const n=this._listeners;if(n===void 0)return;const i=n[t];if(i!==void 0){const r=i.indexOf(e);r!==-1&&i.splice(r,1)}}dispatchEvent(t){const e=this._listeners;if(e===void 0)return;const n=e[t.type];if(n!==void 0){t.target=this;const i=n.slice(0);for(let r=0,a=i.length;r<a;r++)i[r].call(this,t);t.target=null}}}const Oe=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"];let Gc=1234567;const rr=Math.PI/180,vr=180/Math.PI;function Gi(){const s=Math.random()*4294967295|0,t=Math.random()*4294967295|0,e=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(Oe[s&255]+Oe[s>>8&255]+Oe[s>>16&255]+Oe[s>>24&255]+"-"+Oe[t&255]+Oe[t>>8&255]+"-"+Oe[t>>16&15|64]+Oe[t>>24&255]+"-"+Oe[e&63|128]+Oe[e>>8&255]+"-"+Oe[e>>16&255]+Oe[e>>24&255]+Oe[n&255]+Oe[n>>8&255]+Oe[n>>16&255]+Oe[n>>24&255]).toLowerCase()}function Ht(s,t,e){return Math.max(t,Math.min(e,s))}function lc(s,t){return(s%t+t)%t}function df(s,t,e,n,i){return n+(s-t)*(i-n)/(e-t)}function ff(s,t,e){return s!==t?(e-s)/(t-s):0}function ar(s,t,e){return(1-e)*s+e*t}function pf(s,t,e,n){return ar(s,t,1-Math.exp(-e*n))}function mf(s,t=1){return t-Math.abs(lc(s,t*2)-t)}function gf(s,t,e){return s<=t?0:s>=e?1:(s=(s-t)/(e-t),s*s*(3-2*s))}function xf(s,t,e){return s<=t?0:s>=e?1:(s=(s-t)/(e-t),s*s*s*(s*(s*6-15)+10))}function vf(s,t){return s+Math.floor(Math.random()*(t-s+1))}function _f(s,t){return s+Math.random()*(t-s)}function yf(s){return s*(.5-Math.random())}function Mf(s){s!==void 0&&(Gc=s);let t=Gc+=1831565813;return t=Math.imul(t^t>>>15,t|1),t^=t+Math.imul(t^t>>>7,t|61),((t^t>>>14)>>>0)/4294967296}function Sf(s){return s*rr}function bf(s){return s*vr}function Ef(s){return(s&s-1)===0&&s!==0}function wf(s){return Math.pow(2,Math.ceil(Math.log(s)/Math.LN2))}function Tf(s){return Math.pow(2,Math.floor(Math.log(s)/Math.LN2))}function Af(s,t,e,n,i){const r=Math.cos,a=Math.sin,o=r(e/2),l=a(e/2),c=r((t+n)/2),h=a((t+n)/2),u=r((t-n)/2),d=a((t-n)/2),f=r((n-t)/2),p=a((n-t)/2);switch(i){case"XYX":s.set(o*h,l*u,l*d,o*c);break;case"YZY":s.set(l*d,o*h,l*u,o*c);break;case"ZXZ":s.set(l*u,l*d,o*h,o*c);break;case"XZX":s.set(o*h,l*p,l*f,o*c);break;case"YXY":s.set(l*f,o*h,l*p,o*c);break;case"ZYZ":s.set(l*p,l*f,o*h,o*c);break;default:It("MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+i)}}function fs(s,t){switch(t.constructor){case Float32Array:return s;case Uint32Array:return s/4294967295;case Uint16Array:return s/65535;case Uint8Array:return s/255;case Int32Array:return Math.max(s/2147483647,-1);case Int16Array:return Math.max(s/32767,-1);case Int8Array:return Math.max(s/127,-1);default:throw new Error("Invalid component type.")}}function He(s,t){switch(t.constructor){case Float32Array:return s;case Uint32Array:return Math.round(s*4294967295);case Uint16Array:return Math.round(s*65535);case Uint8Array:return Math.round(s*255);case Int32Array:return Math.round(s*2147483647);case Int16Array:return Math.round(s*32767);case Int8Array:return Math.round(s*127);default:throw new Error("Invalid component type.")}}const _r={DEG2RAD:rr,RAD2DEG:vr,generateUUID:Gi,clamp:Ht,euclideanModulo:lc,mapLinear:df,inverseLerp:ff,lerp:ar,damp:pf,pingpong:mf,smoothstep:gf,smootherstep:xf,randInt:vf,randFloat:_f,randFloatSpread:yf,seededRandom:Mf,degToRad:Sf,radToDeg:bf,isPowerOfTwo:Ef,ceilPowerOfTwo:wf,floorPowerOfTwo:Tf,setQuaternionFromProperEuler:Af,normalize:He,denormalize:fs};class gt{constructor(t=0,e=0){gt.prototype.isVector2=!0,this.x=t,this.y=e}get width(){return this.x}set width(t){this.x=t}get height(){return this.y}set height(t){this.y=t}set(t,e){return this.x=t,this.y=e,this}setScalar(t){return this.x=t,this.y=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y)}copy(t){return this.x=t.x,this.y=t.y,this}add(t){return this.x+=t.x,this.y+=t.y,this}addScalar(t){return this.x+=t,this.y+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this}subScalar(t){return this.x-=t,this.y-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this}multiply(t){return this.x*=t.x,this.y*=t.y,this}multiplyScalar(t){return this.x*=t,this.y*=t,this}divide(t){return this.x/=t.x,this.y/=t.y,this}divideScalar(t){return this.multiplyScalar(1/t)}applyMatrix3(t){const e=this.x,n=this.y,i=t.elements;return this.x=i[0]*e+i[3]*n+i[6],this.y=i[1]*e+i[4]*n+i[7],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this}clamp(t,e){return this.x=Ht(this.x,t.x,e.x),this.y=Ht(this.y,t.y,e.y),this}clampScalar(t,e){return this.x=Ht(this.x,t,e),this.y=Ht(this.y,t,e),this}clampLength(t,e){const n=this.length();return this.divideScalar(n||1).multiplyScalar(Ht(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(t){return this.x*t.x+this.y*t.y}cross(t){return this.x*t.y-this.y*t.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(t){const e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;const n=this.dot(t)/e;return Math.acos(Ht(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){const e=this.x-t.x,n=this.y-t.y;return e*e+n*n}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this}equals(t){return t.x===this.x&&t.y===this.y}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this}rotateAround(t,e){const n=Math.cos(e),i=Math.sin(e),r=this.x-t.x,a=this.y-t.y;return this.x=r*n-a*i+t.x,this.y=r*i+a*n+t.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}}class Oi{constructor(t=0,e=0,n=0,i=1){this.isQuaternion=!0,this._x=t,this._y=e,this._z=n,this._w=i}static slerpFlat(t,e,n,i,r,a,o){let l=n[i+0],c=n[i+1],h=n[i+2],u=n[i+3],d=r[a+0],f=r[a+1],p=r[a+2],x=r[a+3];if(o<=0){t[e+0]=l,t[e+1]=c,t[e+2]=h,t[e+3]=u;return}if(o>=1){t[e+0]=d,t[e+1]=f,t[e+2]=p,t[e+3]=x;return}if(u!==x||l!==d||c!==f||h!==p){let g=l*d+c*f+h*p+u*x;g<0&&(d=-d,f=-f,p=-p,x=-x,g=-g);let m=1-o;if(g<.9995){const M=Math.acos(g),S=Math.sin(M);m=Math.sin(m*M)/S,o=Math.sin(o*M)/S,l=l*m+d*o,c=c*m+f*o,h=h*m+p*o,u=u*m+x*o}else{l=l*m+d*o,c=c*m+f*o,h=h*m+p*o,u=u*m+x*o;const M=1/Math.sqrt(l*l+c*c+h*h+u*u);l*=M,c*=M,h*=M,u*=M}}t[e]=l,t[e+1]=c,t[e+2]=h,t[e+3]=u}static multiplyQuaternionsFlat(t,e,n,i,r,a){const o=n[i],l=n[i+1],c=n[i+2],h=n[i+3],u=r[a],d=r[a+1],f=r[a+2],p=r[a+3];return t[e]=o*p+h*u+l*f-c*d,t[e+1]=l*p+h*d+c*u-o*f,t[e+2]=c*p+h*f+o*d-l*u,t[e+3]=h*p-o*u-l*d-c*f,t}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get w(){return this._w}set w(t){this._w=t,this._onChangeCallback()}set(t,e,n,i){return this._x=t,this._y=e,this._z=n,this._w=i,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(t){return this._x=t.x,this._y=t.y,this._z=t.z,this._w=t.w,this._onChangeCallback(),this}setFromEuler(t,e=!0){const n=t._x,i=t._y,r=t._z,a=t._order,o=Math.cos,l=Math.sin,c=o(n/2),h=o(i/2),u=o(r/2),d=l(n/2),f=l(i/2),p=l(r/2);switch(a){case"XYZ":this._x=d*h*u+c*f*p,this._y=c*f*u-d*h*p,this._z=c*h*p+d*f*u,this._w=c*h*u-d*f*p;break;case"YXZ":this._x=d*h*u+c*f*p,this._y=c*f*u-d*h*p,this._z=c*h*p-d*f*u,this._w=c*h*u+d*f*p;break;case"ZXY":this._x=d*h*u-c*f*p,this._y=c*f*u+d*h*p,this._z=c*h*p+d*f*u,this._w=c*h*u-d*f*p;break;case"ZYX":this._x=d*h*u-c*f*p,this._y=c*f*u+d*h*p,this._z=c*h*p-d*f*u,this._w=c*h*u+d*f*p;break;case"YZX":this._x=d*h*u+c*f*p,this._y=c*f*u+d*h*p,this._z=c*h*p-d*f*u,this._w=c*h*u-d*f*p;break;case"XZY":this._x=d*h*u-c*f*p,this._y=c*f*u-d*h*p,this._z=c*h*p+d*f*u,this._w=c*h*u+d*f*p;break;default:It("Quaternion: .setFromEuler() encountered an unknown order: "+a)}return e===!0&&this._onChangeCallback(),this}setFromAxisAngle(t,e){const n=e/2,i=Math.sin(n);return this._x=t.x*i,this._y=t.y*i,this._z=t.z*i,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(t){const e=t.elements,n=e[0],i=e[4],r=e[8],a=e[1],o=e[5],l=e[9],c=e[2],h=e[6],u=e[10],d=n+o+u;if(d>0){const f=.5/Math.sqrt(d+1);this._w=.25/f,this._x=(h-l)*f,this._y=(r-c)*f,this._z=(a-i)*f}else if(n>o&&n>u){const f=2*Math.sqrt(1+n-o-u);this._w=(h-l)/f,this._x=.25*f,this._y=(i+a)/f,this._z=(r+c)/f}else if(o>u){const f=2*Math.sqrt(1+o-n-u);this._w=(r-c)/f,this._x=(i+a)/f,this._y=.25*f,this._z=(l+h)/f}else{const f=2*Math.sqrt(1+u-n-o);this._w=(a-i)/f,this._x=(r+c)/f,this._y=(l+h)/f,this._z=.25*f}return this._onChangeCallback(),this}setFromUnitVectors(t,e){let n=t.dot(e)+1;return n<1e-8?(n=0,Math.abs(t.x)>Math.abs(t.z)?(this._x=-t.y,this._y=t.x,this._z=0,this._w=n):(this._x=0,this._y=-t.z,this._z=t.y,this._w=n)):(this._x=t.y*e.z-t.z*e.y,this._y=t.z*e.x-t.x*e.z,this._z=t.x*e.y-t.y*e.x,this._w=n),this.normalize()}angleTo(t){return 2*Math.acos(Math.abs(Ht(this.dot(t),-1,1)))}rotateTowards(t,e){const n=this.angleTo(t);if(n===0)return this;const i=Math.min(1,e/n);return this.slerp(t,i),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let t=this.length();return t===0?(this._x=0,this._y=0,this._z=0,this._w=1):(t=1/t,this._x=this._x*t,this._y=this._y*t,this._z=this._z*t,this._w=this._w*t),this._onChangeCallback(),this}multiply(t){return this.multiplyQuaternions(this,t)}premultiply(t){return this.multiplyQuaternions(t,this)}multiplyQuaternions(t,e){const n=t._x,i=t._y,r=t._z,a=t._w,o=e._x,l=e._y,c=e._z,h=e._w;return this._x=n*h+a*o+i*c-r*l,this._y=i*h+a*l+r*o-n*c,this._z=r*h+a*c+n*l-i*o,this._w=a*h-n*o-i*l-r*c,this._onChangeCallback(),this}slerp(t,e){if(e<=0)return this;if(e>=1)return this.copy(t);let n=t._x,i=t._y,r=t._z,a=t._w,o=this.dot(t);o<0&&(n=-n,i=-i,r=-r,a=-a,o=-o);let l=1-e;if(o<.9995){const c=Math.acos(o),h=Math.sin(c);l=Math.sin(l*c)/h,e=Math.sin(e*c)/h,this._x=this._x*l+n*e,this._y=this._y*l+i*e,this._z=this._z*l+r*e,this._w=this._w*l+a*e,this._onChangeCallback()}else this._x=this._x*l+n*e,this._y=this._y*l+i*e,this._z=this._z*l+r*e,this._w=this._w*l+a*e,this.normalize();return this}slerpQuaternions(t,e,n){return this.copy(t).slerp(e,n)}random(){const t=2*Math.PI*Math.random(),e=2*Math.PI*Math.random(),n=Math.random(),i=Math.sqrt(1-n),r=Math.sqrt(n);return this.set(i*Math.sin(t),i*Math.cos(t),r*Math.sin(e),r*Math.cos(e))}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._w===this._w}fromArray(t,e=0){return this._x=t[e],this._y=t[e+1],this._z=t[e+2],this._w=t[e+3],this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._w,t}fromBufferAttribute(t,e){return this._x=t.getX(e),this._y=t.getY(e),this._z=t.getZ(e),this._w=t.getW(e),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}}class P{constructor(t=0,e=0,n=0){P.prototype.isVector3=!0,this.x=t,this.y=e,this.z=n}set(t,e,n){return n===void 0&&(n=this.z),this.x=t,this.y=e,this.z=n,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this}multiplyVectors(t,e){return this.x=t.x*e.x,this.y=t.y*e.y,this.z=t.z*e.z,this}applyEuler(t){return this.applyQuaternion(Vc.setFromEuler(t))}applyAxisAngle(t,e){return this.applyQuaternion(Vc.setFromAxisAngle(t,e))}applyMatrix3(t){const e=this.x,n=this.y,i=this.z,r=t.elements;return this.x=r[0]*e+r[3]*n+r[6]*i,this.y=r[1]*e+r[4]*n+r[7]*i,this.z=r[2]*e+r[5]*n+r[8]*i,this}applyNormalMatrix(t){return this.applyMatrix3(t).normalize()}applyMatrix4(t){const e=this.x,n=this.y,i=this.z,r=t.elements,a=1/(r[3]*e+r[7]*n+r[11]*i+r[15]);return this.x=(r[0]*e+r[4]*n+r[8]*i+r[12])*a,this.y=(r[1]*e+r[5]*n+r[9]*i+r[13])*a,this.z=(r[2]*e+r[6]*n+r[10]*i+r[14])*a,this}applyQuaternion(t){const e=this.x,n=this.y,i=this.z,r=t.x,a=t.y,o=t.z,l=t.w,c=2*(a*i-o*n),h=2*(o*e-r*i),u=2*(r*n-a*e);return this.x=e+l*c+a*u-o*h,this.y=n+l*h+o*c-r*u,this.z=i+l*u+r*h-a*c,this}project(t){return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix)}unproject(t){return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld)}transformDirection(t){const e=this.x,n=this.y,i=this.z,r=t.elements;return this.x=r[0]*e+r[4]*n+r[8]*i,this.y=r[1]*e+r[5]*n+r[9]*i,this.z=r[2]*e+r[6]*n+r[10]*i,this.normalize()}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this}divideScalar(t){return this.multiplyScalar(1/t)}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this}clamp(t,e){return this.x=Ht(this.x,t.x,e.x),this.y=Ht(this.y,t.y,e.y),this.z=Ht(this.z,t.z,e.z),this}clampScalar(t,e){return this.x=Ht(this.x,t,e),this.y=Ht(this.y,t,e),this.z=Ht(this.z,t,e),this}clampLength(t,e){const n=this.length();return this.divideScalar(n||1).multiplyScalar(Ht(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this}cross(t){return this.crossVectors(this,t)}crossVectors(t,e){const n=t.x,i=t.y,r=t.z,a=e.x,o=e.y,l=e.z;return this.x=i*l-r*o,this.y=r*a-n*l,this.z=n*o-i*a,this}projectOnVector(t){const e=t.lengthSq();if(e===0)return this.set(0,0,0);const n=t.dot(this)/e;return this.copy(t).multiplyScalar(n)}projectOnPlane(t){return Za.copy(this).projectOnVector(t),this.sub(Za)}reflect(t){return this.sub(Za.copy(t).multiplyScalar(2*this.dot(t)))}angleTo(t){const e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;const n=this.dot(t)/e;return Math.acos(Ht(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){const e=this.x-t.x,n=this.y-t.y,i=this.z-t.z;return e*e+n*n+i*i}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)+Math.abs(this.z-t.z)}setFromSpherical(t){return this.setFromSphericalCoords(t.radius,t.phi,t.theta)}setFromSphericalCoords(t,e,n){const i=Math.sin(e)*t;return this.x=i*Math.sin(n),this.y=Math.cos(e)*t,this.z=i*Math.cos(n),this}setFromCylindrical(t){return this.setFromCylindricalCoords(t.radius,t.theta,t.y)}setFromCylindricalCoords(t,e,n){return this.x=t*Math.sin(e),this.y=n,this.z=t*Math.cos(e),this}setFromMatrixPosition(t){const e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this}setFromMatrixScale(t){const e=this.setFromMatrixColumn(t,0).length(),n=this.setFromMatrixColumn(t,1).length(),i=this.setFromMatrixColumn(t,2).length();return this.x=e,this.y=n,this.z=i,this}setFromMatrixColumn(t,e){return this.fromArray(t.elements,e*4)}setFromMatrix3Column(t,e){return this.fromArray(t.elements,e*3)}setFromEuler(t){return this.x=t._x,this.y=t._y,this.z=t._z,this}setFromColor(t){return this.x=t.r,this.y=t.g,this.z=t.b,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){const t=Math.random()*Math.PI*2,e=Math.random()*2-1,n=Math.sqrt(1-e*e);return this.x=n*Math.cos(t),this.y=e,this.z=n*Math.sin(t),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}}const Za=new P,Vc=new Oi;class Ft{constructor(t,e,n,i,r,a,o,l,c){Ft.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,e,n,i,r,a,o,l,c)}set(t,e,n,i,r,a,o,l,c){const h=this.elements;return h[0]=t,h[1]=i,h[2]=o,h[3]=e,h[4]=r,h[5]=l,h[6]=n,h[7]=a,h[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(t){const e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],this}extractBasis(t,e,n){return t.setFromMatrix3Column(this,0),e.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(t){const e=t.elements;return this.set(e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]),this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){const n=t.elements,i=e.elements,r=this.elements,a=n[0],o=n[3],l=n[6],c=n[1],h=n[4],u=n[7],d=n[2],f=n[5],p=n[8],x=i[0],g=i[3],m=i[6],M=i[1],S=i[4],y=i[7],w=i[2],T=i[5],C=i[8];return r[0]=a*x+o*M+l*w,r[3]=a*g+o*S+l*T,r[6]=a*m+o*y+l*C,r[1]=c*x+h*M+u*w,r[4]=c*g+h*S+u*T,r[7]=c*m+h*y+u*C,r[2]=d*x+f*M+p*w,r[5]=d*g+f*S+p*T,r[8]=d*m+f*y+p*C,this}multiplyScalar(t){const e=this.elements;return e[0]*=t,e[3]*=t,e[6]*=t,e[1]*=t,e[4]*=t,e[7]*=t,e[2]*=t,e[5]*=t,e[8]*=t,this}determinant(){const t=this.elements,e=t[0],n=t[1],i=t[2],r=t[3],a=t[4],o=t[5],l=t[6],c=t[7],h=t[8];return e*a*h-e*o*c-n*r*h+n*o*l+i*r*c-i*a*l}invert(){const t=this.elements,e=t[0],n=t[1],i=t[2],r=t[3],a=t[4],o=t[5],l=t[6],c=t[7],h=t[8],u=h*a-o*c,d=o*l-h*r,f=c*r-a*l,p=e*u+n*d+i*f;if(p===0)return this.set(0,0,0,0,0,0,0,0,0);const x=1/p;return t[0]=u*x,t[1]=(i*c-h*n)*x,t[2]=(o*n-i*a)*x,t[3]=d*x,t[4]=(h*e-i*l)*x,t[5]=(i*r-o*e)*x,t[6]=f*x,t[7]=(n*l-c*e)*x,t[8]=(a*e-n*r)*x,this}transpose(){let t;const e=this.elements;return t=e[1],e[1]=e[3],e[3]=t,t=e[2],e[2]=e[6],e[6]=t,t=e[5],e[5]=e[7],e[7]=t,this}getNormalMatrix(t){return this.setFromMatrix4(t).invert().transpose()}transposeIntoArray(t){const e=this.elements;return t[0]=e[0],t[1]=e[3],t[2]=e[6],t[3]=e[1],t[4]=e[4],t[5]=e[7],t[6]=e[2],t[7]=e[5],t[8]=e[8],this}setUvTransform(t,e,n,i,r,a,o){const l=Math.cos(r),c=Math.sin(r);return this.set(n*l,n*c,-n*(l*a+c*o)+a+t,-i*c,i*l,-i*(-c*a+l*o)+o+e,0,0,1),this}scale(t,e){return this.premultiply(Ja.makeScale(t,e)),this}rotate(t){return this.premultiply(Ja.makeRotation(-t)),this}translate(t,e){return this.premultiply(Ja.makeTranslation(t,e)),this}makeTranslation(t,e){return t.isVector2?this.set(1,0,t.x,0,1,t.y,0,0,1):this.set(1,0,t,0,1,e,0,0,1),this}makeRotation(t){const e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,n,e,0,0,0,1),this}makeScale(t,e){return this.set(t,0,0,0,e,0,0,0,1),this}equals(t){const e=this.elements,n=t.elements;for(let i=0;i<9;i++)if(e[i]!==n[i])return!1;return!0}fromArray(t,e=0){for(let n=0;n<9;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){const n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t}clone(){return new this.constructor().fromArray(this.elements)}}const Ja=new Ft,Hc=new Ft().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),Wc=new Ft().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function Cf(){const s={enabled:!0,workingColorSpace:ws,spaces:{},convert:function(i,r,a){return this.enabled===!1||r===a||!r||!a||(this.spaces[r].transfer===se&&(i.r=Jn(i.r),i.g=Jn(i.g),i.b=Jn(i.b)),this.spaces[r].primaries!==this.spaces[a].primaries&&(i.applyMatrix3(this.spaces[r].toXYZ),i.applyMatrix3(this.spaces[a].fromXYZ)),this.spaces[a].transfer===se&&(i.r=vs(i.r),i.g=vs(i.g),i.b=vs(i.b))),i},workingToColorSpace:function(i,r){return this.convert(i,this.workingColorSpace,r)},colorSpaceToWorking:function(i,r){return this.convert(i,r,this.workingColorSpace)},getPrimaries:function(i){return this.spaces[i].primaries},getTransfer:function(i){return i===hi?La:this.spaces[i].transfer},getToneMappingMode:function(i){return this.spaces[i].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(i,r=this.workingColorSpace){return i.fromArray(this.spaces[r].luminanceCoefficients)},define:function(i){Object.assign(this.spaces,i)},_getMatrix:function(i,r,a){return i.copy(this.spaces[r].toXYZ).multiply(this.spaces[a].fromXYZ)},_getDrawingBufferColorSpace:function(i){return this.spaces[i].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(i=this.workingColorSpace){return this.spaces[i].workingColorSpaceConfig.unpackColorSpace},fromWorkingColorSpace:function(i,r){return xr("ColorManagement: .fromWorkingColorSpace() has been renamed to .workingToColorSpace()."),s.workingToColorSpace(i,r)},toWorkingColorSpace:function(i,r){return xr("ColorManagement: .toWorkingColorSpace() has been renamed to .colorSpaceToWorking()."),s.colorSpaceToWorking(i,r)}},t=[.64,.33,.3,.6,.15,.06],e=[.2126,.7152,.0722],n=[.3127,.329];return s.define({[ws]:{primaries:t,whitePoint:n,transfer:La,toXYZ:Hc,fromXYZ:Wc,luminanceCoefficients:e,workingColorSpaceConfig:{unpackColorSpace:pn},outputColorSpaceConfig:{drawingBufferColorSpace:pn}},[pn]:{primaries:t,whitePoint:n,transfer:se,toXYZ:Hc,fromXYZ:Wc,luminanceCoefficients:e,outputColorSpaceConfig:{drawingBufferColorSpace:pn}}}),s}const jt=Cf();function Jn(s){return s<.04045?s*.0773993808:Math.pow(s*.9478672986+.0521327014,2.4)}function vs(s){return s<.0031308?s*12.92:1.055*Math.pow(s,.41666)-.055}let ji;class Rf{static getDataURL(t,e="image/png"){if(/^data:/i.test(t.src)||typeof HTMLCanvasElement>"u")return t.src;let n;if(t instanceof HTMLCanvasElement)n=t;else{ji===void 0&&(ji=Da("canvas")),ji.width=t.width,ji.height=t.height;const i=ji.getContext("2d");t instanceof ImageData?i.putImageData(t,0,0):i.drawImage(t,0,0,t.width,t.height),n=ji}return n.toDataURL(e)}static sRGBToLinear(t){if(typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap){const e=Da("canvas");e.width=t.width,e.height=t.height;const n=e.getContext("2d");n.drawImage(t,0,0,t.width,t.height);const i=n.getImageData(0,0,t.width,t.height),r=i.data;for(let a=0;a<r.length;a++)r[a]=Jn(r[a]/255)*255;return n.putImageData(i,0,0),e}else if(t.data){const e=t.data.slice(0);for(let n=0;n<e.length;n++)e instanceof Uint8Array||e instanceof Uint8ClampedArray?e[n]=Math.floor(Jn(e[n]/255)*255):e[n]=Jn(e[n]);return{data:e,width:t.width,height:t.height}}else return It("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),t}}let Pf=0;class cc{constructor(t=null){this.isSource=!0,Object.defineProperty(this,"id",{value:Pf++}),this.uuid=Gi(),this.data=t,this.dataReady=!0,this.version=0}getSize(t){const e=this.data;return typeof HTMLVideoElement<"u"&&e instanceof HTMLVideoElement?t.set(e.videoWidth,e.videoHeight,0):typeof VideoFrame<"u"&&e instanceof VideoFrame?t.set(e.displayHeight,e.displayWidth,0):e!==null?t.set(e.width,e.height,e.depth||0):t.set(0,0,0),t}set needsUpdate(t){t===!0&&this.version++}toJSON(t){const e=t===void 0||typeof t=="string";if(!e&&t.images[this.uuid]!==void 0)return t.images[this.uuid];const n={uuid:this.uuid,url:""},i=this.data;if(i!==null){let r;if(Array.isArray(i)){r=[];for(let a=0,o=i.length;a<o;a++)i[a].isDataTexture?r.push(Qa(i[a].image)):r.push(Qa(i[a]))}else r=Qa(i);n.url=r}return e||(t.images[this.uuid]=n),n}}function Qa(s){return typeof HTMLImageElement<"u"&&s instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&s instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&s instanceof ImageBitmap?Rf.getDataURL(s):s.data?{data:Array.from(s.data),width:s.width,height:s.height,type:s.data.constructor.name}:(It("Texture: Unable to serialize Texture."),{})}let Lf=0;const to=new P;class qe extends Ls{constructor(t=qe.DEFAULT_IMAGE,e=qe.DEFAULT_MAPPING,n=jn,i=jn,r=ke,a=pi,o=Tn,l=rn,c=qe.DEFAULT_ANISOTROPY,h=hi){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:Lf++}),this.uuid=Gi(),this.name="",this.source=new cc(t),this.mipmaps=[],this.mapping=e,this.channel=0,this.wrapS=n,this.wrapT=i,this.magFilter=r,this.minFilter=a,this.anisotropy=c,this.format=o,this.internalFormat=null,this.type=l,this.offset=new gt(0,0),this.repeat=new gt(1,1),this.center=new gt(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Ft,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(t&&t.depth&&t.depth>1),this.pmremVersion=0}get width(){return this.source.getSize(to).x}get height(){return this.source.getSize(to).y}get depth(){return this.source.getSize(to).z}get image(){return this.source.data}set image(t=null){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.renderTarget=t.renderTarget,this.isRenderTargetTexture=t.isRenderTargetTexture,this.isArrayTexture=t.isArrayTexture,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}setValues(t){for(const e in t){const n=t[e];if(n===void 0){It(`Texture.setValues(): parameter '${e}' has value of undefined.`);continue}const i=this[e];if(i===void 0){It(`Texture.setValues(): property '${e}' does not exist.`);continue}i&&n&&i.isVector2&&n.isVector2||i&&n&&i.isVector3&&n.isVector3||i&&n&&i.isMatrix3&&n.isMatrix3?i.copy(n):this[e]=n}}toJSON(t){const e=t===void 0||typeof t=="string";if(!e&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];const n={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),e||(t.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==Tu)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case Pa:t.x=t.x-Math.floor(t.x);break;case jn:t.x=t.x<0?0:1;break;case il:Math.abs(Math.floor(t.x)%2)===1?t.x=Math.ceil(t.x)-t.x:t.x=t.x-Math.floor(t.x);break}if(t.y<0||t.y>1)switch(this.wrapT){case Pa:t.y=t.y-Math.floor(t.y);break;case jn:t.y=t.y<0?0:1;break;case il:Math.abs(Math.floor(t.y)%2)===1?t.y=Math.ceil(t.y)-t.y:t.y=t.y-Math.floor(t.y);break}return this.flipY&&(t.y=1-t.y),t}set needsUpdate(t){t===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(t){t===!0&&this.pmremVersion++}}qe.DEFAULT_IMAGE=null;qe.DEFAULT_MAPPING=Tu;qe.DEFAULT_ANISOTROPY=1;class be{constructor(t=0,e=0,n=0,i=1){be.prototype.isVector4=!0,this.x=t,this.y=e,this.z=n,this.w=i}get width(){return this.z}set width(t){this.z=t}get height(){return this.w}set height(t){this.w=t}set(t,e,n,i){return this.x=t,this.y=e,this.z=n,this.w=i,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this.w=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setW(t){return this.w=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;case 3:this.w=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this.w=t.w!==void 0?t.w:1,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this.w+=t.w,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this.w+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this.w=t.w+e.w,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this.w+=t.w*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this.w-=t.w,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this.w-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this.w=t.w-e.w,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this.w*=t.w,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this.w*=t,this}applyMatrix4(t){const e=this.x,n=this.y,i=this.z,r=this.w,a=t.elements;return this.x=a[0]*e+a[4]*n+a[8]*i+a[12]*r,this.y=a[1]*e+a[5]*n+a[9]*i+a[13]*r,this.z=a[2]*e+a[6]*n+a[10]*i+a[14]*r,this.w=a[3]*e+a[7]*n+a[11]*i+a[15]*r,this}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this.w/=t.w,this}divideScalar(t){return this.multiplyScalar(1/t)}setAxisAngleFromQuaternion(t){this.w=2*Math.acos(t.w);const e=Math.sqrt(1-t.w*t.w);return e<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=t.x/e,this.y=t.y/e,this.z=t.z/e),this}setAxisAngleFromRotationMatrix(t){let e,n,i,r;const l=t.elements,c=l[0],h=l[4],u=l[8],d=l[1],f=l[5],p=l[9],x=l[2],g=l[6],m=l[10];if(Math.abs(h-d)<.01&&Math.abs(u-x)<.01&&Math.abs(p-g)<.01){if(Math.abs(h+d)<.1&&Math.abs(u+x)<.1&&Math.abs(p+g)<.1&&Math.abs(c+f+m-3)<.1)return this.set(1,0,0,0),this;e=Math.PI;const S=(c+1)/2,y=(f+1)/2,w=(m+1)/2,T=(h+d)/4,C=(u+x)/4,D=(p+g)/4;return S>y&&S>w?S<.01?(n=0,i=.707106781,r=.707106781):(n=Math.sqrt(S),i=T/n,r=C/n):y>w?y<.01?(n=.707106781,i=0,r=.707106781):(i=Math.sqrt(y),n=T/i,r=D/i):w<.01?(n=.707106781,i=.707106781,r=0):(r=Math.sqrt(w),n=C/r,i=D/r),this.set(n,i,r,e),this}let M=Math.sqrt((g-p)*(g-p)+(u-x)*(u-x)+(d-h)*(d-h));return Math.abs(M)<.001&&(M=1),this.x=(g-p)/M,this.y=(u-x)/M,this.z=(d-h)/M,this.w=Math.acos((c+f+m-1)/2),this}setFromMatrixPosition(t){const e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this.w=e[15],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this.w=Math.min(this.w,t.w),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this.w=Math.max(this.w,t.w),this}clamp(t,e){return this.x=Ht(this.x,t.x,e.x),this.y=Ht(this.y,t.y,e.y),this.z=Ht(this.z,t.z,e.z),this.w=Ht(this.w,t.w,e.w),this}clampScalar(t,e){return this.x=Ht(this.x,t,e),this.y=Ht(this.y,t,e),this.z=Ht(this.z,t,e),this.w=Ht(this.w,t,e),this}clampLength(t,e){const n=this.length();return this.divideScalar(n||1).multiplyScalar(Ht(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z+this.w*t.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this.w+=(t.w-this.w)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this.w=t.w+(e.w-t.w)*n,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z&&t.w===this.w}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this.w=t[e+3],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t[e+3]=this.w,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this.w=t.getW(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}}class If extends Ls{constructor(t=1,e=1,n={}){super(),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:ke,depthBuffer:!0,stencilBuffer:!1,resolveDepthBuffer:!0,resolveStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1},n),this.isRenderTarget=!0,this.width=t,this.height=e,this.depth=n.depth,this.scissor=new be(0,0,t,e),this.scissorTest=!1,this.viewport=new be(0,0,t,e);const i={width:t,height:e,depth:n.depth},r=new qe(i);this.textures=[];const a=n.count;for(let o=0;o<a;o++)this.textures[o]=r.clone(),this.textures[o].isRenderTargetTexture=!0,this.textures[o].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview}_setTextureOptions(t={}){const e={minFilter:ke,generateMipmaps:!1,flipY:!1,internalFormat:null};t.mapping!==void 0&&(e.mapping=t.mapping),t.wrapS!==void 0&&(e.wrapS=t.wrapS),t.wrapT!==void 0&&(e.wrapT=t.wrapT),t.wrapR!==void 0&&(e.wrapR=t.wrapR),t.magFilter!==void 0&&(e.magFilter=t.magFilter),t.minFilter!==void 0&&(e.minFilter=t.minFilter),t.format!==void 0&&(e.format=t.format),t.type!==void 0&&(e.type=t.type),t.anisotropy!==void 0&&(e.anisotropy=t.anisotropy),t.colorSpace!==void 0&&(e.colorSpace=t.colorSpace),t.flipY!==void 0&&(e.flipY=t.flipY),t.generateMipmaps!==void 0&&(e.generateMipmaps=t.generateMipmaps),t.internalFormat!==void 0&&(e.internalFormat=t.internalFormat);for(let n=0;n<this.textures.length;n++)this.textures[n].setValues(e)}get texture(){return this.textures[0]}set texture(t){this.textures[0]=t}set depthTexture(t){this._depthTexture!==null&&(this._depthTexture.renderTarget=null),t!==null&&(t.renderTarget=this),this._depthTexture=t}get depthTexture(){return this._depthTexture}setSize(t,e,n=1){if(this.width!==t||this.height!==e||this.depth!==n){this.width=t,this.height=e,this.depth=n;for(let i=0,r=this.textures.length;i<r;i++)this.textures[i].image.width=t,this.textures[i].image.height=e,this.textures[i].image.depth=n,this.textures[i].isData3DTexture!==!0&&(this.textures[i].isArrayTexture=this.textures[i].image.depth>1);this.dispose()}this.viewport.set(0,0,t,e),this.scissor.set(0,0,t,e)}clone(){return new this.constructor().copy(this)}copy(t){this.width=t.width,this.height=t.height,this.depth=t.depth,this.scissor.copy(t.scissor),this.scissorTest=t.scissorTest,this.viewport.copy(t.viewport),this.textures.length=0;for(let e=0,n=t.textures.length;e<n;e++){this.textures[e]=t.textures[e].clone(),this.textures[e].isRenderTargetTexture=!0,this.textures[e].renderTarget=this;const i=Object.assign({},t.textures[e].image);this.textures[e].source=new cc(i)}return this.depthBuffer=t.depthBuffer,this.stencilBuffer=t.stencilBuffer,this.resolveDepthBuffer=t.resolveDepthBuffer,this.resolveStencilBuffer=t.resolveStencilBuffer,t.depthTexture!==null&&(this.depthTexture=t.depthTexture.clone()),this.samples=t.samples,this}dispose(){this.dispatchEvent({type:"dispose"})}}class kn extends If{constructor(t=1,e=1,n={}){super(t,e,n),this.isWebGLRenderTarget=!0}}class Nu extends qe{constructor(t=null,e=1,n=1,i=1){super(null),this.isDataArrayTexture=!0,this.image={data:t,width:e,height:n,depth:i},this.magFilter=Fe,this.minFilter=Fe,this.wrapR=jn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}addLayerUpdate(t){this.layerUpdates.add(t)}clearLayerUpdates(){this.layerUpdates.clear()}}class Df extends qe{constructor(t=null,e=1,n=1,i=1){super(null),this.isData3DTexture=!0,this.image={data:t,width:e,height:n,depth:i},this.magFilter=Fe,this.minFilter=Fe,this.wrapR=jn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}class Vi{constructor(t=new P(1/0,1/0,1/0),e=new P(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromArray(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e+=3)this.expandByPoint(vn.fromArray(t,e));return this}setFromBufferAttribute(t){this.makeEmpty();for(let e=0,n=t.count;e<n;e++)this.expandByPoint(vn.fromBufferAttribute(t,e));return this}setFromPoints(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){const n=vn.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(n),this.max.copy(t).add(n),this}setFromObject(t,e=!1){return this.makeEmpty(),this.expandByObject(t,e)}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(t){return this.isEmpty()?t.set(0,0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}expandByObject(t,e=!1){t.updateWorldMatrix(!1,!1);const n=t.geometry;if(n!==void 0){const r=n.getAttribute("position");if(e===!0&&r!==void 0&&t.isInstancedMesh!==!0)for(let a=0,o=r.count;a<o;a++)t.isMesh===!0?t.getVertexPosition(a,vn):vn.fromBufferAttribute(r,a),vn.applyMatrix4(t.matrixWorld),this.expandByPoint(vn);else t.boundingBox!==void 0?(t.boundingBox===null&&t.computeBoundingBox(),Nr.copy(t.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),Nr.copy(n.boundingBox)),Nr.applyMatrix4(t.matrixWorld),this.union(Nr)}const i=t.children;for(let r=0,a=i.length;r<a;r++)this.expandByObject(i[r],e);return this}containsPoint(t){return t.x>=this.min.x&&t.x<=this.max.x&&t.y>=this.min.y&&t.y<=this.max.y&&t.z>=this.min.z&&t.z<=this.max.z}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y&&this.min.z<=t.min.z&&t.max.z<=this.max.z}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y),(t.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(t){return t.max.x>=this.min.x&&t.min.x<=this.max.x&&t.max.y>=this.min.y&&t.min.y<=this.max.y&&t.max.z>=this.min.z&&t.min.z<=this.max.z}intersectsSphere(t){return this.clampPoint(t.center,vn),vn.distanceToSquared(t.center)<=t.radius*t.radius}intersectsPlane(t){let e,n;return t.normal.x>0?(e=t.normal.x*this.min.x,n=t.normal.x*this.max.x):(e=t.normal.x*this.max.x,n=t.normal.x*this.min.x),t.normal.y>0?(e+=t.normal.y*this.min.y,n+=t.normal.y*this.max.y):(e+=t.normal.y*this.max.y,n+=t.normal.y*this.min.y),t.normal.z>0?(e+=t.normal.z*this.min.z,n+=t.normal.z*this.max.z):(e+=t.normal.z*this.max.z,n+=t.normal.z*this.min.z),e<=-t.constant&&n>=-t.constant}intersectsTriangle(t){if(this.isEmpty())return!1;this.getCenter(Ns),Fr.subVectors(this.max,Ns),$i.subVectors(t.a,Ns),Ki.subVectors(t.b,Ns),Zi.subVectors(t.c,Ns),ii.subVectors(Ki,$i),si.subVectors(Zi,Ki),Si.subVectors($i,Zi);let e=[0,-ii.z,ii.y,0,-si.z,si.y,0,-Si.z,Si.y,ii.z,0,-ii.x,si.z,0,-si.x,Si.z,0,-Si.x,-ii.y,ii.x,0,-si.y,si.x,0,-Si.y,Si.x,0];return!eo(e,$i,Ki,Zi,Fr)||(e=[1,0,0,0,1,0,0,0,1],!eo(e,$i,Ki,Zi,Fr))?!1:(kr.crossVectors(ii,si),e=[kr.x,kr.y,kr.z],eo(e,$i,Ki,Zi,Fr))}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,vn).distanceTo(t)}getBoundingSphere(t){return this.isEmpty()?t.makeEmpty():(this.getCenter(t.center),t.radius=this.getSize(vn).length()*.5),t}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}applyMatrix4(t){return this.isEmpty()?this:(Hn[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(t),Hn[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(t),Hn[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(t),Hn[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(t),Hn[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(t),Hn[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(t),Hn[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(t),Hn[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(t),this.setFromPoints(Hn),this)}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(t){return this.min.fromArray(t.min),this.max.fromArray(t.max),this}}const Hn=[new P,new P,new P,new P,new P,new P,new P,new P],vn=new P,Nr=new Vi,$i=new P,Ki=new P,Zi=new P,ii=new P,si=new P,Si=new P,Ns=new P,Fr=new P,kr=new P,bi=new P;function eo(s,t,e,n,i){for(let r=0,a=s.length-3;r<=a;r+=3){bi.fromArray(s,r);const o=i.x*Math.abs(bi.x)+i.y*Math.abs(bi.y)+i.z*Math.abs(bi.z),l=t.dot(bi),c=e.dot(bi),h=n.dot(bi);if(Math.max(-Math.max(l,c,h),Math.min(l,c,h))>o)return!1}return!0}const Uf=new Vi,Fs=new P,no=new P;class Hi{constructor(t=new P,e=-1){this.isSphere=!0,this.center=t,this.radius=e}set(t,e){return this.center.copy(t),this.radius=e,this}setFromPoints(t,e){const n=this.center;e!==void 0?n.copy(e):Uf.setFromPoints(t).getCenter(n);let i=0;for(let r=0,a=t.length;r<a;r++)i=Math.max(i,n.distanceToSquared(t[r]));return this.radius=Math.sqrt(i),this}copy(t){return this.center.copy(t.center),this.radius=t.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(t){return t.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(t){return t.distanceTo(this.center)-this.radius}intersectsSphere(t){const e=this.radius+t.radius;return t.center.distanceToSquared(this.center)<=e*e}intersectsBox(t){return t.intersectsSphere(this)}intersectsPlane(t){return Math.abs(t.distanceToPoint(this.center))<=this.radius}clampPoint(t,e){const n=this.center.distanceToSquared(t);return e.copy(t),n>this.radius*this.radius&&(e.sub(this.center).normalize(),e.multiplyScalar(this.radius).add(this.center)),e}getBoundingBox(t){return this.isEmpty()?(t.makeEmpty(),t):(t.set(this.center,this.center),t.expandByScalar(this.radius),t)}applyMatrix4(t){return this.center.applyMatrix4(t),this.radius=this.radius*t.getMaxScaleOnAxis(),this}translate(t){return this.center.add(t),this}expandByPoint(t){if(this.isEmpty())return this.center.copy(t),this.radius=0,this;Fs.subVectors(t,this.center);const e=Fs.lengthSq();if(e>this.radius*this.radius){const n=Math.sqrt(e),i=(n-this.radius)*.5;this.center.addScaledVector(Fs,i/n),this.radius+=i}return this}union(t){return t.isEmpty()?this:this.isEmpty()?(this.copy(t),this):(this.center.equals(t.center)===!0?this.radius=Math.max(this.radius,t.radius):(no.subVectors(t.center,this.center).setLength(t.radius),this.expandByPoint(Fs.copy(t.center).add(no)),this.expandByPoint(Fs.copy(t.center).sub(no))),this)}equals(t){return t.center.equals(this.center)&&t.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(t){return this.radius=t.radius,this.center.fromArray(t.center),this}}const Wn=new P,io=new P,Or=new P,ri=new P,so=new P,Br=new P,ro=new P;class Va{constructor(t=new P,e=new P(0,0,-1)){this.origin=t,this.direction=e}set(t,e){return this.origin.copy(t),this.direction.copy(e),this}copy(t){return this.origin.copy(t.origin),this.direction.copy(t.direction),this}at(t,e){return e.copy(this.origin).addScaledVector(this.direction,t)}lookAt(t){return this.direction.copy(t).sub(this.origin).normalize(),this}recast(t){return this.origin.copy(this.at(t,Wn)),this}closestPointToPoint(t,e){e.subVectors(t,this.origin);const n=e.dot(this.direction);return n<0?e.copy(this.origin):e.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(t){return Math.sqrt(this.distanceSqToPoint(t))}distanceSqToPoint(t){const e=Wn.subVectors(t,this.origin).dot(this.direction);return e<0?this.origin.distanceToSquared(t):(Wn.copy(this.origin).addScaledVector(this.direction,e),Wn.distanceToSquared(t))}distanceSqToSegment(t,e,n,i){io.copy(t).add(e).multiplyScalar(.5),Or.copy(e).sub(t).normalize(),ri.copy(this.origin).sub(io);const r=t.distanceTo(e)*.5,a=-this.direction.dot(Or),o=ri.dot(this.direction),l=-ri.dot(Or),c=ri.lengthSq(),h=Math.abs(1-a*a);let u,d,f,p;if(h>0)if(u=a*l-o,d=a*o-l,p=r*h,u>=0)if(d>=-p)if(d<=p){const x=1/h;u*=x,d*=x,f=u*(u+a*d+2*o)+d*(a*u+d+2*l)+c}else d=r,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*l)+c;else d=-r,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*l)+c;else d<=-p?(u=Math.max(0,-(-a*r+o)),d=u>0?-r:Math.min(Math.max(-r,-l),r),f=-u*u+d*(d+2*l)+c):d<=p?(u=0,d=Math.min(Math.max(-r,-l),r),f=d*(d+2*l)+c):(u=Math.max(0,-(a*r+o)),d=u>0?r:Math.min(Math.max(-r,-l),r),f=-u*u+d*(d+2*l)+c);else d=a>0?-r:r,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*l)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,u),i&&i.copy(io).addScaledVector(Or,d),f}intersectSphere(t,e){Wn.subVectors(t.center,this.origin);const n=Wn.dot(this.direction),i=Wn.dot(Wn)-n*n,r=t.radius*t.radius;if(i>r)return null;const a=Math.sqrt(r-i),o=n-a,l=n+a;return l<0?null:o<0?this.at(l,e):this.at(o,e)}intersectsSphere(t){return t.radius<0?!1:this.distanceSqToPoint(t.center)<=t.radius*t.radius}distanceToPlane(t){const e=t.normal.dot(this.direction);if(e===0)return t.distanceToPoint(this.origin)===0?0:null;const n=-(this.origin.dot(t.normal)+t.constant)/e;return n>=0?n:null}intersectPlane(t,e){const n=this.distanceToPlane(t);return n===null?null:this.at(n,e)}intersectsPlane(t){const e=t.distanceToPoint(this.origin);return e===0||t.normal.dot(this.direction)*e<0}intersectBox(t,e){let n,i,r,a,o,l;const c=1/this.direction.x,h=1/this.direction.y,u=1/this.direction.z,d=this.origin;return c>=0?(n=(t.min.x-d.x)*c,i=(t.max.x-d.x)*c):(n=(t.max.x-d.x)*c,i=(t.min.x-d.x)*c),h>=0?(r=(t.min.y-d.y)*h,a=(t.max.y-d.y)*h):(r=(t.max.y-d.y)*h,a=(t.min.y-d.y)*h),n>a||r>i||((r>n||isNaN(n))&&(n=r),(a<i||isNaN(i))&&(i=a),u>=0?(o=(t.min.z-d.z)*u,l=(t.max.z-d.z)*u):(o=(t.max.z-d.z)*u,l=(t.min.z-d.z)*u),n>l||o>i)||((o>n||n!==n)&&(n=o),(l<i||i!==i)&&(i=l),i<0)?null:this.at(n>=0?n:i,e)}intersectsBox(t){return this.intersectBox(t,Wn)!==null}intersectTriangle(t,e,n,i,r){so.subVectors(e,t),Br.subVectors(n,t),ro.crossVectors(so,Br);let a=this.direction.dot(ro),o;if(a>0){if(i)return null;o=1}else if(a<0)o=-1,a=-a;else return null;ri.subVectors(this.origin,t);const l=o*this.direction.dot(Br.crossVectors(ri,Br));if(l<0)return null;const c=o*this.direction.dot(so.cross(ri));if(c<0||l+c>a)return null;const h=-o*ri.dot(ro);return h<0?null:this.at(h/a,r)}applyMatrix4(t){return this.origin.applyMatrix4(t),this.direction.transformDirection(t),this}equals(t){return t.origin.equals(this.origin)&&t.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}}class Jt{constructor(t,e,n,i,r,a,o,l,c,h,u,d,f,p,x,g){Jt.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,e,n,i,r,a,o,l,c,h,u,d,f,p,x,g)}set(t,e,n,i,r,a,o,l,c,h,u,d,f,p,x,g){const m=this.elements;return m[0]=t,m[4]=e,m[8]=n,m[12]=i,m[1]=r,m[5]=a,m[9]=o,m[13]=l,m[2]=c,m[6]=h,m[10]=u,m[14]=d,m[3]=f,m[7]=p,m[11]=x,m[15]=g,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new Jt().fromArray(this.elements)}copy(t){const e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],e[9]=n[9],e[10]=n[10],e[11]=n[11],e[12]=n[12],e[13]=n[13],e[14]=n[14],e[15]=n[15],this}copyPosition(t){const e=this.elements,n=t.elements;return e[12]=n[12],e[13]=n[13],e[14]=n[14],this}setFromMatrix3(t){const e=t.elements;return this.set(e[0],e[3],e[6],0,e[1],e[4],e[7],0,e[2],e[5],e[8],0,0,0,0,1),this}extractBasis(t,e,n){return this.determinant()===0?(t.set(1,0,0),e.set(0,1,0),n.set(0,0,1),this):(t.setFromMatrixColumn(this,0),e.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this)}makeBasis(t,e,n){return this.set(t.x,e.x,n.x,0,t.y,e.y,n.y,0,t.z,e.z,n.z,0,0,0,0,1),this}extractRotation(t){if(t.determinant()===0)return this.identity();const e=this.elements,n=t.elements,i=1/Ji.setFromMatrixColumn(t,0).length(),r=1/Ji.setFromMatrixColumn(t,1).length(),a=1/Ji.setFromMatrixColumn(t,2).length();return e[0]=n[0]*i,e[1]=n[1]*i,e[2]=n[2]*i,e[3]=0,e[4]=n[4]*r,e[5]=n[5]*r,e[6]=n[6]*r,e[7]=0,e[8]=n[8]*a,e[9]=n[9]*a,e[10]=n[10]*a,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromEuler(t){const e=this.elements,n=t.x,i=t.y,r=t.z,a=Math.cos(n),o=Math.sin(n),l=Math.cos(i),c=Math.sin(i),h=Math.cos(r),u=Math.sin(r);if(t.order==="XYZ"){const d=a*h,f=a*u,p=o*h,x=o*u;e[0]=l*h,e[4]=-l*u,e[8]=c,e[1]=f+p*c,e[5]=d-x*c,e[9]=-o*l,e[2]=x-d*c,e[6]=p+f*c,e[10]=a*l}else if(t.order==="YXZ"){const d=l*h,f=l*u,p=c*h,x=c*u;e[0]=d+x*o,e[4]=p*o-f,e[8]=a*c,e[1]=a*u,e[5]=a*h,e[9]=-o,e[2]=f*o-p,e[6]=x+d*o,e[10]=a*l}else if(t.order==="ZXY"){const d=l*h,f=l*u,p=c*h,x=c*u;e[0]=d-x*o,e[4]=-a*u,e[8]=p+f*o,e[1]=f+p*o,e[5]=a*h,e[9]=x-d*o,e[2]=-a*c,e[6]=o,e[10]=a*l}else if(t.order==="ZYX"){const d=a*h,f=a*u,p=o*h,x=o*u;e[0]=l*h,e[4]=p*c-f,e[8]=d*c+x,e[1]=l*u,e[5]=x*c+d,e[9]=f*c-p,e[2]=-c,e[6]=o*l,e[10]=a*l}else if(t.order==="YZX"){const d=a*l,f=a*c,p=o*l,x=o*c;e[0]=l*h,e[4]=x-d*u,e[8]=p*u+f,e[1]=u,e[5]=a*h,e[9]=-o*h,e[2]=-c*h,e[6]=f*u+p,e[10]=d-x*u}else if(t.order==="XZY"){const d=a*l,f=a*c,p=o*l,x=o*c;e[0]=l*h,e[4]=-u,e[8]=c*h,e[1]=d*u+x,e[5]=a*h,e[9]=f*u-p,e[2]=p*u-f,e[6]=o*h,e[10]=x*u+d}return e[3]=0,e[7]=0,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromQuaternion(t){return this.compose(Nf,t,Ff)}lookAt(t,e,n){const i=this.elements;return en.subVectors(t,e),en.lengthSq()===0&&(en.z=1),en.normalize(),ai.crossVectors(n,en),ai.lengthSq()===0&&(Math.abs(n.z)===1?en.x+=1e-4:en.z+=1e-4,en.normalize(),ai.crossVectors(n,en)),ai.normalize(),zr.crossVectors(en,ai),i[0]=ai.x,i[4]=zr.x,i[8]=en.x,i[1]=ai.y,i[5]=zr.y,i[9]=en.y,i[2]=ai.z,i[6]=zr.z,i[10]=en.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){const n=t.elements,i=e.elements,r=this.elements,a=n[0],o=n[4],l=n[8],c=n[12],h=n[1],u=n[5],d=n[9],f=n[13],p=n[2],x=n[6],g=n[10],m=n[14],M=n[3],S=n[7],y=n[11],w=n[15],T=i[0],C=i[4],D=i[8],_=i[12],b=i[1],L=i[5],F=i[9],O=i[13],V=i[2],q=i[6],G=i[10],W=i[14],K=i[3],ut=i[7],at=i[11],ft=i[15];return r[0]=a*T+o*b+l*V+c*K,r[4]=a*C+o*L+l*q+c*ut,r[8]=a*D+o*F+l*G+c*at,r[12]=a*_+o*O+l*W+c*ft,r[1]=h*T+u*b+d*V+f*K,r[5]=h*C+u*L+d*q+f*ut,r[9]=h*D+u*F+d*G+f*at,r[13]=h*_+u*O+d*W+f*ft,r[2]=p*T+x*b+g*V+m*K,r[6]=p*C+x*L+g*q+m*ut,r[10]=p*D+x*F+g*G+m*at,r[14]=p*_+x*O+g*W+m*ft,r[3]=M*T+S*b+y*V+w*K,r[7]=M*C+S*L+y*q+w*ut,r[11]=M*D+S*F+y*G+w*at,r[15]=M*_+S*O+y*W+w*ft,this}multiplyScalar(t){const e=this.elements;return e[0]*=t,e[4]*=t,e[8]*=t,e[12]*=t,e[1]*=t,e[5]*=t,e[9]*=t,e[13]*=t,e[2]*=t,e[6]*=t,e[10]*=t,e[14]*=t,e[3]*=t,e[7]*=t,e[11]*=t,e[15]*=t,this}determinant(){const t=this.elements,e=t[0],n=t[4],i=t[8],r=t[12],a=t[1],o=t[5],l=t[9],c=t[13],h=t[2],u=t[6],d=t[10],f=t[14],p=t[3],x=t[7],g=t[11],m=t[15],M=l*f-c*d,S=o*f-c*u,y=o*d-l*u,w=a*f-c*h,T=a*d-l*h,C=a*u-o*h;return e*(x*M-g*S+m*y)-n*(p*M-g*w+m*T)+i*(p*S-x*w+m*C)-r*(p*y-x*T+g*C)}transpose(){const t=this.elements;let e;return e=t[1],t[1]=t[4],t[4]=e,e=t[2],t[2]=t[8],t[8]=e,e=t[6],t[6]=t[9],t[9]=e,e=t[3],t[3]=t[12],t[12]=e,e=t[7],t[7]=t[13],t[13]=e,e=t[11],t[11]=t[14],t[14]=e,this}setPosition(t,e,n){const i=this.elements;return t.isVector3?(i[12]=t.x,i[13]=t.y,i[14]=t.z):(i[12]=t,i[13]=e,i[14]=n),this}invert(){const t=this.elements,e=t[0],n=t[1],i=t[2],r=t[3],a=t[4],o=t[5],l=t[6],c=t[7],h=t[8],u=t[9],d=t[10],f=t[11],p=t[12],x=t[13],g=t[14],m=t[15],M=u*g*c-x*d*c+x*l*f-o*g*f-u*l*m+o*d*m,S=p*d*c-h*g*c-p*l*f+a*g*f+h*l*m-a*d*m,y=h*x*c-p*u*c+p*o*f-a*x*f-h*o*m+a*u*m,w=p*u*l-h*x*l-p*o*d+a*x*d+h*o*g-a*u*g,T=e*M+n*S+i*y+r*w;if(T===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);const C=1/T;return t[0]=M*C,t[1]=(x*d*r-u*g*r-x*i*f+n*g*f+u*i*m-n*d*m)*C,t[2]=(o*g*r-x*l*r+x*i*c-n*g*c-o*i*m+n*l*m)*C,t[3]=(u*l*r-o*d*r-u*i*c+n*d*c+o*i*f-n*l*f)*C,t[4]=S*C,t[5]=(h*g*r-p*d*r+p*i*f-e*g*f-h*i*m+e*d*m)*C,t[6]=(p*l*r-a*g*r-p*i*c+e*g*c+a*i*m-e*l*m)*C,t[7]=(a*d*r-h*l*r+h*i*c-e*d*c-a*i*f+e*l*f)*C,t[8]=y*C,t[9]=(p*u*r-h*x*r-p*n*f+e*x*f+h*n*m-e*u*m)*C,t[10]=(a*x*r-p*o*r+p*n*c-e*x*c-a*n*m+e*o*m)*C,t[11]=(h*o*r-a*u*r-h*n*c+e*u*c+a*n*f-e*o*f)*C,t[12]=w*C,t[13]=(h*x*i-p*u*i+p*n*d-e*x*d-h*n*g+e*u*g)*C,t[14]=(p*o*i-a*x*i-p*n*l+e*x*l+a*n*g-e*o*g)*C,t[15]=(a*u*i-h*o*i+h*n*l-e*u*l-a*n*d+e*o*d)*C,this}scale(t){const e=this.elements,n=t.x,i=t.y,r=t.z;return e[0]*=n,e[4]*=i,e[8]*=r,e[1]*=n,e[5]*=i,e[9]*=r,e[2]*=n,e[6]*=i,e[10]*=r,e[3]*=n,e[7]*=i,e[11]*=r,this}getMaxScaleOnAxis(){const t=this.elements,e=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],n=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],i=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(e,n,i))}makeTranslation(t,e,n){return t.isVector3?this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1):this.set(1,0,0,t,0,1,0,e,0,0,1,n,0,0,0,1),this}makeRotationX(t){const e=Math.cos(t),n=Math.sin(t);return this.set(1,0,0,0,0,e,-n,0,0,n,e,0,0,0,0,1),this}makeRotationY(t){const e=Math.cos(t),n=Math.sin(t);return this.set(e,0,n,0,0,1,0,0,-n,0,e,0,0,0,0,1),this}makeRotationZ(t){const e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,0,n,e,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,e){const n=Math.cos(e),i=Math.sin(e),r=1-n,a=t.x,o=t.y,l=t.z,c=r*a,h=r*o;return this.set(c*a+n,c*o-i*l,c*l+i*o,0,c*o+i*l,h*o+n,h*l-i*a,0,c*l-i*o,h*l+i*a,r*l*l+n,0,0,0,0,1),this}makeScale(t,e,n){return this.set(t,0,0,0,0,e,0,0,0,0,n,0,0,0,0,1),this}makeShear(t,e,n,i,r,a){return this.set(1,n,r,0,t,1,a,0,e,i,1,0,0,0,0,1),this}compose(t,e,n){const i=this.elements,r=e._x,a=e._y,o=e._z,l=e._w,c=r+r,h=a+a,u=o+o,d=r*c,f=r*h,p=r*u,x=a*h,g=a*u,m=o*u,M=l*c,S=l*h,y=l*u,w=n.x,T=n.y,C=n.z;return i[0]=(1-(x+m))*w,i[1]=(f+y)*w,i[2]=(p-S)*w,i[3]=0,i[4]=(f-y)*T,i[5]=(1-(d+m))*T,i[6]=(g+M)*T,i[7]=0,i[8]=(p+S)*C,i[9]=(g-M)*C,i[10]=(1-(d+x))*C,i[11]=0,i[12]=t.x,i[13]=t.y,i[14]=t.z,i[15]=1,this}decompose(t,e,n){const i=this.elements;if(t.x=i[12],t.y=i[13],t.z=i[14],this.determinant()===0)return n.set(1,1,1),e.identity(),this;let r=Ji.set(i[0],i[1],i[2]).length();const a=Ji.set(i[4],i[5],i[6]).length(),o=Ji.set(i[8],i[9],i[10]).length();this.determinant()<0&&(r=-r),_n.copy(this);const c=1/r,h=1/a,u=1/o;return _n.elements[0]*=c,_n.elements[1]*=c,_n.elements[2]*=c,_n.elements[4]*=h,_n.elements[5]*=h,_n.elements[6]*=h,_n.elements[8]*=u,_n.elements[9]*=u,_n.elements[10]*=u,e.setFromRotationMatrix(_n),n.x=r,n.y=a,n.z=o,this}makePerspective(t,e,n,i,r,a,o=Un,l=!1){const c=this.elements,h=2*r/(e-t),u=2*r/(n-i),d=(e+t)/(e-t),f=(n+i)/(n-i);let p,x;if(l)p=r/(a-r),x=a*r/(a-r);else if(o===Un)p=-(a+r)/(a-r),x=-2*a*r/(a-r);else if(o===Ia)p=-a/(a-r),x=-a*r/(a-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return c[0]=h,c[4]=0,c[8]=d,c[12]=0,c[1]=0,c[5]=u,c[9]=f,c[13]=0,c[2]=0,c[6]=0,c[10]=p,c[14]=x,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(t,e,n,i,r,a,o=Un,l=!1){const c=this.elements,h=2/(e-t),u=2/(n-i),d=-(e+t)/(e-t),f=-(n+i)/(n-i);let p,x;if(l)p=1/(a-r),x=a/(a-r);else if(o===Un)p=-2/(a-r),x=-(a+r)/(a-r);else if(o===Ia)p=-1/(a-r),x=-r/(a-r);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return c[0]=h,c[4]=0,c[8]=0,c[12]=d,c[1]=0,c[5]=u,c[9]=0,c[13]=f,c[2]=0,c[6]=0,c[10]=p,c[14]=x,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(t){const e=this.elements,n=t.elements;for(let i=0;i<16;i++)if(e[i]!==n[i])return!1;return!0}fromArray(t,e=0){for(let n=0;n<16;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){const n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t[e+9]=n[9],t[e+10]=n[10],t[e+11]=n[11],t[e+12]=n[12],t[e+13]=n[13],t[e+14]=n[14],t[e+15]=n[15],t}}const Ji=new P,_n=new Jt,Nf=new P(0,0,0),Ff=new P(1,1,1),ai=new P,zr=new P,en=new P,Xc=new Jt,qc=new Oi;class Bn{constructor(t=0,e=0,n=0,i=Bn.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=e,this._z=n,this._order=i}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,e,n,i=this._order){return this._x=t,this._y=e,this._z=n,this._order=i,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,e=this._order,n=!0){const i=t.elements,r=i[0],a=i[4],o=i[8],l=i[1],c=i[5],h=i[9],u=i[2],d=i[6],f=i[10];switch(e){case"XYZ":this._y=Math.asin(Ht(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-h,f),this._z=Math.atan2(-a,r)):(this._x=Math.atan2(d,c),this._z=0);break;case"YXZ":this._x=Math.asin(-Ht(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(o,f),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-u,r),this._z=0);break;case"ZXY":this._x=Math.asin(Ht(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(-u,f),this._z=Math.atan2(-a,c)):(this._y=0,this._z=Math.atan2(l,r));break;case"ZYX":this._y=Math.asin(-Ht(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(d,f),this._z=Math.atan2(l,r)):(this._x=0,this._z=Math.atan2(-a,c));break;case"YZX":this._z=Math.asin(Ht(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-h,c),this._y=Math.atan2(-u,r)):(this._x=0,this._y=Math.atan2(o,f));break;case"XZY":this._z=Math.asin(-Ht(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(d,c),this._y=Math.atan2(o,r)):(this._x=Math.atan2(-h,f),this._y=0);break;default:It("Euler: .setFromRotationMatrix() encountered an unknown order: "+e)}return this._order=e,n===!0&&this._onChangeCallback(),this}setFromQuaternion(t,e,n){return Xc.makeRotationFromQuaternion(t),this.setFromRotationMatrix(Xc,e,n)}setFromVector3(t,e=this._order){return this.set(t.x,t.y,t.z,e)}reorder(t){return qc.setFromEuler(this),this.setFromQuaternion(qc,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){return this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0&&(this._order=t[3]),this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}}Bn.DEFAULT_ORDER="XYZ";class hc{constructor(){this.mask=1}set(t){this.mask=(1<<t|0)>>>0}enable(t){this.mask|=1<<t|0}enableAll(){this.mask=-1}toggle(t){this.mask^=1<<t|0}disable(t){this.mask&=~(1<<t|0)}disableAll(){this.mask=0}test(t){return(this.mask&t.mask)!==0}isEnabled(t){return(this.mask&(1<<t|0))!==0}}let kf=0;const Yc=new P,Qi=new Oi,Xn=new Jt,Gr=new P,ks=new P,Of=new P,Bf=new Oi,jc=new P(1,0,0),$c=new P(0,1,0),Kc=new P(0,0,1),Zc={type:"added"},zf={type:"removed"},ts={type:"childadded",child:null},ao={type:"childremoved",child:null};class ve extends Ls{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:kf++}),this.uuid=Gi(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=ve.DEFAULT_UP.clone();const t=new P,e=new Bn,n=new Oi,i=new P(1,1,1);function r(){n.setFromEuler(e,!1)}function a(){e.setFromQuaternion(n,void 0,!1)}e._onChange(r),n._onChange(a),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:e},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:i},modelViewMatrix:{value:new Jt},normalMatrix:{value:new Ft}}),this.matrix=new Jt,this.matrixWorld=new Jt,this.matrixAutoUpdate=ve.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=ve.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new hc,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,e){this.quaternion.setFromAxisAngle(t,e)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,e){return Qi.setFromAxisAngle(t,e),this.quaternion.multiply(Qi),this}rotateOnWorldAxis(t,e){return Qi.setFromAxisAngle(t,e),this.quaternion.premultiply(Qi),this}rotateX(t){return this.rotateOnAxis(jc,t)}rotateY(t){return this.rotateOnAxis($c,t)}rotateZ(t){return this.rotateOnAxis(Kc,t)}translateOnAxis(t,e){return Yc.copy(t).applyQuaternion(this.quaternion),this.position.add(Yc.multiplyScalar(e)),this}translateX(t){return this.translateOnAxis(jc,t)}translateY(t){return this.translateOnAxis($c,t)}translateZ(t){return this.translateOnAxis(Kc,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(Xn.copy(this.matrixWorld).invert())}lookAt(t,e,n){t.isVector3?Gr.copy(t):Gr.set(t,e,n);const i=this.parent;this.updateWorldMatrix(!0,!1),ks.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Xn.lookAt(ks,Gr,this.up):Xn.lookAt(Gr,ks,this.up),this.quaternion.setFromRotationMatrix(Xn),i&&(Xn.extractRotation(i.matrixWorld),Qi.setFromRotationMatrix(Xn),this.quaternion.premultiply(Qi.invert()))}add(t){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return t===this?(Yt("Object3D.add: object can't be added as a child of itself.",t),this):(t&&t.isObject3D?(t.removeFromParent(),t.parent=this,this.children.push(t),t.dispatchEvent(Zc),ts.child=t,this.dispatchEvent(ts),ts.child=null):Yt("Object3D.add: object not an instance of THREE.Object3D.",t),this)}remove(t){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}const e=this.children.indexOf(t);return e!==-1&&(t.parent=null,this.children.splice(e,1),t.dispatchEvent(zf),ao.child=t,this.dispatchEvent(ao),ao.child=null),this}removeFromParent(){const t=this.parent;return t!==null&&t.remove(this),this}clear(){return this.remove(...this.children)}attach(t){return this.updateWorldMatrix(!0,!1),Xn.copy(this.matrixWorld).invert(),t.parent!==null&&(t.parent.updateWorldMatrix(!0,!1),Xn.multiply(t.parent.matrixWorld)),t.applyMatrix4(Xn),t.removeFromParent(),t.parent=this,this.children.push(t),t.updateWorldMatrix(!1,!0),t.dispatchEvent(Zc),ts.child=t,this.dispatchEvent(ts),ts.child=null,this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,e){if(this[t]===e)return this;for(let n=0,i=this.children.length;n<i;n++){const a=this.children[n].getObjectByProperty(t,e);if(a!==void 0)return a}}getObjectsByProperty(t,e,n=[]){this[t]===e&&n.push(this);const i=this.children;for(let r=0,a=i.length;r<a;r++)i[r].getObjectsByProperty(t,e,n);return n}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(ks,t,Of),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(ks,Bf,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);const e=this.matrixWorld.elements;return t.set(e[8],e[9],e[10]).normalize()}raycast(){}traverse(t){t(this);const e=this.children;for(let n=0,i=e.length;n<i;n++)e[n].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);const e=this.children;for(let n=0,i=e.length;n<i;n++)e[n].traverseVisible(t)}traverseAncestors(t){const e=this.parent;e!==null&&(t(e),e.traverseAncestors(t))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,t=!0);const e=this.children;for(let n=0,i=e.length;n<i;n++)e[n].updateMatrixWorld(t)}updateWorldMatrix(t,e){const n=this.parent;if(t===!0&&n!==null&&n.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),e===!0){const i=this.children;for(let r=0,a=i.length;r<a;r++)i[r].updateWorldMatrix(!1,!0)}}toJSON(t){const e=t===void 0||typeof t=="string",n={};e&&(t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});const i={};i.uuid=this.uuid,i.type=this.type,this.name!==""&&(i.name=this.name),this.castShadow===!0&&(i.castShadow=!0),this.receiveShadow===!0&&(i.receiveShadow=!0),this.visible===!1&&(i.visible=!1),this.frustumCulled===!1&&(i.frustumCulled=!1),this.renderOrder!==0&&(i.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(i.userData=this.userData),i.layers=this.layers.mask,i.matrix=this.matrix.toArray(),i.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(i.matrixAutoUpdate=!1),this.isInstancedMesh&&(i.type="InstancedMesh",i.count=this.count,i.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(i.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(i.type="BatchedMesh",i.perObjectFrustumCulled=this.perObjectFrustumCulled,i.sortObjects=this.sortObjects,i.drawRanges=this._drawRanges,i.reservedRanges=this._reservedRanges,i.geometryInfo=this._geometryInfo.map(o=>({...o,boundingBox:o.boundingBox?o.boundingBox.toJSON():void 0,boundingSphere:o.boundingSphere?o.boundingSphere.toJSON():void 0})),i.instanceInfo=this._instanceInfo.map(o=>({...o})),i.availableInstanceIds=this._availableInstanceIds.slice(),i.availableGeometryIds=this._availableGeometryIds.slice(),i.nextIndexStart=this._nextIndexStart,i.nextVertexStart=this._nextVertexStart,i.geometryCount=this._geometryCount,i.maxInstanceCount=this._maxInstanceCount,i.maxVertexCount=this._maxVertexCount,i.maxIndexCount=this._maxIndexCount,i.geometryInitialized=this._geometryInitialized,i.matricesTexture=this._matricesTexture.toJSON(t),i.indirectTexture=this._indirectTexture.toJSON(t),this._colorsTexture!==null&&(i.colorsTexture=this._colorsTexture.toJSON(t)),this.boundingSphere!==null&&(i.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(i.boundingBox=this.boundingBox.toJSON()));function r(o,l){return o[l.uuid]===void 0&&(o[l.uuid]=l.toJSON(t)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?i.background=this.background.toJSON():this.background.isTexture&&(i.background=this.background.toJSON(t).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(i.environment=this.environment.toJSON(t).uuid);else if(this.isMesh||this.isLine||this.isPoints){i.geometry=r(t.geometries,this.geometry);const o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){const l=o.shapes;if(Array.isArray(l))for(let c=0,h=l.length;c<h;c++){const u=l[c];r(t.shapes,u)}else r(t.shapes,l)}}if(this.isSkinnedMesh&&(i.bindMode=this.bindMode,i.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(t.skeletons,this.skeleton),i.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){const o=[];for(let l=0,c=this.material.length;l<c;l++)o.push(r(t.materials,this.material[l]));i.material=o}else i.material=r(t.materials,this.material);if(this.children.length>0){i.children=[];for(let o=0;o<this.children.length;o++)i.children.push(this.children[o].toJSON(t).object)}if(this.animations.length>0){i.animations=[];for(let o=0;o<this.animations.length;o++){const l=this.animations[o];i.animations.push(r(t.animations,l))}}if(e){const o=a(t.geometries),l=a(t.materials),c=a(t.textures),h=a(t.images),u=a(t.shapes),d=a(t.skeletons),f=a(t.animations),p=a(t.nodes);o.length>0&&(n.geometries=o),l.length>0&&(n.materials=l),c.length>0&&(n.textures=c),h.length>0&&(n.images=h),u.length>0&&(n.shapes=u),d.length>0&&(n.skeletons=d),f.length>0&&(n.animations=f),p.length>0&&(n.nodes=p)}return n.object=i,n;function a(o){const l=[];for(const c in o){const h=o[c];delete h.metadata,l.push(h)}return l}}clone(t){return new this.constructor().copy(this,t)}copy(t,e=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),e===!0)for(let n=0;n<t.children.length;n++){const i=t.children[n];this.add(i.clone())}return this}}ve.DEFAULT_UP=new P(0,1,0);ve.DEFAULT_MATRIX_AUTO_UPDATE=!0;ve.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;const yn=new P,qn=new P,oo=new P,Yn=new P,es=new P,ns=new P,Jc=new P,lo=new P,co=new P,ho=new P,uo=new be,fo=new be,po=new be;class bn{constructor(t=new P,e=new P,n=new P){this.a=t,this.b=e,this.c=n}static getNormal(t,e,n,i){i.subVectors(n,e),yn.subVectors(t,e),i.cross(yn);const r=i.lengthSq();return r>0?i.multiplyScalar(1/Math.sqrt(r)):i.set(0,0,0)}static getBarycoord(t,e,n,i,r){yn.subVectors(i,e),qn.subVectors(n,e),oo.subVectors(t,e);const a=yn.dot(yn),o=yn.dot(qn),l=yn.dot(oo),c=qn.dot(qn),h=qn.dot(oo),u=a*c-o*o;if(u===0)return r.set(0,0,0),null;const d=1/u,f=(c*l-o*h)*d,p=(a*h-o*l)*d;return r.set(1-f-p,p,f)}static containsPoint(t,e,n,i){return this.getBarycoord(t,e,n,i,Yn)===null?!1:Yn.x>=0&&Yn.y>=0&&Yn.x+Yn.y<=1}static getInterpolation(t,e,n,i,r,a,o,l){return this.getBarycoord(t,e,n,i,Yn)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(r,Yn.x),l.addScaledVector(a,Yn.y),l.addScaledVector(o,Yn.z),l)}static getInterpolatedAttribute(t,e,n,i,r,a){return uo.setScalar(0),fo.setScalar(0),po.setScalar(0),uo.fromBufferAttribute(t,e),fo.fromBufferAttribute(t,n),po.fromBufferAttribute(t,i),a.setScalar(0),a.addScaledVector(uo,r.x),a.addScaledVector(fo,r.y),a.addScaledVector(po,r.z),a}static isFrontFacing(t,e,n,i){return yn.subVectors(n,e),qn.subVectors(t,e),yn.cross(qn).dot(i)<0}set(t,e,n){return this.a.copy(t),this.b.copy(e),this.c.copy(n),this}setFromPointsAndIndices(t,e,n,i){return this.a.copy(t[e]),this.b.copy(t[n]),this.c.copy(t[i]),this}setFromAttributeAndIndices(t,e,n,i){return this.a.fromBufferAttribute(t,e),this.b.fromBufferAttribute(t,n),this.c.fromBufferAttribute(t,i),this}clone(){return new this.constructor().copy(this)}copy(t){return this.a.copy(t.a),this.b.copy(t.b),this.c.copy(t.c),this}getArea(){return yn.subVectors(this.c,this.b),qn.subVectors(this.a,this.b),yn.cross(qn).length()*.5}getMidpoint(t){return t.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return bn.getNormal(this.a,this.b,this.c,t)}getPlane(t){return t.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,e){return bn.getBarycoord(t,this.a,this.b,this.c,e)}getInterpolation(t,e,n,i,r){return bn.getInterpolation(t,this.a,this.b,this.c,e,n,i,r)}containsPoint(t){return bn.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return bn.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(t){return t.intersectsTriangle(this)}closestPointToPoint(t,e){const n=this.a,i=this.b,r=this.c;let a,o;es.subVectors(i,n),ns.subVectors(r,n),lo.subVectors(t,n);const l=es.dot(lo),c=ns.dot(lo);if(l<=0&&c<=0)return e.copy(n);co.subVectors(t,i);const h=es.dot(co),u=ns.dot(co);if(h>=0&&u<=h)return e.copy(i);const d=l*u-h*c;if(d<=0&&l>=0&&h<=0)return a=l/(l-h),e.copy(n).addScaledVector(es,a);ho.subVectors(t,r);const f=es.dot(ho),p=ns.dot(ho);if(p>=0&&f<=p)return e.copy(r);const x=f*c-l*p;if(x<=0&&c>=0&&p<=0)return o=c/(c-p),e.copy(n).addScaledVector(ns,o);const g=h*p-f*u;if(g<=0&&u-h>=0&&f-p>=0)return Jc.subVectors(r,i),o=(u-h)/(u-h+(f-p)),e.copy(i).addScaledVector(Jc,o);const m=1/(g+x+d);return a=x*m,o=d*m,e.copy(n).addScaledVector(es,a).addScaledVector(ns,o)}equals(t){return t.a.equals(this.a)&&t.b.equals(this.b)&&t.c.equals(this.c)}}const Fu={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},oi={h:0,s:0,l:0},Vr={h:0,s:0,l:0};function mo(s,t,e){return e<0&&(e+=1),e>1&&(e-=1),e<1/6?s+(t-s)*6*e:e<1/2?t:e<2/3?s+(t-s)*6*(2/3-e):s}class ct{constructor(t,e,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(t,e,n)}set(t,e,n){if(e===void 0&&n===void 0){const i=t;i&&i.isColor?this.copy(i):typeof i=="number"?this.setHex(i):typeof i=="string"&&this.setStyle(i)}else this.setRGB(t,e,n);return this}setScalar(t){return this.r=t,this.g=t,this.b=t,this}setHex(t,e=pn){return t=Math.floor(t),this.r=(t>>16&255)/255,this.g=(t>>8&255)/255,this.b=(t&255)/255,jt.colorSpaceToWorking(this,e),this}setRGB(t,e,n,i=jt.workingColorSpace){return this.r=t,this.g=e,this.b=n,jt.colorSpaceToWorking(this,i),this}setHSL(t,e,n,i=jt.workingColorSpace){if(t=lc(t,1),e=Ht(e,0,1),n=Ht(n,0,1),e===0)this.r=this.g=this.b=n;else{const r=n<=.5?n*(1+e):n+e-n*e,a=2*n-r;this.r=mo(a,r,t+1/3),this.g=mo(a,r,t),this.b=mo(a,r,t-1/3)}return jt.colorSpaceToWorking(this,i),this}setStyle(t,e=pn){function n(r){r!==void 0&&parseFloat(r)<1&&It("Color: Alpha component of "+t+" will be ignored.")}let i;if(i=/^(\w+)\(([^\)]*)\)/.exec(t)){let r;const a=i[1],o=i[2];switch(a){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,e);if(r=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(100,parseInt(r[1],10))/100,Math.min(100,parseInt(r[2],10))/100,Math.min(100,parseInt(r[3],10))/100,e);break;case"hsl":case"hsla":if(r=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,e);break;default:It("Color: Unknown color model "+t)}}else if(i=/^\#([A-Fa-f\d]+)$/.exec(t)){const r=i[1],a=r.length;if(a===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,e);if(a===6)return this.setHex(parseInt(r,16),e);It("Color: Invalid hex color "+t)}else if(t&&t.length>0)return this.setColorName(t,e);return this}setColorName(t,e=pn){const n=Fu[t.toLowerCase()];return n!==void 0?this.setHex(n,e):It("Color: Unknown color "+t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(t){return this.r=t.r,this.g=t.g,this.b=t.b,this}copySRGBToLinear(t){return this.r=Jn(t.r),this.g=Jn(t.g),this.b=Jn(t.b),this}copyLinearToSRGB(t){return this.r=vs(t.r),this.g=vs(t.g),this.b=vs(t.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(t=pn){return jt.workingToColorSpace(Be.copy(this),t),Math.round(Ht(Be.r*255,0,255))*65536+Math.round(Ht(Be.g*255,0,255))*256+Math.round(Ht(Be.b*255,0,255))}getHexString(t=pn){return("000000"+this.getHex(t).toString(16)).slice(-6)}getHSL(t,e=jt.workingColorSpace){jt.workingToColorSpace(Be.copy(this),e);const n=Be.r,i=Be.g,r=Be.b,a=Math.max(n,i,r),o=Math.min(n,i,r);let l,c;const h=(o+a)/2;if(o===a)l=0,c=0;else{const u=a-o;switch(c=h<=.5?u/(a+o):u/(2-a-o),a){case n:l=(i-r)/u+(i<r?6:0);break;case i:l=(r-n)/u+2;break;case r:l=(n-i)/u+4;break}l/=6}return t.h=l,t.s=c,t.l=h,t}getRGB(t,e=jt.workingColorSpace){return jt.workingToColorSpace(Be.copy(this),e),t.r=Be.r,t.g=Be.g,t.b=Be.b,t}getStyle(t=pn){jt.workingToColorSpace(Be.copy(this),t);const e=Be.r,n=Be.g,i=Be.b;return t!==pn?`color(${t} ${e.toFixed(3)} ${n.toFixed(3)} ${i.toFixed(3)})`:`rgb(${Math.round(e*255)},${Math.round(n*255)},${Math.round(i*255)})`}offsetHSL(t,e,n){return this.getHSL(oi),this.setHSL(oi.h+t,oi.s+e,oi.l+n)}add(t){return this.r+=t.r,this.g+=t.g,this.b+=t.b,this}addColors(t,e){return this.r=t.r+e.r,this.g=t.g+e.g,this.b=t.b+e.b,this}addScalar(t){return this.r+=t,this.g+=t,this.b+=t,this}sub(t){return this.r=Math.max(0,this.r-t.r),this.g=Math.max(0,this.g-t.g),this.b=Math.max(0,this.b-t.b),this}multiply(t){return this.r*=t.r,this.g*=t.g,this.b*=t.b,this}multiplyScalar(t){return this.r*=t,this.g*=t,this.b*=t,this}lerp(t,e){return this.r+=(t.r-this.r)*e,this.g+=(t.g-this.g)*e,this.b+=(t.b-this.b)*e,this}lerpColors(t,e,n){return this.r=t.r+(e.r-t.r)*n,this.g=t.g+(e.g-t.g)*n,this.b=t.b+(e.b-t.b)*n,this}lerpHSL(t,e){this.getHSL(oi),t.getHSL(Vr);const n=ar(oi.h,Vr.h,e),i=ar(oi.s,Vr.s,e),r=ar(oi.l,Vr.l,e);return this.setHSL(n,i,r),this}setFromVector3(t){return this.r=t.x,this.g=t.y,this.b=t.z,this}applyMatrix3(t){const e=this.r,n=this.g,i=this.b,r=t.elements;return this.r=r[0]*e+r[3]*n+r[6]*i,this.g=r[1]*e+r[4]*n+r[7]*i,this.b=r[2]*e+r[5]*n+r[8]*i,this}equals(t){return t.r===this.r&&t.g===this.g&&t.b===this.b}fromArray(t,e=0){return this.r=t[e],this.g=t[e+1],this.b=t[e+2],this}toArray(t=[],e=0){return t[e]=this.r,t[e+1]=this.g,t[e+2]=this.b,t}fromBufferAttribute(t,e){return this.r=t.getX(e),this.g=t.getY(e),this.b=t.getZ(e),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}}const Be=new ct;ct.NAMES=Fu;let Gf=0;class Wi extends Ls{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:Gf++}),this.uuid=Gi(),this.name="",this.type="Material",this.blending=xs,this.side=vi,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=qo,this.blendDst=Yo,this.blendEquation=Ii,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new ct(0,0,0),this.blendAlpha=0,this.depthFunc=Ss,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=Fc,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=Yi,this.stencilZFail=Yi,this.stencilZPass=Yi,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(t){this._alphaTest>0!=t>0&&this.version++,this._alphaTest=t}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(t){if(t!==void 0)for(const e in t){const n=t[e];if(n===void 0){It(`Material: parameter '${e}' has value of undefined.`);continue}const i=this[e];if(i===void 0){It(`Material: '${e}' is not a property of THREE.${this.type}.`);continue}i&&i.isColor?i.set(n):i&&i.isVector3&&n&&n.isVector3?i.copy(n):this[e]=n}}toJSON(t){const e=t===void 0||typeof t=="string";e&&(t={textures:{},images:{}});const n={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,this.name!==""&&(n.name=this.name),this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&this.emissiveIntensity!==1&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(t).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(t).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(t).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(n.sheenColorMap=this.sheenColorMap.toJSON(t).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(t).uuid),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(n.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(t).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(t).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(t).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(t).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(t).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(t).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(t).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(t).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(t).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(t).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(t).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(t).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(t).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(t).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(t).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(t).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(t).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(t).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(t).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(t).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(t).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.shadowSide!==null&&(n.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),this.blending!==xs&&(n.blending=this.blending),this.side!==vi&&(n.side=this.side),this.vertexColors===!0&&(n.vertexColors=!0),this.opacity<1&&(n.opacity=this.opacity),this.transparent===!0&&(n.transparent=!0),this.blendSrc!==qo&&(n.blendSrc=this.blendSrc),this.blendDst!==Yo&&(n.blendDst=this.blendDst),this.blendEquation!==Ii&&(n.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(n.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(n.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(n.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(n.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(n.blendAlpha=this.blendAlpha),this.depthFunc!==Ss&&(n.depthFunc=this.depthFunc),this.depthTest===!1&&(n.depthTest=this.depthTest),this.depthWrite===!1&&(n.depthWrite=this.depthWrite),this.colorWrite===!1&&(n.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(n.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==Fc&&(n.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(n.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(n.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==Yi&&(n.stencilFail=this.stencilFail),this.stencilZFail!==Yi&&(n.stencilZFail=this.stencilZFail),this.stencilZPass!==Yi&&(n.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(n.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(n.rotation=this.rotation),this.polygonOffset===!0&&(n.polygonOffset=!0),this.polygonOffsetFactor!==0&&(n.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(n.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(n.linewidth=this.linewidth),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.dithering===!0&&(n.dithering=!0),this.alphaTest>0&&(n.alphaTest=this.alphaTest),this.alphaHash===!0&&(n.alphaHash=!0),this.alphaToCoverage===!0&&(n.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(n.premultipliedAlpha=!0),this.forceSinglePass===!0&&(n.forceSinglePass=!0),this.allowOverride===!1&&(n.allowOverride=!1),this.wireframe===!0&&(n.wireframe=!0),this.wireframeLinewidth>1&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(n.flatShading=!0),this.visible===!1&&(n.visible=!1),this.toneMapped===!1&&(n.toneMapped=!1),this.fog===!1&&(n.fog=!1),Object.keys(this.userData).length>0&&(n.userData=this.userData);function i(r){const a=[];for(const o in r){const l=r[o];delete l.metadata,a.push(l)}return a}if(e){const r=i(t.textures),a=i(t.images);r.length>0&&(n.textures=r),a.length>0&&(n.images=a)}return n}clone(){return new this.constructor().copy(this)}copy(t){this.name=t.name,this.blending=t.blending,this.side=t.side,this.vertexColors=t.vertexColors,this.opacity=t.opacity,this.transparent=t.transparent,this.blendSrc=t.blendSrc,this.blendDst=t.blendDst,this.blendEquation=t.blendEquation,this.blendSrcAlpha=t.blendSrcAlpha,this.blendDstAlpha=t.blendDstAlpha,this.blendEquationAlpha=t.blendEquationAlpha,this.blendColor.copy(t.blendColor),this.blendAlpha=t.blendAlpha,this.depthFunc=t.depthFunc,this.depthTest=t.depthTest,this.depthWrite=t.depthWrite,this.stencilWriteMask=t.stencilWriteMask,this.stencilFunc=t.stencilFunc,this.stencilRef=t.stencilRef,this.stencilFuncMask=t.stencilFuncMask,this.stencilFail=t.stencilFail,this.stencilZFail=t.stencilZFail,this.stencilZPass=t.stencilZPass,this.stencilWrite=t.stencilWrite;const e=t.clippingPlanes;let n=null;if(e!==null){const i=e.length;n=new Array(i);for(let r=0;r!==i;++r)n[r]=e[r].clone()}return this.clippingPlanes=n,this.clipIntersection=t.clipIntersection,this.clipShadows=t.clipShadows,this.shadowSide=t.shadowSide,this.colorWrite=t.colorWrite,this.precision=t.precision,this.polygonOffset=t.polygonOffset,this.polygonOffsetFactor=t.polygonOffsetFactor,this.polygonOffsetUnits=t.polygonOffsetUnits,this.dithering=t.dithering,this.alphaTest=t.alphaTest,this.alphaHash=t.alphaHash,this.alphaToCoverage=t.alphaToCoverage,this.premultipliedAlpha=t.premultipliedAlpha,this.forceSinglePass=t.forceSinglePass,this.allowOverride=t.allowOverride,this.visible=t.visible,this.toneMapped=t.toneMapped,this.userData=JSON.parse(JSON.stringify(t.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(t){t===!0&&this.version++}}class Cn extends Wi{constructor(t){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new ct(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Bn,this.combine=_u,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}}const Re=new P,Hr=new gt;let Vf=0;class Ge{constructor(t,e,n=!1){if(Array.isArray(t))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:Vf++}),this.name="",this.array=t,this.itemSize=e,this.count=t!==void 0?t.length/e:0,this.normalized=n,this.usage=kc,this.updateRanges=[],this.gpuType=wn,this.version=0}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.name=t.name,this.array=new t.array.constructor(t.array),this.itemSize=t.itemSize,this.count=t.count,this.normalized=t.normalized,this.usage=t.usage,this.gpuType=t.gpuType,this}copyAt(t,e,n){t*=this.itemSize,n*=e.itemSize;for(let i=0,r=this.itemSize;i<r;i++)this.array[t+i]=e.array[n+i];return this}copyArray(t){return this.array.set(t),this}applyMatrix3(t){if(this.itemSize===2)for(let e=0,n=this.count;e<n;e++)Hr.fromBufferAttribute(this,e),Hr.applyMatrix3(t),this.setXY(e,Hr.x,Hr.y);else if(this.itemSize===3)for(let e=0,n=this.count;e<n;e++)Re.fromBufferAttribute(this,e),Re.applyMatrix3(t),this.setXYZ(e,Re.x,Re.y,Re.z);return this}applyMatrix4(t){for(let e=0,n=this.count;e<n;e++)Re.fromBufferAttribute(this,e),Re.applyMatrix4(t),this.setXYZ(e,Re.x,Re.y,Re.z);return this}applyNormalMatrix(t){for(let e=0,n=this.count;e<n;e++)Re.fromBufferAttribute(this,e),Re.applyNormalMatrix(t),this.setXYZ(e,Re.x,Re.y,Re.z);return this}transformDirection(t){for(let e=0,n=this.count;e<n;e++)Re.fromBufferAttribute(this,e),Re.transformDirection(t),this.setXYZ(e,Re.x,Re.y,Re.z);return this}set(t,e=0){return this.array.set(t,e),this}getComponent(t,e){let n=this.array[t*this.itemSize+e];return this.normalized&&(n=fs(n,this.array)),n}setComponent(t,e,n){return this.normalized&&(n=He(n,this.array)),this.array[t*this.itemSize+e]=n,this}getX(t){let e=this.array[t*this.itemSize];return this.normalized&&(e=fs(e,this.array)),e}setX(t,e){return this.normalized&&(e=He(e,this.array)),this.array[t*this.itemSize]=e,this}getY(t){let e=this.array[t*this.itemSize+1];return this.normalized&&(e=fs(e,this.array)),e}setY(t,e){return this.normalized&&(e=He(e,this.array)),this.array[t*this.itemSize+1]=e,this}getZ(t){let e=this.array[t*this.itemSize+2];return this.normalized&&(e=fs(e,this.array)),e}setZ(t,e){return this.normalized&&(e=He(e,this.array)),this.array[t*this.itemSize+2]=e,this}getW(t){let e=this.array[t*this.itemSize+3];return this.normalized&&(e=fs(e,this.array)),e}setW(t,e){return this.normalized&&(e=He(e,this.array)),this.array[t*this.itemSize+3]=e,this}setXY(t,e,n){return t*=this.itemSize,this.normalized&&(e=He(e,this.array),n=He(n,this.array)),this.array[t+0]=e,this.array[t+1]=n,this}setXYZ(t,e,n,i){return t*=this.itemSize,this.normalized&&(e=He(e,this.array),n=He(n,this.array),i=He(i,this.array)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=i,this}setXYZW(t,e,n,i,r){return t*=this.itemSize,this.normalized&&(e=He(e,this.array),n=He(n,this.array),i=He(i,this.array),r=He(r,this.array)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=i,this.array[t+3]=r,this}onUpload(t){return this.onUploadCallback=t,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){const t={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(t.name=this.name),this.usage!==kc&&(t.usage=this.usage),t}}class ku extends Ge{constructor(t,e,n){super(new Uint16Array(t),e,n)}}class Ou extends Ge{constructor(t,e,n){super(new Uint32Array(t),e,n)}}class Wt extends Ge{constructor(t,e,n){super(new Float32Array(t),e,n)}}let Hf=0;const ln=new Jt,go=new ve,is=new P,nn=new Vi,Os=new Vi,Ue=new P;class _e extends Ls{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:Hf++}),this.uuid=Gi(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(t){return Array.isArray(t)?this.index=new(Uu(t)?Ou:ku)(t,1):this.index=t,this}setIndirect(t,e=0){return this.indirect=t,this.indirectOffset=e,this}getIndirect(){return this.indirect}getAttribute(t){return this.attributes[t]}setAttribute(t,e){return this.attributes[t]=e,this}deleteAttribute(t){return delete this.attributes[t],this}hasAttribute(t){return this.attributes[t]!==void 0}addGroup(t,e,n=0){this.groups.push({start:t,count:e,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(t,e){this.drawRange.start=t,this.drawRange.count=e}applyMatrix4(t){const e=this.attributes.position;e!==void 0&&(e.applyMatrix4(t),e.needsUpdate=!0);const n=this.attributes.normal;if(n!==void 0){const r=new Ft().getNormalMatrix(t);n.applyNormalMatrix(r),n.needsUpdate=!0}const i=this.attributes.tangent;return i!==void 0&&(i.transformDirection(t),i.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(t){return ln.makeRotationFromQuaternion(t),this.applyMatrix4(ln),this}rotateX(t){return ln.makeRotationX(t),this.applyMatrix4(ln),this}rotateY(t){return ln.makeRotationY(t),this.applyMatrix4(ln),this}rotateZ(t){return ln.makeRotationZ(t),this.applyMatrix4(ln),this}translate(t,e,n){return ln.makeTranslation(t,e,n),this.applyMatrix4(ln),this}scale(t,e,n){return ln.makeScale(t,e,n),this.applyMatrix4(ln),this}lookAt(t){return go.lookAt(t),go.updateMatrix(),this.applyMatrix4(go.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(is).negate(),this.translate(is.x,is.y,is.z),this}setFromPoints(t){const e=this.getAttribute("position");if(e===void 0){const n=[];for(let i=0,r=t.length;i<r;i++){const a=t[i];n.push(a.x,a.y,a.z||0)}this.setAttribute("position",new Wt(n,3))}else{const n=Math.min(t.length,e.count);for(let i=0;i<n;i++){const r=t[i];e.setXYZ(i,r.x,r.y,r.z||0)}t.length>e.count&&It("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),e.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Vi);const t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){Yt("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new P(-1/0,-1/0,-1/0),new P(1/0,1/0,1/0));return}if(t!==void 0){if(this.boundingBox.setFromBufferAttribute(t),e)for(let n=0,i=e.length;n<i;n++){const r=e[n];nn.setFromBufferAttribute(r),this.morphTargetsRelative?(Ue.addVectors(this.boundingBox.min,nn.min),this.boundingBox.expandByPoint(Ue),Ue.addVectors(this.boundingBox.max,nn.max),this.boundingBox.expandByPoint(Ue)):(this.boundingBox.expandByPoint(nn.min),this.boundingBox.expandByPoint(nn.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&Yt('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Hi);const t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){Yt("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new P,1/0);return}if(t){const n=this.boundingSphere.center;if(nn.setFromBufferAttribute(t),e)for(let r=0,a=e.length;r<a;r++){const o=e[r];Os.setFromBufferAttribute(o),this.morphTargetsRelative?(Ue.addVectors(nn.min,Os.min),nn.expandByPoint(Ue),Ue.addVectors(nn.max,Os.max),nn.expandByPoint(Ue)):(nn.expandByPoint(Os.min),nn.expandByPoint(Os.max))}nn.getCenter(n);let i=0;for(let r=0,a=t.count;r<a;r++)Ue.fromBufferAttribute(t,r),i=Math.max(i,n.distanceToSquared(Ue));if(e)for(let r=0,a=e.length;r<a;r++){const o=e[r],l=this.morphTargetsRelative;for(let c=0,h=o.count;c<h;c++)Ue.fromBufferAttribute(o,c),l&&(is.fromBufferAttribute(t,c),Ue.add(is)),i=Math.max(i,n.distanceToSquared(Ue))}this.boundingSphere.radius=Math.sqrt(i),isNaN(this.boundingSphere.radius)&&Yt('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){const t=this.index,e=this.attributes;if(t===null||e.position===void 0||e.normal===void 0||e.uv===void 0){Yt("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}const n=e.position,i=e.normal,r=e.uv;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new Ge(new Float32Array(4*n.count),4));const a=this.getAttribute("tangent"),o=[],l=[];for(let D=0;D<n.count;D++)o[D]=new P,l[D]=new P;const c=new P,h=new P,u=new P,d=new gt,f=new gt,p=new gt,x=new P,g=new P;function m(D,_,b){c.fromBufferAttribute(n,D),h.fromBufferAttribute(n,_),u.fromBufferAttribute(n,b),d.fromBufferAttribute(r,D),f.fromBufferAttribute(r,_),p.fromBufferAttribute(r,b),h.sub(c),u.sub(c),f.sub(d),p.sub(d);const L=1/(f.x*p.y-p.x*f.y);isFinite(L)&&(x.copy(h).multiplyScalar(p.y).addScaledVector(u,-f.y).multiplyScalar(L),g.copy(u).multiplyScalar(f.x).addScaledVector(h,-p.x).multiplyScalar(L),o[D].add(x),o[_].add(x),o[b].add(x),l[D].add(g),l[_].add(g),l[b].add(g))}let M=this.groups;M.length===0&&(M=[{start:0,count:t.count}]);for(let D=0,_=M.length;D<_;++D){const b=M[D],L=b.start,F=b.count;for(let O=L,V=L+F;O<V;O+=3)m(t.getX(O+0),t.getX(O+1),t.getX(O+2))}const S=new P,y=new P,w=new P,T=new P;function C(D){w.fromBufferAttribute(i,D),T.copy(w);const _=o[D];S.copy(_),S.sub(w.multiplyScalar(w.dot(_))).normalize(),y.crossVectors(T,_);const L=y.dot(l[D])<0?-1:1;a.setXYZW(D,S.x,S.y,S.z,L)}for(let D=0,_=M.length;D<_;++D){const b=M[D],L=b.start,F=b.count;for(let O=L,V=L+F;O<V;O+=3)C(t.getX(O+0)),C(t.getX(O+1)),C(t.getX(O+2))}}computeVertexNormals(){const t=this.index,e=this.getAttribute("position");if(e!==void 0){let n=this.getAttribute("normal");if(n===void 0)n=new Ge(new Float32Array(e.count*3),3),this.setAttribute("normal",n);else for(let d=0,f=n.count;d<f;d++)n.setXYZ(d,0,0,0);const i=new P,r=new P,a=new P,o=new P,l=new P,c=new P,h=new P,u=new P;if(t)for(let d=0,f=t.count;d<f;d+=3){const p=t.getX(d+0),x=t.getX(d+1),g=t.getX(d+2);i.fromBufferAttribute(e,p),r.fromBufferAttribute(e,x),a.fromBufferAttribute(e,g),h.subVectors(a,r),u.subVectors(i,r),h.cross(u),o.fromBufferAttribute(n,p),l.fromBufferAttribute(n,x),c.fromBufferAttribute(n,g),o.add(h),l.add(h),c.add(h),n.setXYZ(p,o.x,o.y,o.z),n.setXYZ(x,l.x,l.y,l.z),n.setXYZ(g,c.x,c.y,c.z)}else for(let d=0,f=e.count;d<f;d+=3)i.fromBufferAttribute(e,d+0),r.fromBufferAttribute(e,d+1),a.fromBufferAttribute(e,d+2),h.subVectors(a,r),u.subVectors(i,r),h.cross(u),n.setXYZ(d+0,h.x,h.y,h.z),n.setXYZ(d+1,h.x,h.y,h.z),n.setXYZ(d+2,h.x,h.y,h.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){const t=this.attributes.normal;for(let e=0,n=t.count;e<n;e++)Ue.fromBufferAttribute(t,e),Ue.normalize(),t.setXYZ(e,Ue.x,Ue.y,Ue.z)}toNonIndexed(){function t(o,l){const c=o.array,h=o.itemSize,u=o.normalized,d=new c.constructor(l.length*h);let f=0,p=0;for(let x=0,g=l.length;x<g;x++){o.isInterleavedBufferAttribute?f=l[x]*o.data.stride+o.offset:f=l[x]*h;for(let m=0;m<h;m++)d[p++]=c[f++]}return new Ge(d,h,u)}if(this.index===null)return It("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;const e=new _e,n=this.index.array,i=this.attributes;for(const o in i){const l=i[o],c=t(l,n);e.setAttribute(o,c)}const r=this.morphAttributes;for(const o in r){const l=[],c=r[o];for(let h=0,u=c.length;h<u;h++){const d=c[h],f=t(d,n);l.push(f)}e.morphAttributes[o]=l}e.morphTargetsRelative=this.morphTargetsRelative;const a=this.groups;for(let o=0,l=a.length;o<l;o++){const c=a[o];e.addGroup(c.start,c.count,c.materialIndex)}return e}toJSON(){const t={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(t.uuid=this.uuid,t.type=this.type,this.name!==""&&(t.name=this.name),Object.keys(this.userData).length>0&&(t.userData=this.userData),this.parameters!==void 0){const l=this.parameters;for(const c in l)l[c]!==void 0&&(t[c]=l[c]);return t}t.data={attributes:{}};const e=this.index;e!==null&&(t.data.index={type:e.array.constructor.name,array:Array.prototype.slice.call(e.array)});const n=this.attributes;for(const l in n){const c=n[l];t.data.attributes[l]=c.toJSON(t.data)}const i={};let r=!1;for(const l in this.morphAttributes){const c=this.morphAttributes[l],h=[];for(let u=0,d=c.length;u<d;u++){const f=c[u];h.push(f.toJSON(t.data))}h.length>0&&(i[l]=h,r=!0)}r&&(t.data.morphAttributes=i,t.data.morphTargetsRelative=this.morphTargetsRelative);const a=this.groups;a.length>0&&(t.data.groups=JSON.parse(JSON.stringify(a)));const o=this.boundingSphere;return o!==null&&(t.data.boundingSphere=o.toJSON()),t}clone(){return new this.constructor().copy(this)}copy(t){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;const e={};this.name=t.name;const n=t.index;n!==null&&this.setIndex(n.clone());const i=t.attributes;for(const c in i){const h=i[c];this.setAttribute(c,h.clone(e))}const r=t.morphAttributes;for(const c in r){const h=[],u=r[c];for(let d=0,f=u.length;d<f;d++)h.push(u[d].clone(e));this.morphAttributes[c]=h}this.morphTargetsRelative=t.morphTargetsRelative;const a=t.groups;for(let c=0,h=a.length;c<h;c++){const u=a[c];this.addGroup(u.start,u.count,u.materialIndex)}const o=t.boundingBox;o!==null&&(this.boundingBox=o.clone());const l=t.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=t.drawRange.start,this.drawRange.count=t.drawRange.count,this.userData=t.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}}const Qc=new Jt,Ei=new Va,Wr=new Hi,th=new P,Xr=new P,qr=new P,Yr=new P,xo=new P,jr=new P,eh=new P,$r=new P;class qt extends ve{constructor(t=new _e,e=new Cn){super(),this.isMesh=!0,this.type="Mesh",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=t.morphTargetInfluences.slice()),t.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary)),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}updateMorphTargets(){const e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){const i=e[n[0]];if(i!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=i.length;r<a;r++){const o=i[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}getVertexPosition(t,e){const n=this.geometry,i=n.attributes.position,r=n.morphAttributes.position,a=n.morphTargetsRelative;e.fromBufferAttribute(i,t);const o=this.morphTargetInfluences;if(r&&o){jr.set(0,0,0);for(let l=0,c=r.length;l<c;l++){const h=o[l],u=r[l];h!==0&&(xo.fromBufferAttribute(u,t),a?jr.addScaledVector(xo,h):jr.addScaledVector(xo.sub(e),h))}e.add(jr)}return e}raycast(t,e){const n=this.geometry,i=this.material,r=this.matrixWorld;i!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),Wr.copy(n.boundingSphere),Wr.applyMatrix4(r),Ei.copy(t.ray).recast(t.near),!(Wr.containsPoint(Ei.origin)===!1&&(Ei.intersectSphere(Wr,th)===null||Ei.origin.distanceToSquared(th)>(t.far-t.near)**2))&&(Qc.copy(r).invert(),Ei.copy(t.ray).applyMatrix4(Qc),!(n.boundingBox!==null&&Ei.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(t,e,Ei)))}_computeIntersections(t,e,n){let i;const r=this.geometry,a=this.material,o=r.index,l=r.attributes.position,c=r.attributes.uv,h=r.attributes.uv1,u=r.attributes.normal,d=r.groups,f=r.drawRange;if(o!==null)if(Array.isArray(a))for(let p=0,x=d.length;p<x;p++){const g=d[p],m=a[g.materialIndex],M=Math.max(g.start,f.start),S=Math.min(o.count,Math.min(g.start+g.count,f.start+f.count));for(let y=M,w=S;y<w;y+=3){const T=o.getX(y),C=o.getX(y+1),D=o.getX(y+2);i=Kr(this,m,t,n,c,h,u,T,C,D),i&&(i.faceIndex=Math.floor(y/3),i.face.materialIndex=g.materialIndex,e.push(i))}}else{const p=Math.max(0,f.start),x=Math.min(o.count,f.start+f.count);for(let g=p,m=x;g<m;g+=3){const M=o.getX(g),S=o.getX(g+1),y=o.getX(g+2);i=Kr(this,a,t,n,c,h,u,M,S,y),i&&(i.faceIndex=Math.floor(g/3),e.push(i))}}else if(l!==void 0)if(Array.isArray(a))for(let p=0,x=d.length;p<x;p++){const g=d[p],m=a[g.materialIndex],M=Math.max(g.start,f.start),S=Math.min(l.count,Math.min(g.start+g.count,f.start+f.count));for(let y=M,w=S;y<w;y+=3){const T=y,C=y+1,D=y+2;i=Kr(this,m,t,n,c,h,u,T,C,D),i&&(i.faceIndex=Math.floor(y/3),i.face.materialIndex=g.materialIndex,e.push(i))}}else{const p=Math.max(0,f.start),x=Math.min(l.count,f.start+f.count);for(let g=p,m=x;g<m;g+=3){const M=g,S=g+1,y=g+2;i=Kr(this,a,t,n,c,h,u,M,S,y),i&&(i.faceIndex=Math.floor(g/3),e.push(i))}}}}function Wf(s,t,e,n,i,r,a,o){let l;if(t.side===Je?l=n.intersectTriangle(a,r,i,!0,o):l=n.intersectTriangle(i,r,a,t.side===vi,o),l===null)return null;$r.copy(o),$r.applyMatrix4(s.matrixWorld);const c=e.ray.origin.distanceTo($r);return c<e.near||c>e.far?null:{distance:c,point:$r.clone(),object:s}}function Kr(s,t,e,n,i,r,a,o,l,c){s.getVertexPosition(o,Xr),s.getVertexPosition(l,qr),s.getVertexPosition(c,Yr);const h=Wf(s,t,e,n,Xr,qr,Yr,eh);if(h){const u=new P;bn.getBarycoord(eh,Xr,qr,Yr,u),i&&(h.uv=bn.getInterpolatedAttribute(i,o,l,c,u,new gt)),r&&(h.uv1=bn.getInterpolatedAttribute(r,o,l,c,u,new gt)),a&&(h.normal=bn.getInterpolatedAttribute(a,o,l,c,u,new P),h.normal.dot(n.direction)>0&&h.normal.multiplyScalar(-1));const d={a:o,b:l,c,normal:new P,materialIndex:0};bn.getNormal(Xr,qr,Yr,d.normal),h.face=d,h.barycoord=u}return h}class An extends _e{constructor(t=1,e=1,n=1,i=1,r=1,a=1){super(),this.type="BoxGeometry",this.parameters={width:t,height:e,depth:n,widthSegments:i,heightSegments:r,depthSegments:a};const o=this;i=Math.floor(i),r=Math.floor(r),a=Math.floor(a);const l=[],c=[],h=[],u=[];let d=0,f=0;p("z","y","x",-1,-1,n,e,t,a,r,0),p("z","y","x",1,-1,n,e,-t,a,r,1),p("x","z","y",1,1,t,n,e,i,a,2),p("x","z","y",1,-1,t,n,-e,i,a,3),p("x","y","z",1,-1,t,e,n,i,r,4),p("x","y","z",-1,-1,t,e,-n,i,r,5),this.setIndex(l),this.setAttribute("position",new Wt(c,3)),this.setAttribute("normal",new Wt(h,3)),this.setAttribute("uv",new Wt(u,2));function p(x,g,m,M,S,y,w,T,C,D,_){const b=y/C,L=w/D,F=y/2,O=w/2,V=T/2,q=C+1,G=D+1;let W=0,K=0;const ut=new P;for(let at=0;at<G;at++){const ft=at*L-O;for(let Gt=0;Gt<q;Gt++){const Ot=Gt*b-F;ut[x]=Ot*M,ut[g]=ft*S,ut[m]=V,c.push(ut.x,ut.y,ut.z),ut[x]=0,ut[g]=0,ut[m]=T>0?1:-1,h.push(ut.x,ut.y,ut.z),u.push(Gt/C),u.push(1-at/D),W+=1}}for(let at=0;at<D;at++)for(let ft=0;ft<C;ft++){const Gt=d+ft+q*at,Ot=d+ft+q*(at+1),me=d+(ft+1)+q*(at+1),ue=d+(ft+1)+q*at;l.push(Gt,Ot,ue),l.push(Ot,me,ue),K+=6}o.addGroup(f,K,_),f+=K,d+=W}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new An(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}}function Ts(s){const t={};for(const e in s){t[e]={};for(const n in s[e]){const i=s[e][n];i&&(i.isColor||i.isMatrix3||i.isMatrix4||i.isVector2||i.isVector3||i.isVector4||i.isTexture||i.isQuaternion)?i.isRenderTargetTexture?(It("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),t[e][n]=null):t[e][n]=i.clone():Array.isArray(i)?t[e][n]=i.slice():t[e][n]=i}}return t}function We(s){const t={};for(let e=0;e<s.length;e++){const n=Ts(s[e]);for(const i in n)t[i]=n[i]}return t}function Xf(s){const t=[];for(let e=0;e<s.length;e++)t.push(s[e].clone());return t}function Bu(s){const t=s.getRenderTarget();return t===null?s.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:jt.workingColorSpace}const qf={clone:Ts,merge:We};var Yf=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,jf=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`;class xn extends Wi{constructor(t){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=Yf,this.fragmentShader=jf,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,t!==void 0&&this.setValues(t)}copy(t){return super.copy(t),this.fragmentShader=t.fragmentShader,this.vertexShader=t.vertexShader,this.uniforms=Ts(t.uniforms),this.uniformsGroups=Xf(t.uniformsGroups),this.defines=Object.assign({},t.defines),this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.fog=t.fog,this.lights=t.lights,this.clipping=t.clipping,this.extensions=Object.assign({},t.extensions),this.glslVersion=t.glslVersion,this.defaultAttributeValues=Object.assign({},t.defaultAttributeValues),this.index0AttributeName=t.index0AttributeName,this.uniformsNeedUpdate=t.uniformsNeedUpdate,this}toJSON(t){const e=super.toJSON(t);e.glslVersion=this.glslVersion,e.uniforms={};for(const i in this.uniforms){const a=this.uniforms[i].value;a&&a.isTexture?e.uniforms[i]={type:"t",value:a.toJSON(t).uuid}:a&&a.isColor?e.uniforms[i]={type:"c",value:a.getHex()}:a&&a.isVector2?e.uniforms[i]={type:"v2",value:a.toArray()}:a&&a.isVector3?e.uniforms[i]={type:"v3",value:a.toArray()}:a&&a.isVector4?e.uniforms[i]={type:"v4",value:a.toArray()}:a&&a.isMatrix3?e.uniforms[i]={type:"m3",value:a.toArray()}:a&&a.isMatrix4?e.uniforms[i]={type:"m4",value:a.toArray()}:e.uniforms[i]={value:a}}Object.keys(this.defines).length>0&&(e.defines=this.defines),e.vertexShader=this.vertexShader,e.fragmentShader=this.fragmentShader,e.lights=this.lights,e.clipping=this.clipping;const n={};for(const i in this.extensions)this.extensions[i]===!0&&(n[i]=!0);return Object.keys(n).length>0&&(e.extensions=n),e}}class zu extends ve{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new Jt,this.projectionMatrix=new Jt,this.projectionMatrixInverse=new Jt,this.coordinateSystem=Un,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(t,e){return super.copy(t,e),this.matrixWorldInverse.copy(t.matrixWorldInverse),this.projectionMatrix.copy(t.projectionMatrix),this.projectionMatrixInverse.copy(t.projectionMatrixInverse),this.coordinateSystem=t.coordinateSystem,this}getWorldDirection(t){return super.getWorldDirection(t).negate()}updateMatrixWorld(t){super.updateMatrixWorld(t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(t,e){super.updateWorldMatrix(t,e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}}const li=new P,nh=new gt,ih=new gt;class sn extends zu{constructor(t=50,e=1,n=.1,i=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=t,this.zoom=1,this.near=n,this.far=i,this.focus=10,this.aspect=e,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.fov=t.fov,this.zoom=t.zoom,this.near=t.near,this.far=t.far,this.focus=t.focus,this.aspect=t.aspect,this.view=t.view===null?null:Object.assign({},t.view),this.filmGauge=t.filmGauge,this.filmOffset=t.filmOffset,this}setFocalLength(t){const e=.5*this.getFilmHeight()/t;this.fov=vr*2*Math.atan(e),this.updateProjectionMatrix()}getFocalLength(){const t=Math.tan(rr*.5*this.fov);return .5*this.getFilmHeight()/t}getEffectiveFOV(){return vr*2*Math.atan(Math.tan(rr*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(t,e,n){li.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),e.set(li.x,li.y).multiplyScalar(-t/li.z),li.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(li.x,li.y).multiplyScalar(-t/li.z)}getViewSize(t,e){return this.getViewBounds(t,nh,ih),e.subVectors(ih,nh)}setViewOffset(t,e,n,i,r,a){this.aspect=t/e,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=i,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const t=this.near;let e=t*Math.tan(rr*.5*this.fov)/this.zoom,n=2*e,i=this.aspect*n,r=-.5*i;const a=this.view;if(this.view!==null&&this.view.enabled){const l=a.fullWidth,c=a.fullHeight;r+=a.offsetX*i/l,e-=a.offsetY*n/c,i*=a.width/l,n*=a.height/c}const o=this.filmOffset;o!==0&&(r+=t*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+i,e,e-n,t,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){const e=super.toJSON(t);return e.object.fov=this.fov,e.object.zoom=this.zoom,e.object.near=this.near,e.object.far=this.far,e.object.focus=this.focus,e.object.aspect=this.aspect,this.view!==null&&(e.object.view=Object.assign({},this.view)),e.object.filmGauge=this.filmGauge,e.object.filmOffset=this.filmOffset,e}}const ss=-90,rs=1;class $f extends ve{constructor(t,e,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;const i=new sn(ss,rs,t,e);i.layers=this.layers,this.add(i);const r=new sn(ss,rs,t,e);r.layers=this.layers,this.add(r);const a=new sn(ss,rs,t,e);a.layers=this.layers,this.add(a);const o=new sn(ss,rs,t,e);o.layers=this.layers,this.add(o);const l=new sn(ss,rs,t,e);l.layers=this.layers,this.add(l);const c=new sn(ss,rs,t,e);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){const t=this.coordinateSystem,e=this.children.concat(),[n,i,r,a,o,l]=e;for(const c of e)this.remove(c);if(t===Un)n.up.set(0,1,0),n.lookAt(1,0,0),i.up.set(0,1,0),i.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(t===Ia)n.up.set(0,-1,0),n.lookAt(-1,0,0),i.up.set(0,-1,0),i.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+t);for(const c of e)this.add(c),c.updateMatrixWorld()}update(t,e){this.parent===null&&this.updateMatrixWorld();const{renderTarget:n,activeMipmapLevel:i}=this;this.coordinateSystem!==t.coordinateSystem&&(this.coordinateSystem=t.coordinateSystem,this.updateCoordinateSystem());const[r,a,o,l,c,h]=this.children,u=t.getRenderTarget(),d=t.getActiveCubeFace(),f=t.getActiveMipmapLevel(),p=t.xr.enabled;t.xr.enabled=!1;const x=n.texture.generateMipmaps;n.texture.generateMipmaps=!1,t.setRenderTarget(n,0,i),t.render(e,r),t.setRenderTarget(n,1,i),t.render(e,a),t.setRenderTarget(n,2,i),t.render(e,o),t.setRenderTarget(n,3,i),t.render(e,l),t.setRenderTarget(n,4,i),t.render(e,c),n.texture.generateMipmaps=x,t.setRenderTarget(n,5,i),t.render(e,h),t.setRenderTarget(u,d,f),t.xr.enabled=p,n.texture.needsPMREMUpdate=!0}}class Gu extends qe{constructor(t=[],e=ki,n,i,r,a,o,l,c,h){super(t,e,n,i,r,a,o,l,c,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(t){this.image=t}}class Vu extends kn{constructor(t=1,e={}){super(t,t,e),this.isWebGLCubeRenderTarget=!0;const n={width:t,height:t,depth:1},i=[n,n,n,n,n,n];this.texture=new Gu(i),this._setTextureOptions(e),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(t,e){this.texture.type=e.type,this.texture.colorSpace=e.colorSpace,this.texture.generateMipmaps=e.generateMipmaps,this.texture.minFilter=e.minFilter,this.texture.magFilter=e.magFilter;const n={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},i=new An(5,5,5),r=new xn({name:"CubemapFromEquirect",uniforms:Ts(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:Je,blending:Zn});r.uniforms.tEquirect.value=e;const a=new qt(i,r),o=e.minFilter;return e.minFilter===pi&&(e.minFilter=ke),new $f(1,10,this).update(t,a),e.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(t,e=!0,n=!0,i=!0){const r=t.getRenderTarget();for(let a=0;a<6;a++)t.setRenderTarget(this,a),t.clear(e,n,i);t.setRenderTarget(r)}}class Se extends ve{constructor(){super(),this.isGroup=!0,this.type="Group"}}const Kf={type:"move"};class vo{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new Se,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new Se,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new P,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new P),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new Se,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new P,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new P),this._grip}dispatchEvent(t){return this._targetRay!==null&&this._targetRay.dispatchEvent(t),this._grip!==null&&this._grip.dispatchEvent(t),this._hand!==null&&this._hand.dispatchEvent(t),this}connect(t){if(t&&t.hand){const e=this._hand;if(e)for(const n of t.hand.values())this._getHandJoint(e,n)}return this.dispatchEvent({type:"connected",data:t}),this}disconnect(t){return this.dispatchEvent({type:"disconnected",data:t}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(t,e,n){let i=null,r=null,a=null;const o=this._targetRay,l=this._grip,c=this._hand;if(t&&e.session.visibilityState!=="visible-blurred"){if(c&&t.hand){a=!0;for(const x of t.hand.values()){const g=e.getJointPose(x,n),m=this._getHandJoint(c,x);g!==null&&(m.matrix.fromArray(g.transform.matrix),m.matrix.decompose(m.position,m.rotation,m.scale),m.matrixWorldNeedsUpdate=!0,m.jointRadius=g.radius),m.visible=g!==null}const h=c.joints["index-finger-tip"],u=c.joints["thumb-tip"],d=h.position.distanceTo(u.position),f=.02,p=.005;c.inputState.pinching&&d>f+p?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:t.handedness,target:this})):!c.inputState.pinching&&d<=f-p&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:t.handedness,target:this}))}else l!==null&&t.gripSpace&&(r=e.getPose(t.gripSpace,n),r!==null&&(l.matrix.fromArray(r.transform.matrix),l.matrix.decompose(l.position,l.rotation,l.scale),l.matrixWorldNeedsUpdate=!0,r.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(r.linearVelocity)):l.hasLinearVelocity=!1,r.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(r.angularVelocity)):l.hasAngularVelocity=!1));o!==null&&(i=e.getPose(t.targetRaySpace,n),i===null&&r!==null&&(i=r),i!==null&&(o.matrix.fromArray(i.transform.matrix),o.matrix.decompose(o.position,o.rotation,o.scale),o.matrixWorldNeedsUpdate=!0,i.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(i.linearVelocity)):o.hasLinearVelocity=!1,i.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(i.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(Kf)))}return o!==null&&(o.visible=i!==null),l!==null&&(l.visible=r!==null),c!==null&&(c.visible=a!==null),this}_getHandJoint(t,e){if(t.joints[e.jointName]===void 0){const n=new Se;n.matrixAutoUpdate=!1,n.visible=!1,t.joints[e.jointName]=n,t.add(n)}return t.joints[e.jointName]}}class uc{constructor(t,e=25e-5){this.isFogExp2=!0,this.name="",this.color=new ct(t),this.density=e}clone(){return new uc(this.color,this.density)}toJSON(){return{type:"FogExp2",name:this.name,color:this.color.getHex(),density:this.density}}}class Zf extends ve{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new Bn,this.environmentIntensity=1,this.environmentRotation=new Bn,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(t,e){return super.copy(t,e),t.background!==null&&(this.background=t.background.clone()),t.environment!==null&&(this.environment=t.environment.clone()),t.fog!==null&&(this.fog=t.fog.clone()),this.backgroundBlurriness=t.backgroundBlurriness,this.backgroundIntensity=t.backgroundIntensity,this.backgroundRotation.copy(t.backgroundRotation),this.environmentIntensity=t.environmentIntensity,this.environmentRotation.copy(t.environmentRotation),t.overrideMaterial!==null&&(this.overrideMaterial=t.overrideMaterial.clone()),this.matrixAutoUpdate=t.matrixAutoUpdate,this}toJSON(t){const e=super.toJSON(t);return this.fog!==null&&(e.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(e.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(e.object.backgroundIntensity=this.backgroundIntensity),e.object.backgroundRotation=this.backgroundRotation.toArray(),this.environmentIntensity!==1&&(e.object.environmentIntensity=this.environmentIntensity),e.object.environmentRotation=this.environmentRotation.toArray(),e}}class dc extends qe{constructor(t=null,e=1,n=1,i,r,a,o,l,c=Fe,h=Fe,u,d){super(null,a,o,l,c,h,i,r,u,d),this.isDataTexture=!0,this.image={data:t,width:e,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}class sh extends Ge{constructor(t,e,n,i=1){super(t,e,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=i}copy(t){return super.copy(t),this.meshPerAttribute=t.meshPerAttribute,this}toJSON(){const t=super.toJSON();return t.meshPerAttribute=this.meshPerAttribute,t.isInstancedBufferAttribute=!0,t}}const as=new Jt,rh=new Jt,Zr=[],ah=new Vi,Jf=new Jt,Bs=new qt,zs=new Hi;class Ri extends qt{constructor(t,e,n){super(t,e),this.isInstancedMesh=!0,this.instanceMatrix=new sh(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let i=0;i<n;i++)this.setMatrixAt(i,Jf)}computeBoundingBox(){const t=this.geometry,e=this.count;this.boundingBox===null&&(this.boundingBox=new Vi),t.boundingBox===null&&t.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<e;n++)this.getMatrixAt(n,as),ah.copy(t.boundingBox).applyMatrix4(as),this.boundingBox.union(ah)}computeBoundingSphere(){const t=this.geometry,e=this.count;this.boundingSphere===null&&(this.boundingSphere=new Hi),t.boundingSphere===null&&t.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<e;n++)this.getMatrixAt(n,as),zs.copy(t.boundingSphere).applyMatrix4(as),this.boundingSphere.union(zs)}copy(t,e){return super.copy(t,e),this.instanceMatrix.copy(t.instanceMatrix),t.morphTexture!==null&&(this.morphTexture=t.morphTexture.clone()),t.instanceColor!==null&&(this.instanceColor=t.instanceColor.clone()),this.count=t.count,t.boundingBox!==null&&(this.boundingBox=t.boundingBox.clone()),t.boundingSphere!==null&&(this.boundingSphere=t.boundingSphere.clone()),this}getColorAt(t,e){e.fromArray(this.instanceColor.array,t*3)}getMatrixAt(t,e){e.fromArray(this.instanceMatrix.array,t*16)}getMorphAt(t,e){const n=e.morphTargetInfluences,i=this.morphTexture.source.data.data,r=n.length+1,a=t*r+1;for(let o=0;o<n.length;o++)n[o]=i[a+o]}raycast(t,e){const n=this.matrixWorld,i=this.count;if(Bs.geometry=this.geometry,Bs.material=this.material,Bs.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),zs.copy(this.boundingSphere),zs.applyMatrix4(n),t.ray.intersectsSphere(zs)!==!1))for(let r=0;r<i;r++){this.getMatrixAt(r,as),rh.multiplyMatrices(n,as),Bs.matrixWorld=rh,Bs.raycast(t,Zr);for(let a=0,o=Zr.length;a<o;a++){const l=Zr[a];l.instanceId=r,l.object=this,e.push(l)}Zr.length=0}}setColorAt(t,e){this.instanceColor===null&&(this.instanceColor=new sh(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),e.toArray(this.instanceColor.array,t*3)}setMatrixAt(t,e){e.toArray(this.instanceMatrix.array,t*16)}setMorphAt(t,e){const n=e.morphTargetInfluences,i=n.length+1;this.morphTexture===null&&(this.morphTexture=new dc(new Float32Array(i*this.count),i,this.count,nc,wn));const r=this.morphTexture.source.data.data;let a=0;for(let c=0;c<n.length;c++)a+=n[c];const o=this.geometry.morphTargetsRelative?1:1-a,l=i*t;r[l]=o,r.set(n,l+1)}updateMorphTargets(){}dispose(){this.dispatchEvent({type:"dispose"}),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null)}}const _o=new P,Qf=new P,tp=new Ft;class ci{constructor(t=new P(1,0,0),e=0){this.isPlane=!0,this.normal=t,this.constant=e}set(t,e){return this.normal.copy(t),this.constant=e,this}setComponents(t,e,n,i){return this.normal.set(t,e,n),this.constant=i,this}setFromNormalAndCoplanarPoint(t,e){return this.normal.copy(t),this.constant=-e.dot(this.normal),this}setFromCoplanarPoints(t,e,n){const i=_o.subVectors(n,e).cross(Qf.subVectors(t,e)).normalize();return this.setFromNormalAndCoplanarPoint(i,t),this}copy(t){return this.normal.copy(t.normal),this.constant=t.constant,this}normalize(){const t=1/this.normal.length();return this.normal.multiplyScalar(t),this.constant*=t,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(t){return this.normal.dot(t)+this.constant}distanceToSphere(t){return this.distanceToPoint(t.center)-t.radius}projectPoint(t,e){return e.copy(t).addScaledVector(this.normal,-this.distanceToPoint(t))}intersectLine(t,e){const n=t.delta(_o),i=this.normal.dot(n);if(i===0)return this.distanceToPoint(t.start)===0?e.copy(t.start):null;const r=-(t.start.dot(this.normal)+this.constant)/i;return r<0||r>1?null:e.copy(t.start).addScaledVector(n,r)}intersectsLine(t){const e=this.distanceToPoint(t.start),n=this.distanceToPoint(t.end);return e<0&&n>0||n<0&&e>0}intersectsBox(t){return t.intersectsPlane(this)}intersectsSphere(t){return t.intersectsPlane(this)}coplanarPoint(t){return t.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(t,e){const n=e||tp.getNormalMatrix(t),i=this.coplanarPoint(_o).applyMatrix4(t),r=this.normal.applyMatrix3(n).normalize();return this.constant=-i.dot(r),this}translate(t){return this.constant-=t.dot(this.normal),this}equals(t){return t.normal.equals(this.normal)&&t.constant===this.constant}clone(){return new this.constructor().copy(this)}}const wi=new Hi,ep=new gt(.5,.5),Jr=new P;class fc{constructor(t=new ci,e=new ci,n=new ci,i=new ci,r=new ci,a=new ci){this.planes=[t,e,n,i,r,a]}set(t,e,n,i,r,a){const o=this.planes;return o[0].copy(t),o[1].copy(e),o[2].copy(n),o[3].copy(i),o[4].copy(r),o[5].copy(a),this}copy(t){const e=this.planes;for(let n=0;n<6;n++)e[n].copy(t.planes[n]);return this}setFromProjectionMatrix(t,e=Un,n=!1){const i=this.planes,r=t.elements,a=r[0],o=r[1],l=r[2],c=r[3],h=r[4],u=r[5],d=r[6],f=r[7],p=r[8],x=r[9],g=r[10],m=r[11],M=r[12],S=r[13],y=r[14],w=r[15];if(i[0].setComponents(c-a,f-h,m-p,w-M).normalize(),i[1].setComponents(c+a,f+h,m+p,w+M).normalize(),i[2].setComponents(c+o,f+u,m+x,w+S).normalize(),i[3].setComponents(c-o,f-u,m-x,w-S).normalize(),n)i[4].setComponents(l,d,g,y).normalize(),i[5].setComponents(c-l,f-d,m-g,w-y).normalize();else if(i[4].setComponents(c-l,f-d,m-g,w-y).normalize(),e===Un)i[5].setComponents(c+l,f+d,m+g,w+y).normalize();else if(e===Ia)i[5].setComponents(l,d,g,y).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+e);return this}intersectsObject(t){if(t.boundingSphere!==void 0)t.boundingSphere===null&&t.computeBoundingSphere(),wi.copy(t.boundingSphere).applyMatrix4(t.matrixWorld);else{const e=t.geometry;e.boundingSphere===null&&e.computeBoundingSphere(),wi.copy(e.boundingSphere).applyMatrix4(t.matrixWorld)}return this.intersectsSphere(wi)}intersectsSprite(t){wi.center.set(0,0,0);const e=ep.distanceTo(t.center);return wi.radius=.7071067811865476+e,wi.applyMatrix4(t.matrixWorld),this.intersectsSphere(wi)}intersectsSphere(t){const e=this.planes,n=t.center,i=-t.radius;for(let r=0;r<6;r++)if(e[r].distanceToPoint(n)<i)return!1;return!0}intersectsBox(t){const e=this.planes;for(let n=0;n<6;n++){const i=e[n];if(Jr.x=i.normal.x>0?t.max.x:t.min.x,Jr.y=i.normal.y>0?t.max.y:t.min.y,Jr.z=i.normal.z>0?t.max.z:t.min.z,i.distanceToPoint(Jr)<0)return!1}return!0}containsPoint(t){const e=this.planes;for(let n=0;n<6;n++)if(e[n].distanceToPoint(t)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}}class Hu extends Wi{constructor(t){super(),this.isLineBasicMaterial=!0,this.type="LineBasicMaterial",this.color=new ct(16777215),this.map=null,this.linewidth=1,this.linecap="round",this.linejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.linewidth=t.linewidth,this.linecap=t.linecap,this.linejoin=t.linejoin,this.fog=t.fog,this}}const Ua=new P,Na=new P,oh=new Jt,Gs=new Va,Qr=new Hi,yo=new P,lh=new P;class np extends ve{constructor(t=new _e,e=new Hu){super(),this.isLine=!0,this.type="Line",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}computeLineDistances(){const t=this.geometry;if(t.index===null){const e=t.attributes.position,n=[0];for(let i=1,r=e.count;i<r;i++)Ua.fromBufferAttribute(e,i-1),Na.fromBufferAttribute(e,i),n[i]=n[i-1],n[i]+=Ua.distanceTo(Na);t.setAttribute("lineDistance",new Wt(n,1))}else It("Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}raycast(t,e){const n=this.geometry,i=this.matrixWorld,r=t.params.Line.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),Qr.copy(n.boundingSphere),Qr.applyMatrix4(i),Qr.radius+=r,t.ray.intersectsSphere(Qr)===!1)return;oh.copy(i).invert(),Gs.copy(t.ray).applyMatrix4(oh);const o=r/((this.scale.x+this.scale.y+this.scale.z)/3),l=o*o,c=this.isLineSegments?2:1,h=n.index,d=n.attributes.position;if(h!==null){const f=Math.max(0,a.start),p=Math.min(h.count,a.start+a.count);for(let x=f,g=p-1;x<g;x+=c){const m=h.getX(x),M=h.getX(x+1),S=ta(this,t,Gs,l,m,M,x);S&&e.push(S)}if(this.isLineLoop){const x=h.getX(p-1),g=h.getX(f),m=ta(this,t,Gs,l,x,g,p-1);m&&e.push(m)}}else{const f=Math.max(0,a.start),p=Math.min(d.count,a.start+a.count);for(let x=f,g=p-1;x<g;x+=c){const m=ta(this,t,Gs,l,x,x+1,x);m&&e.push(m)}if(this.isLineLoop){const x=ta(this,t,Gs,l,p-1,f,p-1);x&&e.push(x)}}}updateMorphTargets(){const e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){const i=e[n[0]];if(i!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=i.length;r<a;r++){const o=i[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}}function ta(s,t,e,n,i,r,a){const o=s.geometry.attributes.position;if(Ua.fromBufferAttribute(o,i),Na.fromBufferAttribute(o,r),e.distanceSqToSegment(Ua,Na,yo,lh)>n)return;yo.applyMatrix4(s.matrixWorld);const c=t.ray.origin.distanceTo(yo);if(!(c<t.near||c>t.far))return{distance:c,point:lh.clone().applyMatrix4(s.matrixWorld),index:a,face:null,faceIndex:null,barycoord:null,object:s}}const ch=new P,hh=new P;class uh extends np{constructor(t,e){super(t,e),this.isLineSegments=!0,this.type="LineSegments"}computeLineDistances(){const t=this.geometry;if(t.index===null){const e=t.attributes.position,n=[];for(let i=0,r=e.count;i<r;i+=2)ch.fromBufferAttribute(e,i),hh.fromBufferAttribute(e,i+1),n[i]=i===0?0:n[i-1],n[i+1]=n[i]+ch.distanceTo(hh);t.setAttribute("lineDistance",new Wt(n,1))}else It("LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}}class ip extends Wi{constructor(t){super(),this.isPointsMaterial=!0,this.type="PointsMaterial",this.color=new ct(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.alphaMap=t.alphaMap,this.size=t.size,this.sizeAttenuation=t.sizeAttenuation,this.fog=t.fog,this}}const dh=new Jt,Fl=new Va,ea=new Hi,na=new P;class fh extends ve{constructor(t=new _e,e=new ip){super(),this.isPoints=!0,this.type="Points",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}raycast(t,e){const n=this.geometry,i=this.matrixWorld,r=t.params.Points.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),ea.copy(n.boundingSphere),ea.applyMatrix4(i),ea.radius+=r,t.ray.intersectsSphere(ea)===!1)return;dh.copy(i).invert(),Fl.copy(t.ray).applyMatrix4(dh);const o=r/((this.scale.x+this.scale.y+this.scale.z)/3),l=o*o,c=n.index,u=n.attributes.position;if(c!==null){const d=Math.max(0,a.start),f=Math.min(c.count,a.start+a.count);for(let p=d,x=f;p<x;p++){const g=c.getX(p);na.fromBufferAttribute(u,g),ph(na,g,l,i,t,e,this)}}else{const d=Math.max(0,a.start),f=Math.min(u.count,a.start+a.count);for(let p=d,x=f;p<x;p++)na.fromBufferAttribute(u,p),ph(na,p,l,i,t,e,this)}}updateMorphTargets(){const e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){const i=e[n[0]];if(i!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=i.length;r<a;r++){const o=i[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}}function ph(s,t,e,n,i,r,a){const o=Fl.distanceSqToPoint(s);if(o<e){const l=new P;Fl.closestPointToPoint(s,l),l.applyMatrix4(n);const c=i.ray.origin.distanceTo(l);if(c<i.near||c>i.far)return;r.push({distance:c,distanceToRay:Math.sqrt(o),point:l,index:t,face:null,faceIndex:null,barycoord:null,object:a})}}class yr extends qe{constructor(t,e,n=On,i,r,a,o=Fe,l=Fe,c,h=ei,u=1){if(h!==ei&&h!==Ui)throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");const d={width:t,height:e,depth:u};super(d,i,r,a,o,l,h,n,c),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(t){return super.copy(t),this.source=new cc(Object.assign({},t.image)),this.compareFunction=t.compareFunction,this}toJSON(t){const e=super.toJSON(t);return this.compareFunction!==null&&(e.compareFunction=this.compareFunction),e}}class sp extends yr{constructor(t,e=On,n=ki,i,r,a=Fe,o=Fe,l,c=ei){const h={width:t,height:t,depth:1},u=[h,h,h,h,h,h];super(t,t,e,n,i,r,a,o,l,c),this.image=u,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(t){this.image=t}}class Wu extends qe{constructor(t=null){super(),this.sourceTexture=t,this.isExternalTexture=!0}copy(t){return super.copy(t),this.sourceTexture=t.sourceTexture,this}}class or extends _e{constructor(t=1,e=1,n=4,i=8,r=1){super(),this.type="CapsuleGeometry",this.parameters={radius:t,height:e,capSegments:n,radialSegments:i,heightSegments:r},e=Math.max(0,e),n=Math.max(1,Math.floor(n)),i=Math.max(3,Math.floor(i)),r=Math.max(1,Math.floor(r));const a=[],o=[],l=[],c=[],h=e/2,u=Math.PI/2*t,d=e,f=2*u+d,p=n*2+r,x=i+1,g=new P,m=new P;for(let M=0;M<=p;M++){let S=0,y=0,w=0,T=0;if(M<=n){const _=M/n,b=_*Math.PI/2;y=-h-t*Math.cos(b),w=t*Math.sin(b),T=-t*Math.cos(b),S=_*u}else if(M<=n+r){const _=(M-n)/r;y=-h+_*e,w=t,T=0,S=u+_*d}else{const _=(M-n-r)/n,b=_*Math.PI/2;y=h+t*Math.sin(b),w=t*Math.cos(b),T=t*Math.sin(b),S=u+d+_*u}const C=Math.max(0,Math.min(1,S/f));let D=0;M===0?D=.5/i:M===p&&(D=-.5/i);for(let _=0;_<=i;_++){const b=_/i,L=b*Math.PI*2,F=Math.sin(L),O=Math.cos(L);m.x=-w*O,m.y=y,m.z=w*F,o.push(m.x,m.y,m.z),g.set(-w*O,T,w*F),g.normalize(),l.push(g.x,g.y,g.z),c.push(b+D,C)}if(M>0){const _=(M-1)*x;for(let b=0;b<i;b++){const L=_+b,F=_+b+1,O=M*x+b,V=M*x+b+1;a.push(L,F,O),a.push(F,V,O)}}}this.setIndex(a),this.setAttribute("position",new Wt(o,3)),this.setAttribute("normal",new Wt(l,3)),this.setAttribute("uv",new Wt(c,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new or(t.radius,t.height,t.capSegments,t.radialSegments,t.heightSegments)}}class _s extends _e{constructor(t=1,e=32,n=0,i=Math.PI*2){super(),this.type="CircleGeometry",this.parameters={radius:t,segments:e,thetaStart:n,thetaLength:i},e=Math.max(3,e);const r=[],a=[],o=[],l=[],c=new P,h=new gt;a.push(0,0,0),o.push(0,0,1),l.push(.5,.5);for(let u=0,d=3;u<=e;u++,d+=3){const f=n+u/e*i;c.x=t*Math.cos(f),c.y=t*Math.sin(f),a.push(c.x,c.y,c.z),o.push(0,0,1),h.x=(a[d]/t+1)/2,h.y=(a[d+1]/t+1)/2,l.push(h.x,h.y)}for(let u=1;u<=e;u++)r.push(u,u+1,0);this.setIndex(r),this.setAttribute("position",new Wt(a,3)),this.setAttribute("normal",new Wt(o,3)),this.setAttribute("uv",new Wt(l,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new _s(t.radius,t.segments,t.thetaStart,t.thetaLength)}}class Mr extends _e{constructor(t=1,e=1,n=1,i=32,r=1,a=!1,o=0,l=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:t,radiusBottom:e,height:n,radialSegments:i,heightSegments:r,openEnded:a,thetaStart:o,thetaLength:l};const c=this;i=Math.floor(i),r=Math.floor(r);const h=[],u=[],d=[],f=[];let p=0;const x=[],g=n/2;let m=0;M(),a===!1&&(t>0&&S(!0),e>0&&S(!1)),this.setIndex(h),this.setAttribute("position",new Wt(u,3)),this.setAttribute("normal",new Wt(d,3)),this.setAttribute("uv",new Wt(f,2));function M(){const y=new P,w=new P;let T=0;const C=(e-t)/n;for(let D=0;D<=r;D++){const _=[],b=D/r,L=b*(e-t)+t;for(let F=0;F<=i;F++){const O=F/i,V=O*l+o,q=Math.sin(V),G=Math.cos(V);w.x=L*q,w.y=-b*n+g,w.z=L*G,u.push(w.x,w.y,w.z),y.set(q,C,G).normalize(),d.push(y.x,y.y,y.z),f.push(O,1-b),_.push(p++)}x.push(_)}for(let D=0;D<i;D++)for(let _=0;_<r;_++){const b=x[_][D],L=x[_+1][D],F=x[_+1][D+1],O=x[_][D+1];(t>0||_!==0)&&(h.push(b,L,O),T+=3),(e>0||_!==r-1)&&(h.push(L,F,O),T+=3)}c.addGroup(m,T,0),m+=T}function S(y){const w=p,T=new gt,C=new P;let D=0;const _=y===!0?t:e,b=y===!0?1:-1;for(let F=1;F<=i;F++)u.push(0,g*b,0),d.push(0,b,0),f.push(.5,.5),p++;const L=p;for(let F=0;F<=i;F++){const V=F/i*l+o,q=Math.cos(V),G=Math.sin(V);C.x=_*G,C.y=g*b,C.z=_*q,u.push(C.x,C.y,C.z),d.push(0,b,0),T.x=q*.5+.5,T.y=G*.5*b+.5,f.push(T.x,T.y),p++}for(let F=0;F<i;F++){const O=w+F,V=L+F;y===!0?h.push(V,V+1,O):h.push(V+1,V,O),D+=3}c.addGroup(m,D,y===!0?1:2),m+=D}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Mr(t.radiusTop,t.radiusBottom,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}}class Lr extends _e{constructor(t=[],e=[],n=1,i=0){super(),this.type="PolyhedronGeometry",this.parameters={vertices:t,indices:e,radius:n,detail:i};const r=[],a=[];o(i),c(n),h(),this.setAttribute("position",new Wt(r,3)),this.setAttribute("normal",new Wt(r.slice(),3)),this.setAttribute("uv",new Wt(a,2)),i===0?this.computeVertexNormals():this.normalizeNormals();function o(M){const S=new P,y=new P,w=new P;for(let T=0;T<e.length;T+=3)f(e[T+0],S),f(e[T+1],y),f(e[T+2],w),l(S,y,w,M)}function l(M,S,y,w){const T=w+1,C=[];for(let D=0;D<=T;D++){C[D]=[];const _=M.clone().lerp(y,D/T),b=S.clone().lerp(y,D/T),L=T-D;for(let F=0;F<=L;F++)F===0&&D===T?C[D][F]=_:C[D][F]=_.clone().lerp(b,F/L)}for(let D=0;D<T;D++)for(let _=0;_<2*(T-D)-1;_++){const b=Math.floor(_/2);_%2===0?(d(C[D][b+1]),d(C[D+1][b]),d(C[D][b])):(d(C[D][b+1]),d(C[D+1][b+1]),d(C[D+1][b]))}}function c(M){const S=new P;for(let y=0;y<r.length;y+=3)S.x=r[y+0],S.y=r[y+1],S.z=r[y+2],S.normalize().multiplyScalar(M),r[y+0]=S.x,r[y+1]=S.y,r[y+2]=S.z}function h(){const M=new P;for(let S=0;S<r.length;S+=3){M.x=r[S+0],M.y=r[S+1],M.z=r[S+2];const y=g(M)/2/Math.PI+.5,w=m(M)/Math.PI+.5;a.push(y,1-w)}p(),u()}function u(){for(let M=0;M<a.length;M+=6){const S=a[M+0],y=a[M+2],w=a[M+4],T=Math.max(S,y,w),C=Math.min(S,y,w);T>.9&&C<.1&&(S<.2&&(a[M+0]+=1),y<.2&&(a[M+2]+=1),w<.2&&(a[M+4]+=1))}}function d(M){r.push(M.x,M.y,M.z)}function f(M,S){const y=M*3;S.x=t[y+0],S.y=t[y+1],S.z=t[y+2]}function p(){const M=new P,S=new P,y=new P,w=new P,T=new gt,C=new gt,D=new gt;for(let _=0,b=0;_<r.length;_+=9,b+=6){M.set(r[_+0],r[_+1],r[_+2]),S.set(r[_+3],r[_+4],r[_+5]),y.set(r[_+6],r[_+7],r[_+8]),T.set(a[b+0],a[b+1]),C.set(a[b+2],a[b+3]),D.set(a[b+4],a[b+5]),w.copy(M).add(S).add(y).divideScalar(3);const L=g(w);x(T,b+0,M,L),x(C,b+2,S,L),x(D,b+4,y,L)}}function x(M,S,y,w){w<0&&M.x===1&&(a[S]=M.x-1),y.x===0&&y.z===0&&(a[S]=w/2/Math.PI+.5)}function g(M){return Math.atan2(M.z,-M.x)}function m(M){return Math.atan2(-M.y,Math.sqrt(M.x*M.x+M.z*M.z))}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Lr(t.vertices,t.indices,t.radius,t.detail)}}class pc extends Lr{constructor(t=1,e=0){const n=(1+Math.sqrt(5))/2,i=1/n,r=[-1,-1,-1,-1,-1,1,-1,1,-1,-1,1,1,1,-1,-1,1,-1,1,1,1,-1,1,1,1,0,-i,-n,0,-i,n,0,i,-n,0,i,n,-i,-n,0,-i,n,0,i,-n,0,i,n,0,-n,0,-i,n,0,-i,-n,0,i,n,0,i],a=[3,11,7,3,7,15,3,15,13,7,19,17,7,17,6,7,6,15,17,4,8,17,8,10,17,10,6,8,0,16,8,16,2,8,2,10,0,12,1,0,1,18,0,18,16,6,10,2,6,2,13,6,13,15,2,16,18,2,18,3,2,3,13,18,1,9,18,9,11,18,11,3,4,14,12,4,12,0,4,0,8,11,9,5,11,5,19,11,19,7,19,5,14,19,14,4,19,4,17,1,12,14,1,14,5,1,5,9];super(r,a,t,e),this.type="DodecahedronGeometry",this.parameters={radius:t,detail:e}}static fromJSON(t){return new pc(t.radius,t.detail)}}class Gn{constructor(){this.type="Curve",this.arcLengthDivisions=200,this.needsUpdate=!1,this.cacheArcLengths=null}getPoint(){It("Curve: .getPoint() not implemented.")}getPointAt(t,e){const n=this.getUtoTmapping(t);return this.getPoint(n,e)}getPoints(t=5){const e=[];for(let n=0;n<=t;n++)e.push(this.getPoint(n/t));return e}getSpacedPoints(t=5){const e=[];for(let n=0;n<=t;n++)e.push(this.getPointAt(n/t));return e}getLength(){const t=this.getLengths();return t[t.length-1]}getLengths(t=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===t+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;const e=[];let n,i=this.getPoint(0),r=0;e.push(0);for(let a=1;a<=t;a++)n=this.getPoint(a/t),r+=n.distanceTo(i),e.push(r),i=n;return this.cacheArcLengths=e,e}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(t,e=null){const n=this.getLengths();let i=0;const r=n.length;let a;e?a=e:a=t*n[r-1];let o=0,l=r-1,c;for(;o<=l;)if(i=Math.floor(o+(l-o)/2),c=n[i]-a,c<0)o=i+1;else if(c>0)l=i-1;else{l=i;break}if(i=l,n[i]===a)return i/(r-1);const h=n[i],d=n[i+1]-h,f=(a-h)/d;return(i+f)/(r-1)}getTangent(t,e){let i=t-1e-4,r=t+1e-4;i<0&&(i=0),r>1&&(r=1);const a=this.getPoint(i),o=this.getPoint(r),l=e||(a.isVector2?new gt:new P);return l.copy(o).sub(a).normalize(),l}getTangentAt(t,e){const n=this.getUtoTmapping(t);return this.getTangent(n,e)}computeFrenetFrames(t,e=!1){const n=new P,i=[],r=[],a=[],o=new P,l=new Jt;for(let f=0;f<=t;f++){const p=f/t;i[f]=this.getTangentAt(p,new P)}r[0]=new P,a[0]=new P;let c=Number.MAX_VALUE;const h=Math.abs(i[0].x),u=Math.abs(i[0].y),d=Math.abs(i[0].z);h<=c&&(c=h,n.set(1,0,0)),u<=c&&(c=u,n.set(0,1,0)),d<=c&&n.set(0,0,1),o.crossVectors(i[0],n).normalize(),r[0].crossVectors(i[0],o),a[0].crossVectors(i[0],r[0]);for(let f=1;f<=t;f++){if(r[f]=r[f-1].clone(),a[f]=a[f-1].clone(),o.crossVectors(i[f-1],i[f]),o.length()>Number.EPSILON){o.normalize();const p=Math.acos(Ht(i[f-1].dot(i[f]),-1,1));r[f].applyMatrix4(l.makeRotationAxis(o,p))}a[f].crossVectors(i[f],r[f])}if(e===!0){let f=Math.acos(Ht(r[0].dot(r[t]),-1,1));f/=t,i[0].dot(o.crossVectors(r[0],r[t]))>0&&(f=-f);for(let p=1;p<=t;p++)r[p].applyMatrix4(l.makeRotationAxis(i[p],f*p)),a[p].crossVectors(i[p],r[p])}return{tangents:i,normals:r,binormals:a}}clone(){return new this.constructor().copy(this)}copy(t){return this.arcLengthDivisions=t.arcLengthDivisions,this}toJSON(){const t={metadata:{version:4.7,type:"Curve",generator:"Curve.toJSON"}};return t.arcLengthDivisions=this.arcLengthDivisions,t.type=this.type,t}fromJSON(t){return this.arcLengthDivisions=t.arcLengthDivisions,this}}class mc extends Gn{constructor(t=0,e=0,n=1,i=1,r=0,a=Math.PI*2,o=!1,l=0){super(),this.isEllipseCurve=!0,this.type="EllipseCurve",this.aX=t,this.aY=e,this.xRadius=n,this.yRadius=i,this.aStartAngle=r,this.aEndAngle=a,this.aClockwise=o,this.aRotation=l}getPoint(t,e=new gt){const n=e,i=Math.PI*2;let r=this.aEndAngle-this.aStartAngle;const a=Math.abs(r)<Number.EPSILON;for(;r<0;)r+=i;for(;r>i;)r-=i;r<Number.EPSILON&&(a?r=0:r=i),this.aClockwise===!0&&!a&&(r===i?r=-i:r=r-i);const o=this.aStartAngle+t*r;let l=this.aX+this.xRadius*Math.cos(o),c=this.aY+this.yRadius*Math.sin(o);if(this.aRotation!==0){const h=Math.cos(this.aRotation),u=Math.sin(this.aRotation),d=l-this.aX,f=c-this.aY;l=d*h-f*u+this.aX,c=d*u+f*h+this.aY}return n.set(l,c)}copy(t){return super.copy(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}toJSON(){const t=super.toJSON();return t.aX=this.aX,t.aY=this.aY,t.xRadius=this.xRadius,t.yRadius=this.yRadius,t.aStartAngle=this.aStartAngle,t.aEndAngle=this.aEndAngle,t.aClockwise=this.aClockwise,t.aRotation=this.aRotation,t}fromJSON(t){return super.fromJSON(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}}class rp extends mc{constructor(t,e,n,i,r,a){super(t,e,n,n,i,r,a),this.isArcCurve=!0,this.type="ArcCurve"}}function gc(){let s=0,t=0,e=0,n=0;function i(r,a,o,l){s=r,t=o,e=-3*r+3*a-2*o-l,n=2*r-2*a+o+l}return{initCatmullRom:function(r,a,o,l,c){i(a,o,c*(o-r),c*(l-a))},initNonuniformCatmullRom:function(r,a,o,l,c,h,u){let d=(a-r)/c-(o-r)/(c+h)+(o-a)/h,f=(o-a)/h-(l-a)/(h+u)+(l-o)/u;d*=h,f*=h,i(a,o,d,f)},calc:function(r){const a=r*r,o=a*r;return s+t*r+e*a+n*o}}}const ia=new P,Mo=new gc,So=new gc,bo=new gc;class ap extends Gn{constructor(t=[],e=!1,n="centripetal",i=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=t,this.closed=e,this.curveType=n,this.tension=i}getPoint(t,e=new P){const n=e,i=this.points,r=i.length,a=(r-(this.closed?0:1))*t;let o=Math.floor(a),l=a-o;this.closed?o+=o>0?0:(Math.floor(Math.abs(o)/r)+1)*r:l===0&&o===r-1&&(o=r-2,l=1);let c,h;this.closed||o>0?c=i[(o-1)%r]:(ia.subVectors(i[0],i[1]).add(i[0]),c=ia);const u=i[o%r],d=i[(o+1)%r];if(this.closed||o+2<r?h=i[(o+2)%r]:(ia.subVectors(i[r-1],i[r-2]).add(i[r-1]),h=ia),this.curveType==="centripetal"||this.curveType==="chordal"){const f=this.curveType==="chordal"?.5:.25;let p=Math.pow(c.distanceToSquared(u),f),x=Math.pow(u.distanceToSquared(d),f),g=Math.pow(d.distanceToSquared(h),f);x<1e-4&&(x=1),p<1e-4&&(p=x),g<1e-4&&(g=x),Mo.initNonuniformCatmullRom(c.x,u.x,d.x,h.x,p,x,g),So.initNonuniformCatmullRom(c.y,u.y,d.y,h.y,p,x,g),bo.initNonuniformCatmullRom(c.z,u.z,d.z,h.z,p,x,g)}else this.curveType==="catmullrom"&&(Mo.initCatmullRom(c.x,u.x,d.x,h.x,this.tension),So.initCatmullRom(c.y,u.y,d.y,h.y,this.tension),bo.initCatmullRom(c.z,u.z,d.z,h.z,this.tension));return n.set(Mo.calc(l),So.calc(l),bo.calc(l)),n}copy(t){super.copy(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){const i=t.points[e];this.points.push(i.clone())}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}toJSON(){const t=super.toJSON();t.points=[];for(let e=0,n=this.points.length;e<n;e++){const i=this.points[e];t.points.push(i.toArray())}return t.closed=this.closed,t.curveType=this.curveType,t.tension=this.tension,t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){const i=t.points[e];this.points.push(new P().fromArray(i))}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}}function mh(s,t,e,n,i){const r=(n-t)*.5,a=(i-e)*.5,o=s*s,l=s*o;return(2*e-2*n+r+a)*l+(-3*e+3*n-2*r-a)*o+r*s+e}function op(s,t){const e=1-s;return e*e*t}function lp(s,t){return 2*(1-s)*s*t}function cp(s,t){return s*s*t}function lr(s,t,e,n){return op(s,t)+lp(s,e)+cp(s,n)}function hp(s,t){const e=1-s;return e*e*e*t}function up(s,t){const e=1-s;return 3*e*e*s*t}function dp(s,t){return 3*(1-s)*s*s*t}function fp(s,t){return s*s*s*t}function cr(s,t,e,n,i){return hp(s,t)+up(s,e)+dp(s,n)+fp(s,i)}class Xu extends Gn{constructor(t=new gt,e=new gt,n=new gt,i=new gt){super(),this.isCubicBezierCurve=!0,this.type="CubicBezierCurve",this.v0=t,this.v1=e,this.v2=n,this.v3=i}getPoint(t,e=new gt){const n=e,i=this.v0,r=this.v1,a=this.v2,o=this.v3;return n.set(cr(t,i.x,r.x,a.x,o.x),cr(t,i.y,r.y,a.y,o.y)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){const t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}}class pp extends Gn{constructor(t=new P,e=new P,n=new P,i=new P){super(),this.isCubicBezierCurve3=!0,this.type="CubicBezierCurve3",this.v0=t,this.v1=e,this.v2=n,this.v3=i}getPoint(t,e=new P){const n=e,i=this.v0,r=this.v1,a=this.v2,o=this.v3;return n.set(cr(t,i.x,r.x,a.x,o.x),cr(t,i.y,r.y,a.y,o.y),cr(t,i.z,r.z,a.z,o.z)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){const t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}}class qu extends Gn{constructor(t=new gt,e=new gt){super(),this.isLineCurve=!0,this.type="LineCurve",this.v1=t,this.v2=e}getPoint(t,e=new gt){const n=e;return t===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(t).add(this.v1)),n}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new gt){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){const t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}}class mp extends Gn{constructor(t=new P,e=new P){super(),this.isLineCurve3=!0,this.type="LineCurve3",this.v1=t,this.v2=e}getPoint(t,e=new P){const n=e;return t===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(t).add(this.v1)),n}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new P){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){const t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}}class Yu extends Gn{constructor(t=new gt,e=new gt,n=new gt){super(),this.isQuadraticBezierCurve=!0,this.type="QuadraticBezierCurve",this.v0=t,this.v1=e,this.v2=n}getPoint(t,e=new gt){const n=e,i=this.v0,r=this.v1,a=this.v2;return n.set(lr(t,i.x,r.x,a.x),lr(t,i.y,r.y,a.y)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){const t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}}class gp extends Gn{constructor(t=new P,e=new P,n=new P){super(),this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=t,this.v1=e,this.v2=n}getPoint(t,e=new P){const n=e,i=this.v0,r=this.v1,a=this.v2;return n.set(lr(t,i.x,r.x,a.x),lr(t,i.y,r.y,a.y),lr(t,i.z,r.z,a.z)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){const t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}}class ju extends Gn{constructor(t=[]){super(),this.isSplineCurve=!0,this.type="SplineCurve",this.points=t}getPoint(t,e=new gt){const n=e,i=this.points,r=(i.length-1)*t,a=Math.floor(r),o=r-a,l=i[a===0?a:a-1],c=i[a],h=i[a>i.length-2?i.length-1:a+1],u=i[a>i.length-3?i.length-1:a+2];return n.set(mh(o,l.x,c.x,h.x,u.x),mh(o,l.y,c.y,h.y,u.y)),n}copy(t){super.copy(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){const i=t.points[e];this.points.push(i.clone())}return this}toJSON(){const t=super.toJSON();t.points=[];for(let e=0,n=this.points.length;e<n;e++){const i=this.points[e];t.points.push(i.toArray())}return t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){const i=t.points[e];this.points.push(new gt().fromArray(i))}return this}}var gh=Object.freeze({__proto__:null,ArcCurve:rp,CatmullRomCurve3:ap,CubicBezierCurve:Xu,CubicBezierCurve3:pp,EllipseCurve:mc,LineCurve:qu,LineCurve3:mp,QuadraticBezierCurve:Yu,QuadraticBezierCurve3:gp,SplineCurve:ju});class xp extends Gn{constructor(){super(),this.type="CurvePath",this.curves=[],this.autoClose=!1}add(t){this.curves.push(t)}closePath(){const t=this.curves[0].getPoint(0),e=this.curves[this.curves.length-1].getPoint(1);if(!t.equals(e)){const n=t.isVector2===!0?"LineCurve":"LineCurve3";this.curves.push(new gh[n](e,t))}return this}getPoint(t,e){const n=t*this.getLength(),i=this.getCurveLengths();let r=0;for(;r<i.length;){if(i[r]>=n){const a=i[r]-n,o=this.curves[r],l=o.getLength(),c=l===0?0:1-a/l;return o.getPointAt(c,e)}r++}return null}getLength(){const t=this.getCurveLengths();return t[t.length-1]}updateArcLengths(){this.needsUpdate=!0,this.cacheLengths=null,this.getCurveLengths()}getCurveLengths(){if(this.cacheLengths&&this.cacheLengths.length===this.curves.length)return this.cacheLengths;const t=[];let e=0;for(let n=0,i=this.curves.length;n<i;n++)e+=this.curves[n].getLength(),t.push(e);return this.cacheLengths=t,t}getSpacedPoints(t=40){const e=[];for(let n=0;n<=t;n++)e.push(this.getPoint(n/t));return this.autoClose&&e.push(e[0]),e}getPoints(t=12){const e=[];let n;for(let i=0,r=this.curves;i<r.length;i++){const a=r[i],o=a.isEllipseCurve?t*2:a.isLineCurve||a.isLineCurve3?1:a.isSplineCurve?t*a.points.length:t,l=a.getPoints(o);for(let c=0;c<l.length;c++){const h=l[c];n&&n.equals(h)||(e.push(h),n=h)}}return this.autoClose&&e.length>1&&!e[e.length-1].equals(e[0])&&e.push(e[0]),e}copy(t){super.copy(t),this.curves=[];for(let e=0,n=t.curves.length;e<n;e++){const i=t.curves[e];this.curves.push(i.clone())}return this.autoClose=t.autoClose,this}toJSON(){const t=super.toJSON();t.autoClose=this.autoClose,t.curves=[];for(let e=0,n=this.curves.length;e<n;e++){const i=this.curves[e];t.curves.push(i.toJSON())}return t}fromJSON(t){super.fromJSON(t),this.autoClose=t.autoClose,this.curves=[];for(let e=0,n=t.curves.length;e<n;e++){const i=t.curves[e];this.curves.push(new gh[i.type]().fromJSON(i))}return this}}class xh extends xp{constructor(t){super(),this.type="Path",this.currentPoint=new gt,t&&this.setFromPoints(t)}setFromPoints(t){this.moveTo(t[0].x,t[0].y);for(let e=1,n=t.length;e<n;e++)this.lineTo(t[e].x,t[e].y);return this}moveTo(t,e){return this.currentPoint.set(t,e),this}lineTo(t,e){const n=new qu(this.currentPoint.clone(),new gt(t,e));return this.curves.push(n),this.currentPoint.set(t,e),this}quadraticCurveTo(t,e,n,i){const r=new Yu(this.currentPoint.clone(),new gt(t,e),new gt(n,i));return this.curves.push(r),this.currentPoint.set(n,i),this}bezierCurveTo(t,e,n,i,r,a){const o=new Xu(this.currentPoint.clone(),new gt(t,e),new gt(n,i),new gt(r,a));return this.curves.push(o),this.currentPoint.set(r,a),this}splineThru(t){const e=[this.currentPoint.clone()].concat(t),n=new ju(e);return this.curves.push(n),this.currentPoint.copy(t[t.length-1]),this}arc(t,e,n,i,r,a){const o=this.currentPoint.x,l=this.currentPoint.y;return this.absarc(t+o,e+l,n,i,r,a),this}absarc(t,e,n,i,r,a){return this.absellipse(t,e,n,n,i,r,a),this}ellipse(t,e,n,i,r,a,o,l){const c=this.currentPoint.x,h=this.currentPoint.y;return this.absellipse(t+c,e+h,n,i,r,a,o,l),this}absellipse(t,e,n,i,r,a,o,l){const c=new mc(t,e,n,i,r,a,o,l);if(this.curves.length>0){const u=c.getPoint(0);u.equals(this.currentPoint)||this.lineTo(u.x,u.y)}this.curves.push(c);const h=c.getPoint(1);return this.currentPoint.copy(h),this}copy(t){return super.copy(t),this.currentPoint.copy(t.currentPoint),this}toJSON(){const t=super.toJSON();return t.currentPoint=this.currentPoint.toArray(),t}fromJSON(t){return super.fromJSON(t),this.currentPoint.fromArray(t.currentPoint),this}}class $u extends xh{constructor(t){super(t),this.uuid=Gi(),this.type="Shape",this.holes=[]}getPointsHoles(t){const e=[];for(let n=0,i=this.holes.length;n<i;n++)e[n]=this.holes[n].getPoints(t);return e}extractPoints(t){return{shape:this.getPoints(t),holes:this.getPointsHoles(t)}}copy(t){super.copy(t),this.holes=[];for(let e=0,n=t.holes.length;e<n;e++){const i=t.holes[e];this.holes.push(i.clone())}return this}toJSON(){const t=super.toJSON();t.uuid=this.uuid,t.holes=[];for(let e=0,n=this.holes.length;e<n;e++){const i=this.holes[e];t.holes.push(i.toJSON())}return t}fromJSON(t){super.fromJSON(t),this.uuid=t.uuid,this.holes=[];for(let e=0,n=t.holes.length;e<n;e++){const i=t.holes[e];this.holes.push(new xh().fromJSON(i))}return this}}function vp(s,t,e=2){const n=t&&t.length,i=n?t[0]*e:s.length;let r=Ku(s,0,i,e,!0);const a=[];if(!r||r.next===r.prev)return a;let o,l,c;if(n&&(r=bp(s,t,r,e)),s.length>80*e){o=s[0],l=s[1];let h=o,u=l;for(let d=e;d<i;d+=e){const f=s[d],p=s[d+1];f<o&&(o=f),p<l&&(l=p),f>h&&(h=f),p>u&&(u=p)}c=Math.max(h-o,u-l),c=c!==0?32767/c:0}return Sr(r,a,e,o,l,c,0),a}function Ku(s,t,e,n,i){let r;if(i===Up(s,t,e,n)>0)for(let a=t;a<e;a+=n)r=vh(a/n|0,s[a],s[a+1],r);else for(let a=e-n;a>=t;a-=n)r=vh(a/n|0,s[a],s[a+1],r);return r&&As(r,r.next)&&(Er(r),r=r.next),r}function Bi(s,t){if(!s)return s;t||(t=s);let e=s,n;do if(n=!1,!e.steiner&&(As(e,e.next)||xe(e.prev,e,e.next)===0)){if(Er(e),e=t=e.prev,e===e.next)break;n=!0}else e=e.next;while(n||e!==t);return t}function Sr(s,t,e,n,i,r,a){if(!s)return;!a&&r&&Cp(s,n,i,r);let o=s;for(;s.prev!==s.next;){const l=s.prev,c=s.next;if(r?yp(s,n,i,r):_p(s)){t.push(l.i,s.i,c.i),Er(s),s=c.next,o=c.next;continue}if(s=c,s===o){a?a===1?(s=Mp(Bi(s),t),Sr(s,t,e,n,i,r,2)):a===2&&Sp(s,t,e,n,i,r):Sr(Bi(s),t,e,n,i,r,1);break}}}function _p(s){const t=s.prev,e=s,n=s.next;if(xe(t,e,n)>=0)return!1;const i=t.x,r=e.x,a=n.x,o=t.y,l=e.y,c=n.y,h=Math.min(i,r,a),u=Math.min(o,l,c),d=Math.max(i,r,a),f=Math.max(o,l,c);let p=n.next;for(;p!==t;){if(p.x>=h&&p.x<=d&&p.y>=u&&p.y<=f&&Js(i,o,r,l,a,c,p.x,p.y)&&xe(p.prev,p,p.next)>=0)return!1;p=p.next}return!0}function yp(s,t,e,n){const i=s.prev,r=s,a=s.next;if(xe(i,r,a)>=0)return!1;const o=i.x,l=r.x,c=a.x,h=i.y,u=r.y,d=a.y,f=Math.min(o,l,c),p=Math.min(h,u,d),x=Math.max(o,l,c),g=Math.max(h,u,d),m=kl(f,p,t,e,n),M=kl(x,g,t,e,n);let S=s.prevZ,y=s.nextZ;for(;S&&S.z>=m&&y&&y.z<=M;){if(S.x>=f&&S.x<=x&&S.y>=p&&S.y<=g&&S!==i&&S!==a&&Js(o,h,l,u,c,d,S.x,S.y)&&xe(S.prev,S,S.next)>=0||(S=S.prevZ,y.x>=f&&y.x<=x&&y.y>=p&&y.y<=g&&y!==i&&y!==a&&Js(o,h,l,u,c,d,y.x,y.y)&&xe(y.prev,y,y.next)>=0))return!1;y=y.nextZ}for(;S&&S.z>=m;){if(S.x>=f&&S.x<=x&&S.y>=p&&S.y<=g&&S!==i&&S!==a&&Js(o,h,l,u,c,d,S.x,S.y)&&xe(S.prev,S,S.next)>=0)return!1;S=S.prevZ}for(;y&&y.z<=M;){if(y.x>=f&&y.x<=x&&y.y>=p&&y.y<=g&&y!==i&&y!==a&&Js(o,h,l,u,c,d,y.x,y.y)&&xe(y.prev,y,y.next)>=0)return!1;y=y.nextZ}return!0}function Mp(s,t){let e=s;do{const n=e.prev,i=e.next.next;!As(n,i)&&Ju(n,e,e.next,i)&&br(n,i)&&br(i,n)&&(t.push(n.i,e.i,i.i),Er(e),Er(e.next),e=s=i),e=e.next}while(e!==s);return Bi(e)}function Sp(s,t,e,n,i,r){let a=s;do{let o=a.next.next;for(;o!==a.prev;){if(a.i!==o.i&&Lp(a,o)){let l=Qu(a,o);a=Bi(a,a.next),l=Bi(l,l.next),Sr(a,t,e,n,i,r,0),Sr(l,t,e,n,i,r,0);return}o=o.next}a=a.next}while(a!==s)}function bp(s,t,e,n){const i=[];for(let r=0,a=t.length;r<a;r++){const o=t[r]*n,l=r<a-1?t[r+1]*n:s.length,c=Ku(s,o,l,n,!1);c===c.next&&(c.steiner=!0),i.push(Pp(c))}i.sort(Ep);for(let r=0;r<i.length;r++)e=wp(i[r],e);return e}function Ep(s,t){let e=s.x-t.x;if(e===0&&(e=s.y-t.y,e===0)){const n=(s.next.y-s.y)/(s.next.x-s.x),i=(t.next.y-t.y)/(t.next.x-t.x);e=n-i}return e}function wp(s,t){const e=Tp(s,t);if(!e)return t;const n=Qu(e,s);return Bi(n,n.next),Bi(e,e.next)}function Tp(s,t){let e=t;const n=s.x,i=s.y;let r=-1/0,a;if(As(s,e))return e;do{if(As(s,e.next))return e.next;if(i<=e.y&&i>=e.next.y&&e.next.y!==e.y){const u=e.x+(i-e.y)*(e.next.x-e.x)/(e.next.y-e.y);if(u<=n&&u>r&&(r=u,a=e.x<e.next.x?e:e.next,u===n))return a}e=e.next}while(e!==t);if(!a)return null;const o=a,l=a.x,c=a.y;let h=1/0;e=a;do{if(n>=e.x&&e.x>=l&&n!==e.x&&Zu(i<c?n:r,i,l,c,i<c?r:n,i,e.x,e.y)){const u=Math.abs(i-e.y)/(n-e.x);br(e,s)&&(u<h||u===h&&(e.x>a.x||e.x===a.x&&Ap(a,e)))&&(a=e,h=u)}e=e.next}while(e!==o);return a}function Ap(s,t){return xe(s.prev,s,t.prev)<0&&xe(t.next,s,s.next)<0}function Cp(s,t,e,n){let i=s;do i.z===0&&(i.z=kl(i.x,i.y,t,e,n)),i.prevZ=i.prev,i.nextZ=i.next,i=i.next;while(i!==s);i.prevZ.nextZ=null,i.prevZ=null,Rp(i)}function Rp(s){let t,e=1;do{let n=s,i;s=null;let r=null;for(t=0;n;){t++;let a=n,o=0;for(let c=0;c<e&&(o++,a=a.nextZ,!!a);c++);let l=e;for(;o>0||l>0&&a;)o!==0&&(l===0||!a||n.z<=a.z)?(i=n,n=n.nextZ,o--):(i=a,a=a.nextZ,l--),r?r.nextZ=i:s=i,i.prevZ=r,r=i;n=a}r.nextZ=null,e*=2}while(t>1);return s}function kl(s,t,e,n,i){return s=(s-e)*i|0,t=(t-n)*i|0,s=(s|s<<8)&16711935,s=(s|s<<4)&252645135,s=(s|s<<2)&858993459,s=(s|s<<1)&1431655765,t=(t|t<<8)&16711935,t=(t|t<<4)&252645135,t=(t|t<<2)&858993459,t=(t|t<<1)&1431655765,s|t<<1}function Pp(s){let t=s,e=s;do(t.x<e.x||t.x===e.x&&t.y<e.y)&&(e=t),t=t.next;while(t!==s);return e}function Zu(s,t,e,n,i,r,a,o){return(i-a)*(t-o)>=(s-a)*(r-o)&&(s-a)*(n-o)>=(e-a)*(t-o)&&(e-a)*(r-o)>=(i-a)*(n-o)}function Js(s,t,e,n,i,r,a,o){return!(s===a&&t===o)&&Zu(s,t,e,n,i,r,a,o)}function Lp(s,t){return s.next.i!==t.i&&s.prev.i!==t.i&&!Ip(s,t)&&(br(s,t)&&br(t,s)&&Dp(s,t)&&(xe(s.prev,s,t.prev)||xe(s,t.prev,t))||As(s,t)&&xe(s.prev,s,s.next)>0&&xe(t.prev,t,t.next)>0)}function xe(s,t,e){return(t.y-s.y)*(e.x-t.x)-(t.x-s.x)*(e.y-t.y)}function As(s,t){return s.x===t.x&&s.y===t.y}function Ju(s,t,e,n){const i=ra(xe(s,t,e)),r=ra(xe(s,t,n)),a=ra(xe(e,n,s)),o=ra(xe(e,n,t));return!!(i!==r&&a!==o||i===0&&sa(s,e,t)||r===0&&sa(s,n,t)||a===0&&sa(e,s,n)||o===0&&sa(e,t,n))}function sa(s,t,e){return t.x<=Math.max(s.x,e.x)&&t.x>=Math.min(s.x,e.x)&&t.y<=Math.max(s.y,e.y)&&t.y>=Math.min(s.y,e.y)}function ra(s){return s>0?1:s<0?-1:0}function Ip(s,t){let e=s;do{if(e.i!==s.i&&e.next.i!==s.i&&e.i!==t.i&&e.next.i!==t.i&&Ju(e,e.next,s,t))return!0;e=e.next}while(e!==s);return!1}function br(s,t){return xe(s.prev,s,s.next)<0?xe(s,t,s.next)>=0&&xe(s,s.prev,t)>=0:xe(s,t,s.prev)<0||xe(s,s.next,t)<0}function Dp(s,t){let e=s,n=!1;const i=(s.x+t.x)/2,r=(s.y+t.y)/2;do e.y>r!=e.next.y>r&&e.next.y!==e.y&&i<(e.next.x-e.x)*(r-e.y)/(e.next.y-e.y)+e.x&&(n=!n),e=e.next;while(e!==s);return n}function Qu(s,t){const e=Ol(s.i,s.x,s.y),n=Ol(t.i,t.x,t.y),i=s.next,r=t.prev;return s.next=t,t.prev=s,e.next=i,i.prev=e,n.next=e,e.prev=n,r.next=n,n.prev=r,n}function vh(s,t,e,n){const i=Ol(s,t,e);return n?(i.next=n.next,i.prev=n,n.next.prev=i,n.next=i):(i.prev=i,i.next=i),i}function Er(s){s.next.prev=s.prev,s.prev.next=s.next,s.prevZ&&(s.prevZ.nextZ=s.nextZ),s.nextZ&&(s.nextZ.prevZ=s.prevZ)}function Ol(s,t,e){return{i:s,x:t,y:e,prev:null,next:null,z:0,prevZ:null,nextZ:null,steiner:!1}}function Up(s,t,e,n){let i=0;for(let r=t,a=e-n;r<e;r+=n)i+=(s[a]-s[r])*(s[r+1]+s[a+1]),a=r;return i}class Np{static triangulate(t,e,n=2){return vp(t,e,n)}}class hr{static area(t){const e=t.length;let n=0;for(let i=e-1,r=0;r<e;i=r++)n+=t[i].x*t[r].y-t[r].x*t[i].y;return n*.5}static isClockWise(t){return hr.area(t)<0}static triangulateShape(t,e){const n=[],i=[],r=[];_h(t),yh(n,t);let a=t.length;e.forEach(_h);for(let l=0;l<e.length;l++)i.push(a),a+=e[l].length,yh(n,e[l]);const o=Np.triangulate(n,i);for(let l=0;l<o.length;l+=3)r.push(o.slice(l,l+3));return r}}function _h(s){const t=s.length;t>2&&s[t-1].equals(s[0])&&s.pop()}function yh(s,t){for(let e=0;e<t.length;e++)s.push(t[e].x),s.push(t[e].y)}class Cs extends Lr{constructor(t=1,e=0){const n=(1+Math.sqrt(5))/2,i=[-1,n,0,1,n,0,-1,-n,0,1,-n,0,0,-1,n,0,1,n,0,-1,-n,0,1,-n,n,0,-1,n,0,1,-n,0,-1,-n,0,1],r=[0,11,5,0,5,1,0,1,7,0,7,10,0,10,11,1,5,9,5,11,4,11,10,2,10,7,6,7,1,8,3,9,4,3,4,2,3,2,6,3,6,8,3,8,9,4,9,5,2,4,11,6,2,10,8,6,7,9,8,1];super(i,r,t,e),this.type="IcosahedronGeometry",this.parameters={radius:t,detail:e}}static fromJSON(t){return new Cs(t.radius,t.detail)}}class wr extends Lr{constructor(t=1,e=0){const n=[1,0,0,-1,0,0,0,1,0,0,-1,0,0,0,1,0,0,-1],i=[0,2,4,0,4,3,0,3,5,0,5,2,1,2,5,1,5,3,1,3,4,1,4,2];super(n,i,t,e),this.type="OctahedronGeometry",this.parameters={radius:t,detail:e}}static fromJSON(t){return new wr(t.radius,t.detail)}}class Is extends _e{constructor(t=1,e=1,n=1,i=1){super(),this.type="PlaneGeometry",this.parameters={width:t,height:e,widthSegments:n,heightSegments:i};const r=t/2,a=e/2,o=Math.floor(n),l=Math.floor(i),c=o+1,h=l+1,u=t/o,d=e/l,f=[],p=[],x=[],g=[];for(let m=0;m<h;m++){const M=m*d-a;for(let S=0;S<c;S++){const y=S*u-r;p.push(y,-M,0),x.push(0,0,1),g.push(S/o),g.push(1-m/l)}}for(let m=0;m<l;m++)for(let M=0;M<o;M++){const S=M+c*m,y=M+c*(m+1),w=M+1+c*(m+1),T=M+1+c*m;f.push(S,y,T),f.push(y,w,T)}this.setIndex(f),this.setAttribute("position",new Wt(p,3)),this.setAttribute("normal",new Wt(x,3)),this.setAttribute("uv",new Wt(g,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Is(t.width,t.height,t.widthSegments,t.heightSegments)}}class xc extends _e{constructor(t=.5,e=1,n=32,i=1,r=0,a=Math.PI*2){super(),this.type="RingGeometry",this.parameters={innerRadius:t,outerRadius:e,thetaSegments:n,phiSegments:i,thetaStart:r,thetaLength:a},n=Math.max(3,n),i=Math.max(1,i);const o=[],l=[],c=[],h=[];let u=t;const d=(e-t)/i,f=new P,p=new gt;for(let x=0;x<=i;x++){for(let g=0;g<=n;g++){const m=r+g/n*a;f.x=u*Math.cos(m),f.y=u*Math.sin(m),l.push(f.x,f.y,f.z),c.push(0,0,1),p.x=(f.x/e+1)/2,p.y=(f.y/e+1)/2,h.push(p.x,p.y)}u+=d}for(let x=0;x<i;x++){const g=x*(n+1);for(let m=0;m<n;m++){const M=m+g,S=M,y=M+n+1,w=M+n+2,T=M+1;o.push(S,y,T),o.push(y,w,T)}}this.setIndex(o),this.setAttribute("position",new Wt(l,3)),this.setAttribute("normal",new Wt(c,3)),this.setAttribute("uv",new Wt(h,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new xc(t.innerRadius,t.outerRadius,t.thetaSegments,t.phiSegments,t.thetaStart,t.thetaLength)}}class vc extends _e{constructor(t=new $u([new gt(0,.5),new gt(-.5,-.5),new gt(.5,-.5)]),e=12){super(),this.type="ShapeGeometry",this.parameters={shapes:t,curveSegments:e};const n=[],i=[],r=[],a=[];let o=0,l=0;if(Array.isArray(t)===!1)c(t);else for(let h=0;h<t.length;h++)c(t[h]),this.addGroup(o,l,h),o+=l,l=0;this.setIndex(n),this.setAttribute("position",new Wt(i,3)),this.setAttribute("normal",new Wt(r,3)),this.setAttribute("uv",new Wt(a,2));function c(h){const u=i.length/3,d=h.extractPoints(e);let f=d.shape;const p=d.holes;hr.isClockWise(f)===!1&&(f=f.reverse());for(let g=0,m=p.length;g<m;g++){const M=p[g];hr.isClockWise(M)===!0&&(p[g]=M.reverse())}const x=hr.triangulateShape(f,p);for(let g=0,m=p.length;g<m;g++){const M=p[g];f=f.concat(M)}for(let g=0,m=f.length;g<m;g++){const M=f[g];i.push(M.x,M.y,0),r.push(0,0,1),a.push(M.x,M.y)}for(let g=0,m=x.length;g<m;g++){const M=x[g],S=M[0]+u,y=M[1]+u,w=M[2]+u;n.push(S,y,w),l+=3}}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}toJSON(){const t=super.toJSON(),e=this.parameters.shapes;return Fp(e,t)}static fromJSON(t,e){const n=[];for(let i=0,r=t.shapes.length;i<r;i++){const a=e[t.shapes[i]];n.push(a)}return new vc(n,t.curveSegments)}}function Fp(s,t){if(t.shapes=[],Array.isArray(s))for(let e=0,n=s.length;e<n;e++){const i=s[e];t.shapes.push(i.uuid)}else t.shapes.push(s.uuid);return t}class Tr extends _e{constructor(t=1,e=32,n=16,i=0,r=Math.PI*2,a=0,o=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:t,widthSegments:e,heightSegments:n,phiStart:i,phiLength:r,thetaStart:a,thetaLength:o},e=Math.max(3,Math.floor(e)),n=Math.max(2,Math.floor(n));const l=Math.min(a+o,Math.PI);let c=0;const h=[],u=new P,d=new P,f=[],p=[],x=[],g=[];for(let m=0;m<=n;m++){const M=[],S=m/n;let y=0;m===0&&a===0?y=.5/e:m===n&&l===Math.PI&&(y=-.5/e);for(let w=0;w<=e;w++){const T=w/e;u.x=-t*Math.cos(i+T*r)*Math.sin(a+S*o),u.y=t*Math.cos(a+S*o),u.z=t*Math.sin(i+T*r)*Math.sin(a+S*o),p.push(u.x,u.y,u.z),d.copy(u).normalize(),x.push(d.x,d.y,d.z),g.push(T+y,1-S),M.push(c++)}h.push(M)}for(let m=0;m<n;m++)for(let M=0;M<e;M++){const S=h[m][M+1],y=h[m][M],w=h[m+1][M],T=h[m+1][M+1];(m!==0||a>0)&&f.push(S,y,T),(m!==n-1||l<Math.PI)&&f.push(y,w,T)}this.setIndex(f),this.setAttribute("position",new Wt(p,3)),this.setAttribute("normal",new Wt(x,3)),this.setAttribute("uv",new Wt(g,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Tr(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}}class _c extends _e{constructor(t=1,e=.4,n=12,i=48,r=Math.PI*2){super(),this.type="TorusGeometry",this.parameters={radius:t,tube:e,radialSegments:n,tubularSegments:i,arc:r},n=Math.floor(n),i=Math.floor(i);const a=[],o=[],l=[],c=[],h=new P,u=new P,d=new P;for(let f=0;f<=n;f++)for(let p=0;p<=i;p++){const x=p/i*r,g=f/n*Math.PI*2;u.x=(t+e*Math.cos(g))*Math.cos(x),u.y=(t+e*Math.cos(g))*Math.sin(x),u.z=e*Math.sin(g),o.push(u.x,u.y,u.z),h.x=t*Math.cos(x),h.y=t*Math.sin(x),d.subVectors(u,h).normalize(),l.push(d.x,d.y,d.z),c.push(p/i),c.push(f/n)}for(let f=1;f<=n;f++)for(let p=1;p<=i;p++){const x=(i+1)*f+p-1,g=(i+1)*(f-1)+p-1,m=(i+1)*(f-1)+p,M=(i+1)*f+p;a.push(x,g,M),a.push(g,m,M)}this.setIndex(a),this.setAttribute("position",new Wt(o,3)),this.setAttribute("normal",new Wt(l,3)),this.setAttribute("uv",new Wt(c,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new _c(t.radius,t.tube,t.radialSegments,t.tubularSegments,t.arc)}}class kp extends xn{constructor(t){super(t),this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}}class fe extends Wi{constructor(t){super(),this.isMeshStandardMaterial=!0,this.type="MeshStandardMaterial",this.defines={STANDARD:""},this.color=new ct(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new ct(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=Du,this.normalScale=new gt(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Bn,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.defines={STANDARD:""},this.color.copy(t.color),this.roughness=t.roughness,this.metalness=t.metalness,this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.emissive.copy(t.emissive),this.emissiveMap=t.emissiveMap,this.emissiveIntensity=t.emissiveIntensity,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.roughnessMap=t.roughnessMap,this.metalnessMap=t.metalnessMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.envMapIntensity=t.envMapIntensity,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.flatShading=t.flatShading,this.fog=t.fog,this}}class Op extends Wi{constructor(t){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=ef,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(t)}copy(t){return super.copy(t),this.depthPacking=t.depthPacking,this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this}}class Bp extends Wi{constructor(t){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(t)}copy(t){return super.copy(t),this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this}}class yc extends ve{constructor(t,e=1){super(),this.isLight=!0,this.type="Light",this.color=new ct(t),this.intensity=e}dispose(){this.dispatchEvent({type:"dispose"})}copy(t,e){return super.copy(t,e),this.color.copy(t.color),this.intensity=t.intensity,this}toJSON(t){const e=super.toJSON(t);return e.object.color=this.color.getHex(),e.object.intensity=this.intensity,e}}class zp extends yc{constructor(t,e,n){super(t,n),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(ve.DEFAULT_UP),this.updateMatrix(),this.groundColor=new ct(e)}copy(t,e){return super.copy(t,e),this.groundColor.copy(t.groundColor),this}toJSON(t){const e=super.toJSON(t);return e.object.groundColor=this.groundColor.getHex(),e}}const Eo=new Jt,Mh=new P,Sh=new P;class td{constructor(t){this.camera=t,this.intensity=1,this.bias=0,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new gt(512,512),this.mapType=rn,this.map=null,this.mapPass=null,this.matrix=new Jt,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new fc,this._frameExtents=new gt(1,1),this._viewportCount=1,this._viewports=[new be(0,0,1,1)]}getViewportCount(){return this._viewportCount}getFrustum(){return this._frustum}updateMatrices(t){const e=this.camera,n=this.matrix;Mh.setFromMatrixPosition(t.matrixWorld),e.position.copy(Mh),Sh.setFromMatrixPosition(t.target.matrixWorld),e.lookAt(Sh),e.updateMatrixWorld(),Eo.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),this._frustum.setFromProjectionMatrix(Eo,e.coordinateSystem,e.reversedDepth),e.reversedDepth?n.set(.5,0,0,.5,0,.5,0,.5,0,0,1,0,0,0,0,1):n.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),n.multiply(Eo)}getViewport(t){return this._viewports[t]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(t){return this.camera=t.camera.clone(),this.intensity=t.intensity,this.bias=t.bias,this.radius=t.radius,this.autoUpdate=t.autoUpdate,this.needsUpdate=t.needsUpdate,this.normalBias=t.normalBias,this.blurSamples=t.blurSamples,this.mapSize.copy(t.mapSize),this}clone(){return new this.constructor().copy(this)}toJSON(){const t={};return this.intensity!==1&&(t.intensity=this.intensity),this.bias!==0&&(t.bias=this.bias),this.normalBias!==0&&(t.normalBias=this.normalBias),this.radius!==1&&(t.radius=this.radius),(this.mapSize.x!==512||this.mapSize.y!==512)&&(t.mapSize=this.mapSize.toArray()),t.camera=this.camera.toJSON(!1).object,delete t.camera.matrix,t}}class Gp extends td{constructor(){super(new sn(90,1,.5,500)),this.isPointLightShadow=!0}}class aa extends yc{constructor(t,e,n=0,i=2){super(t,e),this.isPointLight=!0,this.type="PointLight",this.distance=n,this.decay=i,this.shadow=new Gp}get power(){return this.intensity*4*Math.PI}set power(t){this.intensity=t/(4*Math.PI)}dispose(){super.dispose(),this.shadow.dispose()}copy(t,e){return super.copy(t,e),this.distance=t.distance,this.decay=t.decay,this.shadow=t.shadow.clone(),this}toJSON(t){const e=super.toJSON(t);return e.object.distance=this.distance,e.object.decay=this.decay,e.object.shadow=this.shadow.toJSON(),e}}class Mc extends zu{constructor(t=-1,e=1,n=1,i=-1,r=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=t,this.right=e,this.top=n,this.bottom=i,this.near=r,this.far=a,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.left=t.left,this.right=t.right,this.top=t.top,this.bottom=t.bottom,this.near=t.near,this.far=t.far,this.zoom=t.zoom,this.view=t.view===null?null:Object.assign({},t.view),this}setViewOffset(t,e,n,i,r,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=i,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const t=(this.right-this.left)/(2*this.zoom),e=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,i=(this.top+this.bottom)/2;let r=n-t,a=n+t,o=i+e,l=i-e;if(this.view!==null&&this.view.enabled){const c=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=c*this.view.offsetX,a=r+c*this.view.width,o-=h*this.view.offsetY,l=o-h*this.view.height}this.projectionMatrix.makeOrthographic(r,a,o,l,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){const e=super.toJSON(t);return e.object.zoom=this.zoom,e.object.left=this.left,e.object.right=this.right,e.object.top=this.top,e.object.bottom=this.bottom,e.object.near=this.near,e.object.far=this.far,this.view!==null&&(e.object.view=Object.assign({},this.view)),e}}class Vp extends td{constructor(){super(new Mc(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}}class wo extends yc{constructor(t,e){super(t,e),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(ve.DEFAULT_UP),this.updateMatrix(),this.target=new ve,this.shadow=new Vp}dispose(){super.dispose(),this.shadow.dispose()}copy(t){return super.copy(t),this.target=t.target.clone(),this.shadow=t.shadow.clone(),this}toJSON(t){const e=super.toJSON(t);return e.object.shadow=this.shadow.toJSON(),e.object.target=this.target.uuid,e}}class Hp extends sn{constructor(t=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=t}}const bh=new Jt;class Wp{constructor(t,e,n=0,i=1/0){this.ray=new Va(t,e),this.near=n,this.far=i,this.camera=null,this.layers=new hc,this.params={Mesh:{},Line:{threshold:1},LOD:{},Points:{threshold:1},Sprite:{}}}set(t,e){this.ray.set(t,e)}setFromCamera(t,e){e.isPerspectiveCamera?(this.ray.origin.setFromMatrixPosition(e.matrixWorld),this.ray.direction.set(t.x,t.y,.5).unproject(e).sub(this.ray.origin).normalize(),this.camera=e):e.isOrthographicCamera?(this.ray.origin.set(t.x,t.y,(e.near+e.far)/(e.near-e.far)).unproject(e),this.ray.direction.set(0,0,-1).transformDirection(e.matrixWorld),this.camera=e):Yt("Raycaster: Unsupported camera type: "+e.type)}setFromXRController(t){return bh.identity().extractRotation(t.matrixWorld),this.ray.origin.setFromMatrixPosition(t.matrixWorld),this.ray.direction.set(0,0,-1).applyMatrix4(bh),this}intersectObject(t,e=!0,n=[]){return Bl(t,this,n,e),n.sort(Eh),n}intersectObjects(t,e=!0,n=[]){for(let i=0,r=t.length;i<r;i++)Bl(t[i],this,n,e);return n.sort(Eh),n}}function Eh(s,t){return s.distance-t.distance}function Bl(s,t,e,n){let i=!0;if(s.layers.test(t.layers)&&s.raycast(t,e)===!1&&(i=!1),i===!0&&n===!0){const r=s.children;for(let a=0,o=r.length;a<o;a++)Bl(r[a],t,e,!0)}}function wh(s,t,e,n){const i=Xp(n);switch(e){case Lu:return s*t;case nc:return s*t/i.components*i.byteLength;case ic:return s*t/i.components*i.byteLength;case Es:return s*t*2/i.components*i.byteLength;case sc:return s*t*2/i.components*i.byteLength;case Iu:return s*t*3/i.components*i.byteLength;case Tn:return s*t*4/i.components*i.byteLength;case rc:return s*t*4/i.components*i.byteLength;case ya:case Ma:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*8;case Sa:case ba:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*16;case rl:case ol:return Math.max(s,16)*Math.max(t,8)/4;case sl:case al:return Math.max(s,8)*Math.max(t,8)/2;case ll:case cl:case ul:case dl:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*8;case hl:case fl:case pl:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*16;case ml:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*16;case gl:return Math.floor((s+4)/5)*Math.floor((t+3)/4)*16;case xl:return Math.floor((s+4)/5)*Math.floor((t+4)/5)*16;case vl:return Math.floor((s+5)/6)*Math.floor((t+4)/5)*16;case _l:return Math.floor((s+5)/6)*Math.floor((t+5)/6)*16;case yl:return Math.floor((s+7)/8)*Math.floor((t+4)/5)*16;case Ml:return Math.floor((s+7)/8)*Math.floor((t+5)/6)*16;case Sl:return Math.floor((s+7)/8)*Math.floor((t+7)/8)*16;case bl:return Math.floor((s+9)/10)*Math.floor((t+4)/5)*16;case El:return Math.floor((s+9)/10)*Math.floor((t+5)/6)*16;case wl:return Math.floor((s+9)/10)*Math.floor((t+7)/8)*16;case Tl:return Math.floor((s+9)/10)*Math.floor((t+9)/10)*16;case Al:return Math.floor((s+11)/12)*Math.floor((t+9)/10)*16;case Cl:return Math.floor((s+11)/12)*Math.floor((t+11)/12)*16;case Rl:case Pl:case Ll:return Math.ceil(s/4)*Math.ceil(t/4)*16;case Il:case Dl:return Math.ceil(s/4)*Math.ceil(t/4)*8;case Ul:case Nl:return Math.ceil(s/4)*Math.ceil(t/4)*16}throw new Error(`Unable to determine texture byte length for ${e} format.`)}function Xp(s){switch(s){case rn:case Au:return{byteLength:1,components:1};case mr:case Cu:case ti:return{byteLength:2,components:1};case tc:case ec:return{byteLength:2,components:4};case On:case Ql:case wn:return{byteLength:4,components:1};case Ru:case Pu:return{byteLength:4,components:3}}throw new Error(`Unknown texture type ${s}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:Zl}}));typeof window<"u"&&(window.__THREE__?It("WARNING: Multiple instances of Three.js being imported."):window.__THREE__=Zl);function ed(){let s=null,t=!1,e=null,n=null;function i(r,a){e(r,a),n=s.requestAnimationFrame(i)}return{start:function(){t!==!0&&e!==null&&(n=s.requestAnimationFrame(i),t=!0)},stop:function(){s.cancelAnimationFrame(n),t=!1},setAnimationLoop:function(r){e=r},setContext:function(r){s=r}}}function qp(s){const t=new WeakMap;function e(o,l){const c=o.array,h=o.usage,u=c.byteLength,d=s.createBuffer();s.bindBuffer(l,d),s.bufferData(l,c,h),o.onUploadCallback();let f;if(c instanceof Float32Array)f=s.FLOAT;else if(typeof Float16Array<"u"&&c instanceof Float16Array)f=s.HALF_FLOAT;else if(c instanceof Uint16Array)o.isFloat16BufferAttribute?f=s.HALF_FLOAT:f=s.UNSIGNED_SHORT;else if(c instanceof Int16Array)f=s.SHORT;else if(c instanceof Uint32Array)f=s.UNSIGNED_INT;else if(c instanceof Int32Array)f=s.INT;else if(c instanceof Int8Array)f=s.BYTE;else if(c instanceof Uint8Array)f=s.UNSIGNED_BYTE;else if(c instanceof Uint8ClampedArray)f=s.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+c);return{buffer:d,type:f,bytesPerElement:c.BYTES_PER_ELEMENT,version:o.version,size:u}}function n(o,l,c){const h=l.array,u=l.updateRanges;if(s.bindBuffer(c,o),u.length===0)s.bufferSubData(c,0,h);else{u.sort((f,p)=>f.start-p.start);let d=0;for(let f=1;f<u.length;f++){const p=u[d],x=u[f];x.start<=p.start+p.count+1?p.count=Math.max(p.count,x.start+x.count-p.start):(++d,u[d]=x)}u.length=d+1;for(let f=0,p=u.length;f<p;f++){const x=u[f];s.bufferSubData(c,x.start*h.BYTES_PER_ELEMENT,h,x.start,x.count)}l.clearUpdateRanges()}l.onUploadCallback()}function i(o){return o.isInterleavedBufferAttribute&&(o=o.data),t.get(o)}function r(o){o.isInterleavedBufferAttribute&&(o=o.data);const l=t.get(o);l&&(s.deleteBuffer(l.buffer),t.delete(o))}function a(o,l){if(o.isInterleavedBufferAttribute&&(o=o.data),o.isGLBufferAttribute){const h=t.get(o);(!h||h.version<o.version)&&t.set(o,{buffer:o.buffer,type:o.type,bytesPerElement:o.elementSize,version:o.version});return}const c=t.get(o);if(c===void 0)t.set(o,e(o,l));else if(c.version<o.version){if(c.size!==o.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(c.buffer,o,l),c.version=o.version}}return{get:i,remove:r,update:a}}var Yp=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,jp=`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,$p=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,Kp=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Zp=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,Jp=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,Qp=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,tm=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,em=`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec3 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 ).rgb;
	}
#endif`,nm=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,im=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,sm=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,rm=`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,am=`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,om=`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,lm=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,cm=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,hm=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,um=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,dm=`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,fm=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,pm=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec3 vColor;
#endif`,mm=`#if defined( USE_COLOR_ALPHA )
	vColor = vec4( 1.0 );
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec3( 1.0 );
#endif
#ifdef USE_COLOR
	vColor *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.xyz *= instanceColor.xyz;
#endif
#ifdef USE_BATCHING_COLOR
	vec3 batchingColor = getBatchingColor( getIndirectIndex( gl_DrawID ) );
	vColor.xyz *= batchingColor.xyz;
#endif`,gm=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
vec3 inverseTransformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( vec4( dir, 0.0 ) * matrix ).xyz );
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,xm=`#ifdef ENVMAP_TYPE_CUBE_UV
	#define cubeUV_minMipLevel 4.0
	#define cubeUV_minTileSize 16.0
	float getFace( vec3 direction ) {
		vec3 absDirection = abs( direction );
		float face = - 1.0;
		if ( absDirection.x > absDirection.z ) {
			if ( absDirection.x > absDirection.y )
				face = direction.x > 0.0 ? 0.0 : 3.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		} else {
			if ( absDirection.z > absDirection.y )
				face = direction.z > 0.0 ? 2.0 : 5.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		}
		return face;
	}
	vec2 getUV( vec3 direction, float face ) {
		vec2 uv;
		if ( face == 0.0 ) {
			uv = vec2( direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 1.0 ) {
			uv = vec2( - direction.x, - direction.z ) / abs( direction.y );
		} else if ( face == 2.0 ) {
			uv = vec2( - direction.x, direction.y ) / abs( direction.z );
		} else if ( face == 3.0 ) {
			uv = vec2( - direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 4.0 ) {
			uv = vec2( - direction.x, direction.z ) / abs( direction.y );
		} else {
			uv = vec2( direction.x, direction.y ) / abs( direction.z );
		}
		return 0.5 * ( uv + 1.0 );
	}
	vec3 bilinearCubeUV( sampler2D envMap, vec3 direction, float mipInt ) {
		float face = getFace( direction );
		float filterInt = max( cubeUV_minMipLevel - mipInt, 0.0 );
		mipInt = max( mipInt, cubeUV_minMipLevel );
		float faceSize = exp2( mipInt );
		highp vec2 uv = getUV( direction, face ) * ( faceSize - 2.0 ) + 1.0;
		if ( face > 2.0 ) {
			uv.y += faceSize;
			face -= 3.0;
		}
		uv.x += face * faceSize;
		uv.x += filterInt * 3.0 * cubeUV_minTileSize;
		uv.y += 4.0 * ( exp2( CUBEUV_MAX_MIP ) - faceSize );
		uv.x *= CUBEUV_TEXEL_WIDTH;
		uv.y *= CUBEUV_TEXEL_HEIGHT;
		#ifdef texture2DGradEXT
			return texture2DGradEXT( envMap, uv, vec2( 0.0 ), vec2( 0.0 ) ).rgb;
		#else
			return texture2D( envMap, uv ).rgb;
		#endif
	}
	#define cubeUV_r0 1.0
	#define cubeUV_m0 - 2.0
	#define cubeUV_r1 0.8
	#define cubeUV_m1 - 1.0
	#define cubeUV_r4 0.4
	#define cubeUV_m4 2.0
	#define cubeUV_r5 0.305
	#define cubeUV_m5 3.0
	#define cubeUV_r6 0.21
	#define cubeUV_m6 4.0
	float roughnessToMip( float roughness ) {
		float mip = 0.0;
		if ( roughness >= cubeUV_r1 ) {
			mip = ( cubeUV_r0 - roughness ) * ( cubeUV_m1 - cubeUV_m0 ) / ( cubeUV_r0 - cubeUV_r1 ) + cubeUV_m0;
		} else if ( roughness >= cubeUV_r4 ) {
			mip = ( cubeUV_r1 - roughness ) * ( cubeUV_m4 - cubeUV_m1 ) / ( cubeUV_r1 - cubeUV_r4 ) + cubeUV_m1;
		} else if ( roughness >= cubeUV_r5 ) {
			mip = ( cubeUV_r4 - roughness ) * ( cubeUV_m5 - cubeUV_m4 ) / ( cubeUV_r4 - cubeUV_r5 ) + cubeUV_m4;
		} else if ( roughness >= cubeUV_r6 ) {
			mip = ( cubeUV_r5 - roughness ) * ( cubeUV_m6 - cubeUV_m5 ) / ( cubeUV_r5 - cubeUV_r6 ) + cubeUV_m5;
		} else {
			mip = - 2.0 * log2( 1.16 * roughness );		}
		return mip;
	}
	vec4 textureCubeUV( sampler2D envMap, vec3 sampleDir, float roughness ) {
		float mip = clamp( roughnessToMip( roughness ), cubeUV_m0, CUBEUV_MAX_MIP );
		float mipF = fract( mip );
		float mipInt = floor( mip );
		vec3 color0 = bilinearCubeUV( envMap, sampleDir, mipInt );
		if ( mipF == 0.0 ) {
			return vec4( color0, 1.0 );
		} else {
			vec3 color1 = bilinearCubeUV( envMap, sampleDir, mipInt + 1.0 );
			return vec4( mix( color0, color1, mipF ), 1.0 );
		}
	}
#endif`,vm=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
	#ifdef FLIP_SIDED
		transformedTangent = - transformedTangent;
	#endif
#endif`,_m=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,ym=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,Mm=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,Sm=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,bm="gl_FragColor = linearToOutputTexel( gl_FragColor );",Em=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,wm=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * vec3( flipEnvMap * reflectVec.x, reflectVec.yz ) );
	#else
		vec4 envColor = vec4( 0.0 );
	#endif
	#ifdef ENVMAP_BLENDING_MULTIPLY
		outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_MIX )
		outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_ADD )
		outgoingLight += envColor.xyz * specularStrength * reflectivity;
	#endif
#endif`,Tm=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
#endif`,Am=`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,Cm=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,Rm=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,Pm=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,Lm=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,Im=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,Dm=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,Um=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,Nm=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,Fm=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,km=`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,Om=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif`,Bm=`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * worldNormal, 1.0 );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, pow4( roughness ) ) );
			reflectVec = inverseTransformDirection( reflectVec, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * reflectVec, roughness );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_CUBE_UV
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
#endif`,zm=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,Gm=`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,Vm=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,Hm=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,Wm=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.diffuseContribution = diffuseColor.rgb * ( 1.0 - metalnessFactor );
material.metalness = metalnessFactor;
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.0525 );material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor;
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = vec3( 0.04 );
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.0525 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.0001, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,Xm=`uniform sampler2D dfgLUT;
struct PhysicalMaterial {
	vec3 diffuseColor;
	vec3 diffuseContribution;
	vec3 specularColor;
	vec3 specularColorBlended;
	float roughness;
	float metalness;
	float specularF90;
	float dispersion;
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0;
		vec3 iridescenceFresnelDielectric;
		vec3 iridescenceFresnelMetallic;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		float v = 0.5 / ( gv + gl );
		return v;
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = material.clearcoatRoughness;
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColorBlended;
	float f90 = material.specularF90;
	float roughness = material.roughness;
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float V = V_GGX_SmithCorrelated_Anisotropic( material.alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( material.alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transpose( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float rInv = 1.0 / ( roughness + 0.1 );
	float a = -1.9362 + 1.0678 * roughness + 0.4573 * r2 - 0.8469 * rInv;
	float b = -0.6014 + 0.5538 * roughness - 0.4670 * r2 - 0.1255 * rInv;
	float DG = exp( a * dotNV + b );
	return saturate( DG );
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 fab = texture2D( dfgLUT, vec2( roughness, dotNV ) ).rg;
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 fab = texture2D( dfgLUT, vec2( roughness, dotNV ) ).rg;
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
vec3 BRDF_GGX_Multiscatter( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 singleScatter = BRDF_GGX( lightDir, viewDir, normal, material );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 dfgV = texture2D( dfgLUT, vec2( material.roughness, dotNV ) ).rg;
	vec2 dfgL = texture2D( dfgLUT, vec2( material.roughness, dotNL ) ).rg;
	vec3 FssEss_V = material.specularColorBlended * dfgV.x + material.specularF90 * dfgV.y;
	vec3 FssEss_L = material.specularColorBlended * dfgL.x + material.specularF90 * dfgL.y;
	float Ess_V = dfgV.x + dfgV.y;
	float Ess_L = dfgL.x + dfgL.y;
	float Ems_V = 1.0 - Ess_V;
	float Ems_L = 1.0 - Ess_L;
	vec3 Favg = material.specularColorBlended + ( 1.0 - material.specularColorBlended ) * 0.047619;
	vec3 Fms = FssEss_V * FssEss_L * Favg / ( 1.0 - Ems_V * Ems_L * Favg + EPSILON );
	float compensationFactor = Ems_V * Ems_L;
	vec3 multiScatter = Fms * compensationFactor;
	return singleScatter + multiScatter;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColorBlended * t2.x + ( vec3( 1.0 ) - material.specularColorBlended ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseContribution * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
 
 		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
 
 		float sheenAlbedoV = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
 		float sheenAlbedoL = IBLSheenBRDF( geometryNormal, directLight.direction, material.sheenRoughness );
 
 		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * max( sheenAlbedoV, sheenAlbedoL );
 
 		irradiance *= sheenEnergyComp;
 
 	#endif
	reflectedLight.directSpecular += irradiance * BRDF_GGX_Multiscatter( directLight.direction, geometryViewDir, geometryNormal, material );
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseContribution );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 diffuse = irradiance * BRDF_Lambert( material.diffuseContribution );
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		diffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectDiffuse += diffuse;
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness ) * RECIPROCAL_PI;
 	#endif
	vec3 singleScatteringDielectric = vec3( 0.0 );
	vec3 multiScatteringDielectric = vec3( 0.0 );
	vec3 singleScatteringMetallic = vec3( 0.0 );
	vec3 multiScatteringMetallic = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.iridescence, material.iridescenceFresnelDielectric, material.roughness, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscatteringIridescence( geometryNormal, geometryViewDir, material.diffuseColor, material.specularF90, material.iridescence, material.iridescenceFresnelMetallic, material.roughness, singleScatteringMetallic, multiScatteringMetallic );
	#else
		computeMultiscattering( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.roughness, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscattering( geometryNormal, geometryViewDir, material.diffuseColor, material.specularF90, material.roughness, singleScatteringMetallic, multiScatteringMetallic );
	#endif
	vec3 singleScattering = mix( singleScatteringDielectric, singleScatteringMetallic, material.metalness );
	vec3 multiScattering = mix( multiScatteringDielectric, multiScatteringMetallic, material.metalness );
	vec3 totalScatteringDielectric = singleScatteringDielectric + multiScatteringDielectric;
	vec3 diffuse = material.diffuseContribution * ( 1.0 - totalScatteringDielectric );
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	vec3 indirectSpecular = radiance * singleScattering;
	indirectSpecular += multiScattering * cosineWeightedIrradiance;
	vec3 indirectDiffuse = diffuse * cosineWeightedIrradiance;
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		indirectSpecular *= sheenEnergyComp;
		indirectDiffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectSpecular += indirectSpecular;
	reflectedLight.indirectDiffuse += indirectDiffuse;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,qm=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		material.iridescenceFresnelDielectric = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		material.iridescenceFresnelMetallic = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.diffuseColor );
		material.iridescenceFresnel = mix( material.iridescenceFresnelDielectric, material.iridescenceFresnelMetallic, material.metalness );
		material.iridescenceF0 = Schlick_to_F0( material.iridescenceFresnel, 1.0, dotNVi );
	}
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS ) && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,Ym=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD ) && defined( ENVMAP_TYPE_CUBE_UV )
		iblIrradiance += getIBLIrradiance( geometryNormal );
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		radiance += getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,jm=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,$m=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,Km=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Zm=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Jm=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,Qm=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,t0=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,e0=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,n0=`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,i0=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,s0=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,r0=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,a0=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,o0=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,l0=`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,c0=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,h0=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,u0=`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,d0=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,f0=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,p0=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,m0=`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,g0=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,x0=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,v0=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,_0=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,y0=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,M0=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return depth * ( near - far ) - near;
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return ( near * far ) / ( ( far - near ) * depth - far );
}`,S0=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,b0=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,E0=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,w0=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,T0=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,A0=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,C0=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#else
			uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#endif
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#else
			uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#endif
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform samplerCubeShadow pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#elif defined( SHADOWMAP_TYPE_BASIC )
			uniform samplerCube pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#endif
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float interleavedGradientNoise( vec2 position ) {
			return fract( 52.9829189 * fract( dot( position, vec2( 0.06711056, 0.00583715 ) ) ) );
		}
		vec2 vogelDiskSample( int sampleIndex, int samplesCount, float phi ) {
			const float goldenAngle = 2.399963229728653;
			float r = sqrt( ( float( sampleIndex ) + 0.5 ) / float( samplesCount ) );
			float theta = float( sampleIndex ) * goldenAngle + phi;
			return vec2( cos( theta ), sin( theta ) ) * r;
		}
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float getShadow( sampler2DShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			shadowCoord.z += shadowBias;
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
				float radius = shadowRadius * texelSize.x;
				float phi = interleavedGradientNoise( gl_FragCoord.xy ) * 6.28318530718;
				shadow = (
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 0, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 1, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 2, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 3, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 4, 5, phi ) * radius, shadowCoord.z ) )
				) * 0.2;
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#elif defined( SHADOWMAP_TYPE_VSM )
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			shadowCoord.z += shadowBias;
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 distribution = texture2D( shadowMap, shadowCoord.xy ).rg;
				float mean = distribution.x;
				float variance = distribution.y * distribution.y;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					float hard_shadow = step( mean, shadowCoord.z );
				#else
					float hard_shadow = step( shadowCoord.z, mean );
				#endif
				if ( hard_shadow == 1.0 ) {
					shadow = 1.0;
				} else {
					variance = max( variance, 0.0000001 );
					float d = shadowCoord.z - mean;
					float p_max = variance / ( variance + d * d );
					p_max = clamp( ( p_max - 0.3 ) / 0.65, 0.0, 1.0 );
					shadow = max( hard_shadow, p_max );
				}
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#else
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			shadowCoord.z += shadowBias;
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				float depth = texture2D( shadowMap, shadowCoord.xy ).r;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					shadow = step( depth, shadowCoord.z );
				#else
					shadow = step( shadowCoord.z, depth );
				#endif
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	#if defined( SHADOWMAP_TYPE_PCF )
	float getPointShadow( samplerCubeShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 bd3D = normalize( lightToPosition );
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
			dp += shadowBias;
			float texelSize = shadowRadius / shadowMapSize.x;
			vec3 absDir = abs( bd3D );
			vec3 tangent = absDir.x > absDir.z ? vec3( 0.0, 1.0, 0.0 ) : vec3( 1.0, 0.0, 0.0 );
			tangent = normalize( cross( bd3D, tangent ) );
			vec3 bitangent = cross( bd3D, tangent );
			float phi = interleavedGradientNoise( gl_FragCoord.xy ) * 6.28318530718;
			shadow = (
				texture( shadowMap, vec4( bd3D + ( tangent * vogelDiskSample( 0, 5, phi ).x + bitangent * vogelDiskSample( 0, 5, phi ).y ) * texelSize, dp ) ) +
				texture( shadowMap, vec4( bd3D + ( tangent * vogelDiskSample( 1, 5, phi ).x + bitangent * vogelDiskSample( 1, 5, phi ).y ) * texelSize, dp ) ) +
				texture( shadowMap, vec4( bd3D + ( tangent * vogelDiskSample( 2, 5, phi ).x + bitangent * vogelDiskSample( 2, 5, phi ).y ) * texelSize, dp ) ) +
				texture( shadowMap, vec4( bd3D + ( tangent * vogelDiskSample( 3, 5, phi ).x + bitangent * vogelDiskSample( 3, 5, phi ).y ) * texelSize, dp ) ) +
				texture( shadowMap, vec4( bd3D + ( tangent * vogelDiskSample( 4, 5, phi ).x + bitangent * vogelDiskSample( 4, 5, phi ).y ) * texelSize, dp ) )
			) * 0.2;
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#elif defined( SHADOWMAP_TYPE_BASIC )
	float getPointShadow( samplerCube shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 bd3D = normalize( lightToPosition );
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
			dp += shadowBias;
			float depth = textureCube( shadowMap, bd3D ).r;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadow = step( depth, dp );
			#else
				shadow = step( dp, depth );
			#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#endif
	#endif
#endif`,R0=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,P0=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	vec3 shadowWorldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,L0=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0 && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,I0=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,D0=`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,U0=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,N0=`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,F0=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,k0=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,O0=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,B0=`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,z0=`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = inverseTransformDirection( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseContribution, material.specularColorBlended, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,G0=`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,V0=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,H0=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,W0=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,X0=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`;const q0=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,Y0=`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,j0=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,$0=`#ifdef ENVMAP_TYPE_CUBE
	uniform samplerCube envMap;
#elif defined( ENVMAP_TYPE_CUBE_UV )
	uniform sampler2D envMap;
#endif
uniform float flipEnvMap;
uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <cube_uv_reflection_fragment>
void main() {
	#ifdef ENVMAP_TYPE_CUBE
		vec4 texColor = textureCube( envMap, backgroundRotation * vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) );
	#elif defined( ENVMAP_TYPE_CUBE_UV )
		vec4 texColor = textureCubeUV( envMap, backgroundRotation * vWorldDirection, backgroundBlurriness );
	#else
		vec4 texColor = vec4( 0.0, 0.0, 0.0, 1.0 );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,K0=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Z0=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,J0=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,Q0=`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,tg=`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,eg=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main () {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = vec4( dist, 0.0, 0.0, 1.0 );
}`,ng=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,ig=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,sg=`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,rg=`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,ag=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,og=`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,lg=`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,cg=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,hg=`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,ug=`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,dg=`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,fg=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( normalize( normal ) * 0.5 + 0.5, diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,pg=`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,mg=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,gg=`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,xg=`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
 
		outgoingLight = outgoingLight + sheenSpecularDirect + sheenSpecularIndirect;
 
 	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,vg=`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,_g=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,yg=`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,Mg=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,Sg=`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,bg=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,Eg=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,wg=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,kt={alphahash_fragment:Yp,alphahash_pars_fragment:jp,alphamap_fragment:$p,alphamap_pars_fragment:Kp,alphatest_fragment:Zp,alphatest_pars_fragment:Jp,aomap_fragment:Qp,aomap_pars_fragment:tm,batching_pars_vertex:em,batching_vertex:nm,begin_vertex:im,beginnormal_vertex:sm,bsdfs:rm,iridescence_fragment:am,bumpmap_pars_fragment:om,clipping_planes_fragment:lm,clipping_planes_pars_fragment:cm,clipping_planes_pars_vertex:hm,clipping_planes_vertex:um,color_fragment:dm,color_pars_fragment:fm,color_pars_vertex:pm,color_vertex:mm,common:gm,cube_uv_reflection_fragment:xm,defaultnormal_vertex:vm,displacementmap_pars_vertex:_m,displacementmap_vertex:ym,emissivemap_fragment:Mm,emissivemap_pars_fragment:Sm,colorspace_fragment:bm,colorspace_pars_fragment:Em,envmap_fragment:wm,envmap_common_pars_fragment:Tm,envmap_pars_fragment:Am,envmap_pars_vertex:Cm,envmap_physical_pars_fragment:Bm,envmap_vertex:Rm,fog_vertex:Pm,fog_pars_vertex:Lm,fog_fragment:Im,fog_pars_fragment:Dm,gradientmap_pars_fragment:Um,lightmap_pars_fragment:Nm,lights_lambert_fragment:Fm,lights_lambert_pars_fragment:km,lights_pars_begin:Om,lights_toon_fragment:zm,lights_toon_pars_fragment:Gm,lights_phong_fragment:Vm,lights_phong_pars_fragment:Hm,lights_physical_fragment:Wm,lights_physical_pars_fragment:Xm,lights_fragment_begin:qm,lights_fragment_maps:Ym,lights_fragment_end:jm,logdepthbuf_fragment:$m,logdepthbuf_pars_fragment:Km,logdepthbuf_pars_vertex:Zm,logdepthbuf_vertex:Jm,map_fragment:Qm,map_pars_fragment:t0,map_particle_fragment:e0,map_particle_pars_fragment:n0,metalnessmap_fragment:i0,metalnessmap_pars_fragment:s0,morphinstance_vertex:r0,morphcolor_vertex:a0,morphnormal_vertex:o0,morphtarget_pars_vertex:l0,morphtarget_vertex:c0,normal_fragment_begin:h0,normal_fragment_maps:u0,normal_pars_fragment:d0,normal_pars_vertex:f0,normal_vertex:p0,normalmap_pars_fragment:m0,clearcoat_normal_fragment_begin:g0,clearcoat_normal_fragment_maps:x0,clearcoat_pars_fragment:v0,iridescence_pars_fragment:_0,opaque_fragment:y0,packing:M0,premultiplied_alpha_fragment:S0,project_vertex:b0,dithering_fragment:E0,dithering_pars_fragment:w0,roughnessmap_fragment:T0,roughnessmap_pars_fragment:A0,shadowmap_pars_fragment:C0,shadowmap_pars_vertex:R0,shadowmap_vertex:P0,shadowmask_pars_fragment:L0,skinbase_vertex:I0,skinning_pars_vertex:D0,skinning_vertex:U0,skinnormal_vertex:N0,specularmap_fragment:F0,specularmap_pars_fragment:k0,tonemapping_fragment:O0,tonemapping_pars_fragment:B0,transmission_fragment:z0,transmission_pars_fragment:G0,uv_pars_fragment:V0,uv_pars_vertex:H0,uv_vertex:W0,worldpos_vertex:X0,background_vert:q0,background_frag:Y0,backgroundCube_vert:j0,backgroundCube_frag:$0,cube_vert:K0,cube_frag:Z0,depth_vert:J0,depth_frag:Q0,distance_vert:tg,distance_frag:eg,equirect_vert:ng,equirect_frag:ig,linedashed_vert:sg,linedashed_frag:rg,meshbasic_vert:ag,meshbasic_frag:og,meshlambert_vert:lg,meshlambert_frag:cg,meshmatcap_vert:hg,meshmatcap_frag:ug,meshnormal_vert:dg,meshnormal_frag:fg,meshphong_vert:pg,meshphong_frag:mg,meshphysical_vert:gg,meshphysical_frag:xg,meshtoon_vert:vg,meshtoon_frag:_g,points_vert:yg,points_frag:Mg,shadow_vert:Sg,shadow_frag:bg,sprite_vert:Eg,sprite_frag:wg},ot={common:{diffuse:{value:new ct(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Ft},alphaMap:{value:null},alphaMapTransform:{value:new Ft},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Ft}},envmap:{envMap:{value:null},envMapRotation:{value:new Ft},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Ft}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Ft}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Ft},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Ft},normalScale:{value:new gt(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Ft},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Ft}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Ft}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Ft}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new ct(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new ct(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Ft},alphaTest:{value:0},uvTransform:{value:new Ft}},sprite:{diffuse:{value:new ct(16777215)},opacity:{value:1},center:{value:new gt(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Ft},alphaMap:{value:null},alphaMapTransform:{value:new Ft},alphaTest:{value:0}}},Dn={basic:{uniforms:We([ot.common,ot.specularmap,ot.envmap,ot.aomap,ot.lightmap,ot.fog]),vertexShader:kt.meshbasic_vert,fragmentShader:kt.meshbasic_frag},lambert:{uniforms:We([ot.common,ot.specularmap,ot.envmap,ot.aomap,ot.lightmap,ot.emissivemap,ot.bumpmap,ot.normalmap,ot.displacementmap,ot.fog,ot.lights,{emissive:{value:new ct(0)}}]),vertexShader:kt.meshlambert_vert,fragmentShader:kt.meshlambert_frag},phong:{uniforms:We([ot.common,ot.specularmap,ot.envmap,ot.aomap,ot.lightmap,ot.emissivemap,ot.bumpmap,ot.normalmap,ot.displacementmap,ot.fog,ot.lights,{emissive:{value:new ct(0)},specular:{value:new ct(1118481)},shininess:{value:30}}]),vertexShader:kt.meshphong_vert,fragmentShader:kt.meshphong_frag},standard:{uniforms:We([ot.common,ot.envmap,ot.aomap,ot.lightmap,ot.emissivemap,ot.bumpmap,ot.normalmap,ot.displacementmap,ot.roughnessmap,ot.metalnessmap,ot.fog,ot.lights,{emissive:{value:new ct(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:kt.meshphysical_vert,fragmentShader:kt.meshphysical_frag},toon:{uniforms:We([ot.common,ot.aomap,ot.lightmap,ot.emissivemap,ot.bumpmap,ot.normalmap,ot.displacementmap,ot.gradientmap,ot.fog,ot.lights,{emissive:{value:new ct(0)}}]),vertexShader:kt.meshtoon_vert,fragmentShader:kt.meshtoon_frag},matcap:{uniforms:We([ot.common,ot.bumpmap,ot.normalmap,ot.displacementmap,ot.fog,{matcap:{value:null}}]),vertexShader:kt.meshmatcap_vert,fragmentShader:kt.meshmatcap_frag},points:{uniforms:We([ot.points,ot.fog]),vertexShader:kt.points_vert,fragmentShader:kt.points_frag},dashed:{uniforms:We([ot.common,ot.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:kt.linedashed_vert,fragmentShader:kt.linedashed_frag},depth:{uniforms:We([ot.common,ot.displacementmap]),vertexShader:kt.depth_vert,fragmentShader:kt.depth_frag},normal:{uniforms:We([ot.common,ot.bumpmap,ot.normalmap,ot.displacementmap,{opacity:{value:1}}]),vertexShader:kt.meshnormal_vert,fragmentShader:kt.meshnormal_frag},sprite:{uniforms:We([ot.sprite,ot.fog]),vertexShader:kt.sprite_vert,fragmentShader:kt.sprite_frag},background:{uniforms:{uvTransform:{value:new Ft},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:kt.background_vert,fragmentShader:kt.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Ft}},vertexShader:kt.backgroundCube_vert,fragmentShader:kt.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:kt.cube_vert,fragmentShader:kt.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:kt.equirect_vert,fragmentShader:kt.equirect_frag},distance:{uniforms:We([ot.common,ot.displacementmap,{referencePosition:{value:new P},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:kt.distance_vert,fragmentShader:kt.distance_frag},shadow:{uniforms:We([ot.lights,ot.fog,{color:{value:new ct(0)},opacity:{value:1}}]),vertexShader:kt.shadow_vert,fragmentShader:kt.shadow_frag}};Dn.physical={uniforms:We([Dn.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Ft},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Ft},clearcoatNormalScale:{value:new gt(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Ft},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Ft},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Ft},sheen:{value:0},sheenColor:{value:new ct(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Ft},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Ft},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Ft},transmissionSamplerSize:{value:new gt},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Ft},attenuationDistance:{value:0},attenuationColor:{value:new ct(0)},specularColor:{value:new ct(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Ft},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Ft},anisotropyVector:{value:new gt},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Ft}}]),vertexShader:kt.meshphysical_vert,fragmentShader:kt.meshphysical_frag};const oa={r:0,b:0,g:0},Ti=new Bn,Tg=new Jt;function Ag(s,t,e,n,i,r,a){const o=new ct(0);let l=r===!0?0:1,c,h,u=null,d=0,f=null;function p(S){let y=S.isScene===!0?S.background:null;return y&&y.isTexture&&(y=(S.backgroundBlurriness>0?e:t).get(y)),y}function x(S){let y=!1;const w=p(S);w===null?m(o,l):w&&w.isColor&&(m(w,1),y=!0);const T=s.xr.getEnvironmentBlendMode();T==="additive"?n.buffers.color.setClear(0,0,0,1,a):T==="alpha-blend"&&n.buffers.color.setClear(0,0,0,0,a),(s.autoClear||y)&&(n.buffers.depth.setTest(!0),n.buffers.depth.setMask(!0),n.buffers.color.setMask(!0),s.clear(s.autoClearColor,s.autoClearDepth,s.autoClearStencil))}function g(S,y){const w=p(y);w&&(w.isCubeTexture||w.mapping===Ga)?(h===void 0&&(h=new qt(new An(1,1,1),new xn({name:"BackgroundCubeMaterial",uniforms:Ts(Dn.backgroundCube.uniforms),vertexShader:Dn.backgroundCube.vertexShader,fragmentShader:Dn.backgroundCube.fragmentShader,side:Je,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),h.geometry.deleteAttribute("normal"),h.geometry.deleteAttribute("uv"),h.onBeforeRender=function(T,C,D){this.matrixWorld.copyPosition(D.matrixWorld)},Object.defineProperty(h.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),i.update(h)),Ti.copy(y.backgroundRotation),Ti.x*=-1,Ti.y*=-1,Ti.z*=-1,w.isCubeTexture&&w.isRenderTargetTexture===!1&&(Ti.y*=-1,Ti.z*=-1),h.material.uniforms.envMap.value=w,h.material.uniforms.flipEnvMap.value=w.isCubeTexture&&w.isRenderTargetTexture===!1?-1:1,h.material.uniforms.backgroundBlurriness.value=y.backgroundBlurriness,h.material.uniforms.backgroundIntensity.value=y.backgroundIntensity,h.material.uniforms.backgroundRotation.value.setFromMatrix4(Tg.makeRotationFromEuler(Ti)),h.material.toneMapped=jt.getTransfer(w.colorSpace)!==se,(u!==w||d!==w.version||f!==s.toneMapping)&&(h.material.needsUpdate=!0,u=w,d=w.version,f=s.toneMapping),h.layers.enableAll(),S.unshift(h,h.geometry,h.material,0,0,null)):w&&w.isTexture&&(c===void 0&&(c=new qt(new Is(2,2),new xn({name:"BackgroundMaterial",uniforms:Ts(Dn.background.uniforms),vertexShader:Dn.background.vertexShader,fragmentShader:Dn.background.fragmentShader,side:vi,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),i.update(c)),c.material.uniforms.t2D.value=w,c.material.uniforms.backgroundIntensity.value=y.backgroundIntensity,c.material.toneMapped=jt.getTransfer(w.colorSpace)!==se,w.matrixAutoUpdate===!0&&w.updateMatrix(),c.material.uniforms.uvTransform.value.copy(w.matrix),(u!==w||d!==w.version||f!==s.toneMapping)&&(c.material.needsUpdate=!0,u=w,d=w.version,f=s.toneMapping),c.layers.enableAll(),S.unshift(c,c.geometry,c.material,0,0,null))}function m(S,y){S.getRGB(oa,Bu(s)),n.buffers.color.setClear(oa.r,oa.g,oa.b,y,a)}function M(){h!==void 0&&(h.geometry.dispose(),h.material.dispose(),h=void 0),c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0)}return{getClearColor:function(){return o},setClearColor:function(S,y=1){o.set(S),l=y,m(o,l)},getClearAlpha:function(){return l},setClearAlpha:function(S){l=S,m(o,l)},render:x,addToRenderList:g,dispose:M}}function Cg(s,t){const e=s.getParameter(s.MAX_VERTEX_ATTRIBS),n={},i=d(null);let r=i,a=!1;function o(b,L,F,O,V){let q=!1;const G=u(O,F,L);r!==G&&(r=G,c(r.object)),q=f(b,O,F,V),q&&p(b,O,F,V),V!==null&&t.update(V,s.ELEMENT_ARRAY_BUFFER),(q||a)&&(a=!1,y(b,L,F,O),V!==null&&s.bindBuffer(s.ELEMENT_ARRAY_BUFFER,t.get(V).buffer))}function l(){return s.createVertexArray()}function c(b){return s.bindVertexArray(b)}function h(b){return s.deleteVertexArray(b)}function u(b,L,F){const O=F.wireframe===!0;let V=n[b.id];V===void 0&&(V={},n[b.id]=V);let q=V[L.id];q===void 0&&(q={},V[L.id]=q);let G=q[O];return G===void 0&&(G=d(l()),q[O]=G),G}function d(b){const L=[],F=[],O=[];for(let V=0;V<e;V++)L[V]=0,F[V]=0,O[V]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:L,enabledAttributes:F,attributeDivisors:O,object:b,attributes:{},index:null}}function f(b,L,F,O){const V=r.attributes,q=L.attributes;let G=0;const W=F.getAttributes();for(const K in W)if(W[K].location>=0){const at=V[K];let ft=q[K];if(ft===void 0&&(K==="instanceMatrix"&&b.instanceMatrix&&(ft=b.instanceMatrix),K==="instanceColor"&&b.instanceColor&&(ft=b.instanceColor)),at===void 0||at.attribute!==ft||ft&&at.data!==ft.data)return!0;G++}return r.attributesNum!==G||r.index!==O}function p(b,L,F,O){const V={},q=L.attributes;let G=0;const W=F.getAttributes();for(const K in W)if(W[K].location>=0){let at=q[K];at===void 0&&(K==="instanceMatrix"&&b.instanceMatrix&&(at=b.instanceMatrix),K==="instanceColor"&&b.instanceColor&&(at=b.instanceColor));const ft={};ft.attribute=at,at&&at.data&&(ft.data=at.data),V[K]=ft,G++}r.attributes=V,r.attributesNum=G,r.index=O}function x(){const b=r.newAttributes;for(let L=0,F=b.length;L<F;L++)b[L]=0}function g(b){m(b,0)}function m(b,L){const F=r.newAttributes,O=r.enabledAttributes,V=r.attributeDivisors;F[b]=1,O[b]===0&&(s.enableVertexAttribArray(b),O[b]=1),V[b]!==L&&(s.vertexAttribDivisor(b,L),V[b]=L)}function M(){const b=r.newAttributes,L=r.enabledAttributes;for(let F=0,O=L.length;F<O;F++)L[F]!==b[F]&&(s.disableVertexAttribArray(F),L[F]=0)}function S(b,L,F,O,V,q,G){G===!0?s.vertexAttribIPointer(b,L,F,V,q):s.vertexAttribPointer(b,L,F,O,V,q)}function y(b,L,F,O){x();const V=O.attributes,q=F.getAttributes(),G=L.defaultAttributeValues;for(const W in q){const K=q[W];if(K.location>=0){let ut=V[W];if(ut===void 0&&(W==="instanceMatrix"&&b.instanceMatrix&&(ut=b.instanceMatrix),W==="instanceColor"&&b.instanceColor&&(ut=b.instanceColor)),ut!==void 0){const at=ut.normalized,ft=ut.itemSize,Gt=t.get(ut);if(Gt===void 0)continue;const Ot=Gt.buffer,me=Gt.type,ue=Gt.bytesPerElement,Y=me===s.INT||me===s.UNSIGNED_INT||ut.gpuType===Ql;if(ut.isInterleavedBufferAttribute){const Z=ut.data,xt=Z.stride,Nt=ut.offset;if(Z.isInstancedInterleavedBuffer){for(let yt=0;yt<K.locationSize;yt++)m(K.location+yt,Z.meshPerAttribute);b.isInstancedMesh!==!0&&O._maxInstanceCount===void 0&&(O._maxInstanceCount=Z.meshPerAttribute*Z.count)}else for(let yt=0;yt<K.locationSize;yt++)g(K.location+yt);s.bindBuffer(s.ARRAY_BUFFER,Ot);for(let yt=0;yt<K.locationSize;yt++)S(K.location+yt,ft/K.locationSize,me,at,xt*ue,(Nt+ft/K.locationSize*yt)*ue,Y)}else{if(ut.isInstancedBufferAttribute){for(let Z=0;Z<K.locationSize;Z++)m(K.location+Z,ut.meshPerAttribute);b.isInstancedMesh!==!0&&O._maxInstanceCount===void 0&&(O._maxInstanceCount=ut.meshPerAttribute*ut.count)}else for(let Z=0;Z<K.locationSize;Z++)g(K.location+Z);s.bindBuffer(s.ARRAY_BUFFER,Ot);for(let Z=0;Z<K.locationSize;Z++)S(K.location+Z,ft/K.locationSize,me,at,ft*ue,ft/K.locationSize*Z*ue,Y)}}else if(G!==void 0){const at=G[W];if(at!==void 0)switch(at.length){case 2:s.vertexAttrib2fv(K.location,at);break;case 3:s.vertexAttrib3fv(K.location,at);break;case 4:s.vertexAttrib4fv(K.location,at);break;default:s.vertexAttrib1fv(K.location,at)}}}}M()}function w(){D();for(const b in n){const L=n[b];for(const F in L){const O=L[F];for(const V in O)h(O[V].object),delete O[V];delete L[F]}delete n[b]}}function T(b){if(n[b.id]===void 0)return;const L=n[b.id];for(const F in L){const O=L[F];for(const V in O)h(O[V].object),delete O[V];delete L[F]}delete n[b.id]}function C(b){for(const L in n){const F=n[L];if(F[b.id]===void 0)continue;const O=F[b.id];for(const V in O)h(O[V].object),delete O[V];delete F[b.id]}}function D(){_(),a=!0,r!==i&&(r=i,c(r.object))}function _(){i.geometry=null,i.program=null,i.wireframe=!1}return{setup:o,reset:D,resetDefaultState:_,dispose:w,releaseStatesOfGeometry:T,releaseStatesOfProgram:C,initAttributes:x,enableAttribute:g,disableUnusedAttributes:M}}function Rg(s,t,e){let n;function i(c){n=c}function r(c,h){s.drawArrays(n,c,h),e.update(h,n,1)}function a(c,h,u){u!==0&&(s.drawArraysInstanced(n,c,h,u),e.update(h,n,u))}function o(c,h,u){if(u===0)return;t.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,c,0,h,0,u);let f=0;for(let p=0;p<u;p++)f+=h[p];e.update(f,n,1)}function l(c,h,u,d){if(u===0)return;const f=t.get("WEBGL_multi_draw");if(f===null)for(let p=0;p<c.length;p++)a(c[p],h[p],d[p]);else{f.multiDrawArraysInstancedWEBGL(n,c,0,h,0,d,0,u);let p=0;for(let x=0;x<u;x++)p+=h[x]*d[x];e.update(p,n,1)}}this.setMode=i,this.render=r,this.renderInstances=a,this.renderMultiDraw=o,this.renderMultiDrawInstances=l}function Pg(s,t,e,n){let i;function r(){if(i!==void 0)return i;if(t.has("EXT_texture_filter_anisotropic")===!0){const C=t.get("EXT_texture_filter_anisotropic");i=s.getParameter(C.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else i=0;return i}function a(C){return!(C!==Tn&&n.convert(C)!==s.getParameter(s.IMPLEMENTATION_COLOR_READ_FORMAT))}function o(C){const D=C===ti&&(t.has("EXT_color_buffer_half_float")||t.has("EXT_color_buffer_float"));return!(C!==rn&&n.convert(C)!==s.getParameter(s.IMPLEMENTATION_COLOR_READ_TYPE)&&C!==wn&&!D)}function l(C){if(C==="highp"){if(s.getShaderPrecisionFormat(s.VERTEX_SHADER,s.HIGH_FLOAT).precision>0&&s.getShaderPrecisionFormat(s.FRAGMENT_SHADER,s.HIGH_FLOAT).precision>0)return"highp";C="mediump"}return C==="mediump"&&s.getShaderPrecisionFormat(s.VERTEX_SHADER,s.MEDIUM_FLOAT).precision>0&&s.getShaderPrecisionFormat(s.FRAGMENT_SHADER,s.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=e.precision!==void 0?e.precision:"highp";const h=l(c);h!==c&&(It("WebGLRenderer:",c,"not supported, using",h,"instead."),c=h);const u=e.logarithmicDepthBuffer===!0,d=e.reversedDepthBuffer===!0&&t.has("EXT_clip_control"),f=s.getParameter(s.MAX_TEXTURE_IMAGE_UNITS),p=s.getParameter(s.MAX_VERTEX_TEXTURE_IMAGE_UNITS),x=s.getParameter(s.MAX_TEXTURE_SIZE),g=s.getParameter(s.MAX_CUBE_MAP_TEXTURE_SIZE),m=s.getParameter(s.MAX_VERTEX_ATTRIBS),M=s.getParameter(s.MAX_VERTEX_UNIFORM_VECTORS),S=s.getParameter(s.MAX_VARYING_VECTORS),y=s.getParameter(s.MAX_FRAGMENT_UNIFORM_VECTORS),w=s.getParameter(s.MAX_SAMPLES),T=s.getParameter(s.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:l,textureFormatReadable:a,textureTypeReadable:o,precision:c,logarithmicDepthBuffer:u,reversedDepthBuffer:d,maxTextures:f,maxVertexTextures:p,maxTextureSize:x,maxCubemapSize:g,maxAttributes:m,maxVertexUniforms:M,maxVaryings:S,maxFragmentUniforms:y,maxSamples:w,samples:T}}function Lg(s){const t=this;let e=null,n=0,i=!1,r=!1;const a=new ci,o=new Ft,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(u,d){const f=u.length!==0||d||n!==0||i;return i=d,n=u.length,f},this.beginShadows=function(){r=!0,h(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(u,d){e=h(u,d,0)},this.setState=function(u,d,f){const p=u.clippingPlanes,x=u.clipIntersection,g=u.clipShadows,m=s.get(u);if(!i||p===null||p.length===0||r&&!g)r?h(null):c();else{const M=r?0:n,S=M*4;let y=m.clippingState||null;l.value=y,y=h(p,d,S,f);for(let w=0;w!==S;++w)y[w]=e[w];m.clippingState=y,this.numIntersection=x?this.numPlanes:0,this.numPlanes+=M}};function c(){l.value!==e&&(l.value=e,l.needsUpdate=n>0),t.numPlanes=n,t.numIntersection=0}function h(u,d,f,p){const x=u!==null?u.length:0;let g=null;if(x!==0){if(g=l.value,p!==!0||g===null){const m=f+x*4,M=d.matrixWorldInverse;o.getNormalMatrix(M),(g===null||g.length<m)&&(g=new Float32Array(m));for(let S=0,y=f;S!==x;++S,y+=4)a.copy(u[S]).applyMatrix4(M,o),a.normal.toArray(g,y),g[y+3]=a.constant}l.value=g,l.needsUpdate=!0}return t.numPlanes=x,t.numIntersection=0,g}}function Ig(s){let t=new WeakMap;function e(a,o){return o===el?a.mapping=ki:o===nl&&(a.mapping=bs),a}function n(a){if(a&&a.isTexture){const o=a.mapping;if(o===el||o===nl)if(t.has(a)){const l=t.get(a).texture;return e(l,a.mapping)}else{const l=a.image;if(l&&l.height>0){const c=new Vu(l.height);return c.fromEquirectangularTexture(s,a),t.set(a,c),a.addEventListener("dispose",i),e(c.texture,a.mapping)}else return null}}return a}function i(a){const o=a.target;o.removeEventListener("dispose",i);const l=t.get(o);l!==void 0&&(t.delete(o),l.dispose())}function r(){t=new WeakMap}return{get:n,dispose:r}}const mi=4,Th=[.125,.215,.35,.446,.526,.582],Di=20,Dg=256,Vs=new Mc,Ah=new ct;let To=null,Ao=0,Co=0,Ro=!1;const Ug=new P;class Ch{constructor(t){this._renderer=t,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._sizeLods=[],this._sigmas=[],this._lodMeshes=[],this._backgroundBox=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._blurMaterial=null,this._ggxMaterial=null}fromScene(t,e=0,n=.1,i=100,r={}){const{size:a=256,position:o=Ug}=r;To=this._renderer.getRenderTarget(),Ao=this._renderer.getActiveCubeFace(),Co=this._renderer.getActiveMipmapLevel(),Ro=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(a);const l=this._allocateTargets();return l.depthBuffer=!0,this._sceneToCubeUV(t,n,i,l,o),e>0&&this._blur(l,0,0,e),this._applyPMREM(l),this._cleanup(l),l}fromEquirectangular(t,e=null){return this._fromTexture(t,e)}fromCubemap(t,e=null){return this._fromTexture(t,e)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=Lh(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=Ph(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._backgroundBox!==null&&(this._backgroundBox.geometry.dispose(),this._backgroundBox.material.dispose())}_setSize(t){this._lodMax=Math.floor(Math.log2(t)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let t=0;t<this._lodMeshes.length;t++)this._lodMeshes[t].geometry.dispose()}_cleanup(t){this._renderer.setRenderTarget(To,Ao,Co),this._renderer.xr.enabled=Ro,t.scissorTest=!1,os(t,0,0,t.width,t.height)}_fromTexture(t,e){t.mapping===ki||t.mapping===bs?this._setSize(t.image.length===0?16:t.image[0].width||t.image[0].image.width):this._setSize(t.image.width/4),To=this._renderer.getRenderTarget(),Ao=this._renderer.getActiveCubeFace(),Co=this._renderer.getActiveMipmapLevel(),Ro=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;const n=e||this._allocateTargets();return this._textureToCubeUV(t,n),this._applyPMREM(n),this._cleanup(n),n}_allocateTargets(){const t=3*Math.max(this._cubeSize,112),e=4*this._cubeSize,n={magFilter:ke,minFilter:ke,generateMipmaps:!1,type:ti,format:Tn,colorSpace:ws,depthBuffer:!1},i=Rh(t,e,n);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==t||this._pingPongRenderTarget.height!==e){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=Rh(t,e,n);const{_lodMax:r}=this;({lodMeshes:this._lodMeshes,sizeLods:this._sizeLods,sigmas:this._sigmas}=Ng(r)),this._blurMaterial=kg(r,t,e),this._ggxMaterial=Fg(r,t,e)}return i}_compileMaterial(t){const e=new qt(new _e,t);this._renderer.compile(e,Vs)}_sceneToCubeUV(t,e,n,i,r){const l=new sn(90,1,e,n),c=[1,-1,1,1,1,1],h=[1,1,1,-1,-1,-1],u=this._renderer,d=u.autoClear,f=u.toneMapping;u.getClearColor(Ah),u.toneMapping=Fn,u.autoClear=!1,u.state.buffers.depth.getReversed()&&(u.setRenderTarget(i),u.clearDepth(),u.setRenderTarget(null)),this._backgroundBox===null&&(this._backgroundBox=new qt(new An,new Cn({name:"PMREM.Background",side:Je,depthWrite:!1,depthTest:!1})));const x=this._backgroundBox,g=x.material;let m=!1;const M=t.background;M?M.isColor&&(g.color.copy(M),t.background=null,m=!0):(g.color.copy(Ah),m=!0);for(let S=0;S<6;S++){const y=S%3;y===0?(l.up.set(0,c[S],0),l.position.set(r.x,r.y,r.z),l.lookAt(r.x+h[S],r.y,r.z)):y===1?(l.up.set(0,0,c[S]),l.position.set(r.x,r.y,r.z),l.lookAt(r.x,r.y+h[S],r.z)):(l.up.set(0,c[S],0),l.position.set(r.x,r.y,r.z),l.lookAt(r.x,r.y,r.z+h[S]));const w=this._cubeSize;os(i,y*w,S>2?w:0,w,w),u.setRenderTarget(i),m&&u.render(x,l),u.render(t,l)}u.toneMapping=f,u.autoClear=d,t.background=M}_textureToCubeUV(t,e){const n=this._renderer,i=t.mapping===ki||t.mapping===bs;i?(this._cubemapMaterial===null&&(this._cubemapMaterial=Lh()),this._cubemapMaterial.uniforms.flipEnvMap.value=t.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=Ph());const r=i?this._cubemapMaterial:this._equirectMaterial,a=this._lodMeshes[0];a.material=r;const o=r.uniforms;o.envMap.value=t;const l=this._cubeSize;os(e,0,0,3*l,2*l),n.setRenderTarget(e),n.render(a,Vs)}_applyPMREM(t){const e=this._renderer,n=e.autoClear;e.autoClear=!1;const i=this._lodMeshes.length;for(let r=1;r<i;r++)this._applyGGXFilter(t,r-1,r);e.autoClear=n}_applyGGXFilter(t,e,n){const i=this._renderer,r=this._pingPongRenderTarget,a=this._ggxMaterial,o=this._lodMeshes[n];o.material=a;const l=a.uniforms,c=n/(this._lodMeshes.length-1),h=e/(this._lodMeshes.length-1),u=Math.sqrt(c*c-h*h),d=0+c*1.25,f=u*d,{_lodMax:p}=this,x=this._sizeLods[n],g=3*x*(n>p-mi?n-p+mi:0),m=4*(this._cubeSize-x);l.envMap.value=t.texture,l.roughness.value=f,l.mipInt.value=p-e,os(r,g,m,3*x,2*x),i.setRenderTarget(r),i.render(o,Vs),l.envMap.value=r.texture,l.roughness.value=0,l.mipInt.value=p-n,os(t,g,m,3*x,2*x),i.setRenderTarget(t),i.render(o,Vs)}_blur(t,e,n,i,r){const a=this._pingPongRenderTarget;this._halfBlur(t,a,e,n,i,"latitudinal",r),this._halfBlur(a,t,n,n,i,"longitudinal",r)}_halfBlur(t,e,n,i,r,a,o){const l=this._renderer,c=this._blurMaterial;a!=="latitudinal"&&a!=="longitudinal"&&Yt("blur direction must be either latitudinal or longitudinal!");const h=3,u=this._lodMeshes[i];u.material=c;const d=c.uniforms,f=this._sizeLods[n]-1,p=isFinite(r)?Math.PI/(2*f):2*Math.PI/(2*Di-1),x=r/p,g=isFinite(r)?1+Math.floor(h*x):Di;g>Di&&It(`sigmaRadians, ${r}, is too large and will clip, as it requested ${g} samples when the maximum is set to ${Di}`);const m=[];let M=0;for(let C=0;C<Di;++C){const D=C/x,_=Math.exp(-D*D/2);m.push(_),C===0?M+=_:C<g&&(M+=2*_)}for(let C=0;C<m.length;C++)m[C]=m[C]/M;d.envMap.value=t.texture,d.samples.value=g,d.weights.value=m,d.latitudinal.value=a==="latitudinal",o&&(d.poleAxis.value=o);const{_lodMax:S}=this;d.dTheta.value=p,d.mipInt.value=S-n;const y=this._sizeLods[i],w=3*y*(i>S-mi?i-S+mi:0),T=4*(this._cubeSize-y);os(e,w,T,3*y,2*y),l.setRenderTarget(e),l.render(u,Vs)}}function Ng(s){const t=[],e=[],n=[];let i=s;const r=s-mi+1+Th.length;for(let a=0;a<r;a++){const o=Math.pow(2,i);t.push(o);let l=1/o;a>s-mi?l=Th[a-s+mi-1]:a===0&&(l=0),e.push(l);const c=1/(o-2),h=-c,u=1+c,d=[h,h,u,h,u,u,h,h,u,u,h,u],f=6,p=6,x=3,g=2,m=1,M=new Float32Array(x*p*f),S=new Float32Array(g*p*f),y=new Float32Array(m*p*f);for(let T=0;T<f;T++){const C=T%3*2/3-1,D=T>2?0:-1,_=[C,D,0,C+2/3,D,0,C+2/3,D+1,0,C,D,0,C+2/3,D+1,0,C,D+1,0];M.set(_,x*p*T),S.set(d,g*p*T);const b=[T,T,T,T,T,T];y.set(b,m*p*T)}const w=new _e;w.setAttribute("position",new Ge(M,x)),w.setAttribute("uv",new Ge(S,g)),w.setAttribute("faceIndex",new Ge(y,m)),n.push(new qt(w,null)),i>mi&&i--}return{lodMeshes:n,sizeLods:t,sigmas:e}}function Rh(s,t,e){const n=new kn(s,t,e);return n.texture.mapping=Ga,n.texture.name="PMREM.cubeUv",n.scissorTest=!0,n}function os(s,t,e,n,i){s.viewport.set(t,e,n,i),s.scissor.set(t,e,n,i)}function Fg(s,t,e){return new xn({name:"PMREMGGXConvolution",defines:{GGX_SAMPLES:Dg,CUBEUV_TEXEL_WIDTH:1/t,CUBEUV_TEXEL_HEIGHT:1/e,CUBEUV_MAX_MIP:`${s}.0`},uniforms:{envMap:{value:null},roughness:{value:0},mipInt:{value:0}},vertexShader:Ha(),fragmentShader:`

			precision highp float;
			precision highp int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;
			uniform float roughness;
			uniform float mipInt;

			#define ENVMAP_TYPE_CUBE_UV
			#include <cube_uv_reflection_fragment>

			#define PI 3.14159265359

			// Van der Corput radical inverse
			float radicalInverse_VdC(uint bits) {
				bits = (bits << 16u) | (bits >> 16u);
				bits = ((bits & 0x55555555u) << 1u) | ((bits & 0xAAAAAAAAu) >> 1u);
				bits = ((bits & 0x33333333u) << 2u) | ((bits & 0xCCCCCCCCu) >> 2u);
				bits = ((bits & 0x0F0F0F0Fu) << 4u) | ((bits & 0xF0F0F0F0u) >> 4u);
				bits = ((bits & 0x00FF00FFu) << 8u) | ((bits & 0xFF00FF00u) >> 8u);
				return float(bits) * 2.3283064365386963e-10; // / 0x100000000
			}

			// Hammersley sequence
			vec2 hammersley(uint i, uint N) {
				return vec2(float(i) / float(N), radicalInverse_VdC(i));
			}

			// GGX VNDF importance sampling (Eric Heitz 2018)
			// "Sampling the GGX Distribution of Visible Normals"
			// https://jcgt.org/published/0007/04/01/
			vec3 importanceSampleGGX_VNDF(vec2 Xi, vec3 V, float roughness) {
				float alpha = roughness * roughness;

				// Section 3.2: Transform view direction to hemisphere configuration
				vec3 Vh = normalize(vec3(alpha * V.x, alpha * V.y, V.z));

				// Section 4.1: Orthonormal basis
				float lensq = Vh.x * Vh.x + Vh.y * Vh.y;
				vec3 T1 = lensq > 0.0 ? vec3(-Vh.y, Vh.x, 0.0) / sqrt(lensq) : vec3(1.0, 0.0, 0.0);
				vec3 T2 = cross(Vh, T1);

				// Section 4.2: Parameterization of projected area
				float r = sqrt(Xi.x);
				float phi = 2.0 * PI * Xi.y;
				float t1 = r * cos(phi);
				float t2 = r * sin(phi);
				float s = 0.5 * (1.0 + Vh.z);
				t2 = (1.0 - s) * sqrt(1.0 - t1 * t1) + s * t2;

				// Section 4.3: Reprojection onto hemisphere
				vec3 Nh = t1 * T1 + t2 * T2 + sqrt(max(0.0, 1.0 - t1 * t1 - t2 * t2)) * Vh;

				// Section 3.4: Transform back to ellipsoid configuration
				return normalize(vec3(alpha * Nh.x, alpha * Nh.y, max(0.0, Nh.z)));
			}

			void main() {
				vec3 N = normalize(vOutputDirection);
				vec3 V = N; // Assume view direction equals normal for pre-filtering

				vec3 prefilteredColor = vec3(0.0);
				float totalWeight = 0.0;

				// For very low roughness, just sample the environment directly
				if (roughness < 0.001) {
					gl_FragColor = vec4(bilinearCubeUV(envMap, N, mipInt), 1.0);
					return;
				}

				// Tangent space basis for VNDF sampling
				vec3 up = abs(N.z) < 0.999 ? vec3(0.0, 0.0, 1.0) : vec3(1.0, 0.0, 0.0);
				vec3 tangent = normalize(cross(up, N));
				vec3 bitangent = cross(N, tangent);

				for(uint i = 0u; i < uint(GGX_SAMPLES); i++) {
					vec2 Xi = hammersley(i, uint(GGX_SAMPLES));

					// For PMREM, V = N, so in tangent space V is always (0, 0, 1)
					vec3 H_tangent = importanceSampleGGX_VNDF(Xi, vec3(0.0, 0.0, 1.0), roughness);

					// Transform H back to world space
					vec3 H = normalize(tangent * H_tangent.x + bitangent * H_tangent.y + N * H_tangent.z);
					vec3 L = normalize(2.0 * dot(V, H) * H - V);

					float NdotL = max(dot(N, L), 0.0);

					if(NdotL > 0.0) {
						// Sample environment at fixed mip level
						// VNDF importance sampling handles the distribution filtering
						vec3 sampleColor = bilinearCubeUV(envMap, L, mipInt);

						// Weight by NdotL for the split-sum approximation
						// VNDF PDF naturally accounts for the visible microfacet distribution
						prefilteredColor += sampleColor * NdotL;
						totalWeight += NdotL;
					}
				}

				if (totalWeight > 0.0) {
					prefilteredColor = prefilteredColor / totalWeight;
				}

				gl_FragColor = vec4(prefilteredColor, 1.0);
			}
		`,blending:Zn,depthTest:!1,depthWrite:!1})}function kg(s,t,e){const n=new Float32Array(Di),i=new P(0,1,0);return new xn({name:"SphericalGaussianBlur",defines:{n:Di,CUBEUV_TEXEL_WIDTH:1/t,CUBEUV_TEXEL_HEIGHT:1/e,CUBEUV_MAX_MIP:`${s}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:n},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:i}},vertexShader:Ha(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;
			uniform int samples;
			uniform float weights[ n ];
			uniform bool latitudinal;
			uniform float dTheta;
			uniform float mipInt;
			uniform vec3 poleAxis;

			#define ENVMAP_TYPE_CUBE_UV
			#include <cube_uv_reflection_fragment>

			vec3 getSample( float theta, vec3 axis ) {

				float cosTheta = cos( theta );
				// Rodrigues' axis-angle rotation
				vec3 sampleDirection = vOutputDirection * cosTheta
					+ cross( axis, vOutputDirection ) * sin( theta )
					+ axis * dot( axis, vOutputDirection ) * ( 1.0 - cosTheta );

				return bilinearCubeUV( envMap, sampleDirection, mipInt );

			}

			void main() {

				vec3 axis = latitudinal ? poleAxis : cross( poleAxis, vOutputDirection );

				if ( all( equal( axis, vec3( 0.0 ) ) ) ) {

					axis = vec3( vOutputDirection.z, 0.0, - vOutputDirection.x );

				}

				axis = normalize( axis );

				gl_FragColor = vec4( 0.0, 0.0, 0.0, 1.0 );
				gl_FragColor.rgb += weights[ 0 ] * getSample( 0.0, axis );

				for ( int i = 1; i < n; i++ ) {

					if ( i >= samples ) {

						break;

					}

					float theta = dTheta * float( i );
					gl_FragColor.rgb += weights[ i ] * getSample( -1.0 * theta, axis );
					gl_FragColor.rgb += weights[ i ] * getSample( theta, axis );

				}

			}
		`,blending:Zn,depthTest:!1,depthWrite:!1})}function Ph(){return new xn({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:Ha(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;

			#include <common>

			void main() {

				vec3 outputDirection = normalize( vOutputDirection );
				vec2 uv = equirectUv( outputDirection );

				gl_FragColor = vec4( texture2D ( envMap, uv ).rgb, 1.0 );

			}
		`,blending:Zn,depthTest:!1,depthWrite:!1})}function Lh(){return new xn({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:Ha(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:Zn,depthTest:!1,depthWrite:!1})}function Ha(){return`

		precision mediump float;
		precision mediump int;

		attribute float faceIndex;

		varying vec3 vOutputDirection;

		// RH coordinate system; PMREM face-indexing convention
		vec3 getDirection( vec2 uv, float face ) {

			uv = 2.0 * uv - 1.0;

			vec3 direction = vec3( uv, 1.0 );

			if ( face == 0.0 ) {

				direction = direction.zyx; // ( 1, v, u ) pos x

			} else if ( face == 1.0 ) {

				direction = direction.xzy;
				direction.xz *= -1.0; // ( -u, 1, -v ) pos y

			} else if ( face == 2.0 ) {

				direction.x *= -1.0; // ( -u, v, 1 ) pos z

			} else if ( face == 3.0 ) {

				direction = direction.zyx;
				direction.xz *= -1.0; // ( -1, v, -u ) neg x

			} else if ( face == 4.0 ) {

				direction = direction.xzy;
				direction.xy *= -1.0; // ( -u, -1, v ) neg y

			} else if ( face == 5.0 ) {

				direction.z *= -1.0; // ( u, v, -1 ) neg z

			}

			return direction;

		}

		void main() {

			vOutputDirection = getDirection( uv, faceIndex );
			gl_Position = vec4( position, 1.0 );

		}
	`}function Og(s){let t=new WeakMap,e=null;function n(o){if(o&&o.isTexture){const l=o.mapping,c=l===el||l===nl,h=l===ki||l===bs;if(c||h){let u=t.get(o);const d=u!==void 0?u.texture.pmremVersion:0;if(o.isRenderTargetTexture&&o.pmremVersion!==d)return e===null&&(e=new Ch(s)),u=c?e.fromEquirectangular(o,u):e.fromCubemap(o,u),u.texture.pmremVersion=o.pmremVersion,t.set(o,u),u.texture;if(u!==void 0)return u.texture;{const f=o.image;return c&&f&&f.height>0||h&&f&&i(f)?(e===null&&(e=new Ch(s)),u=c?e.fromEquirectangular(o):e.fromCubemap(o),u.texture.pmremVersion=o.pmremVersion,t.set(o,u),o.addEventListener("dispose",r),u.texture):null}}}return o}function i(o){let l=0;const c=6;for(let h=0;h<c;h++)o[h]!==void 0&&l++;return l===c}function r(o){const l=o.target;l.removeEventListener("dispose",r);const c=t.get(l);c!==void 0&&(t.delete(l),c.dispose())}function a(){t=new WeakMap,e!==null&&(e.dispose(),e=null)}return{get:n,dispose:a}}function Bg(s){const t={};function e(n){if(t[n]!==void 0)return t[n];const i=s.getExtension(n);return t[n]=i,i}return{has:function(n){return e(n)!==null},init:function(){e("EXT_color_buffer_float"),e("WEBGL_clip_cull_distance"),e("OES_texture_float_linear"),e("EXT_color_buffer_half_float"),e("WEBGL_multisampled_render_to_texture"),e("WEBGL_render_shared_exponent")},get:function(n){const i=e(n);return i===null&&xr("WebGLRenderer: "+n+" extension not supported."),i}}}function zg(s,t,e,n){const i={},r=new WeakMap;function a(u){const d=u.target;d.index!==null&&t.remove(d.index);for(const p in d.attributes)t.remove(d.attributes[p]);d.removeEventListener("dispose",a),delete i[d.id];const f=r.get(d);f&&(t.remove(f),r.delete(d)),n.releaseStatesOfGeometry(d),d.isInstancedBufferGeometry===!0&&delete d._maxInstanceCount,e.memory.geometries--}function o(u,d){return i[d.id]===!0||(d.addEventListener("dispose",a),i[d.id]=!0,e.memory.geometries++),d}function l(u){const d=u.attributes;for(const f in d)t.update(d[f],s.ARRAY_BUFFER)}function c(u){const d=[],f=u.index,p=u.attributes.position;let x=0;if(f!==null){const M=f.array;x=f.version;for(let S=0,y=M.length;S<y;S+=3){const w=M[S+0],T=M[S+1],C=M[S+2];d.push(w,T,T,C,C,w)}}else if(p!==void 0){const M=p.array;x=p.version;for(let S=0,y=M.length/3-1;S<y;S+=3){const w=S+0,T=S+1,C=S+2;d.push(w,T,T,C,C,w)}}else return;const g=new(Uu(d)?Ou:ku)(d,1);g.version=x;const m=r.get(u);m&&t.remove(m),r.set(u,g)}function h(u){const d=r.get(u);if(d){const f=u.index;f!==null&&d.version<f.version&&c(u)}else c(u);return r.get(u)}return{get:o,update:l,getWireframeAttribute:h}}function Gg(s,t,e){let n;function i(d){n=d}let r,a;function o(d){r=d.type,a=d.bytesPerElement}function l(d,f){s.drawElements(n,f,r,d*a),e.update(f,n,1)}function c(d,f,p){p!==0&&(s.drawElementsInstanced(n,f,r,d*a,p),e.update(f,n,p))}function h(d,f,p){if(p===0)return;t.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,f,0,r,d,0,p);let g=0;for(let m=0;m<p;m++)g+=f[m];e.update(g,n,1)}function u(d,f,p,x){if(p===0)return;const g=t.get("WEBGL_multi_draw");if(g===null)for(let m=0;m<d.length;m++)c(d[m]/a,f[m],x[m]);else{g.multiDrawElementsInstancedWEBGL(n,f,0,r,d,0,x,0,p);let m=0;for(let M=0;M<p;M++)m+=f[M]*x[M];e.update(m,n,1)}}this.setMode=i,this.setIndex=o,this.render=l,this.renderInstances=c,this.renderMultiDraw=h,this.renderMultiDrawInstances=u}function Vg(s){const t={geometries:0,textures:0},e={frame:0,calls:0,triangles:0,points:0,lines:0};function n(r,a,o){switch(e.calls++,a){case s.TRIANGLES:e.triangles+=o*(r/3);break;case s.LINES:e.lines+=o*(r/2);break;case s.LINE_STRIP:e.lines+=o*(r-1);break;case s.LINE_LOOP:e.lines+=o*r;break;case s.POINTS:e.points+=o*r;break;default:Yt("WebGLInfo: Unknown draw mode:",a);break}}function i(){e.calls=0,e.triangles=0,e.points=0,e.lines=0}return{memory:t,render:e,programs:null,autoReset:!0,reset:i,update:n}}function Hg(s,t,e){const n=new WeakMap,i=new be;function r(a,o,l){const c=a.morphTargetInfluences,h=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,u=h!==void 0?h.length:0;let d=n.get(o);if(d===void 0||d.count!==u){let _=function(){C.dispose(),n.delete(o),o.removeEventListener("dispose",_)};d!==void 0&&d.texture.dispose();const f=o.morphAttributes.position!==void 0,p=o.morphAttributes.normal!==void 0,x=o.morphAttributes.color!==void 0,g=o.morphAttributes.position||[],m=o.morphAttributes.normal||[],M=o.morphAttributes.color||[];let S=0;f===!0&&(S=1),p===!0&&(S=2),x===!0&&(S=3);let y=o.attributes.position.count*S,w=1;y>t.maxTextureSize&&(w=Math.ceil(y/t.maxTextureSize),y=t.maxTextureSize);const T=new Float32Array(y*w*4*u),C=new Nu(T,y,w,u);C.type=wn,C.needsUpdate=!0;const D=S*4;for(let b=0;b<u;b++){const L=g[b],F=m[b],O=M[b],V=y*w*4*b;for(let q=0;q<L.count;q++){const G=q*D;f===!0&&(i.fromBufferAttribute(L,q),T[V+G+0]=i.x,T[V+G+1]=i.y,T[V+G+2]=i.z,T[V+G+3]=0),p===!0&&(i.fromBufferAttribute(F,q),T[V+G+4]=i.x,T[V+G+5]=i.y,T[V+G+6]=i.z,T[V+G+7]=0),x===!0&&(i.fromBufferAttribute(O,q),T[V+G+8]=i.x,T[V+G+9]=i.y,T[V+G+10]=i.z,T[V+G+11]=O.itemSize===4?i.w:1)}}d={count:u,texture:C,size:new gt(y,w)},n.set(o,d),o.addEventListener("dispose",_)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)l.getUniforms().setValue(s,"morphTexture",a.morphTexture,e);else{let f=0;for(let x=0;x<c.length;x++)f+=c[x];const p=o.morphTargetsRelative?1:1-f;l.getUniforms().setValue(s,"morphTargetBaseInfluence",p),l.getUniforms().setValue(s,"morphTargetInfluences",c)}l.getUniforms().setValue(s,"morphTargetsTexture",d.texture,e),l.getUniforms().setValue(s,"morphTargetsTextureSize",d.size)}return{update:r}}function Wg(s,t,e,n){let i=new WeakMap;function r(l){const c=n.render.frame,h=l.geometry,u=t.get(l,h);if(i.get(u)!==c&&(t.update(u),i.set(u,c)),l.isInstancedMesh&&(l.hasEventListener("dispose",o)===!1&&l.addEventListener("dispose",o),i.get(l)!==c&&(e.update(l.instanceMatrix,s.ARRAY_BUFFER),l.instanceColor!==null&&e.update(l.instanceColor,s.ARRAY_BUFFER),i.set(l,c))),l.isSkinnedMesh){const d=l.skeleton;i.get(d)!==c&&(d.update(),i.set(d,c))}return u}function a(){i=new WeakMap}function o(l){const c=l.target;c.removeEventListener("dispose",o),e.remove(c.instanceMatrix),c.instanceColor!==null&&e.remove(c.instanceColor)}return{update:r,dispose:a}}const Xg={[yu]:"LINEAR_TONE_MAPPING",[Mu]:"REINHARD_TONE_MAPPING",[Su]:"CINEON_TONE_MAPPING",[Jl]:"ACES_FILMIC_TONE_MAPPING",[Eu]:"AGX_TONE_MAPPING",[wu]:"NEUTRAL_TONE_MAPPING",[bu]:"CUSTOM_TONE_MAPPING"};function qg(s,t,e,n,i){const r=new kn(t,e,{type:s,depthBuffer:n,stencilBuffer:i}),a=new kn(t,e,{type:ti,depthBuffer:!1,stencilBuffer:!1}),o=new _e;o.setAttribute("position",new Wt([-1,3,0,-1,-1,0,3,-1,0],3)),o.setAttribute("uv",new Wt([0,2,0,0,2,0],2));const l=new kp({uniforms:{tDiffuse:{value:null}},vertexShader:`
			precision highp float;

			uniform mat4 modelViewMatrix;
			uniform mat4 projectionMatrix;

			attribute vec3 position;
			attribute vec2 uv;

			varying vec2 vUv;

			void main() {
				vUv = uv;
				gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
			}`,fragmentShader:`
			precision highp float;

			uniform sampler2D tDiffuse;

			varying vec2 vUv;

			#include <tonemapping_pars_fragment>
			#include <colorspace_pars_fragment>

			void main() {
				gl_FragColor = texture2D( tDiffuse, vUv );

				#ifdef LINEAR_TONE_MAPPING
					gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );
				#elif defined( REINHARD_TONE_MAPPING )
					gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );
				#elif defined( CINEON_TONE_MAPPING )
					gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );
				#elif defined( ACES_FILMIC_TONE_MAPPING )
					gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );
				#elif defined( AGX_TONE_MAPPING )
					gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );
				#elif defined( NEUTRAL_TONE_MAPPING )
					gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );
				#elif defined( CUSTOM_TONE_MAPPING )
					gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );
				#endif

				#ifdef SRGB_TRANSFER
					gl_FragColor = sRGBTransferOETF( gl_FragColor );
				#endif
			}`,depthTest:!1,depthWrite:!1}),c=new qt(o,l),h=new Mc(-1,1,1,-1,0,1);let u=null,d=null,f=!1,p,x=null,g=[],m=!1;this.setSize=function(M,S){r.setSize(M,S),a.setSize(M,S);for(let y=0;y<g.length;y++){const w=g[y];w.setSize&&w.setSize(M,S)}},this.setEffects=function(M){g=M,m=g.length>0&&g[0].isRenderPass===!0;const S=r.width,y=r.height;for(let w=0;w<g.length;w++){const T=g[w];T.setSize&&T.setSize(S,y)}},this.begin=function(M,S){if(f||M.toneMapping===Fn&&g.length===0)return!1;if(x=S,S!==null){const y=S.width,w=S.height;(r.width!==y||r.height!==w)&&this.setSize(y,w)}return m===!1&&M.setRenderTarget(r),p=M.toneMapping,M.toneMapping=Fn,!0},this.hasRenderPass=function(){return m},this.end=function(M,S){M.toneMapping=p,f=!0;let y=r,w=a;for(let T=0;T<g.length;T++){const C=g[T];if(C.enabled!==!1&&(C.render(M,w,y,S),C.needsSwap!==!1)){const D=y;y=w,w=D}}if(u!==M.outputColorSpace||d!==M.toneMapping){u=M.outputColorSpace,d=M.toneMapping,l.defines={},jt.getTransfer(u)===se&&(l.defines.SRGB_TRANSFER="");const T=Xg[d];T&&(l.defines[T]=""),l.needsUpdate=!0}l.uniforms.tDiffuse.value=y.texture,M.setRenderTarget(x),M.render(c,h),x=null,f=!1},this.isCompositing=function(){return f},this.dispose=function(){r.dispose(),a.dispose(),o.dispose(),l.dispose()}}const nd=new qe,zl=new yr(1,1),id=new Nu,sd=new Df,rd=new Gu,Ih=[],Dh=[],Uh=new Float32Array(16),Nh=new Float32Array(9),Fh=new Float32Array(4);function Ds(s,t,e){const n=s[0];if(n<=0||n>0)return s;const i=t*e;let r=Ih[i];if(r===void 0&&(r=new Float32Array(i),Ih[i]=r),t!==0){n.toArray(r,0);for(let a=1,o=0;a!==t;++a)o+=e,s[a].toArray(r,o)}return r}function Le(s,t){if(s.length!==t.length)return!1;for(let e=0,n=s.length;e<n;e++)if(s[e]!==t[e])return!1;return!0}function Ie(s,t){for(let e=0,n=t.length;e<n;e++)s[e]=t[e]}function Wa(s,t){let e=Dh[t];e===void 0&&(e=new Int32Array(t),Dh[t]=e);for(let n=0;n!==t;++n)e[n]=s.allocateTextureUnit();return e}function Yg(s,t){const e=this.cache;e[0]!==t&&(s.uniform1f(this.addr,t),e[0]=t)}function jg(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(s.uniform2f(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Le(e,t))return;s.uniform2fv(this.addr,t),Ie(e,t)}}function $g(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(s.uniform3f(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else if(t.r!==void 0)(e[0]!==t.r||e[1]!==t.g||e[2]!==t.b)&&(s.uniform3f(this.addr,t.r,t.g,t.b),e[0]=t.r,e[1]=t.g,e[2]=t.b);else{if(Le(e,t))return;s.uniform3fv(this.addr,t),Ie(e,t)}}function Kg(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(s.uniform4f(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Le(e,t))return;s.uniform4fv(this.addr,t),Ie(e,t)}}function Zg(s,t){const e=this.cache,n=t.elements;if(n===void 0){if(Le(e,t))return;s.uniformMatrix2fv(this.addr,!1,t),Ie(e,t)}else{if(Le(e,n))return;Fh.set(n),s.uniformMatrix2fv(this.addr,!1,Fh),Ie(e,n)}}function Jg(s,t){const e=this.cache,n=t.elements;if(n===void 0){if(Le(e,t))return;s.uniformMatrix3fv(this.addr,!1,t),Ie(e,t)}else{if(Le(e,n))return;Nh.set(n),s.uniformMatrix3fv(this.addr,!1,Nh),Ie(e,n)}}function Qg(s,t){const e=this.cache,n=t.elements;if(n===void 0){if(Le(e,t))return;s.uniformMatrix4fv(this.addr,!1,t),Ie(e,t)}else{if(Le(e,n))return;Uh.set(n),s.uniformMatrix4fv(this.addr,!1,Uh),Ie(e,n)}}function tx(s,t){const e=this.cache;e[0]!==t&&(s.uniform1i(this.addr,t),e[0]=t)}function ex(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(s.uniform2i(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Le(e,t))return;s.uniform2iv(this.addr,t),Ie(e,t)}}function nx(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(s.uniform3i(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(Le(e,t))return;s.uniform3iv(this.addr,t),Ie(e,t)}}function ix(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(s.uniform4i(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Le(e,t))return;s.uniform4iv(this.addr,t),Ie(e,t)}}function sx(s,t){const e=this.cache;e[0]!==t&&(s.uniform1ui(this.addr,t),e[0]=t)}function rx(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(s.uniform2ui(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Le(e,t))return;s.uniform2uiv(this.addr,t),Ie(e,t)}}function ax(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(s.uniform3ui(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(Le(e,t))return;s.uniform3uiv(this.addr,t),Ie(e,t)}}function ox(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(s.uniform4ui(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Le(e,t))return;s.uniform4uiv(this.addr,t),Ie(e,t)}}function lx(s,t,e){const n=this.cache,i=e.allocateTextureUnit();n[0]!==i&&(s.uniform1i(this.addr,i),n[0]=i);let r;this.type===s.SAMPLER_2D_SHADOW?(zl.compareFunction=e.isReversedDepthBuffer()?oc:ac,r=zl):r=nd,e.setTexture2D(t||r,i)}function cx(s,t,e){const n=this.cache,i=e.allocateTextureUnit();n[0]!==i&&(s.uniform1i(this.addr,i),n[0]=i),e.setTexture3D(t||sd,i)}function hx(s,t,e){const n=this.cache,i=e.allocateTextureUnit();n[0]!==i&&(s.uniform1i(this.addr,i),n[0]=i),e.setTextureCube(t||rd,i)}function ux(s,t,e){const n=this.cache,i=e.allocateTextureUnit();n[0]!==i&&(s.uniform1i(this.addr,i),n[0]=i),e.setTexture2DArray(t||id,i)}function dx(s){switch(s){case 5126:return Yg;case 35664:return jg;case 35665:return $g;case 35666:return Kg;case 35674:return Zg;case 35675:return Jg;case 35676:return Qg;case 5124:case 35670:return tx;case 35667:case 35671:return ex;case 35668:case 35672:return nx;case 35669:case 35673:return ix;case 5125:return sx;case 36294:return rx;case 36295:return ax;case 36296:return ox;case 35678:case 36198:case 36298:case 36306:case 35682:return lx;case 35679:case 36299:case 36307:return cx;case 35680:case 36300:case 36308:case 36293:return hx;case 36289:case 36303:case 36311:case 36292:return ux}}function fx(s,t){s.uniform1fv(this.addr,t)}function px(s,t){const e=Ds(t,this.size,2);s.uniform2fv(this.addr,e)}function mx(s,t){const e=Ds(t,this.size,3);s.uniform3fv(this.addr,e)}function gx(s,t){const e=Ds(t,this.size,4);s.uniform4fv(this.addr,e)}function xx(s,t){const e=Ds(t,this.size,4);s.uniformMatrix2fv(this.addr,!1,e)}function vx(s,t){const e=Ds(t,this.size,9);s.uniformMatrix3fv(this.addr,!1,e)}function _x(s,t){const e=Ds(t,this.size,16);s.uniformMatrix4fv(this.addr,!1,e)}function yx(s,t){s.uniform1iv(this.addr,t)}function Mx(s,t){s.uniform2iv(this.addr,t)}function Sx(s,t){s.uniform3iv(this.addr,t)}function bx(s,t){s.uniform4iv(this.addr,t)}function Ex(s,t){s.uniform1uiv(this.addr,t)}function wx(s,t){s.uniform2uiv(this.addr,t)}function Tx(s,t){s.uniform3uiv(this.addr,t)}function Ax(s,t){s.uniform4uiv(this.addr,t)}function Cx(s,t,e){const n=this.cache,i=t.length,r=Wa(e,i);Le(n,r)||(s.uniform1iv(this.addr,r),Ie(n,r));let a;this.type===s.SAMPLER_2D_SHADOW?a=zl:a=nd;for(let o=0;o!==i;++o)e.setTexture2D(t[o]||a,r[o])}function Rx(s,t,e){const n=this.cache,i=t.length,r=Wa(e,i);Le(n,r)||(s.uniform1iv(this.addr,r),Ie(n,r));for(let a=0;a!==i;++a)e.setTexture3D(t[a]||sd,r[a])}function Px(s,t,e){const n=this.cache,i=t.length,r=Wa(e,i);Le(n,r)||(s.uniform1iv(this.addr,r),Ie(n,r));for(let a=0;a!==i;++a)e.setTextureCube(t[a]||rd,r[a])}function Lx(s,t,e){const n=this.cache,i=t.length,r=Wa(e,i);Le(n,r)||(s.uniform1iv(this.addr,r),Ie(n,r));for(let a=0;a!==i;++a)e.setTexture2DArray(t[a]||id,r[a])}function Ix(s){switch(s){case 5126:return fx;case 35664:return px;case 35665:return mx;case 35666:return gx;case 35674:return xx;case 35675:return vx;case 35676:return _x;case 5124:case 35670:return yx;case 35667:case 35671:return Mx;case 35668:case 35672:return Sx;case 35669:case 35673:return bx;case 5125:return Ex;case 36294:return wx;case 36295:return Tx;case 36296:return Ax;case 35678:case 36198:case 36298:case 36306:case 35682:return Cx;case 35679:case 36299:case 36307:return Rx;case 35680:case 36300:case 36308:case 36293:return Px;case 36289:case 36303:case 36311:case 36292:return Lx}}class Dx{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.setValue=dx(e.type)}}class Ux{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.size=e.size,this.setValue=Ix(e.type)}}class Nx{constructor(t){this.id=t,this.seq=[],this.map={}}setValue(t,e,n){const i=this.seq;for(let r=0,a=i.length;r!==a;++r){const o=i[r];o.setValue(t,e[o.id],n)}}}const Po=/(\w+)(\])?(\[|\.)?/g;function kh(s,t){s.seq.push(t),s.map[t.id]=t}function Fx(s,t,e){const n=s.name,i=n.length;for(Po.lastIndex=0;;){const r=Po.exec(n),a=Po.lastIndex;let o=r[1];const l=r[2]==="]",c=r[3];if(l&&(o=o|0),c===void 0||c==="["&&a+2===i){kh(e,c===void 0?new Dx(o,s,t):new Ux(o,s,t));break}else{let u=e.map[o];u===void 0&&(u=new Nx(o),kh(e,u)),e=u}}}class Ea{constructor(t,e){this.seq=[],this.map={};const n=t.getProgramParameter(e,t.ACTIVE_UNIFORMS);for(let a=0;a<n;++a){const o=t.getActiveUniform(e,a),l=t.getUniformLocation(e,o.name);Fx(o,l,this)}const i=[],r=[];for(const a of this.seq)a.type===t.SAMPLER_2D_SHADOW||a.type===t.SAMPLER_CUBE_SHADOW||a.type===t.SAMPLER_2D_ARRAY_SHADOW?i.push(a):r.push(a);i.length>0&&(this.seq=i.concat(r))}setValue(t,e,n,i){const r=this.map[e];r!==void 0&&r.setValue(t,n,i)}setOptional(t,e,n){const i=e[n];i!==void 0&&this.setValue(t,n,i)}static upload(t,e,n,i){for(let r=0,a=e.length;r!==a;++r){const o=e[r],l=n[o.id];l.needsUpdate!==!1&&o.setValue(t,l.value,i)}}static seqWithValue(t,e){const n=[];for(let i=0,r=t.length;i!==r;++i){const a=t[i];a.id in e&&n.push(a)}return n}}function Oh(s,t,e){const n=s.createShader(t);return s.shaderSource(n,e),s.compileShader(n),n}const kx=37297;let Ox=0;function Bx(s,t){const e=s.split(`
`),n=[],i=Math.max(t-6,0),r=Math.min(t+6,e.length);for(let a=i;a<r;a++){const o=a+1;n.push(`${o===t?">":" "} ${o}: ${e[a]}`)}return n.join(`
`)}const Bh=new Ft;function zx(s){jt._getMatrix(Bh,jt.workingColorSpace,s);const t=`mat3( ${Bh.elements.map(e=>e.toFixed(4))} )`;switch(jt.getTransfer(s)){case La:return[t,"LinearTransferOETF"];case se:return[t,"sRGBTransferOETF"];default:return It("WebGLProgram: Unsupported color space: ",s),[t,"LinearTransferOETF"]}}function zh(s,t,e){const n=s.getShaderParameter(t,s.COMPILE_STATUS),r=(s.getShaderInfoLog(t)||"").trim();if(n&&r==="")return"";const a=/ERROR: 0:(\d+)/.exec(r);if(a){const o=parseInt(a[1]);return e.toUpperCase()+`

`+r+`

`+Bx(s.getShaderSource(t),o)}else return r}function Gx(s,t){const e=zx(t);return[`vec4 ${s}( vec4 value ) {`,`	return ${e[1]}( vec4( value.rgb * ${e[0]}, value.a ) );`,"}"].join(`
`)}const Vx={[yu]:"Linear",[Mu]:"Reinhard",[Su]:"Cineon",[Jl]:"ACESFilmic",[Eu]:"AgX",[wu]:"Neutral",[bu]:"Custom"};function Hx(s,t){const e=Vx[t];return e===void 0?(It("WebGLProgram: Unsupported toneMapping:",t),"vec3 "+s+"( vec3 color ) { return LinearToneMapping( color ); }"):"vec3 "+s+"( vec3 color ) { return "+e+"ToneMapping( color ); }"}const la=new P;function Wx(){jt.getLuminanceCoefficients(la);const s=la.x.toFixed(4),t=la.y.toFixed(4),e=la.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${s}, ${t}, ${e} );`,"	return dot( weights, rgb );","}"].join(`
`)}function Xx(s){return[s.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",s.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(Qs).join(`
`)}function qx(s){const t=[];for(const e in s){const n=s[e];n!==!1&&t.push("#define "+e+" "+n)}return t.join(`
`)}function Yx(s,t){const e={},n=s.getProgramParameter(t,s.ACTIVE_ATTRIBUTES);for(let i=0;i<n;i++){const r=s.getActiveAttrib(t,i),a=r.name;let o=1;r.type===s.FLOAT_MAT2&&(o=2),r.type===s.FLOAT_MAT3&&(o=3),r.type===s.FLOAT_MAT4&&(o=4),e[a]={type:r.type,location:s.getAttribLocation(t,a),locationSize:o}}return e}function Qs(s){return s!==""}function Gh(s,t){const e=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return s.replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,e).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows)}function Vh(s,t){return s.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}const jx=/^[ \t]*#include +<([\w\d./]+)>/gm;function Gl(s){return s.replace(jx,Kx)}const $x=new Map;function Kx(s,t){let e=kt[t];if(e===void 0){const n=$x.get(t);if(n!==void 0)e=kt[n],It('WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',t,n);else throw new Error("Can not resolve #include <"+t+">")}return Gl(e)}const Zx=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function Hh(s){return s.replace(Zx,Jx)}function Jx(s,t,e,n){let i="";for(let r=parseInt(t);r<parseInt(e);r++)i+=n.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return i}function Wh(s){let t=`precision ${s.precision} float;
	precision ${s.precision} int;
	precision ${s.precision} sampler2D;
	precision ${s.precision} samplerCube;
	precision ${s.precision} sampler3D;
	precision ${s.precision} sampler2DArray;
	precision ${s.precision} sampler2DShadow;
	precision ${s.precision} samplerCubeShadow;
	precision ${s.precision} sampler2DArrayShadow;
	precision ${s.precision} isampler2D;
	precision ${s.precision} isampler3D;
	precision ${s.precision} isamplerCube;
	precision ${s.precision} isampler2DArray;
	precision ${s.precision} usampler2D;
	precision ${s.precision} usampler3D;
	precision ${s.precision} usamplerCube;
	precision ${s.precision} usampler2DArray;
	`;return s.precision==="highp"?t+=`
#define HIGH_PRECISION`:s.precision==="mediump"?t+=`
#define MEDIUM_PRECISION`:s.precision==="lowp"&&(t+=`
#define LOW_PRECISION`),t}const Qx={[sr]:"SHADOWMAP_TYPE_PCF",[Ks]:"SHADOWMAP_TYPE_VSM"};function tv(s){return Qx[s.shadowMapType]||"SHADOWMAP_TYPE_BASIC"}const ev={[ki]:"ENVMAP_TYPE_CUBE",[bs]:"ENVMAP_TYPE_CUBE",[Ga]:"ENVMAP_TYPE_CUBE_UV"};function nv(s){return s.envMap===!1?"ENVMAP_TYPE_CUBE":ev[s.envMapMode]||"ENVMAP_TYPE_CUBE"}const iv={[bs]:"ENVMAP_MODE_REFRACTION"};function sv(s){return s.envMap===!1?"ENVMAP_MODE_REFLECTION":iv[s.envMapMode]||"ENVMAP_MODE_REFLECTION"}const rv={[_u]:"ENVMAP_BLENDING_MULTIPLY",[Jd]:"ENVMAP_BLENDING_MIX",[Qd]:"ENVMAP_BLENDING_ADD"};function av(s){return s.envMap===!1?"ENVMAP_BLENDING_NONE":rv[s.combine]||"ENVMAP_BLENDING_NONE"}function ov(s){const t=s.envMapCubeUVHeight;if(t===null)return null;const e=Math.log2(t)-2,n=1/t;return{texelWidth:1/(3*Math.max(Math.pow(2,e),112)),texelHeight:n,maxMip:e}}function lv(s,t,e,n){const i=s.getContext(),r=e.defines;let a=e.vertexShader,o=e.fragmentShader;const l=tv(e),c=nv(e),h=sv(e),u=av(e),d=ov(e),f=Xx(e),p=qx(r),x=i.createProgram();let g,m,M=e.glslVersion?"#version "+e.glslVersion+`
`:"";e.isRawShaderMaterial?(g=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,p].filter(Qs).join(`
`),g.length>0&&(g+=`
`),m=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,p].filter(Qs).join(`
`),m.length>0&&(m+=`
`)):(g=[Wh(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,p,e.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",e.batching?"#define USE_BATCHING":"",e.batchingColor?"#define USE_BATCHING_COLOR":"",e.instancing?"#define USE_INSTANCING":"",e.instancingColor?"#define USE_INSTANCING_COLOR":"",e.instancingMorph?"#define USE_INSTANCING_MORPH":"",e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.map?"#define USE_MAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+h:"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.displacementMap?"#define USE_DISPLACEMENTMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.mapUv?"#define MAP_UV "+e.mapUv:"",e.alphaMapUv?"#define ALPHAMAP_UV "+e.alphaMapUv:"",e.lightMapUv?"#define LIGHTMAP_UV "+e.lightMapUv:"",e.aoMapUv?"#define AOMAP_UV "+e.aoMapUv:"",e.emissiveMapUv?"#define EMISSIVEMAP_UV "+e.emissiveMapUv:"",e.bumpMapUv?"#define BUMPMAP_UV "+e.bumpMapUv:"",e.normalMapUv?"#define NORMALMAP_UV "+e.normalMapUv:"",e.displacementMapUv?"#define DISPLACEMENTMAP_UV "+e.displacementMapUv:"",e.metalnessMapUv?"#define METALNESSMAP_UV "+e.metalnessMapUv:"",e.roughnessMapUv?"#define ROUGHNESSMAP_UV "+e.roughnessMapUv:"",e.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+e.anisotropyMapUv:"",e.clearcoatMapUv?"#define CLEARCOATMAP_UV "+e.clearcoatMapUv:"",e.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+e.clearcoatNormalMapUv:"",e.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+e.clearcoatRoughnessMapUv:"",e.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+e.iridescenceMapUv:"",e.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+e.iridescenceThicknessMapUv:"",e.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+e.sheenColorMapUv:"",e.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+e.sheenRoughnessMapUv:"",e.specularMapUv?"#define SPECULARMAP_UV "+e.specularMapUv:"",e.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+e.specularColorMapUv:"",e.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+e.specularIntensityMapUv:"",e.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+e.transmissionMapUv:"",e.thicknessMapUv?"#define THICKNESSMAP_UV "+e.thicknessMapUv:"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.flatShading?"#define FLAT_SHADED":"",e.skinning?"#define USE_SKINNING":"",e.morphTargets?"#define USE_MORPHTARGETS":"",e.morphNormals&&e.flatShading===!1?"#define USE_MORPHNORMALS":"",e.morphColors?"#define USE_MORPHCOLORS":"",e.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+e.morphTextureStride:"",e.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+e.morphTargetsCount:"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.sizeAttenuation?"#define USE_SIZEATTENUATION":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",e.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(Qs).join(`
`),m=[Wh(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,p,e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",e.map?"#define USE_MAP":"",e.matcap?"#define USE_MATCAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+c:"",e.envMap?"#define "+h:"",e.envMap?"#define "+u:"",d?"#define CUBEUV_TEXEL_WIDTH "+d.texelWidth:"",d?"#define CUBEUV_TEXEL_HEIGHT "+d.texelHeight:"",d?"#define CUBEUV_MAX_MIP "+d.maxMip+".0":"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoat?"#define USE_CLEARCOAT":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.dispersion?"#define USE_DISPERSION":"",e.iridescence?"#define USE_IRIDESCENCE":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaTest?"#define USE_ALPHATEST":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.sheen?"#define USE_SHEEN":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors||e.instancingColor||e.batchingColor?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.gradientMap?"#define USE_GRADIENTMAP":"",e.flatShading?"#define FLAT_SHADED":"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",e.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",e.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",e.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",e.toneMapping!==Fn?"#define TONE_MAPPING":"",e.toneMapping!==Fn?kt.tonemapping_pars_fragment:"",e.toneMapping!==Fn?Hx("toneMapping",e.toneMapping):"",e.dithering?"#define DITHERING":"",e.opaque?"#define OPAQUE":"",kt.colorspace_pars_fragment,Gx("linearToOutputTexel",e.outputColorSpace),Wx(),e.useDepthPacking?"#define DEPTH_PACKING "+e.depthPacking:"",`
`].filter(Qs).join(`
`)),a=Gl(a),a=Gh(a,e),a=Vh(a,e),o=Gl(o),o=Gh(o,e),o=Vh(o,e),a=Hh(a),o=Hh(o),e.isRawShaderMaterial!==!0&&(M=`#version 300 es
`,g=[f,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+g,m=["#define varying in",e.glslVersion===Oc?"":"layout(location = 0) out highp vec4 pc_fragColor;",e.glslVersion===Oc?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+m);const S=M+g+a,y=M+m+o,w=Oh(i,i.VERTEX_SHADER,S),T=Oh(i,i.FRAGMENT_SHADER,y);i.attachShader(x,w),i.attachShader(x,T),e.index0AttributeName!==void 0?i.bindAttribLocation(x,0,e.index0AttributeName):e.morphTargets===!0&&i.bindAttribLocation(x,0,"position"),i.linkProgram(x);function C(L){if(s.debug.checkShaderErrors){const F=i.getProgramInfoLog(x)||"",O=i.getShaderInfoLog(w)||"",V=i.getShaderInfoLog(T)||"",q=F.trim(),G=O.trim(),W=V.trim();let K=!0,ut=!0;if(i.getProgramParameter(x,i.LINK_STATUS)===!1)if(K=!1,typeof s.debug.onShaderError=="function")s.debug.onShaderError(i,x,w,T);else{const at=zh(i,w,"vertex"),ft=zh(i,T,"fragment");Yt("THREE.WebGLProgram: Shader Error "+i.getError()+" - VALIDATE_STATUS "+i.getProgramParameter(x,i.VALIDATE_STATUS)+`

Material Name: `+L.name+`
Material Type: `+L.type+`

Program Info Log: `+q+`
`+at+`
`+ft)}else q!==""?It("WebGLProgram: Program Info Log:",q):(G===""||W==="")&&(ut=!1);ut&&(L.diagnostics={runnable:K,programLog:q,vertexShader:{log:G,prefix:g},fragmentShader:{log:W,prefix:m}})}i.deleteShader(w),i.deleteShader(T),D=new Ea(i,x),_=Yx(i,x)}let D;this.getUniforms=function(){return D===void 0&&C(this),D};let _;this.getAttributes=function(){return _===void 0&&C(this),_};let b=e.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return b===!1&&(b=i.getProgramParameter(x,kx)),b},this.destroy=function(){n.releaseStatesOfProgram(this),i.deleteProgram(x),this.program=void 0},this.type=e.shaderType,this.name=e.shaderName,this.id=Ox++,this.cacheKey=t,this.usedTimes=1,this.program=x,this.vertexShader=w,this.fragmentShader=T,this}let cv=0;class hv{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(t){const e=t.vertexShader,n=t.fragmentShader,i=this._getShaderStage(e),r=this._getShaderStage(n),a=this._getShaderCacheForMaterial(t);return a.has(i)===!1&&(a.add(i),i.usedTimes++),a.has(r)===!1&&(a.add(r),r.usedTimes++),this}remove(t){const e=this.materialCache.get(t);for(const n of e)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(t),this}getVertexShaderID(t){return this._getShaderStage(t.vertexShader).id}getFragmentShaderID(t){return this._getShaderStage(t.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(t){const e=this.materialCache;let n=e.get(t);return n===void 0&&(n=new Set,e.set(t,n)),n}_getShaderStage(t){const e=this.shaderCache;let n=e.get(t);return n===void 0&&(n=new uv(t),e.set(t,n)),n}}class uv{constructor(t){this.id=cv++,this.code=t,this.usedTimes=0}}function dv(s,t,e,n,i,r,a){const o=new hc,l=new hv,c=new Set,h=[],u=new Map,d=i.logarithmicDepthBuffer;let f=i.precision;const p={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distance",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function x(_){return c.add(_),_===0?"uv":`uv${_}`}function g(_,b,L,F,O){const V=F.fog,q=O.geometry,G=_.isMeshStandardMaterial?F.environment:null,W=(_.isMeshStandardMaterial?e:t).get(_.envMap||G),K=W&&W.mapping===Ga?W.image.height:null,ut=p[_.type];_.precision!==null&&(f=i.getMaxPrecision(_.precision),f!==_.precision&&It("WebGLProgram.getParameters:",_.precision,"not supported, using",f,"instead."));const at=q.morphAttributes.position||q.morphAttributes.normal||q.morphAttributes.color,ft=at!==void 0?at.length:0;let Gt=0;q.morphAttributes.position!==void 0&&(Gt=1),q.morphAttributes.normal!==void 0&&(Gt=2),q.morphAttributes.color!==void 0&&(Gt=3);let Ot,me,ue,Y;if(ut){const ne=Dn[ut];Ot=ne.vertexShader,me=ne.fragmentShader}else Ot=_.vertexShader,me=_.fragmentShader,l.update(_),ue=l.getVertexShaderID(_),Y=l.getFragmentShaderID(_);const Z=s.getRenderTarget(),xt=s.state.buffers.depth.getReversed(),Nt=O.isInstancedMesh===!0,yt=O.isBatchedMesh===!0,$t=!!_.map,De=!!_.matcap,Xt=!!W,ee=!!_.aoMap,ae=!!_.lightMap,Bt=!!_.bumpMap,Ae=!!_.normalMap,R=!!_.displacementMap,Ce=!!_.emissiveMap,Qt=!!_.metalnessMap,le=!!_.roughnessMap,St=_.anisotropy>0,A=_.clearcoat>0,v=_.dispersion>0,U=_.iridescence>0,X=_.sheen>0,$=_.transmission>0,H=St&&!!_.anisotropyMap,wt=A&&!!_.clearcoatMap,nt=A&&!!_.clearcoatNormalMap,Mt=A&&!!_.clearcoatRoughnessMap,Dt=U&&!!_.iridescenceMap,Q=U&&!!_.iridescenceThicknessMap,st=X&&!!_.sheenColorMap,_t=X&&!!_.sheenRoughnessMap,bt=!!_.specularMap,it=!!_.specularColorMap,zt=!!_.specularIntensityMap,I=$&&!!_.transmissionMap,ht=$&&!!_.thicknessMap,tt=!!_.gradientMap,pt=!!_.alphaMap,J=_.alphaTest>0,j=!!_.alphaHash,et=!!_.extensions;let Ut=Fn;_.toneMapped&&(Z===null||Z.isXRRenderTarget===!0)&&(Ut=s.toneMapping);const ce={shaderID:ut,shaderType:_.type,shaderName:_.name,vertexShader:Ot,fragmentShader:me,defines:_.defines,customVertexShaderID:ue,customFragmentShaderID:Y,isRawShaderMaterial:_.isRawShaderMaterial===!0,glslVersion:_.glslVersion,precision:f,batching:yt,batchingColor:yt&&O._colorsTexture!==null,instancing:Nt,instancingColor:Nt&&O.instanceColor!==null,instancingMorph:Nt&&O.morphTexture!==null,outputColorSpace:Z===null?s.outputColorSpace:Z.isXRRenderTarget===!0?Z.texture.colorSpace:ws,alphaToCoverage:!!_.alphaToCoverage,map:$t,matcap:De,envMap:Xt,envMapMode:Xt&&W.mapping,envMapCubeUVHeight:K,aoMap:ee,lightMap:ae,bumpMap:Bt,normalMap:Ae,displacementMap:R,emissiveMap:Ce,normalMapObjectSpace:Ae&&_.normalMapType===nf,normalMapTangentSpace:Ae&&_.normalMapType===Du,metalnessMap:Qt,roughnessMap:le,anisotropy:St,anisotropyMap:H,clearcoat:A,clearcoatMap:wt,clearcoatNormalMap:nt,clearcoatRoughnessMap:Mt,dispersion:v,iridescence:U,iridescenceMap:Dt,iridescenceThicknessMap:Q,sheen:X,sheenColorMap:st,sheenRoughnessMap:_t,specularMap:bt,specularColorMap:it,specularIntensityMap:zt,transmission:$,transmissionMap:I,thicknessMap:ht,gradientMap:tt,opaque:_.transparent===!1&&_.blending===xs&&_.alphaToCoverage===!1,alphaMap:pt,alphaTest:J,alphaHash:j,combine:_.combine,mapUv:$t&&x(_.map.channel),aoMapUv:ee&&x(_.aoMap.channel),lightMapUv:ae&&x(_.lightMap.channel),bumpMapUv:Bt&&x(_.bumpMap.channel),normalMapUv:Ae&&x(_.normalMap.channel),displacementMapUv:R&&x(_.displacementMap.channel),emissiveMapUv:Ce&&x(_.emissiveMap.channel),metalnessMapUv:Qt&&x(_.metalnessMap.channel),roughnessMapUv:le&&x(_.roughnessMap.channel),anisotropyMapUv:H&&x(_.anisotropyMap.channel),clearcoatMapUv:wt&&x(_.clearcoatMap.channel),clearcoatNormalMapUv:nt&&x(_.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:Mt&&x(_.clearcoatRoughnessMap.channel),iridescenceMapUv:Dt&&x(_.iridescenceMap.channel),iridescenceThicknessMapUv:Q&&x(_.iridescenceThicknessMap.channel),sheenColorMapUv:st&&x(_.sheenColorMap.channel),sheenRoughnessMapUv:_t&&x(_.sheenRoughnessMap.channel),specularMapUv:bt&&x(_.specularMap.channel),specularColorMapUv:it&&x(_.specularColorMap.channel),specularIntensityMapUv:zt&&x(_.specularIntensityMap.channel),transmissionMapUv:I&&x(_.transmissionMap.channel),thicknessMapUv:ht&&x(_.thicknessMap.channel),alphaMapUv:pt&&x(_.alphaMap.channel),vertexTangents:!!q.attributes.tangent&&(Ae||St),vertexColors:_.vertexColors,vertexAlphas:_.vertexColors===!0&&!!q.attributes.color&&q.attributes.color.itemSize===4,pointsUvs:O.isPoints===!0&&!!q.attributes.uv&&($t||pt),fog:!!V,useFog:_.fog===!0,fogExp2:!!V&&V.isFogExp2,flatShading:_.flatShading===!0&&_.wireframe===!1,sizeAttenuation:_.sizeAttenuation===!0,logarithmicDepthBuffer:d,reversedDepthBuffer:xt,skinning:O.isSkinnedMesh===!0,morphTargets:q.morphAttributes.position!==void 0,morphNormals:q.morphAttributes.normal!==void 0,morphColors:q.morphAttributes.color!==void 0,morphTargetsCount:ft,morphTextureStride:Gt,numDirLights:b.directional.length,numPointLights:b.point.length,numSpotLights:b.spot.length,numSpotLightMaps:b.spotLightMap.length,numRectAreaLights:b.rectArea.length,numHemiLights:b.hemi.length,numDirLightShadows:b.directionalShadowMap.length,numPointLightShadows:b.pointShadowMap.length,numSpotLightShadows:b.spotShadowMap.length,numSpotLightShadowsWithMaps:b.numSpotLightShadowsWithMaps,numLightProbes:b.numLightProbes,numClippingPlanes:a.numPlanes,numClipIntersection:a.numIntersection,dithering:_.dithering,shadowMapEnabled:s.shadowMap.enabled&&L.length>0,shadowMapType:s.shadowMap.type,toneMapping:Ut,decodeVideoTexture:$t&&_.map.isVideoTexture===!0&&jt.getTransfer(_.map.colorSpace)===se,decodeVideoTextureEmissive:Ce&&_.emissiveMap.isVideoTexture===!0&&jt.getTransfer(_.emissiveMap.colorSpace)===se,premultipliedAlpha:_.premultipliedAlpha,doubleSided:_.side===Ze,flipSided:_.side===Je,useDepthPacking:_.depthPacking>=0,depthPacking:_.depthPacking||0,index0AttributeName:_.index0AttributeName,extensionClipCullDistance:et&&_.extensions.clipCullDistance===!0&&n.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(et&&_.extensions.multiDraw===!0||yt)&&n.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:n.has("KHR_parallel_shader_compile"),customProgramCacheKey:_.customProgramCacheKey()};return ce.vertexUv1s=c.has(1),ce.vertexUv2s=c.has(2),ce.vertexUv3s=c.has(3),c.clear(),ce}function m(_){const b=[];if(_.shaderID?b.push(_.shaderID):(b.push(_.customVertexShaderID),b.push(_.customFragmentShaderID)),_.defines!==void 0)for(const L in _.defines)b.push(L),b.push(_.defines[L]);return _.isRawShaderMaterial===!1&&(M(b,_),S(b,_),b.push(s.outputColorSpace)),b.push(_.customProgramCacheKey),b.join()}function M(_,b){_.push(b.precision),_.push(b.outputColorSpace),_.push(b.envMapMode),_.push(b.envMapCubeUVHeight),_.push(b.mapUv),_.push(b.alphaMapUv),_.push(b.lightMapUv),_.push(b.aoMapUv),_.push(b.bumpMapUv),_.push(b.normalMapUv),_.push(b.displacementMapUv),_.push(b.emissiveMapUv),_.push(b.metalnessMapUv),_.push(b.roughnessMapUv),_.push(b.anisotropyMapUv),_.push(b.clearcoatMapUv),_.push(b.clearcoatNormalMapUv),_.push(b.clearcoatRoughnessMapUv),_.push(b.iridescenceMapUv),_.push(b.iridescenceThicknessMapUv),_.push(b.sheenColorMapUv),_.push(b.sheenRoughnessMapUv),_.push(b.specularMapUv),_.push(b.specularColorMapUv),_.push(b.specularIntensityMapUv),_.push(b.transmissionMapUv),_.push(b.thicknessMapUv),_.push(b.combine),_.push(b.fogExp2),_.push(b.sizeAttenuation),_.push(b.morphTargetsCount),_.push(b.morphAttributeCount),_.push(b.numDirLights),_.push(b.numPointLights),_.push(b.numSpotLights),_.push(b.numSpotLightMaps),_.push(b.numHemiLights),_.push(b.numRectAreaLights),_.push(b.numDirLightShadows),_.push(b.numPointLightShadows),_.push(b.numSpotLightShadows),_.push(b.numSpotLightShadowsWithMaps),_.push(b.numLightProbes),_.push(b.shadowMapType),_.push(b.toneMapping),_.push(b.numClippingPlanes),_.push(b.numClipIntersection),_.push(b.depthPacking)}function S(_,b){o.disableAll(),b.instancing&&o.enable(0),b.instancingColor&&o.enable(1),b.instancingMorph&&o.enable(2),b.matcap&&o.enable(3),b.envMap&&o.enable(4),b.normalMapObjectSpace&&o.enable(5),b.normalMapTangentSpace&&o.enable(6),b.clearcoat&&o.enable(7),b.iridescence&&o.enable(8),b.alphaTest&&o.enable(9),b.vertexColors&&o.enable(10),b.vertexAlphas&&o.enable(11),b.vertexUv1s&&o.enable(12),b.vertexUv2s&&o.enable(13),b.vertexUv3s&&o.enable(14),b.vertexTangents&&o.enable(15),b.anisotropy&&o.enable(16),b.alphaHash&&o.enable(17),b.batching&&o.enable(18),b.dispersion&&o.enable(19),b.batchingColor&&o.enable(20),b.gradientMap&&o.enable(21),_.push(o.mask),o.disableAll(),b.fog&&o.enable(0),b.useFog&&o.enable(1),b.flatShading&&o.enable(2),b.logarithmicDepthBuffer&&o.enable(3),b.reversedDepthBuffer&&o.enable(4),b.skinning&&o.enable(5),b.morphTargets&&o.enable(6),b.morphNormals&&o.enable(7),b.morphColors&&o.enable(8),b.premultipliedAlpha&&o.enable(9),b.shadowMapEnabled&&o.enable(10),b.doubleSided&&o.enable(11),b.flipSided&&o.enable(12),b.useDepthPacking&&o.enable(13),b.dithering&&o.enable(14),b.transmission&&o.enable(15),b.sheen&&o.enable(16),b.opaque&&o.enable(17),b.pointsUvs&&o.enable(18),b.decodeVideoTexture&&o.enable(19),b.decodeVideoTextureEmissive&&o.enable(20),b.alphaToCoverage&&o.enable(21),_.push(o.mask)}function y(_){const b=p[_.type];let L;if(b){const F=Dn[b];L=qf.clone(F.uniforms)}else L=_.uniforms;return L}function w(_,b){let L=u.get(b);return L!==void 0?++L.usedTimes:(L=new lv(s,b,_,r),h.push(L),u.set(b,L)),L}function T(_){if(--_.usedTimes===0){const b=h.indexOf(_);h[b]=h[h.length-1],h.pop(),u.delete(_.cacheKey),_.destroy()}}function C(_){l.remove(_)}function D(){l.dispose()}return{getParameters:g,getProgramCacheKey:m,getUniforms:y,acquireProgram:w,releaseProgram:T,releaseShaderCache:C,programs:h,dispose:D}}function fv(){let s=new WeakMap;function t(a){return s.has(a)}function e(a){let o=s.get(a);return o===void 0&&(o={},s.set(a,o)),o}function n(a){s.delete(a)}function i(a,o,l){s.get(a)[o]=l}function r(){s=new WeakMap}return{has:t,get:e,remove:n,update:i,dispose:r}}function pv(s,t){return s.groupOrder!==t.groupOrder?s.groupOrder-t.groupOrder:s.renderOrder!==t.renderOrder?s.renderOrder-t.renderOrder:s.material.id!==t.material.id?s.material.id-t.material.id:s.z!==t.z?s.z-t.z:s.id-t.id}function Xh(s,t){return s.groupOrder!==t.groupOrder?s.groupOrder-t.groupOrder:s.renderOrder!==t.renderOrder?s.renderOrder-t.renderOrder:s.z!==t.z?t.z-s.z:s.id-t.id}function qh(){const s=[];let t=0;const e=[],n=[],i=[];function r(){t=0,e.length=0,n.length=0,i.length=0}function a(u,d,f,p,x,g){let m=s[t];return m===void 0?(m={id:u.id,object:u,geometry:d,material:f,groupOrder:p,renderOrder:u.renderOrder,z:x,group:g},s[t]=m):(m.id=u.id,m.object=u,m.geometry=d,m.material=f,m.groupOrder=p,m.renderOrder=u.renderOrder,m.z=x,m.group=g),t++,m}function o(u,d,f,p,x,g){const m=a(u,d,f,p,x,g);f.transmission>0?n.push(m):f.transparent===!0?i.push(m):e.push(m)}function l(u,d,f,p,x,g){const m=a(u,d,f,p,x,g);f.transmission>0?n.unshift(m):f.transparent===!0?i.unshift(m):e.unshift(m)}function c(u,d){e.length>1&&e.sort(u||pv),n.length>1&&n.sort(d||Xh),i.length>1&&i.sort(d||Xh)}function h(){for(let u=t,d=s.length;u<d;u++){const f=s[u];if(f.id===null)break;f.id=null,f.object=null,f.geometry=null,f.material=null,f.group=null}}return{opaque:e,transmissive:n,transparent:i,init:r,push:o,unshift:l,finish:h,sort:c}}function mv(){let s=new WeakMap;function t(n,i){const r=s.get(n);let a;return r===void 0?(a=new qh,s.set(n,[a])):i>=r.length?(a=new qh,r.push(a)):a=r[i],a}function e(){s=new WeakMap}return{get:t,dispose:e}}function gv(){const s={};return{get:function(t){if(s[t.id]!==void 0)return s[t.id];let e;switch(t.type){case"DirectionalLight":e={direction:new P,color:new ct};break;case"SpotLight":e={position:new P,direction:new P,color:new ct,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":e={position:new P,color:new ct,distance:0,decay:0};break;case"HemisphereLight":e={direction:new P,skyColor:new ct,groundColor:new ct};break;case"RectAreaLight":e={color:new ct,position:new P,halfWidth:new P,halfHeight:new P};break}return s[t.id]=e,e}}}function xv(){const s={};return{get:function(t){if(s[t.id]!==void 0)return s[t.id];let e;switch(t.type){case"DirectionalLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new gt};break;case"SpotLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new gt};break;case"PointLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new gt,shadowCameraNear:1,shadowCameraFar:1e3};break}return s[t.id]=e,e}}}let vv=0;function _v(s,t){return(t.castShadow?2:0)-(s.castShadow?2:0)+(t.map?1:0)-(s.map?1:0)}function yv(s){const t=new gv,e=xv(),n={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let c=0;c<9;c++)n.probe.push(new P);const i=new P,r=new Jt,a=new Jt;function o(c){let h=0,u=0,d=0;for(let _=0;_<9;_++)n.probe[_].set(0,0,0);let f=0,p=0,x=0,g=0,m=0,M=0,S=0,y=0,w=0,T=0,C=0;c.sort(_v);for(let _=0,b=c.length;_<b;_++){const L=c[_],F=L.color,O=L.intensity,V=L.distance;let q=null;if(L.shadow&&L.shadow.map&&(L.shadow.map.texture.format===Es?q=L.shadow.map.texture:q=L.shadow.map.depthTexture||L.shadow.map.texture),L.isAmbientLight)h+=F.r*O,u+=F.g*O,d+=F.b*O;else if(L.isLightProbe){for(let G=0;G<9;G++)n.probe[G].addScaledVector(L.sh.coefficients[G],O);C++}else if(L.isDirectionalLight){const G=t.get(L);if(G.color.copy(L.color).multiplyScalar(L.intensity),L.castShadow){const W=L.shadow,K=e.get(L);K.shadowIntensity=W.intensity,K.shadowBias=W.bias,K.shadowNormalBias=W.normalBias,K.shadowRadius=W.radius,K.shadowMapSize=W.mapSize,n.directionalShadow[f]=K,n.directionalShadowMap[f]=q,n.directionalShadowMatrix[f]=L.shadow.matrix,M++}n.directional[f]=G,f++}else if(L.isSpotLight){const G=t.get(L);G.position.setFromMatrixPosition(L.matrixWorld),G.color.copy(F).multiplyScalar(O),G.distance=V,G.coneCos=Math.cos(L.angle),G.penumbraCos=Math.cos(L.angle*(1-L.penumbra)),G.decay=L.decay,n.spot[x]=G;const W=L.shadow;if(L.map&&(n.spotLightMap[w]=L.map,w++,W.updateMatrices(L),L.castShadow&&T++),n.spotLightMatrix[x]=W.matrix,L.castShadow){const K=e.get(L);K.shadowIntensity=W.intensity,K.shadowBias=W.bias,K.shadowNormalBias=W.normalBias,K.shadowRadius=W.radius,K.shadowMapSize=W.mapSize,n.spotShadow[x]=K,n.spotShadowMap[x]=q,y++}x++}else if(L.isRectAreaLight){const G=t.get(L);G.color.copy(F).multiplyScalar(O),G.halfWidth.set(L.width*.5,0,0),G.halfHeight.set(0,L.height*.5,0),n.rectArea[g]=G,g++}else if(L.isPointLight){const G=t.get(L);if(G.color.copy(L.color).multiplyScalar(L.intensity),G.distance=L.distance,G.decay=L.decay,L.castShadow){const W=L.shadow,K=e.get(L);K.shadowIntensity=W.intensity,K.shadowBias=W.bias,K.shadowNormalBias=W.normalBias,K.shadowRadius=W.radius,K.shadowMapSize=W.mapSize,K.shadowCameraNear=W.camera.near,K.shadowCameraFar=W.camera.far,n.pointShadow[p]=K,n.pointShadowMap[p]=q,n.pointShadowMatrix[p]=L.shadow.matrix,S++}n.point[p]=G,p++}else if(L.isHemisphereLight){const G=t.get(L);G.skyColor.copy(L.color).multiplyScalar(O),G.groundColor.copy(L.groundColor).multiplyScalar(O),n.hemi[m]=G,m++}}g>0&&(s.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=ot.LTC_FLOAT_1,n.rectAreaLTC2=ot.LTC_FLOAT_2):(n.rectAreaLTC1=ot.LTC_HALF_1,n.rectAreaLTC2=ot.LTC_HALF_2)),n.ambient[0]=h,n.ambient[1]=u,n.ambient[2]=d;const D=n.hash;(D.directionalLength!==f||D.pointLength!==p||D.spotLength!==x||D.rectAreaLength!==g||D.hemiLength!==m||D.numDirectionalShadows!==M||D.numPointShadows!==S||D.numSpotShadows!==y||D.numSpotMaps!==w||D.numLightProbes!==C)&&(n.directional.length=f,n.spot.length=x,n.rectArea.length=g,n.point.length=p,n.hemi.length=m,n.directionalShadow.length=M,n.directionalShadowMap.length=M,n.pointShadow.length=S,n.pointShadowMap.length=S,n.spotShadow.length=y,n.spotShadowMap.length=y,n.directionalShadowMatrix.length=M,n.pointShadowMatrix.length=S,n.spotLightMatrix.length=y+w-T,n.spotLightMap.length=w,n.numSpotLightShadowsWithMaps=T,n.numLightProbes=C,D.directionalLength=f,D.pointLength=p,D.spotLength=x,D.rectAreaLength=g,D.hemiLength=m,D.numDirectionalShadows=M,D.numPointShadows=S,D.numSpotShadows=y,D.numSpotMaps=w,D.numLightProbes=C,n.version=vv++)}function l(c,h){let u=0,d=0,f=0,p=0,x=0;const g=h.matrixWorldInverse;for(let m=0,M=c.length;m<M;m++){const S=c[m];if(S.isDirectionalLight){const y=n.directional[u];y.direction.setFromMatrixPosition(S.matrixWorld),i.setFromMatrixPosition(S.target.matrixWorld),y.direction.sub(i),y.direction.transformDirection(g),u++}else if(S.isSpotLight){const y=n.spot[f];y.position.setFromMatrixPosition(S.matrixWorld),y.position.applyMatrix4(g),y.direction.setFromMatrixPosition(S.matrixWorld),i.setFromMatrixPosition(S.target.matrixWorld),y.direction.sub(i),y.direction.transformDirection(g),f++}else if(S.isRectAreaLight){const y=n.rectArea[p];y.position.setFromMatrixPosition(S.matrixWorld),y.position.applyMatrix4(g),a.identity(),r.copy(S.matrixWorld),r.premultiply(g),a.extractRotation(r),y.halfWidth.set(S.width*.5,0,0),y.halfHeight.set(0,S.height*.5,0),y.halfWidth.applyMatrix4(a),y.halfHeight.applyMatrix4(a),p++}else if(S.isPointLight){const y=n.point[d];y.position.setFromMatrixPosition(S.matrixWorld),y.position.applyMatrix4(g),d++}else if(S.isHemisphereLight){const y=n.hemi[x];y.direction.setFromMatrixPosition(S.matrixWorld),y.direction.transformDirection(g),x++}}}return{setup:o,setupView:l,state:n}}function Yh(s){const t=new yv(s),e=[],n=[];function i(h){c.camera=h,e.length=0,n.length=0}function r(h){e.push(h)}function a(h){n.push(h)}function o(){t.setup(e)}function l(h){t.setupView(e,h)}const c={lightsArray:e,shadowsArray:n,camera:null,lights:t,transmissionRenderTarget:{}};return{init:i,state:c,setupLights:o,setupLightsView:l,pushLight:r,pushShadow:a}}function Mv(s){let t=new WeakMap;function e(i,r=0){const a=t.get(i);let o;return a===void 0?(o=new Yh(s),t.set(i,[o])):r>=a.length?(o=new Yh(s),a.push(o)):o=a[r],o}function n(){t=new WeakMap}return{get:e,dispose:n}}const Sv=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,bv=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ).rg;
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ).r;
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( max( 0.0, squared_mean - mean * mean ) );
	gl_FragColor = vec4( mean, std_dev, 0.0, 1.0 );
}`,Ev=[new P(1,0,0),new P(-1,0,0),new P(0,1,0),new P(0,-1,0),new P(0,0,1),new P(0,0,-1)],wv=[new P(0,-1,0),new P(0,-1,0),new P(0,0,1),new P(0,0,-1),new P(0,-1,0),new P(0,-1,0)],jh=new Jt,Hs=new P,Lo=new P;function Tv(s,t,e){let n=new fc;const i=new gt,r=new gt,a=new be,o=new Op,l=new Bp,c={},h=e.maxTextureSize,u={[vi]:Je,[Je]:vi,[Ze]:Ze},d=new xn({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new gt},radius:{value:4}},vertexShader:Sv,fragmentShader:bv}),f=d.clone();f.defines.HORIZONTAL_PASS=1;const p=new _e;p.setAttribute("position",new Ge(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));const x=new qt(p,d),g=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=sr;let m=this.type;this.render=function(T,C,D){if(g.enabled===!1||g.autoUpdate===!1&&g.needsUpdate===!1||T.length===0)return;T.type===Dd&&(It("WebGLShadowMap: PCFSoftShadowMap has been deprecated. Using PCFShadowMap instead."),T.type=sr);const _=s.getRenderTarget(),b=s.getActiveCubeFace(),L=s.getActiveMipmapLevel(),F=s.state;F.setBlending(Zn),F.buffers.depth.getReversed()===!0?F.buffers.color.setClear(0,0,0,0):F.buffers.color.setClear(1,1,1,1),F.buffers.depth.setTest(!0),F.setScissorTest(!1);const O=m!==this.type;O&&C.traverse(function(V){V.material&&(Array.isArray(V.material)?V.material.forEach(q=>q.needsUpdate=!0):V.material.needsUpdate=!0)});for(let V=0,q=T.length;V<q;V++){const G=T[V],W=G.shadow;if(W===void 0){It("WebGLShadowMap:",G,"has no shadow.");continue}if(W.autoUpdate===!1&&W.needsUpdate===!1)continue;i.copy(W.mapSize);const K=W.getFrameExtents();if(i.multiply(K),r.copy(W.mapSize),(i.x>h||i.y>h)&&(i.x>h&&(r.x=Math.floor(h/K.x),i.x=r.x*K.x,W.mapSize.x=r.x),i.y>h&&(r.y=Math.floor(h/K.y),i.y=r.y*K.y,W.mapSize.y=r.y)),W.map===null||O===!0){if(W.map!==null&&(W.map.depthTexture!==null&&(W.map.depthTexture.dispose(),W.map.depthTexture=null),W.map.dispose()),this.type===Ks){if(G.isPointLight){It("WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.");continue}W.map=new kn(i.x,i.y,{format:Es,type:ti,minFilter:ke,magFilter:ke,generateMipmaps:!1}),W.map.texture.name=G.name+".shadowMap",W.map.depthTexture=new yr(i.x,i.y,wn),W.map.depthTexture.name=G.name+".shadowMapDepth",W.map.depthTexture.format=ei,W.map.depthTexture.compareFunction=null,W.map.depthTexture.minFilter=Fe,W.map.depthTexture.magFilter=Fe}else{G.isPointLight?(W.map=new Vu(i.x),W.map.depthTexture=new sp(i.x,On)):(W.map=new kn(i.x,i.y),W.map.depthTexture=new yr(i.x,i.y,On)),W.map.depthTexture.name=G.name+".shadowMap",W.map.depthTexture.format=ei;const at=s.state.buffers.depth.getReversed();this.type===sr?(W.map.depthTexture.compareFunction=at?oc:ac,W.map.depthTexture.minFilter=ke,W.map.depthTexture.magFilter=ke):(W.map.depthTexture.compareFunction=null,W.map.depthTexture.minFilter=Fe,W.map.depthTexture.magFilter=Fe)}W.camera.updateProjectionMatrix()}const ut=W.map.isWebGLCubeRenderTarget?6:1;for(let at=0;at<ut;at++){if(W.map.isWebGLCubeRenderTarget)s.setRenderTarget(W.map,at),s.clear();else{at===0&&(s.setRenderTarget(W.map),s.clear());const ft=W.getViewport(at);a.set(r.x*ft.x,r.y*ft.y,r.x*ft.z,r.y*ft.w),F.viewport(a)}if(G.isPointLight){const ft=W.camera,Gt=W.matrix,Ot=G.distance||ft.far;Ot!==ft.far&&(ft.far=Ot,ft.updateProjectionMatrix()),Hs.setFromMatrixPosition(G.matrixWorld),ft.position.copy(Hs),Lo.copy(ft.position),Lo.add(Ev[at]),ft.up.copy(wv[at]),ft.lookAt(Lo),ft.updateMatrixWorld(),Gt.makeTranslation(-Hs.x,-Hs.y,-Hs.z),jh.multiplyMatrices(ft.projectionMatrix,ft.matrixWorldInverse),W._frustum.setFromProjectionMatrix(jh,ft.coordinateSystem,ft.reversedDepth)}else W.updateMatrices(G);n=W.getFrustum(),y(C,D,W.camera,G,this.type)}W.isPointLightShadow!==!0&&this.type===Ks&&M(W,D),W.needsUpdate=!1}m=this.type,g.needsUpdate=!1,s.setRenderTarget(_,b,L)};function M(T,C){const D=t.update(x);d.defines.VSM_SAMPLES!==T.blurSamples&&(d.defines.VSM_SAMPLES=T.blurSamples,f.defines.VSM_SAMPLES=T.blurSamples,d.needsUpdate=!0,f.needsUpdate=!0),T.mapPass===null&&(T.mapPass=new kn(i.x,i.y,{format:Es,type:ti})),d.uniforms.shadow_pass.value=T.map.depthTexture,d.uniforms.resolution.value=T.mapSize,d.uniforms.radius.value=T.radius,s.setRenderTarget(T.mapPass),s.clear(),s.renderBufferDirect(C,null,D,d,x,null),f.uniforms.shadow_pass.value=T.mapPass.texture,f.uniforms.resolution.value=T.mapSize,f.uniforms.radius.value=T.radius,s.setRenderTarget(T.map),s.clear(),s.renderBufferDirect(C,null,D,f,x,null)}function S(T,C,D,_){let b=null;const L=D.isPointLight===!0?T.customDistanceMaterial:T.customDepthMaterial;if(L!==void 0)b=L;else if(b=D.isPointLight===!0?l:o,s.localClippingEnabled&&C.clipShadows===!0&&Array.isArray(C.clippingPlanes)&&C.clippingPlanes.length!==0||C.displacementMap&&C.displacementScale!==0||C.alphaMap&&C.alphaTest>0||C.map&&C.alphaTest>0||C.alphaToCoverage===!0){const F=b.uuid,O=C.uuid;let V=c[F];V===void 0&&(V={},c[F]=V);let q=V[O];q===void 0&&(q=b.clone(),V[O]=q,C.addEventListener("dispose",w)),b=q}if(b.visible=C.visible,b.wireframe=C.wireframe,_===Ks?b.side=C.shadowSide!==null?C.shadowSide:C.side:b.side=C.shadowSide!==null?C.shadowSide:u[C.side],b.alphaMap=C.alphaMap,b.alphaTest=C.alphaToCoverage===!0?.5:C.alphaTest,b.map=C.map,b.clipShadows=C.clipShadows,b.clippingPlanes=C.clippingPlanes,b.clipIntersection=C.clipIntersection,b.displacementMap=C.displacementMap,b.displacementScale=C.displacementScale,b.displacementBias=C.displacementBias,b.wireframeLinewidth=C.wireframeLinewidth,b.linewidth=C.linewidth,D.isPointLight===!0&&b.isMeshDistanceMaterial===!0){const F=s.properties.get(b);F.light=D}return b}function y(T,C,D,_,b){if(T.visible===!1)return;if(T.layers.test(C.layers)&&(T.isMesh||T.isLine||T.isPoints)&&(T.castShadow||T.receiveShadow&&b===Ks)&&(!T.frustumCulled||n.intersectsObject(T))){T.modelViewMatrix.multiplyMatrices(D.matrixWorldInverse,T.matrixWorld);const O=t.update(T),V=T.material;if(Array.isArray(V)){const q=O.groups;for(let G=0,W=q.length;G<W;G++){const K=q[G],ut=V[K.materialIndex];if(ut&&ut.visible){const at=S(T,ut,_,b);T.onBeforeShadow(s,T,C,D,O,at,K),s.renderBufferDirect(D,null,O,at,T,K),T.onAfterShadow(s,T,C,D,O,at,K)}}}else if(V.visible){const q=S(T,V,_,b);T.onBeforeShadow(s,T,C,D,O,q,null),s.renderBufferDirect(D,null,O,q,T,null),T.onAfterShadow(s,T,C,D,O,q,null)}}const F=T.children;for(let O=0,V=F.length;O<V;O++)y(F[O],C,D,_,b)}function w(T){T.target.removeEventListener("dispose",w);for(const D in c){const _=c[D],b=T.target.uuid;b in _&&(_[b].dispose(),delete _[b])}}}const Av={[jo]:$o,[Ko]:Qo,[Zo]:tl,[Ss]:Jo,[$o]:jo,[Qo]:Ko,[tl]:Zo,[Jo]:Ss};function Cv(s,t){function e(){let I=!1;const ht=new be;let tt=null;const pt=new be(0,0,0,0);return{setMask:function(J){tt!==J&&!I&&(s.colorMask(J,J,J,J),tt=J)},setLocked:function(J){I=J},setClear:function(J,j,et,Ut,ce){ce===!0&&(J*=Ut,j*=Ut,et*=Ut),ht.set(J,j,et,Ut),pt.equals(ht)===!1&&(s.clearColor(J,j,et,Ut),pt.copy(ht))},reset:function(){I=!1,tt=null,pt.set(-1,0,0,0)}}}function n(){let I=!1,ht=!1,tt=null,pt=null,J=null;return{setReversed:function(j){if(ht!==j){const et=t.get("EXT_clip_control");j?et.clipControlEXT(et.LOWER_LEFT_EXT,et.ZERO_TO_ONE_EXT):et.clipControlEXT(et.LOWER_LEFT_EXT,et.NEGATIVE_ONE_TO_ONE_EXT),ht=j;const Ut=J;J=null,this.setClear(Ut)}},getReversed:function(){return ht},setTest:function(j){j?Z(s.DEPTH_TEST):xt(s.DEPTH_TEST)},setMask:function(j){tt!==j&&!I&&(s.depthMask(j),tt=j)},setFunc:function(j){if(ht&&(j=Av[j]),pt!==j){switch(j){case jo:s.depthFunc(s.NEVER);break;case $o:s.depthFunc(s.ALWAYS);break;case Ko:s.depthFunc(s.LESS);break;case Ss:s.depthFunc(s.LEQUAL);break;case Zo:s.depthFunc(s.EQUAL);break;case Jo:s.depthFunc(s.GEQUAL);break;case Qo:s.depthFunc(s.GREATER);break;case tl:s.depthFunc(s.NOTEQUAL);break;default:s.depthFunc(s.LEQUAL)}pt=j}},setLocked:function(j){I=j},setClear:function(j){J!==j&&(ht&&(j=1-j),s.clearDepth(j),J=j)},reset:function(){I=!1,tt=null,pt=null,J=null,ht=!1}}}function i(){let I=!1,ht=null,tt=null,pt=null,J=null,j=null,et=null,Ut=null,ce=null;return{setTest:function(ne){I||(ne?Z(s.STENCIL_TEST):xt(s.STENCIL_TEST))},setMask:function(ne){ht!==ne&&!I&&(s.stencilMask(ne),ht=ne)},setFunc:function(ne,Rn,Vn){(tt!==ne||pt!==Rn||J!==Vn)&&(s.stencilFunc(ne,Rn,Vn),tt=ne,pt=Rn,J=Vn)},setOp:function(ne,Rn,Vn){(j!==ne||et!==Rn||Ut!==Vn)&&(s.stencilOp(ne,Rn,Vn),j=ne,et=Rn,Ut=Vn)},setLocked:function(ne){I=ne},setClear:function(ne){ce!==ne&&(s.clearStencil(ne),ce=ne)},reset:function(){I=!1,ht=null,tt=null,pt=null,J=null,j=null,et=null,Ut=null,ce=null}}}const r=new e,a=new n,o=new i,l=new WeakMap,c=new WeakMap;let h={},u={},d=new WeakMap,f=[],p=null,x=!1,g=null,m=null,M=null,S=null,y=null,w=null,T=null,C=new ct(0,0,0),D=0,_=!1,b=null,L=null,F=null,O=null,V=null;const q=s.getParameter(s.MAX_COMBINED_TEXTURE_IMAGE_UNITS);let G=!1,W=0;const K=s.getParameter(s.VERSION);K.indexOf("WebGL")!==-1?(W=parseFloat(/^WebGL (\d)/.exec(K)[1]),G=W>=1):K.indexOf("OpenGL ES")!==-1&&(W=parseFloat(/^OpenGL ES (\d)/.exec(K)[1]),G=W>=2);let ut=null,at={};const ft=s.getParameter(s.SCISSOR_BOX),Gt=s.getParameter(s.VIEWPORT),Ot=new be().fromArray(ft),me=new be().fromArray(Gt);function ue(I,ht,tt,pt){const J=new Uint8Array(4),j=s.createTexture();s.bindTexture(I,j),s.texParameteri(I,s.TEXTURE_MIN_FILTER,s.NEAREST),s.texParameteri(I,s.TEXTURE_MAG_FILTER,s.NEAREST);for(let et=0;et<tt;et++)I===s.TEXTURE_3D||I===s.TEXTURE_2D_ARRAY?s.texImage3D(ht,0,s.RGBA,1,1,pt,0,s.RGBA,s.UNSIGNED_BYTE,J):s.texImage2D(ht+et,0,s.RGBA,1,1,0,s.RGBA,s.UNSIGNED_BYTE,J);return j}const Y={};Y[s.TEXTURE_2D]=ue(s.TEXTURE_2D,s.TEXTURE_2D,1),Y[s.TEXTURE_CUBE_MAP]=ue(s.TEXTURE_CUBE_MAP,s.TEXTURE_CUBE_MAP_POSITIVE_X,6),Y[s.TEXTURE_2D_ARRAY]=ue(s.TEXTURE_2D_ARRAY,s.TEXTURE_2D_ARRAY,1,1),Y[s.TEXTURE_3D]=ue(s.TEXTURE_3D,s.TEXTURE_3D,1,1),r.setClear(0,0,0,1),a.setClear(1),o.setClear(0),Z(s.DEPTH_TEST),a.setFunc(Ss),Bt(!1),Ae(Dc),Z(s.CULL_FACE),ee(Zn);function Z(I){h[I]!==!0&&(s.enable(I),h[I]=!0)}function xt(I){h[I]!==!1&&(s.disable(I),h[I]=!1)}function Nt(I,ht){return u[I]!==ht?(s.bindFramebuffer(I,ht),u[I]=ht,I===s.DRAW_FRAMEBUFFER&&(u[s.FRAMEBUFFER]=ht),I===s.FRAMEBUFFER&&(u[s.DRAW_FRAMEBUFFER]=ht),!0):!1}function yt(I,ht){let tt=f,pt=!1;if(I){tt=d.get(ht),tt===void 0&&(tt=[],d.set(ht,tt));const J=I.textures;if(tt.length!==J.length||tt[0]!==s.COLOR_ATTACHMENT0){for(let j=0,et=J.length;j<et;j++)tt[j]=s.COLOR_ATTACHMENT0+j;tt.length=J.length,pt=!0}}else tt[0]!==s.BACK&&(tt[0]=s.BACK,pt=!0);pt&&s.drawBuffers(tt)}function $t(I){return p!==I?(s.useProgram(I),p=I,!0):!1}const De={[Ii]:s.FUNC_ADD,[Nd]:s.FUNC_SUBTRACT,[Fd]:s.FUNC_REVERSE_SUBTRACT};De[kd]=s.MIN,De[Od]=s.MAX;const Xt={[Bd]:s.ZERO,[zd]:s.ONE,[Gd]:s.SRC_COLOR,[qo]:s.SRC_ALPHA,[Yd]:s.SRC_ALPHA_SATURATE,[Xd]:s.DST_COLOR,[Hd]:s.DST_ALPHA,[Vd]:s.ONE_MINUS_SRC_COLOR,[Yo]:s.ONE_MINUS_SRC_ALPHA,[qd]:s.ONE_MINUS_DST_COLOR,[Wd]:s.ONE_MINUS_DST_ALPHA,[jd]:s.CONSTANT_COLOR,[$d]:s.ONE_MINUS_CONSTANT_COLOR,[Kd]:s.CONSTANT_ALPHA,[Zd]:s.ONE_MINUS_CONSTANT_ALPHA};function ee(I,ht,tt,pt,J,j,et,Ut,ce,ne){if(I===Zn){x===!0&&(xt(s.BLEND),x=!1);return}if(x===!1&&(Z(s.BLEND),x=!0),I!==Ud){if(I!==g||ne!==_){if((m!==Ii||y!==Ii)&&(s.blendEquation(s.FUNC_ADD),m=Ii,y=Ii),ne)switch(I){case xs:s.blendFuncSeparate(s.ONE,s.ONE_MINUS_SRC_ALPHA,s.ONE,s.ONE_MINUS_SRC_ALPHA);break;case Ra:s.blendFunc(s.ONE,s.ONE);break;case Uc:s.blendFuncSeparate(s.ZERO,s.ONE_MINUS_SRC_COLOR,s.ZERO,s.ONE);break;case Nc:s.blendFuncSeparate(s.DST_COLOR,s.ONE_MINUS_SRC_ALPHA,s.ZERO,s.ONE);break;default:Yt("WebGLState: Invalid blending: ",I);break}else switch(I){case xs:s.blendFuncSeparate(s.SRC_ALPHA,s.ONE_MINUS_SRC_ALPHA,s.ONE,s.ONE_MINUS_SRC_ALPHA);break;case Ra:s.blendFuncSeparate(s.SRC_ALPHA,s.ONE,s.ONE,s.ONE);break;case Uc:Yt("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case Nc:Yt("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:Yt("WebGLState: Invalid blending: ",I);break}M=null,S=null,w=null,T=null,C.set(0,0,0),D=0,g=I,_=ne}return}J=J||ht,j=j||tt,et=et||pt,(ht!==m||J!==y)&&(s.blendEquationSeparate(De[ht],De[J]),m=ht,y=J),(tt!==M||pt!==S||j!==w||et!==T)&&(s.blendFuncSeparate(Xt[tt],Xt[pt],Xt[j],Xt[et]),M=tt,S=pt,w=j,T=et),(Ut.equals(C)===!1||ce!==D)&&(s.blendColor(Ut.r,Ut.g,Ut.b,ce),C.copy(Ut),D=ce),g=I,_=!1}function ae(I,ht){I.side===Ze?xt(s.CULL_FACE):Z(s.CULL_FACE);let tt=I.side===Je;ht&&(tt=!tt),Bt(tt),I.blending===xs&&I.transparent===!1?ee(Zn):ee(I.blending,I.blendEquation,I.blendSrc,I.blendDst,I.blendEquationAlpha,I.blendSrcAlpha,I.blendDstAlpha,I.blendColor,I.blendAlpha,I.premultipliedAlpha),a.setFunc(I.depthFunc),a.setTest(I.depthTest),a.setMask(I.depthWrite),r.setMask(I.colorWrite);const pt=I.stencilWrite;o.setTest(pt),pt&&(o.setMask(I.stencilWriteMask),o.setFunc(I.stencilFunc,I.stencilRef,I.stencilFuncMask),o.setOp(I.stencilFail,I.stencilZFail,I.stencilZPass)),Ce(I.polygonOffset,I.polygonOffsetFactor,I.polygonOffsetUnits),I.alphaToCoverage===!0?Z(s.SAMPLE_ALPHA_TO_COVERAGE):xt(s.SAMPLE_ALPHA_TO_COVERAGE)}function Bt(I){b!==I&&(I?s.frontFace(s.CW):s.frontFace(s.CCW),b=I)}function Ae(I){I!==Ld?(Z(s.CULL_FACE),I!==L&&(I===Dc?s.cullFace(s.BACK):I===Id?s.cullFace(s.FRONT):s.cullFace(s.FRONT_AND_BACK))):xt(s.CULL_FACE),L=I}function R(I){I!==F&&(G&&s.lineWidth(I),F=I)}function Ce(I,ht,tt){I?(Z(s.POLYGON_OFFSET_FILL),(O!==ht||V!==tt)&&(s.polygonOffset(ht,tt),O=ht,V=tt)):xt(s.POLYGON_OFFSET_FILL)}function Qt(I){I?Z(s.SCISSOR_TEST):xt(s.SCISSOR_TEST)}function le(I){I===void 0&&(I=s.TEXTURE0+q-1),ut!==I&&(s.activeTexture(I),ut=I)}function St(I,ht,tt){tt===void 0&&(ut===null?tt=s.TEXTURE0+q-1:tt=ut);let pt=at[tt];pt===void 0&&(pt={type:void 0,texture:void 0},at[tt]=pt),(pt.type!==I||pt.texture!==ht)&&(ut!==tt&&(s.activeTexture(tt),ut=tt),s.bindTexture(I,ht||Y[I]),pt.type=I,pt.texture=ht)}function A(){const I=at[ut];I!==void 0&&I.type!==void 0&&(s.bindTexture(I.type,null),I.type=void 0,I.texture=void 0)}function v(){try{s.compressedTexImage2D(...arguments)}catch(I){Yt("WebGLState:",I)}}function U(){try{s.compressedTexImage3D(...arguments)}catch(I){Yt("WebGLState:",I)}}function X(){try{s.texSubImage2D(...arguments)}catch(I){Yt("WebGLState:",I)}}function $(){try{s.texSubImage3D(...arguments)}catch(I){Yt("WebGLState:",I)}}function H(){try{s.compressedTexSubImage2D(...arguments)}catch(I){Yt("WebGLState:",I)}}function wt(){try{s.compressedTexSubImage3D(...arguments)}catch(I){Yt("WebGLState:",I)}}function nt(){try{s.texStorage2D(...arguments)}catch(I){Yt("WebGLState:",I)}}function Mt(){try{s.texStorage3D(...arguments)}catch(I){Yt("WebGLState:",I)}}function Dt(){try{s.texImage2D(...arguments)}catch(I){Yt("WebGLState:",I)}}function Q(){try{s.texImage3D(...arguments)}catch(I){Yt("WebGLState:",I)}}function st(I){Ot.equals(I)===!1&&(s.scissor(I.x,I.y,I.z,I.w),Ot.copy(I))}function _t(I){me.equals(I)===!1&&(s.viewport(I.x,I.y,I.z,I.w),me.copy(I))}function bt(I,ht){let tt=c.get(ht);tt===void 0&&(tt=new WeakMap,c.set(ht,tt));let pt=tt.get(I);pt===void 0&&(pt=s.getUniformBlockIndex(ht,I.name),tt.set(I,pt))}function it(I,ht){const pt=c.get(ht).get(I);l.get(ht)!==pt&&(s.uniformBlockBinding(ht,pt,I.__bindingPointIndex),l.set(ht,pt))}function zt(){s.disable(s.BLEND),s.disable(s.CULL_FACE),s.disable(s.DEPTH_TEST),s.disable(s.POLYGON_OFFSET_FILL),s.disable(s.SCISSOR_TEST),s.disable(s.STENCIL_TEST),s.disable(s.SAMPLE_ALPHA_TO_COVERAGE),s.blendEquation(s.FUNC_ADD),s.blendFunc(s.ONE,s.ZERO),s.blendFuncSeparate(s.ONE,s.ZERO,s.ONE,s.ZERO),s.blendColor(0,0,0,0),s.colorMask(!0,!0,!0,!0),s.clearColor(0,0,0,0),s.depthMask(!0),s.depthFunc(s.LESS),a.setReversed(!1),s.clearDepth(1),s.stencilMask(4294967295),s.stencilFunc(s.ALWAYS,0,4294967295),s.stencilOp(s.KEEP,s.KEEP,s.KEEP),s.clearStencil(0),s.cullFace(s.BACK),s.frontFace(s.CCW),s.polygonOffset(0,0),s.activeTexture(s.TEXTURE0),s.bindFramebuffer(s.FRAMEBUFFER,null),s.bindFramebuffer(s.DRAW_FRAMEBUFFER,null),s.bindFramebuffer(s.READ_FRAMEBUFFER,null),s.useProgram(null),s.lineWidth(1),s.scissor(0,0,s.canvas.width,s.canvas.height),s.viewport(0,0,s.canvas.width,s.canvas.height),h={},ut=null,at={},u={},d=new WeakMap,f=[],p=null,x=!1,g=null,m=null,M=null,S=null,y=null,w=null,T=null,C=new ct(0,0,0),D=0,_=!1,b=null,L=null,F=null,O=null,V=null,Ot.set(0,0,s.canvas.width,s.canvas.height),me.set(0,0,s.canvas.width,s.canvas.height),r.reset(),a.reset(),o.reset()}return{buffers:{color:r,depth:a,stencil:o},enable:Z,disable:xt,bindFramebuffer:Nt,drawBuffers:yt,useProgram:$t,setBlending:ee,setMaterial:ae,setFlipSided:Bt,setCullFace:Ae,setLineWidth:R,setPolygonOffset:Ce,setScissorTest:Qt,activeTexture:le,bindTexture:St,unbindTexture:A,compressedTexImage2D:v,compressedTexImage3D:U,texImage2D:Dt,texImage3D:Q,updateUBOMapping:bt,uniformBlockBinding:it,texStorage2D:nt,texStorage3D:Mt,texSubImage2D:X,texSubImage3D:$,compressedTexSubImage2D:H,compressedTexSubImage3D:wt,scissor:st,viewport:_t,reset:zt}}function Rv(s,t,e,n,i,r,a){const o=t.has("WEBGL_multisampled_render_to_texture")?t.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new gt,h=new WeakMap;let u;const d=new WeakMap;let f=!1;try{f=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function p(A,v){return f?new OffscreenCanvas(A,v):Da("canvas")}function x(A,v,U){let X=1;const $=St(A);if(($.width>U||$.height>U)&&(X=U/Math.max($.width,$.height)),X<1)if(typeof HTMLImageElement<"u"&&A instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&A instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&A instanceof ImageBitmap||typeof VideoFrame<"u"&&A instanceof VideoFrame){const H=Math.floor(X*$.width),wt=Math.floor(X*$.height);u===void 0&&(u=p(H,wt));const nt=v?p(H,wt):u;return nt.width=H,nt.height=wt,nt.getContext("2d").drawImage(A,0,0,H,wt),It("WebGLRenderer: Texture has been resized from ("+$.width+"x"+$.height+") to ("+H+"x"+wt+")."),nt}else return"data"in A&&It("WebGLRenderer: Image in DataTexture is too big ("+$.width+"x"+$.height+")."),A;return A}function g(A){return A.generateMipmaps}function m(A){s.generateMipmap(A)}function M(A){return A.isWebGLCubeRenderTarget?s.TEXTURE_CUBE_MAP:A.isWebGL3DRenderTarget?s.TEXTURE_3D:A.isWebGLArrayRenderTarget||A.isCompressedArrayTexture?s.TEXTURE_2D_ARRAY:s.TEXTURE_2D}function S(A,v,U,X,$=!1){if(A!==null){if(s[A]!==void 0)return s[A];It("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+A+"'")}let H=v;if(v===s.RED&&(U===s.FLOAT&&(H=s.R32F),U===s.HALF_FLOAT&&(H=s.R16F),U===s.UNSIGNED_BYTE&&(H=s.R8)),v===s.RED_INTEGER&&(U===s.UNSIGNED_BYTE&&(H=s.R8UI),U===s.UNSIGNED_SHORT&&(H=s.R16UI),U===s.UNSIGNED_INT&&(H=s.R32UI),U===s.BYTE&&(H=s.R8I),U===s.SHORT&&(H=s.R16I),U===s.INT&&(H=s.R32I)),v===s.RG&&(U===s.FLOAT&&(H=s.RG32F),U===s.HALF_FLOAT&&(H=s.RG16F),U===s.UNSIGNED_BYTE&&(H=s.RG8)),v===s.RG_INTEGER&&(U===s.UNSIGNED_BYTE&&(H=s.RG8UI),U===s.UNSIGNED_SHORT&&(H=s.RG16UI),U===s.UNSIGNED_INT&&(H=s.RG32UI),U===s.BYTE&&(H=s.RG8I),U===s.SHORT&&(H=s.RG16I),U===s.INT&&(H=s.RG32I)),v===s.RGB_INTEGER&&(U===s.UNSIGNED_BYTE&&(H=s.RGB8UI),U===s.UNSIGNED_SHORT&&(H=s.RGB16UI),U===s.UNSIGNED_INT&&(H=s.RGB32UI),U===s.BYTE&&(H=s.RGB8I),U===s.SHORT&&(H=s.RGB16I),U===s.INT&&(H=s.RGB32I)),v===s.RGBA_INTEGER&&(U===s.UNSIGNED_BYTE&&(H=s.RGBA8UI),U===s.UNSIGNED_SHORT&&(H=s.RGBA16UI),U===s.UNSIGNED_INT&&(H=s.RGBA32UI),U===s.BYTE&&(H=s.RGBA8I),U===s.SHORT&&(H=s.RGBA16I),U===s.INT&&(H=s.RGBA32I)),v===s.RGB&&(U===s.UNSIGNED_INT_5_9_9_9_REV&&(H=s.RGB9_E5),U===s.UNSIGNED_INT_10F_11F_11F_REV&&(H=s.R11F_G11F_B10F)),v===s.RGBA){const wt=$?La:jt.getTransfer(X);U===s.FLOAT&&(H=s.RGBA32F),U===s.HALF_FLOAT&&(H=s.RGBA16F),U===s.UNSIGNED_BYTE&&(H=wt===se?s.SRGB8_ALPHA8:s.RGBA8),U===s.UNSIGNED_SHORT_4_4_4_4&&(H=s.RGBA4),U===s.UNSIGNED_SHORT_5_5_5_1&&(H=s.RGB5_A1)}return(H===s.R16F||H===s.R32F||H===s.RG16F||H===s.RG32F||H===s.RGBA16F||H===s.RGBA32F)&&t.get("EXT_color_buffer_float"),H}function y(A,v){let U;return A?v===null||v===On||v===gr?U=s.DEPTH24_STENCIL8:v===wn?U=s.DEPTH32F_STENCIL8:v===mr&&(U=s.DEPTH24_STENCIL8,It("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):v===null||v===On||v===gr?U=s.DEPTH_COMPONENT24:v===wn?U=s.DEPTH_COMPONENT32F:v===mr&&(U=s.DEPTH_COMPONENT16),U}function w(A,v){return g(A)===!0||A.isFramebufferTexture&&A.minFilter!==Fe&&A.minFilter!==ke?Math.log2(Math.max(v.width,v.height))+1:A.mipmaps!==void 0&&A.mipmaps.length>0?A.mipmaps.length:A.isCompressedTexture&&Array.isArray(A.image)?v.mipmaps.length:1}function T(A){const v=A.target;v.removeEventListener("dispose",T),D(v),v.isVideoTexture&&h.delete(v)}function C(A){const v=A.target;v.removeEventListener("dispose",C),b(v)}function D(A){const v=n.get(A);if(v.__webglInit===void 0)return;const U=A.source,X=d.get(U);if(X){const $=X[v.__cacheKey];$.usedTimes--,$.usedTimes===0&&_(A),Object.keys(X).length===0&&d.delete(U)}n.remove(A)}function _(A){const v=n.get(A);s.deleteTexture(v.__webglTexture);const U=A.source,X=d.get(U);delete X[v.__cacheKey],a.memory.textures--}function b(A){const v=n.get(A);if(A.depthTexture&&(A.depthTexture.dispose(),n.remove(A.depthTexture)),A.isWebGLCubeRenderTarget)for(let X=0;X<6;X++){if(Array.isArray(v.__webglFramebuffer[X]))for(let $=0;$<v.__webglFramebuffer[X].length;$++)s.deleteFramebuffer(v.__webglFramebuffer[X][$]);else s.deleteFramebuffer(v.__webglFramebuffer[X]);v.__webglDepthbuffer&&s.deleteRenderbuffer(v.__webglDepthbuffer[X])}else{if(Array.isArray(v.__webglFramebuffer))for(let X=0;X<v.__webglFramebuffer.length;X++)s.deleteFramebuffer(v.__webglFramebuffer[X]);else s.deleteFramebuffer(v.__webglFramebuffer);if(v.__webglDepthbuffer&&s.deleteRenderbuffer(v.__webglDepthbuffer),v.__webglMultisampledFramebuffer&&s.deleteFramebuffer(v.__webglMultisampledFramebuffer),v.__webglColorRenderbuffer)for(let X=0;X<v.__webglColorRenderbuffer.length;X++)v.__webglColorRenderbuffer[X]&&s.deleteRenderbuffer(v.__webglColorRenderbuffer[X]);v.__webglDepthRenderbuffer&&s.deleteRenderbuffer(v.__webglDepthRenderbuffer)}const U=A.textures;for(let X=0,$=U.length;X<$;X++){const H=n.get(U[X]);H.__webglTexture&&(s.deleteTexture(H.__webglTexture),a.memory.textures--),n.remove(U[X])}n.remove(A)}let L=0;function F(){L=0}function O(){const A=L;return A>=i.maxTextures&&It("WebGLTextures: Trying to use "+A+" texture units while this GPU supports only "+i.maxTextures),L+=1,A}function V(A){const v=[];return v.push(A.wrapS),v.push(A.wrapT),v.push(A.wrapR||0),v.push(A.magFilter),v.push(A.minFilter),v.push(A.anisotropy),v.push(A.internalFormat),v.push(A.format),v.push(A.type),v.push(A.generateMipmaps),v.push(A.premultiplyAlpha),v.push(A.flipY),v.push(A.unpackAlignment),v.push(A.colorSpace),v.join()}function q(A,v){const U=n.get(A);if(A.isVideoTexture&&Qt(A),A.isRenderTargetTexture===!1&&A.isExternalTexture!==!0&&A.version>0&&U.__version!==A.version){const X=A.image;if(X===null)It("WebGLRenderer: Texture marked for update but no image data found.");else if(X.complete===!1)It("WebGLRenderer: Texture marked for update but image is incomplete");else{Y(U,A,v);return}}else A.isExternalTexture&&(U.__webglTexture=A.sourceTexture?A.sourceTexture:null);e.bindTexture(s.TEXTURE_2D,U.__webglTexture,s.TEXTURE0+v)}function G(A,v){const U=n.get(A);if(A.isRenderTargetTexture===!1&&A.version>0&&U.__version!==A.version){Y(U,A,v);return}else A.isExternalTexture&&(U.__webglTexture=A.sourceTexture?A.sourceTexture:null);e.bindTexture(s.TEXTURE_2D_ARRAY,U.__webglTexture,s.TEXTURE0+v)}function W(A,v){const U=n.get(A);if(A.isRenderTargetTexture===!1&&A.version>0&&U.__version!==A.version){Y(U,A,v);return}e.bindTexture(s.TEXTURE_3D,U.__webglTexture,s.TEXTURE0+v)}function K(A,v){const U=n.get(A);if(A.isCubeDepthTexture!==!0&&A.version>0&&U.__version!==A.version){Z(U,A,v);return}e.bindTexture(s.TEXTURE_CUBE_MAP,U.__webglTexture,s.TEXTURE0+v)}const ut={[Pa]:s.REPEAT,[jn]:s.CLAMP_TO_EDGE,[il]:s.MIRRORED_REPEAT},at={[Fe]:s.NEAREST,[tf]:s.NEAREST_MIPMAP_NEAREST,[Ur]:s.NEAREST_MIPMAP_LINEAR,[ke]:s.LINEAR,[Ka]:s.LINEAR_MIPMAP_NEAREST,[pi]:s.LINEAR_MIPMAP_LINEAR},ft={[sf]:s.NEVER,[cf]:s.ALWAYS,[rf]:s.LESS,[ac]:s.LEQUAL,[af]:s.EQUAL,[oc]:s.GEQUAL,[of]:s.GREATER,[lf]:s.NOTEQUAL};function Gt(A,v){if(v.type===wn&&t.has("OES_texture_float_linear")===!1&&(v.magFilter===ke||v.magFilter===Ka||v.magFilter===Ur||v.magFilter===pi||v.minFilter===ke||v.minFilter===Ka||v.minFilter===Ur||v.minFilter===pi)&&It("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),s.texParameteri(A,s.TEXTURE_WRAP_S,ut[v.wrapS]),s.texParameteri(A,s.TEXTURE_WRAP_T,ut[v.wrapT]),(A===s.TEXTURE_3D||A===s.TEXTURE_2D_ARRAY)&&s.texParameteri(A,s.TEXTURE_WRAP_R,ut[v.wrapR]),s.texParameteri(A,s.TEXTURE_MAG_FILTER,at[v.magFilter]),s.texParameteri(A,s.TEXTURE_MIN_FILTER,at[v.minFilter]),v.compareFunction&&(s.texParameteri(A,s.TEXTURE_COMPARE_MODE,s.COMPARE_REF_TO_TEXTURE),s.texParameteri(A,s.TEXTURE_COMPARE_FUNC,ft[v.compareFunction])),t.has("EXT_texture_filter_anisotropic")===!0){if(v.magFilter===Fe||v.minFilter!==Ur&&v.minFilter!==pi||v.type===wn&&t.has("OES_texture_float_linear")===!1)return;if(v.anisotropy>1||n.get(v).__currentAnisotropy){const U=t.get("EXT_texture_filter_anisotropic");s.texParameterf(A,U.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(v.anisotropy,i.getMaxAnisotropy())),n.get(v).__currentAnisotropy=v.anisotropy}}}function Ot(A,v){let U=!1;A.__webglInit===void 0&&(A.__webglInit=!0,v.addEventListener("dispose",T));const X=v.source;let $=d.get(X);$===void 0&&($={},d.set(X,$));const H=V(v);if(H!==A.__cacheKey){$[H]===void 0&&($[H]={texture:s.createTexture(),usedTimes:0},a.memory.textures++,U=!0),$[H].usedTimes++;const wt=$[A.__cacheKey];wt!==void 0&&($[A.__cacheKey].usedTimes--,wt.usedTimes===0&&_(v)),A.__cacheKey=H,A.__webglTexture=$[H].texture}return U}function me(A,v,U){return Math.floor(Math.floor(A/U)/v)}function ue(A,v,U,X){const H=A.updateRanges;if(H.length===0)e.texSubImage2D(s.TEXTURE_2D,0,0,0,v.width,v.height,U,X,v.data);else{H.sort((Q,st)=>Q.start-st.start);let wt=0;for(let Q=1;Q<H.length;Q++){const st=H[wt],_t=H[Q],bt=st.start+st.count,it=me(_t.start,v.width,4),zt=me(st.start,v.width,4);_t.start<=bt+1&&it===zt&&me(_t.start+_t.count-1,v.width,4)===it?st.count=Math.max(st.count,_t.start+_t.count-st.start):(++wt,H[wt]=_t)}H.length=wt+1;const nt=s.getParameter(s.UNPACK_ROW_LENGTH),Mt=s.getParameter(s.UNPACK_SKIP_PIXELS),Dt=s.getParameter(s.UNPACK_SKIP_ROWS);s.pixelStorei(s.UNPACK_ROW_LENGTH,v.width);for(let Q=0,st=H.length;Q<st;Q++){const _t=H[Q],bt=Math.floor(_t.start/4),it=Math.ceil(_t.count/4),zt=bt%v.width,I=Math.floor(bt/v.width),ht=it,tt=1;s.pixelStorei(s.UNPACK_SKIP_PIXELS,zt),s.pixelStorei(s.UNPACK_SKIP_ROWS,I),e.texSubImage2D(s.TEXTURE_2D,0,zt,I,ht,tt,U,X,v.data)}A.clearUpdateRanges(),s.pixelStorei(s.UNPACK_ROW_LENGTH,nt),s.pixelStorei(s.UNPACK_SKIP_PIXELS,Mt),s.pixelStorei(s.UNPACK_SKIP_ROWS,Dt)}}function Y(A,v,U){let X=s.TEXTURE_2D;(v.isDataArrayTexture||v.isCompressedArrayTexture)&&(X=s.TEXTURE_2D_ARRAY),v.isData3DTexture&&(X=s.TEXTURE_3D);const $=Ot(A,v),H=v.source;e.bindTexture(X,A.__webglTexture,s.TEXTURE0+U);const wt=n.get(H);if(H.version!==wt.__version||$===!0){e.activeTexture(s.TEXTURE0+U);const nt=jt.getPrimaries(jt.workingColorSpace),Mt=v.colorSpace===hi?null:jt.getPrimaries(v.colorSpace),Dt=v.colorSpace===hi||nt===Mt?s.NONE:s.BROWSER_DEFAULT_WEBGL;s.pixelStorei(s.UNPACK_FLIP_Y_WEBGL,v.flipY),s.pixelStorei(s.UNPACK_PREMULTIPLY_ALPHA_WEBGL,v.premultiplyAlpha),s.pixelStorei(s.UNPACK_ALIGNMENT,v.unpackAlignment),s.pixelStorei(s.UNPACK_COLORSPACE_CONVERSION_WEBGL,Dt);let Q=x(v.image,!1,i.maxTextureSize);Q=le(v,Q);const st=r.convert(v.format,v.colorSpace),_t=r.convert(v.type);let bt=S(v.internalFormat,st,_t,v.colorSpace,v.isVideoTexture);Gt(X,v);let it;const zt=v.mipmaps,I=v.isVideoTexture!==!0,ht=wt.__version===void 0||$===!0,tt=H.dataReady,pt=w(v,Q);if(v.isDepthTexture)bt=y(v.format===Ui,v.type),ht&&(I?e.texStorage2D(s.TEXTURE_2D,1,bt,Q.width,Q.height):e.texImage2D(s.TEXTURE_2D,0,bt,Q.width,Q.height,0,st,_t,null));else if(v.isDataTexture)if(zt.length>0){I&&ht&&e.texStorage2D(s.TEXTURE_2D,pt,bt,zt[0].width,zt[0].height);for(let J=0,j=zt.length;J<j;J++)it=zt[J],I?tt&&e.texSubImage2D(s.TEXTURE_2D,J,0,0,it.width,it.height,st,_t,it.data):e.texImage2D(s.TEXTURE_2D,J,bt,it.width,it.height,0,st,_t,it.data);v.generateMipmaps=!1}else I?(ht&&e.texStorage2D(s.TEXTURE_2D,pt,bt,Q.width,Q.height),tt&&ue(v,Q,st,_t)):e.texImage2D(s.TEXTURE_2D,0,bt,Q.width,Q.height,0,st,_t,Q.data);else if(v.isCompressedTexture)if(v.isCompressedArrayTexture){I&&ht&&e.texStorage3D(s.TEXTURE_2D_ARRAY,pt,bt,zt[0].width,zt[0].height,Q.depth);for(let J=0,j=zt.length;J<j;J++)if(it=zt[J],v.format!==Tn)if(st!==null)if(I){if(tt)if(v.layerUpdates.size>0){const et=wh(it.width,it.height,v.format,v.type);for(const Ut of v.layerUpdates){const ce=it.data.subarray(Ut*et/it.data.BYTES_PER_ELEMENT,(Ut+1)*et/it.data.BYTES_PER_ELEMENT);e.compressedTexSubImage3D(s.TEXTURE_2D_ARRAY,J,0,0,Ut,it.width,it.height,1,st,ce)}v.clearLayerUpdates()}else e.compressedTexSubImage3D(s.TEXTURE_2D_ARRAY,J,0,0,0,it.width,it.height,Q.depth,st,it.data)}else e.compressedTexImage3D(s.TEXTURE_2D_ARRAY,J,bt,it.width,it.height,Q.depth,0,it.data,0,0);else It("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else I?tt&&e.texSubImage3D(s.TEXTURE_2D_ARRAY,J,0,0,0,it.width,it.height,Q.depth,st,_t,it.data):e.texImage3D(s.TEXTURE_2D_ARRAY,J,bt,it.width,it.height,Q.depth,0,st,_t,it.data)}else{I&&ht&&e.texStorage2D(s.TEXTURE_2D,pt,bt,zt[0].width,zt[0].height);for(let J=0,j=zt.length;J<j;J++)it=zt[J],v.format!==Tn?st!==null?I?tt&&e.compressedTexSubImage2D(s.TEXTURE_2D,J,0,0,it.width,it.height,st,it.data):e.compressedTexImage2D(s.TEXTURE_2D,J,bt,it.width,it.height,0,it.data):It("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):I?tt&&e.texSubImage2D(s.TEXTURE_2D,J,0,0,it.width,it.height,st,_t,it.data):e.texImage2D(s.TEXTURE_2D,J,bt,it.width,it.height,0,st,_t,it.data)}else if(v.isDataArrayTexture)if(I){if(ht&&e.texStorage3D(s.TEXTURE_2D_ARRAY,pt,bt,Q.width,Q.height,Q.depth),tt)if(v.layerUpdates.size>0){const J=wh(Q.width,Q.height,v.format,v.type);for(const j of v.layerUpdates){const et=Q.data.subarray(j*J/Q.data.BYTES_PER_ELEMENT,(j+1)*J/Q.data.BYTES_PER_ELEMENT);e.texSubImage3D(s.TEXTURE_2D_ARRAY,0,0,0,j,Q.width,Q.height,1,st,_t,et)}v.clearLayerUpdates()}else e.texSubImage3D(s.TEXTURE_2D_ARRAY,0,0,0,0,Q.width,Q.height,Q.depth,st,_t,Q.data)}else e.texImage3D(s.TEXTURE_2D_ARRAY,0,bt,Q.width,Q.height,Q.depth,0,st,_t,Q.data);else if(v.isData3DTexture)I?(ht&&e.texStorage3D(s.TEXTURE_3D,pt,bt,Q.width,Q.height,Q.depth),tt&&e.texSubImage3D(s.TEXTURE_3D,0,0,0,0,Q.width,Q.height,Q.depth,st,_t,Q.data)):e.texImage3D(s.TEXTURE_3D,0,bt,Q.width,Q.height,Q.depth,0,st,_t,Q.data);else if(v.isFramebufferTexture){if(ht)if(I)e.texStorage2D(s.TEXTURE_2D,pt,bt,Q.width,Q.height);else{let J=Q.width,j=Q.height;for(let et=0;et<pt;et++)e.texImage2D(s.TEXTURE_2D,et,bt,J,j,0,st,_t,null),J>>=1,j>>=1}}else if(zt.length>0){if(I&&ht){const J=St(zt[0]);e.texStorage2D(s.TEXTURE_2D,pt,bt,J.width,J.height)}for(let J=0,j=zt.length;J<j;J++)it=zt[J],I?tt&&e.texSubImage2D(s.TEXTURE_2D,J,0,0,st,_t,it):e.texImage2D(s.TEXTURE_2D,J,bt,st,_t,it);v.generateMipmaps=!1}else if(I){if(ht){const J=St(Q);e.texStorage2D(s.TEXTURE_2D,pt,bt,J.width,J.height)}tt&&e.texSubImage2D(s.TEXTURE_2D,0,0,0,st,_t,Q)}else e.texImage2D(s.TEXTURE_2D,0,bt,st,_t,Q);g(v)&&m(X),wt.__version=H.version,v.onUpdate&&v.onUpdate(v)}A.__version=v.version}function Z(A,v,U){if(v.image.length!==6)return;const X=Ot(A,v),$=v.source;e.bindTexture(s.TEXTURE_CUBE_MAP,A.__webglTexture,s.TEXTURE0+U);const H=n.get($);if($.version!==H.__version||X===!0){e.activeTexture(s.TEXTURE0+U);const wt=jt.getPrimaries(jt.workingColorSpace),nt=v.colorSpace===hi?null:jt.getPrimaries(v.colorSpace),Mt=v.colorSpace===hi||wt===nt?s.NONE:s.BROWSER_DEFAULT_WEBGL;s.pixelStorei(s.UNPACK_FLIP_Y_WEBGL,v.flipY),s.pixelStorei(s.UNPACK_PREMULTIPLY_ALPHA_WEBGL,v.premultiplyAlpha),s.pixelStorei(s.UNPACK_ALIGNMENT,v.unpackAlignment),s.pixelStorei(s.UNPACK_COLORSPACE_CONVERSION_WEBGL,Mt);const Dt=v.isCompressedTexture||v.image[0].isCompressedTexture,Q=v.image[0]&&v.image[0].isDataTexture,st=[];for(let j=0;j<6;j++)!Dt&&!Q?st[j]=x(v.image[j],!0,i.maxCubemapSize):st[j]=Q?v.image[j].image:v.image[j],st[j]=le(v,st[j]);const _t=st[0],bt=r.convert(v.format,v.colorSpace),it=r.convert(v.type),zt=S(v.internalFormat,bt,it,v.colorSpace),I=v.isVideoTexture!==!0,ht=H.__version===void 0||X===!0,tt=$.dataReady;let pt=w(v,_t);Gt(s.TEXTURE_CUBE_MAP,v);let J;if(Dt){I&&ht&&e.texStorage2D(s.TEXTURE_CUBE_MAP,pt,zt,_t.width,_t.height);for(let j=0;j<6;j++){J=st[j].mipmaps;for(let et=0;et<J.length;et++){const Ut=J[et];v.format!==Tn?bt!==null?I?tt&&e.compressedTexSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+j,et,0,0,Ut.width,Ut.height,bt,Ut.data):e.compressedTexImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+j,et,zt,Ut.width,Ut.height,0,Ut.data):It("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):I?tt&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+j,et,0,0,Ut.width,Ut.height,bt,it,Ut.data):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+j,et,zt,Ut.width,Ut.height,0,bt,it,Ut.data)}}}else{if(J=v.mipmaps,I&&ht){J.length>0&&pt++;const j=St(st[0]);e.texStorage2D(s.TEXTURE_CUBE_MAP,pt,zt,j.width,j.height)}for(let j=0;j<6;j++)if(Q){I?tt&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+j,0,0,0,st[j].width,st[j].height,bt,it,st[j].data):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+j,0,zt,st[j].width,st[j].height,0,bt,it,st[j].data);for(let et=0;et<J.length;et++){const ce=J[et].image[j].image;I?tt&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+j,et+1,0,0,ce.width,ce.height,bt,it,ce.data):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+j,et+1,zt,ce.width,ce.height,0,bt,it,ce.data)}}else{I?tt&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+j,0,0,0,bt,it,st[j]):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+j,0,zt,bt,it,st[j]);for(let et=0;et<J.length;et++){const Ut=J[et];I?tt&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+j,et+1,0,0,bt,it,Ut.image[j]):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+j,et+1,zt,bt,it,Ut.image[j])}}}g(v)&&m(s.TEXTURE_CUBE_MAP),H.__version=$.version,v.onUpdate&&v.onUpdate(v)}A.__version=v.version}function xt(A,v,U,X,$,H){const wt=r.convert(U.format,U.colorSpace),nt=r.convert(U.type),Mt=S(U.internalFormat,wt,nt,U.colorSpace),Dt=n.get(v),Q=n.get(U);if(Q.__renderTarget=v,!Dt.__hasExternalTextures){const st=Math.max(1,v.width>>H),_t=Math.max(1,v.height>>H);$===s.TEXTURE_3D||$===s.TEXTURE_2D_ARRAY?e.texImage3D($,H,Mt,st,_t,v.depth,0,wt,nt,null):e.texImage2D($,H,Mt,st,_t,0,wt,nt,null)}e.bindFramebuffer(s.FRAMEBUFFER,A),Ce(v)?o.framebufferTexture2DMultisampleEXT(s.FRAMEBUFFER,X,$,Q.__webglTexture,0,R(v)):($===s.TEXTURE_2D||$>=s.TEXTURE_CUBE_MAP_POSITIVE_X&&$<=s.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&s.framebufferTexture2D(s.FRAMEBUFFER,X,$,Q.__webglTexture,H),e.bindFramebuffer(s.FRAMEBUFFER,null)}function Nt(A,v,U){if(s.bindRenderbuffer(s.RENDERBUFFER,A),v.depthBuffer){const X=v.depthTexture,$=X&&X.isDepthTexture?X.type:null,H=y(v.stencilBuffer,$),wt=v.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT;Ce(v)?o.renderbufferStorageMultisampleEXT(s.RENDERBUFFER,R(v),H,v.width,v.height):U?s.renderbufferStorageMultisample(s.RENDERBUFFER,R(v),H,v.width,v.height):s.renderbufferStorage(s.RENDERBUFFER,H,v.width,v.height),s.framebufferRenderbuffer(s.FRAMEBUFFER,wt,s.RENDERBUFFER,A)}else{const X=v.textures;for(let $=0;$<X.length;$++){const H=X[$],wt=r.convert(H.format,H.colorSpace),nt=r.convert(H.type),Mt=S(H.internalFormat,wt,nt,H.colorSpace);Ce(v)?o.renderbufferStorageMultisampleEXT(s.RENDERBUFFER,R(v),Mt,v.width,v.height):U?s.renderbufferStorageMultisample(s.RENDERBUFFER,R(v),Mt,v.width,v.height):s.renderbufferStorage(s.RENDERBUFFER,Mt,v.width,v.height)}}s.bindRenderbuffer(s.RENDERBUFFER,null)}function yt(A,v,U){const X=v.isWebGLCubeRenderTarget===!0;if(e.bindFramebuffer(s.FRAMEBUFFER,A),!(v.depthTexture&&v.depthTexture.isDepthTexture))throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");const $=n.get(v.depthTexture);if($.__renderTarget=v,(!$.__webglTexture||v.depthTexture.image.width!==v.width||v.depthTexture.image.height!==v.height)&&(v.depthTexture.image.width=v.width,v.depthTexture.image.height=v.height,v.depthTexture.needsUpdate=!0),X){if($.__webglInit===void 0&&($.__webglInit=!0,v.depthTexture.addEventListener("dispose",T)),$.__webglTexture===void 0){$.__webglTexture=s.createTexture(),e.bindTexture(s.TEXTURE_CUBE_MAP,$.__webglTexture),Gt(s.TEXTURE_CUBE_MAP,v.depthTexture);const Dt=r.convert(v.depthTexture.format),Q=r.convert(v.depthTexture.type);let st;v.depthTexture.format===ei?st=s.DEPTH_COMPONENT24:v.depthTexture.format===Ui&&(st=s.DEPTH24_STENCIL8);for(let _t=0;_t<6;_t++)s.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+_t,0,st,v.width,v.height,0,Dt,Q,null)}}else q(v.depthTexture,0);const H=$.__webglTexture,wt=R(v),nt=X?s.TEXTURE_CUBE_MAP_POSITIVE_X+U:s.TEXTURE_2D,Mt=v.depthTexture.format===Ui?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT;if(v.depthTexture.format===ei)Ce(v)?o.framebufferTexture2DMultisampleEXT(s.FRAMEBUFFER,Mt,nt,H,0,wt):s.framebufferTexture2D(s.FRAMEBUFFER,Mt,nt,H,0);else if(v.depthTexture.format===Ui)Ce(v)?o.framebufferTexture2DMultisampleEXT(s.FRAMEBUFFER,Mt,nt,H,0,wt):s.framebufferTexture2D(s.FRAMEBUFFER,Mt,nt,H,0);else throw new Error("Unknown depthTexture format")}function $t(A){const v=n.get(A),U=A.isWebGLCubeRenderTarget===!0;if(v.__boundDepthTexture!==A.depthTexture){const X=A.depthTexture;if(v.__depthDisposeCallback&&v.__depthDisposeCallback(),X){const $=()=>{delete v.__boundDepthTexture,delete v.__depthDisposeCallback,X.removeEventListener("dispose",$)};X.addEventListener("dispose",$),v.__depthDisposeCallback=$}v.__boundDepthTexture=X}if(A.depthTexture&&!v.__autoAllocateDepthBuffer)if(U)for(let X=0;X<6;X++)yt(v.__webglFramebuffer[X],A,X);else{const X=A.texture.mipmaps;X&&X.length>0?yt(v.__webglFramebuffer[0],A,0):yt(v.__webglFramebuffer,A,0)}else if(U){v.__webglDepthbuffer=[];for(let X=0;X<6;X++)if(e.bindFramebuffer(s.FRAMEBUFFER,v.__webglFramebuffer[X]),v.__webglDepthbuffer[X]===void 0)v.__webglDepthbuffer[X]=s.createRenderbuffer(),Nt(v.__webglDepthbuffer[X],A,!1);else{const $=A.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,H=v.__webglDepthbuffer[X];s.bindRenderbuffer(s.RENDERBUFFER,H),s.framebufferRenderbuffer(s.FRAMEBUFFER,$,s.RENDERBUFFER,H)}}else{const X=A.texture.mipmaps;if(X&&X.length>0?e.bindFramebuffer(s.FRAMEBUFFER,v.__webglFramebuffer[0]):e.bindFramebuffer(s.FRAMEBUFFER,v.__webglFramebuffer),v.__webglDepthbuffer===void 0)v.__webglDepthbuffer=s.createRenderbuffer(),Nt(v.__webglDepthbuffer,A,!1);else{const $=A.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,H=v.__webglDepthbuffer;s.bindRenderbuffer(s.RENDERBUFFER,H),s.framebufferRenderbuffer(s.FRAMEBUFFER,$,s.RENDERBUFFER,H)}}e.bindFramebuffer(s.FRAMEBUFFER,null)}function De(A,v,U){const X=n.get(A);v!==void 0&&xt(X.__webglFramebuffer,A,A.texture,s.COLOR_ATTACHMENT0,s.TEXTURE_2D,0),U!==void 0&&$t(A)}function Xt(A){const v=A.texture,U=n.get(A),X=n.get(v);A.addEventListener("dispose",C);const $=A.textures,H=A.isWebGLCubeRenderTarget===!0,wt=$.length>1;if(wt||(X.__webglTexture===void 0&&(X.__webglTexture=s.createTexture()),X.__version=v.version,a.memory.textures++),H){U.__webglFramebuffer=[];for(let nt=0;nt<6;nt++)if(v.mipmaps&&v.mipmaps.length>0){U.__webglFramebuffer[nt]=[];for(let Mt=0;Mt<v.mipmaps.length;Mt++)U.__webglFramebuffer[nt][Mt]=s.createFramebuffer()}else U.__webglFramebuffer[nt]=s.createFramebuffer()}else{if(v.mipmaps&&v.mipmaps.length>0){U.__webglFramebuffer=[];for(let nt=0;nt<v.mipmaps.length;nt++)U.__webglFramebuffer[nt]=s.createFramebuffer()}else U.__webglFramebuffer=s.createFramebuffer();if(wt)for(let nt=0,Mt=$.length;nt<Mt;nt++){const Dt=n.get($[nt]);Dt.__webglTexture===void 0&&(Dt.__webglTexture=s.createTexture(),a.memory.textures++)}if(A.samples>0&&Ce(A)===!1){U.__webglMultisampledFramebuffer=s.createFramebuffer(),U.__webglColorRenderbuffer=[],e.bindFramebuffer(s.FRAMEBUFFER,U.__webglMultisampledFramebuffer);for(let nt=0;nt<$.length;nt++){const Mt=$[nt];U.__webglColorRenderbuffer[nt]=s.createRenderbuffer(),s.bindRenderbuffer(s.RENDERBUFFER,U.__webglColorRenderbuffer[nt]);const Dt=r.convert(Mt.format,Mt.colorSpace),Q=r.convert(Mt.type),st=S(Mt.internalFormat,Dt,Q,Mt.colorSpace,A.isXRRenderTarget===!0),_t=R(A);s.renderbufferStorageMultisample(s.RENDERBUFFER,_t,st,A.width,A.height),s.framebufferRenderbuffer(s.FRAMEBUFFER,s.COLOR_ATTACHMENT0+nt,s.RENDERBUFFER,U.__webglColorRenderbuffer[nt])}s.bindRenderbuffer(s.RENDERBUFFER,null),A.depthBuffer&&(U.__webglDepthRenderbuffer=s.createRenderbuffer(),Nt(U.__webglDepthRenderbuffer,A,!0)),e.bindFramebuffer(s.FRAMEBUFFER,null)}}if(H){e.bindTexture(s.TEXTURE_CUBE_MAP,X.__webglTexture),Gt(s.TEXTURE_CUBE_MAP,v);for(let nt=0;nt<6;nt++)if(v.mipmaps&&v.mipmaps.length>0)for(let Mt=0;Mt<v.mipmaps.length;Mt++)xt(U.__webglFramebuffer[nt][Mt],A,v,s.COLOR_ATTACHMENT0,s.TEXTURE_CUBE_MAP_POSITIVE_X+nt,Mt);else xt(U.__webglFramebuffer[nt],A,v,s.COLOR_ATTACHMENT0,s.TEXTURE_CUBE_MAP_POSITIVE_X+nt,0);g(v)&&m(s.TEXTURE_CUBE_MAP),e.unbindTexture()}else if(wt){for(let nt=0,Mt=$.length;nt<Mt;nt++){const Dt=$[nt],Q=n.get(Dt);let st=s.TEXTURE_2D;(A.isWebGL3DRenderTarget||A.isWebGLArrayRenderTarget)&&(st=A.isWebGL3DRenderTarget?s.TEXTURE_3D:s.TEXTURE_2D_ARRAY),e.bindTexture(st,Q.__webglTexture),Gt(st,Dt),xt(U.__webglFramebuffer,A,Dt,s.COLOR_ATTACHMENT0+nt,st,0),g(Dt)&&m(st)}e.unbindTexture()}else{let nt=s.TEXTURE_2D;if((A.isWebGL3DRenderTarget||A.isWebGLArrayRenderTarget)&&(nt=A.isWebGL3DRenderTarget?s.TEXTURE_3D:s.TEXTURE_2D_ARRAY),e.bindTexture(nt,X.__webglTexture),Gt(nt,v),v.mipmaps&&v.mipmaps.length>0)for(let Mt=0;Mt<v.mipmaps.length;Mt++)xt(U.__webglFramebuffer[Mt],A,v,s.COLOR_ATTACHMENT0,nt,Mt);else xt(U.__webglFramebuffer,A,v,s.COLOR_ATTACHMENT0,nt,0);g(v)&&m(nt),e.unbindTexture()}A.depthBuffer&&$t(A)}function ee(A){const v=A.textures;for(let U=0,X=v.length;U<X;U++){const $=v[U];if(g($)){const H=M(A),wt=n.get($).__webglTexture;e.bindTexture(H,wt),m(H),e.unbindTexture()}}}const ae=[],Bt=[];function Ae(A){if(A.samples>0){if(Ce(A)===!1){const v=A.textures,U=A.width,X=A.height;let $=s.COLOR_BUFFER_BIT;const H=A.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,wt=n.get(A),nt=v.length>1;if(nt)for(let Dt=0;Dt<v.length;Dt++)e.bindFramebuffer(s.FRAMEBUFFER,wt.__webglMultisampledFramebuffer),s.framebufferRenderbuffer(s.FRAMEBUFFER,s.COLOR_ATTACHMENT0+Dt,s.RENDERBUFFER,null),e.bindFramebuffer(s.FRAMEBUFFER,wt.__webglFramebuffer),s.framebufferTexture2D(s.DRAW_FRAMEBUFFER,s.COLOR_ATTACHMENT0+Dt,s.TEXTURE_2D,null,0);e.bindFramebuffer(s.READ_FRAMEBUFFER,wt.__webglMultisampledFramebuffer);const Mt=A.texture.mipmaps;Mt&&Mt.length>0?e.bindFramebuffer(s.DRAW_FRAMEBUFFER,wt.__webglFramebuffer[0]):e.bindFramebuffer(s.DRAW_FRAMEBUFFER,wt.__webglFramebuffer);for(let Dt=0;Dt<v.length;Dt++){if(A.resolveDepthBuffer&&(A.depthBuffer&&($|=s.DEPTH_BUFFER_BIT),A.stencilBuffer&&A.resolveStencilBuffer&&($|=s.STENCIL_BUFFER_BIT)),nt){s.framebufferRenderbuffer(s.READ_FRAMEBUFFER,s.COLOR_ATTACHMENT0,s.RENDERBUFFER,wt.__webglColorRenderbuffer[Dt]);const Q=n.get(v[Dt]).__webglTexture;s.framebufferTexture2D(s.DRAW_FRAMEBUFFER,s.COLOR_ATTACHMENT0,s.TEXTURE_2D,Q,0)}s.blitFramebuffer(0,0,U,X,0,0,U,X,$,s.NEAREST),l===!0&&(ae.length=0,Bt.length=0,ae.push(s.COLOR_ATTACHMENT0+Dt),A.depthBuffer&&A.resolveDepthBuffer===!1&&(ae.push(H),Bt.push(H),s.invalidateFramebuffer(s.DRAW_FRAMEBUFFER,Bt)),s.invalidateFramebuffer(s.READ_FRAMEBUFFER,ae))}if(e.bindFramebuffer(s.READ_FRAMEBUFFER,null),e.bindFramebuffer(s.DRAW_FRAMEBUFFER,null),nt)for(let Dt=0;Dt<v.length;Dt++){e.bindFramebuffer(s.FRAMEBUFFER,wt.__webglMultisampledFramebuffer),s.framebufferRenderbuffer(s.FRAMEBUFFER,s.COLOR_ATTACHMENT0+Dt,s.RENDERBUFFER,wt.__webglColorRenderbuffer[Dt]);const Q=n.get(v[Dt]).__webglTexture;e.bindFramebuffer(s.FRAMEBUFFER,wt.__webglFramebuffer),s.framebufferTexture2D(s.DRAW_FRAMEBUFFER,s.COLOR_ATTACHMENT0+Dt,s.TEXTURE_2D,Q,0)}e.bindFramebuffer(s.DRAW_FRAMEBUFFER,wt.__webglMultisampledFramebuffer)}else if(A.depthBuffer&&A.resolveDepthBuffer===!1&&l){const v=A.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT;s.invalidateFramebuffer(s.DRAW_FRAMEBUFFER,[v])}}}function R(A){return Math.min(i.maxSamples,A.samples)}function Ce(A){const v=n.get(A);return A.samples>0&&t.has("WEBGL_multisampled_render_to_texture")===!0&&v.__useRenderToTexture!==!1}function Qt(A){const v=a.render.frame;h.get(A)!==v&&(h.set(A,v),A.update())}function le(A,v){const U=A.colorSpace,X=A.format,$=A.type;return A.isCompressedTexture===!0||A.isVideoTexture===!0||U!==ws&&U!==hi&&(jt.getTransfer(U)===se?(X!==Tn||$!==rn)&&It("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):Yt("WebGLTextures: Unsupported texture color space:",U)),v}function St(A){return typeof HTMLImageElement<"u"&&A instanceof HTMLImageElement?(c.width=A.naturalWidth||A.width,c.height=A.naturalHeight||A.height):typeof VideoFrame<"u"&&A instanceof VideoFrame?(c.width=A.displayWidth,c.height=A.displayHeight):(c.width=A.width,c.height=A.height),c}this.allocateTextureUnit=O,this.resetTextureUnits=F,this.setTexture2D=q,this.setTexture2DArray=G,this.setTexture3D=W,this.setTextureCube=K,this.rebindTextures=De,this.setupRenderTarget=Xt,this.updateRenderTargetMipmap=ee,this.updateMultisampleRenderTarget=Ae,this.setupDepthRenderbuffer=$t,this.setupFrameBufferTexture=xt,this.useMultisampledRTT=Ce,this.isReversedDepthBuffer=function(){return e.buffers.depth.getReversed()}}function Pv(s,t){function e(n,i=hi){let r;const a=jt.getTransfer(i);if(n===rn)return s.UNSIGNED_BYTE;if(n===tc)return s.UNSIGNED_SHORT_4_4_4_4;if(n===ec)return s.UNSIGNED_SHORT_5_5_5_1;if(n===Ru)return s.UNSIGNED_INT_5_9_9_9_REV;if(n===Pu)return s.UNSIGNED_INT_10F_11F_11F_REV;if(n===Au)return s.BYTE;if(n===Cu)return s.SHORT;if(n===mr)return s.UNSIGNED_SHORT;if(n===Ql)return s.INT;if(n===On)return s.UNSIGNED_INT;if(n===wn)return s.FLOAT;if(n===ti)return s.HALF_FLOAT;if(n===Lu)return s.ALPHA;if(n===Iu)return s.RGB;if(n===Tn)return s.RGBA;if(n===ei)return s.DEPTH_COMPONENT;if(n===Ui)return s.DEPTH_STENCIL;if(n===nc)return s.RED;if(n===ic)return s.RED_INTEGER;if(n===Es)return s.RG;if(n===sc)return s.RG_INTEGER;if(n===rc)return s.RGBA_INTEGER;if(n===ya||n===Ma||n===Sa||n===ba)if(a===se)if(r=t.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(n===ya)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===Ma)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===Sa)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===ba)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=t.get("WEBGL_compressed_texture_s3tc"),r!==null){if(n===ya)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===Ma)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===Sa)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===ba)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===sl||n===rl||n===al||n===ol)if(r=t.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(n===sl)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===rl)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===al)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===ol)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===ll||n===cl||n===hl||n===ul||n===dl||n===fl||n===pl)if(r=t.get("WEBGL_compressed_texture_etc"),r!==null){if(n===ll||n===cl)return a===se?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(n===hl)return a===se?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC;if(n===ul)return r.COMPRESSED_R11_EAC;if(n===dl)return r.COMPRESSED_SIGNED_R11_EAC;if(n===fl)return r.COMPRESSED_RG11_EAC;if(n===pl)return r.COMPRESSED_SIGNED_RG11_EAC}else return null;if(n===ml||n===gl||n===xl||n===vl||n===_l||n===yl||n===Ml||n===Sl||n===bl||n===El||n===wl||n===Tl||n===Al||n===Cl)if(r=t.get("WEBGL_compressed_texture_astc"),r!==null){if(n===ml)return a===se?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===gl)return a===se?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===xl)return a===se?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===vl)return a===se?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===_l)return a===se?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===yl)return a===se?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===Ml)return a===se?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===Sl)return a===se?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===bl)return a===se?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===El)return a===se?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===wl)return a===se?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===Tl)return a===se?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===Al)return a===se?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===Cl)return a===se?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===Rl||n===Pl||n===Ll)if(r=t.get("EXT_texture_compression_bptc"),r!==null){if(n===Rl)return a===se?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===Pl)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===Ll)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===Il||n===Dl||n===Ul||n===Nl)if(r=t.get("EXT_texture_compression_rgtc"),r!==null){if(n===Il)return r.COMPRESSED_RED_RGTC1_EXT;if(n===Dl)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===Ul)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===Nl)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===gr?s.UNSIGNED_INT_24_8:s[n]!==void 0?s[n]:null}return{convert:e}}const Lv=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,Iv=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`;class Dv{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(t,e){if(this.texture===null){const n=new Wu(t.texture);(t.depthNear!==e.depthNear||t.depthFar!==e.depthFar)&&(this.depthNear=t.depthNear,this.depthFar=t.depthFar),this.texture=n}}getMesh(t){if(this.texture!==null&&this.mesh===null){const e=t.cameras[0].viewport,n=new xn({vertexShader:Lv,fragmentShader:Iv,uniforms:{depthColor:{value:this.texture},depthWidth:{value:e.z},depthHeight:{value:e.w}}});this.mesh=new qt(new Is(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}}class Uv extends Ls{constructor(t,e){super();const n=this;let i=null,r=1,a=null,o="local-floor",l=1,c=null,h=null,u=null,d=null,f=null,p=null;const x=typeof XRWebGLBinding<"u",g=new Dv,m={},M=e.getContextAttributes();let S=null,y=null;const w=[],T=[],C=new gt;let D=null;const _=new sn;_.viewport=new be;const b=new sn;b.viewport=new be;const L=[_,b],F=new Hp;let O=null,V=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(Y){let Z=w[Y];return Z===void 0&&(Z=new vo,w[Y]=Z),Z.getTargetRaySpace()},this.getControllerGrip=function(Y){let Z=w[Y];return Z===void 0&&(Z=new vo,w[Y]=Z),Z.getGripSpace()},this.getHand=function(Y){let Z=w[Y];return Z===void 0&&(Z=new vo,w[Y]=Z),Z.getHandSpace()};function q(Y){const Z=T.indexOf(Y.inputSource);if(Z===-1)return;const xt=w[Z];xt!==void 0&&(xt.update(Y.inputSource,Y.frame,c||a),xt.dispatchEvent({type:Y.type,data:Y.inputSource}))}function G(){i.removeEventListener("select",q),i.removeEventListener("selectstart",q),i.removeEventListener("selectend",q),i.removeEventListener("squeeze",q),i.removeEventListener("squeezestart",q),i.removeEventListener("squeezeend",q),i.removeEventListener("end",G),i.removeEventListener("inputsourceschange",W);for(let Y=0;Y<w.length;Y++){const Z=T[Y];Z!==null&&(T[Y]=null,w[Y].disconnect(Z))}O=null,V=null,g.reset();for(const Y in m)delete m[Y];t.setRenderTarget(S),f=null,d=null,u=null,i=null,y=null,ue.stop(),n.isPresenting=!1,t.setPixelRatio(D),t.setSize(C.width,C.height,!1),n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(Y){r=Y,n.isPresenting===!0&&It("WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(Y){o=Y,n.isPresenting===!0&&It("WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||a},this.setReferenceSpace=function(Y){c=Y},this.getBaseLayer=function(){return d!==null?d:f},this.getBinding=function(){return u===null&&x&&(u=new XRWebGLBinding(i,e)),u},this.getFrame=function(){return p},this.getSession=function(){return i},this.setSession=async function(Y){if(i=Y,i!==null){if(S=t.getRenderTarget(),i.addEventListener("select",q),i.addEventListener("selectstart",q),i.addEventListener("selectend",q),i.addEventListener("squeeze",q),i.addEventListener("squeezestart",q),i.addEventListener("squeezeend",q),i.addEventListener("end",G),i.addEventListener("inputsourceschange",W),M.xrCompatible!==!0&&await e.makeXRCompatible(),D=t.getPixelRatio(),t.getSize(C),x&&"createProjectionLayer"in XRWebGLBinding.prototype){let xt=null,Nt=null,yt=null;M.depth&&(yt=M.stencil?e.DEPTH24_STENCIL8:e.DEPTH_COMPONENT24,xt=M.stencil?Ui:ei,Nt=M.stencil?gr:On);const $t={colorFormat:e.RGBA8,depthFormat:yt,scaleFactor:r};u=this.getBinding(),d=u.createProjectionLayer($t),i.updateRenderState({layers:[d]}),t.setPixelRatio(1),t.setSize(d.textureWidth,d.textureHeight,!1),y=new kn(d.textureWidth,d.textureHeight,{format:Tn,type:rn,depthTexture:new yr(d.textureWidth,d.textureHeight,Nt,void 0,void 0,void 0,void 0,void 0,void 0,xt),stencilBuffer:M.stencil,colorSpace:t.outputColorSpace,samples:M.antialias?4:0,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1})}else{const xt={antialias:M.antialias,alpha:!0,depth:M.depth,stencil:M.stencil,framebufferScaleFactor:r};f=new XRWebGLLayer(i,e,xt),i.updateRenderState({baseLayer:f}),t.setPixelRatio(1),t.setSize(f.framebufferWidth,f.framebufferHeight,!1),y=new kn(f.framebufferWidth,f.framebufferHeight,{format:Tn,type:rn,colorSpace:t.outputColorSpace,stencilBuffer:M.stencil,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1})}y.isXRRenderTarget=!0,this.setFoveation(l),c=null,a=await i.requestReferenceSpace(o),ue.setContext(i),ue.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(i!==null)return i.environmentBlendMode},this.getDepthTexture=function(){return g.getDepthTexture()};function W(Y){for(let Z=0;Z<Y.removed.length;Z++){const xt=Y.removed[Z],Nt=T.indexOf(xt);Nt>=0&&(T[Nt]=null,w[Nt].disconnect(xt))}for(let Z=0;Z<Y.added.length;Z++){const xt=Y.added[Z];let Nt=T.indexOf(xt);if(Nt===-1){for(let $t=0;$t<w.length;$t++)if($t>=T.length){T.push(xt),Nt=$t;break}else if(T[$t]===null){T[$t]=xt,Nt=$t;break}if(Nt===-1)break}const yt=w[Nt];yt&&yt.connect(xt)}}const K=new P,ut=new P;function at(Y,Z,xt){K.setFromMatrixPosition(Z.matrixWorld),ut.setFromMatrixPosition(xt.matrixWorld);const Nt=K.distanceTo(ut),yt=Z.projectionMatrix.elements,$t=xt.projectionMatrix.elements,De=yt[14]/(yt[10]-1),Xt=yt[14]/(yt[10]+1),ee=(yt[9]+1)/yt[5],ae=(yt[9]-1)/yt[5],Bt=(yt[8]-1)/yt[0],Ae=($t[8]+1)/$t[0],R=De*Bt,Ce=De*Ae,Qt=Nt/(-Bt+Ae),le=Qt*-Bt;if(Z.matrixWorld.decompose(Y.position,Y.quaternion,Y.scale),Y.translateX(le),Y.translateZ(Qt),Y.matrixWorld.compose(Y.position,Y.quaternion,Y.scale),Y.matrixWorldInverse.copy(Y.matrixWorld).invert(),yt[10]===-1)Y.projectionMatrix.copy(Z.projectionMatrix),Y.projectionMatrixInverse.copy(Z.projectionMatrixInverse);else{const St=De+Qt,A=Xt+Qt,v=R-le,U=Ce+(Nt-le),X=ee*Xt/A*St,$=ae*Xt/A*St;Y.projectionMatrix.makePerspective(v,U,X,$,St,A),Y.projectionMatrixInverse.copy(Y.projectionMatrix).invert()}}function ft(Y,Z){Z===null?Y.matrixWorld.copy(Y.matrix):Y.matrixWorld.multiplyMatrices(Z.matrixWorld,Y.matrix),Y.matrixWorldInverse.copy(Y.matrixWorld).invert()}this.updateCamera=function(Y){if(i===null)return;let Z=Y.near,xt=Y.far;g.texture!==null&&(g.depthNear>0&&(Z=g.depthNear),g.depthFar>0&&(xt=g.depthFar)),F.near=b.near=_.near=Z,F.far=b.far=_.far=xt,(O!==F.near||V!==F.far)&&(i.updateRenderState({depthNear:F.near,depthFar:F.far}),O=F.near,V=F.far),F.layers.mask=Y.layers.mask|6,_.layers.mask=F.layers.mask&3,b.layers.mask=F.layers.mask&5;const Nt=Y.parent,yt=F.cameras;ft(F,Nt);for(let $t=0;$t<yt.length;$t++)ft(yt[$t],Nt);yt.length===2?at(F,_,b):F.projectionMatrix.copy(_.projectionMatrix),Gt(Y,F,Nt)};function Gt(Y,Z,xt){xt===null?Y.matrix.copy(Z.matrixWorld):(Y.matrix.copy(xt.matrixWorld),Y.matrix.invert(),Y.matrix.multiply(Z.matrixWorld)),Y.matrix.decompose(Y.position,Y.quaternion,Y.scale),Y.updateMatrixWorld(!0),Y.projectionMatrix.copy(Z.projectionMatrix),Y.projectionMatrixInverse.copy(Z.projectionMatrixInverse),Y.isPerspectiveCamera&&(Y.fov=vr*2*Math.atan(1/Y.projectionMatrix.elements[5]),Y.zoom=1)}this.getCamera=function(){return F},this.getFoveation=function(){if(!(d===null&&f===null))return l},this.setFoveation=function(Y){l=Y,d!==null&&(d.fixedFoveation=Y),f!==null&&f.fixedFoveation!==void 0&&(f.fixedFoveation=Y)},this.hasDepthSensing=function(){return g.texture!==null},this.getDepthSensingMesh=function(){return g.getMesh(F)},this.getCameraTexture=function(Y){return m[Y]};let Ot=null;function me(Y,Z){if(h=Z.getViewerPose(c||a),p=Z,h!==null){const xt=h.views;f!==null&&(t.setRenderTargetFramebuffer(y,f.framebuffer),t.setRenderTarget(y));let Nt=!1;xt.length!==F.cameras.length&&(F.cameras.length=0,Nt=!0);for(let Xt=0;Xt<xt.length;Xt++){const ee=xt[Xt];let ae=null;if(f!==null)ae=f.getViewport(ee);else{const Ae=u.getViewSubImage(d,ee);ae=Ae.viewport,Xt===0&&(t.setRenderTargetTextures(y,Ae.colorTexture,Ae.depthStencilTexture),t.setRenderTarget(y))}let Bt=L[Xt];Bt===void 0&&(Bt=new sn,Bt.layers.enable(Xt),Bt.viewport=new be,L[Xt]=Bt),Bt.matrix.fromArray(ee.transform.matrix),Bt.matrix.decompose(Bt.position,Bt.quaternion,Bt.scale),Bt.projectionMatrix.fromArray(ee.projectionMatrix),Bt.projectionMatrixInverse.copy(Bt.projectionMatrix).invert(),Bt.viewport.set(ae.x,ae.y,ae.width,ae.height),Xt===0&&(F.matrix.copy(Bt.matrix),F.matrix.decompose(F.position,F.quaternion,F.scale)),Nt===!0&&F.cameras.push(Bt)}const yt=i.enabledFeatures;if(yt&&yt.includes("depth-sensing")&&i.depthUsage=="gpu-optimized"&&x){u=n.getBinding();const Xt=u.getDepthInformation(xt[0]);Xt&&Xt.isValid&&Xt.texture&&g.init(Xt,i.renderState)}if(yt&&yt.includes("camera-access")&&x){t.state.unbindTexture(),u=n.getBinding();for(let Xt=0;Xt<xt.length;Xt++){const ee=xt[Xt].camera;if(ee){let ae=m[ee];ae||(ae=new Wu,m[ee]=ae);const Bt=u.getCameraImage(ee);ae.sourceTexture=Bt}}}}for(let xt=0;xt<w.length;xt++){const Nt=T[xt],yt=w[xt];Nt!==null&&yt!==void 0&&yt.update(Nt,Z,c||a)}Ot&&Ot(Y,Z),Z.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:Z}),p=null}const ue=new ed;ue.setAnimationLoop(me),this.setAnimationLoop=function(Y){Ot=Y},this.dispose=function(){}}}const Ai=new Bn,Nv=new Jt;function Fv(s,t){function e(g,m){g.matrixAutoUpdate===!0&&g.updateMatrix(),m.value.copy(g.matrix)}function n(g,m){m.color.getRGB(g.fogColor.value,Bu(s)),m.isFog?(g.fogNear.value=m.near,g.fogFar.value=m.far):m.isFogExp2&&(g.fogDensity.value=m.density)}function i(g,m,M,S,y){m.isMeshBasicMaterial||m.isMeshLambertMaterial?r(g,m):m.isMeshToonMaterial?(r(g,m),u(g,m)):m.isMeshPhongMaterial?(r(g,m),h(g,m)):m.isMeshStandardMaterial?(r(g,m),d(g,m),m.isMeshPhysicalMaterial&&f(g,m,y)):m.isMeshMatcapMaterial?(r(g,m),p(g,m)):m.isMeshDepthMaterial?r(g,m):m.isMeshDistanceMaterial?(r(g,m),x(g,m)):m.isMeshNormalMaterial?r(g,m):m.isLineBasicMaterial?(a(g,m),m.isLineDashedMaterial&&o(g,m)):m.isPointsMaterial?l(g,m,M,S):m.isSpriteMaterial?c(g,m):m.isShadowMaterial?(g.color.value.copy(m.color),g.opacity.value=m.opacity):m.isShaderMaterial&&(m.uniformsNeedUpdate=!1)}function r(g,m){g.opacity.value=m.opacity,m.color&&g.diffuse.value.copy(m.color),m.emissive&&g.emissive.value.copy(m.emissive).multiplyScalar(m.emissiveIntensity),m.map&&(g.map.value=m.map,e(m.map,g.mapTransform)),m.alphaMap&&(g.alphaMap.value=m.alphaMap,e(m.alphaMap,g.alphaMapTransform)),m.bumpMap&&(g.bumpMap.value=m.bumpMap,e(m.bumpMap,g.bumpMapTransform),g.bumpScale.value=m.bumpScale,m.side===Je&&(g.bumpScale.value*=-1)),m.normalMap&&(g.normalMap.value=m.normalMap,e(m.normalMap,g.normalMapTransform),g.normalScale.value.copy(m.normalScale),m.side===Je&&g.normalScale.value.negate()),m.displacementMap&&(g.displacementMap.value=m.displacementMap,e(m.displacementMap,g.displacementMapTransform),g.displacementScale.value=m.displacementScale,g.displacementBias.value=m.displacementBias),m.emissiveMap&&(g.emissiveMap.value=m.emissiveMap,e(m.emissiveMap,g.emissiveMapTransform)),m.specularMap&&(g.specularMap.value=m.specularMap,e(m.specularMap,g.specularMapTransform)),m.alphaTest>0&&(g.alphaTest.value=m.alphaTest);const M=t.get(m),S=M.envMap,y=M.envMapRotation;S&&(g.envMap.value=S,Ai.copy(y),Ai.x*=-1,Ai.y*=-1,Ai.z*=-1,S.isCubeTexture&&S.isRenderTargetTexture===!1&&(Ai.y*=-1,Ai.z*=-1),g.envMapRotation.value.setFromMatrix4(Nv.makeRotationFromEuler(Ai)),g.flipEnvMap.value=S.isCubeTexture&&S.isRenderTargetTexture===!1?-1:1,g.reflectivity.value=m.reflectivity,g.ior.value=m.ior,g.refractionRatio.value=m.refractionRatio),m.lightMap&&(g.lightMap.value=m.lightMap,g.lightMapIntensity.value=m.lightMapIntensity,e(m.lightMap,g.lightMapTransform)),m.aoMap&&(g.aoMap.value=m.aoMap,g.aoMapIntensity.value=m.aoMapIntensity,e(m.aoMap,g.aoMapTransform))}function a(g,m){g.diffuse.value.copy(m.color),g.opacity.value=m.opacity,m.map&&(g.map.value=m.map,e(m.map,g.mapTransform))}function o(g,m){g.dashSize.value=m.dashSize,g.totalSize.value=m.dashSize+m.gapSize,g.scale.value=m.scale}function l(g,m,M,S){g.diffuse.value.copy(m.color),g.opacity.value=m.opacity,g.size.value=m.size*M,g.scale.value=S*.5,m.map&&(g.map.value=m.map,e(m.map,g.uvTransform)),m.alphaMap&&(g.alphaMap.value=m.alphaMap,e(m.alphaMap,g.alphaMapTransform)),m.alphaTest>0&&(g.alphaTest.value=m.alphaTest)}function c(g,m){g.diffuse.value.copy(m.color),g.opacity.value=m.opacity,g.rotation.value=m.rotation,m.map&&(g.map.value=m.map,e(m.map,g.mapTransform)),m.alphaMap&&(g.alphaMap.value=m.alphaMap,e(m.alphaMap,g.alphaMapTransform)),m.alphaTest>0&&(g.alphaTest.value=m.alphaTest)}function h(g,m){g.specular.value.copy(m.specular),g.shininess.value=Math.max(m.shininess,1e-4)}function u(g,m){m.gradientMap&&(g.gradientMap.value=m.gradientMap)}function d(g,m){g.metalness.value=m.metalness,m.metalnessMap&&(g.metalnessMap.value=m.metalnessMap,e(m.metalnessMap,g.metalnessMapTransform)),g.roughness.value=m.roughness,m.roughnessMap&&(g.roughnessMap.value=m.roughnessMap,e(m.roughnessMap,g.roughnessMapTransform)),m.envMap&&(g.envMapIntensity.value=m.envMapIntensity)}function f(g,m,M){g.ior.value=m.ior,m.sheen>0&&(g.sheenColor.value.copy(m.sheenColor).multiplyScalar(m.sheen),g.sheenRoughness.value=m.sheenRoughness,m.sheenColorMap&&(g.sheenColorMap.value=m.sheenColorMap,e(m.sheenColorMap,g.sheenColorMapTransform)),m.sheenRoughnessMap&&(g.sheenRoughnessMap.value=m.sheenRoughnessMap,e(m.sheenRoughnessMap,g.sheenRoughnessMapTransform))),m.clearcoat>0&&(g.clearcoat.value=m.clearcoat,g.clearcoatRoughness.value=m.clearcoatRoughness,m.clearcoatMap&&(g.clearcoatMap.value=m.clearcoatMap,e(m.clearcoatMap,g.clearcoatMapTransform)),m.clearcoatRoughnessMap&&(g.clearcoatRoughnessMap.value=m.clearcoatRoughnessMap,e(m.clearcoatRoughnessMap,g.clearcoatRoughnessMapTransform)),m.clearcoatNormalMap&&(g.clearcoatNormalMap.value=m.clearcoatNormalMap,e(m.clearcoatNormalMap,g.clearcoatNormalMapTransform),g.clearcoatNormalScale.value.copy(m.clearcoatNormalScale),m.side===Je&&g.clearcoatNormalScale.value.negate())),m.dispersion>0&&(g.dispersion.value=m.dispersion),m.iridescence>0&&(g.iridescence.value=m.iridescence,g.iridescenceIOR.value=m.iridescenceIOR,g.iridescenceThicknessMinimum.value=m.iridescenceThicknessRange[0],g.iridescenceThicknessMaximum.value=m.iridescenceThicknessRange[1],m.iridescenceMap&&(g.iridescenceMap.value=m.iridescenceMap,e(m.iridescenceMap,g.iridescenceMapTransform)),m.iridescenceThicknessMap&&(g.iridescenceThicknessMap.value=m.iridescenceThicknessMap,e(m.iridescenceThicknessMap,g.iridescenceThicknessMapTransform))),m.transmission>0&&(g.transmission.value=m.transmission,g.transmissionSamplerMap.value=M.texture,g.transmissionSamplerSize.value.set(M.width,M.height),m.transmissionMap&&(g.transmissionMap.value=m.transmissionMap,e(m.transmissionMap,g.transmissionMapTransform)),g.thickness.value=m.thickness,m.thicknessMap&&(g.thicknessMap.value=m.thicknessMap,e(m.thicknessMap,g.thicknessMapTransform)),g.attenuationDistance.value=m.attenuationDistance,g.attenuationColor.value.copy(m.attenuationColor)),m.anisotropy>0&&(g.anisotropyVector.value.set(m.anisotropy*Math.cos(m.anisotropyRotation),m.anisotropy*Math.sin(m.anisotropyRotation)),m.anisotropyMap&&(g.anisotropyMap.value=m.anisotropyMap,e(m.anisotropyMap,g.anisotropyMapTransform))),g.specularIntensity.value=m.specularIntensity,g.specularColor.value.copy(m.specularColor),m.specularColorMap&&(g.specularColorMap.value=m.specularColorMap,e(m.specularColorMap,g.specularColorMapTransform)),m.specularIntensityMap&&(g.specularIntensityMap.value=m.specularIntensityMap,e(m.specularIntensityMap,g.specularIntensityMapTransform))}function p(g,m){m.matcap&&(g.matcap.value=m.matcap)}function x(g,m){const M=t.get(m).light;g.referencePosition.value.setFromMatrixPosition(M.matrixWorld),g.nearDistance.value=M.shadow.camera.near,g.farDistance.value=M.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:i}}function kv(s,t,e,n){let i={},r={},a=[];const o=s.getParameter(s.MAX_UNIFORM_BUFFER_BINDINGS);function l(M,S){const y=S.program;n.uniformBlockBinding(M,y)}function c(M,S){let y=i[M.id];y===void 0&&(p(M),y=h(M),i[M.id]=y,M.addEventListener("dispose",g));const w=S.program;n.updateUBOMapping(M,w);const T=t.render.frame;r[M.id]!==T&&(d(M),r[M.id]=T)}function h(M){const S=u();M.__bindingPointIndex=S;const y=s.createBuffer(),w=M.__size,T=M.usage;return s.bindBuffer(s.UNIFORM_BUFFER,y),s.bufferData(s.UNIFORM_BUFFER,w,T),s.bindBuffer(s.UNIFORM_BUFFER,null),s.bindBufferBase(s.UNIFORM_BUFFER,S,y),y}function u(){for(let M=0;M<o;M++)if(a.indexOf(M)===-1)return a.push(M),M;return Yt("WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function d(M){const S=i[M.id],y=M.uniforms,w=M.__cache;s.bindBuffer(s.UNIFORM_BUFFER,S);for(let T=0,C=y.length;T<C;T++){const D=Array.isArray(y[T])?y[T]:[y[T]];for(let _=0,b=D.length;_<b;_++){const L=D[_];if(f(L,T,_,w)===!0){const F=L.__offset,O=Array.isArray(L.value)?L.value:[L.value];let V=0;for(let q=0;q<O.length;q++){const G=O[q],W=x(G);typeof G=="number"||typeof G=="boolean"?(L.__data[0]=G,s.bufferSubData(s.UNIFORM_BUFFER,F+V,L.__data)):G.isMatrix3?(L.__data[0]=G.elements[0],L.__data[1]=G.elements[1],L.__data[2]=G.elements[2],L.__data[3]=0,L.__data[4]=G.elements[3],L.__data[5]=G.elements[4],L.__data[6]=G.elements[5],L.__data[7]=0,L.__data[8]=G.elements[6],L.__data[9]=G.elements[7],L.__data[10]=G.elements[8],L.__data[11]=0):(G.toArray(L.__data,V),V+=W.storage/Float32Array.BYTES_PER_ELEMENT)}s.bufferSubData(s.UNIFORM_BUFFER,F,L.__data)}}}s.bindBuffer(s.UNIFORM_BUFFER,null)}function f(M,S,y,w){const T=M.value,C=S+"_"+y;if(w[C]===void 0)return typeof T=="number"||typeof T=="boolean"?w[C]=T:w[C]=T.clone(),!0;{const D=w[C];if(typeof T=="number"||typeof T=="boolean"){if(D!==T)return w[C]=T,!0}else if(D.equals(T)===!1)return D.copy(T),!0}return!1}function p(M){const S=M.uniforms;let y=0;const w=16;for(let C=0,D=S.length;C<D;C++){const _=Array.isArray(S[C])?S[C]:[S[C]];for(let b=0,L=_.length;b<L;b++){const F=_[b],O=Array.isArray(F.value)?F.value:[F.value];for(let V=0,q=O.length;V<q;V++){const G=O[V],W=x(G),K=y%w,ut=K%W.boundary,at=K+ut;y+=ut,at!==0&&w-at<W.storage&&(y+=w-at),F.__data=new Float32Array(W.storage/Float32Array.BYTES_PER_ELEMENT),F.__offset=y,y+=W.storage}}}const T=y%w;return T>0&&(y+=w-T),M.__size=y,M.__cache={},this}function x(M){const S={boundary:0,storage:0};return typeof M=="number"||typeof M=="boolean"?(S.boundary=4,S.storage=4):M.isVector2?(S.boundary=8,S.storage=8):M.isVector3||M.isColor?(S.boundary=16,S.storage=12):M.isVector4?(S.boundary=16,S.storage=16):M.isMatrix3?(S.boundary=48,S.storage=48):M.isMatrix4?(S.boundary=64,S.storage=64):M.isTexture?It("WebGLRenderer: Texture samplers can not be part of an uniforms group."):It("WebGLRenderer: Unsupported uniform value type.",M),S}function g(M){const S=M.target;S.removeEventListener("dispose",g);const y=a.indexOf(S.__bindingPointIndex);a.splice(y,1),s.deleteBuffer(i[S.id]),delete i[S.id],delete r[S.id]}function m(){for(const M in i)s.deleteBuffer(i[M]);a=[],i={},r={}}return{bind:l,update:c,dispose:m}}const Ov=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]);let Pn=null;function Bv(){return Pn===null&&(Pn=new dc(Ov,16,16,Es,ti),Pn.name="DFG_LUT",Pn.minFilter=ke,Pn.magFilter=ke,Pn.wrapS=jn,Pn.wrapT=jn,Pn.generateMipmaps=!1,Pn.needsUpdate=!0),Pn}class zv{constructor(t={}){const{canvas:e=hf(),context:n=null,depth:i=!0,stencil:r=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:u=!1,reversedDepthBuffer:d=!1,outputBufferType:f=rn}=t;this.isWebGLRenderer=!0;let p;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");p=n.getContextAttributes().alpha}else p=a;const x=f,g=new Set([rc,sc,ic]),m=new Set([rn,On,mr,gr,tc,ec]),M=new Uint32Array(4),S=new Int32Array(4);let y=null,w=null;const T=[],C=[];let D=null;this.domElement=e,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=Fn,this.toneMappingExposure=1,this.transmissionResolutionScale=1;const _=this;let b=!1;this._outputColorSpace=pn;let L=0,F=0,O=null,V=-1,q=null;const G=new be,W=new be;let K=null;const ut=new ct(0);let at=0,ft=e.width,Gt=e.height,Ot=1,me=null,ue=null;const Y=new be(0,0,ft,Gt),Z=new be(0,0,ft,Gt);let xt=!1;const Nt=new fc;let yt=!1,$t=!1;const De=new Jt,Xt=new P,ee=new be,ae={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0};let Bt=!1;function Ae(){return O===null?Ot:1}let R=n;function Ce(E,N){return e.getContext(E,N)}try{const E={alpha:!0,depth:i,stencil:r,antialias:o,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:h,failIfMajorPerformanceCaveat:u};if("setAttribute"in e&&e.setAttribute("data-engine",`three.js r${Zl}`),e.addEventListener("webglcontextlost",Ut,!1),e.addEventListener("webglcontextrestored",ce,!1),e.addEventListener("webglcontextcreationerror",ne,!1),R===null){const N="webgl2";if(R=Ce(N,E),R===null)throw Ce(N)?new Error("Error creating WebGL context with your selected attributes."):new Error("Error creating WebGL context.")}}catch(E){throw Yt("WebGLRenderer: "+E.message),E}let Qt,le,St,A,v,U,X,$,H,wt,nt,Mt,Dt,Q,st,_t,bt,it,zt,I,ht,tt,pt,J;function j(){Qt=new Bg(R),Qt.init(),tt=new Pv(R,Qt),le=new Pg(R,Qt,t,tt),St=new Cv(R,Qt),le.reversedDepthBuffer&&d&&St.buffers.depth.setReversed(!0),A=new Vg(R),v=new fv,U=new Rv(R,Qt,St,v,le,tt,A),X=new Ig(_),$=new Og(_),H=new qp(R),pt=new Cg(R,H),wt=new zg(R,H,A,pt),nt=new Wg(R,wt,H,A),zt=new Hg(R,le,U),_t=new Lg(v),Mt=new dv(_,X,$,Qt,le,pt,_t),Dt=new Fv(_,v),Q=new mv,st=new Mv(Qt),it=new Ag(_,X,$,St,nt,p,l),bt=new Tv(_,nt,le),J=new kv(R,A,le,St),I=new Rg(R,Qt,A),ht=new Gg(R,Qt,A),A.programs=Mt.programs,_.capabilities=le,_.extensions=Qt,_.properties=v,_.renderLists=Q,_.shadowMap=bt,_.state=St,_.info=A}j(),x!==rn&&(D=new qg(x,e.width,e.height,i,r));const et=new Uv(_,R);this.xr=et,this.getContext=function(){return R},this.getContextAttributes=function(){return R.getContextAttributes()},this.forceContextLoss=function(){const E=Qt.get("WEBGL_lose_context");E&&E.loseContext()},this.forceContextRestore=function(){const E=Qt.get("WEBGL_lose_context");E&&E.restoreContext()},this.getPixelRatio=function(){return Ot},this.setPixelRatio=function(E){E!==void 0&&(Ot=E,this.setSize(ft,Gt,!1))},this.getSize=function(E){return E.set(ft,Gt)},this.setSize=function(E,N,z=!0){if(et.isPresenting){It("WebGLRenderer: Can't change size while VR device is presenting.");return}ft=E,Gt=N,e.width=Math.floor(E*Ot),e.height=Math.floor(N*Ot),z===!0&&(e.style.width=E+"px",e.style.height=N+"px"),D!==null&&D.setSize(e.width,e.height),this.setViewport(0,0,E,N)},this.getDrawingBufferSize=function(E){return E.set(ft*Ot,Gt*Ot).floor()},this.setDrawingBufferSize=function(E,N,z){ft=E,Gt=N,Ot=z,e.width=Math.floor(E*z),e.height=Math.floor(N*z),this.setViewport(0,0,E,N)},this.setEffects=function(E){if(x===rn){console.error("THREE.WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.");return}if(E){for(let N=0;N<E.length;N++)if(E[N].isOutputPass===!0){console.warn("THREE.WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.");break}}D.setEffects(E||[])},this.getCurrentViewport=function(E){return E.copy(G)},this.getViewport=function(E){return E.copy(Y)},this.setViewport=function(E,N,z,B){E.isVector4?Y.set(E.x,E.y,E.z,E.w):Y.set(E,N,z,B),St.viewport(G.copy(Y).multiplyScalar(Ot).round())},this.getScissor=function(E){return E.copy(Z)},this.setScissor=function(E,N,z,B){E.isVector4?Z.set(E.x,E.y,E.z,E.w):Z.set(E,N,z,B),St.scissor(W.copy(Z).multiplyScalar(Ot).round())},this.getScissorTest=function(){return xt},this.setScissorTest=function(E){St.setScissorTest(xt=E)},this.setOpaqueSort=function(E){me=E},this.setTransparentSort=function(E){ue=E},this.getClearColor=function(E){return E.copy(it.getClearColor())},this.setClearColor=function(){it.setClearColor(...arguments)},this.getClearAlpha=function(){return it.getClearAlpha()},this.setClearAlpha=function(){it.setClearAlpha(...arguments)},this.clear=function(E=!0,N=!0,z=!0){let B=0;if(E){let k=!1;if(O!==null){const rt=O.texture.format;k=g.has(rt)}if(k){const rt=O.texture.type,mt=m.has(rt),lt=it.getClearColor(),vt=it.getClearAlpha(),Tt=lt.r,Lt=lt.g,At=lt.b;mt?(M[0]=Tt,M[1]=Lt,M[2]=At,M[3]=vt,R.clearBufferuiv(R.COLOR,0,M)):(S[0]=Tt,S[1]=Lt,S[2]=At,S[3]=vt,R.clearBufferiv(R.COLOR,0,S))}else B|=R.COLOR_BUFFER_BIT}N&&(B|=R.DEPTH_BUFFER_BIT),z&&(B|=R.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),R.clear(B)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){e.removeEventListener("webglcontextlost",Ut,!1),e.removeEventListener("webglcontextrestored",ce,!1),e.removeEventListener("webglcontextcreationerror",ne,!1),it.dispose(),Q.dispose(),st.dispose(),v.dispose(),X.dispose(),$.dispose(),nt.dispose(),pt.dispose(),J.dispose(),Mt.dispose(),et.dispose(),et.removeEventListener("sessionstart",Tc),et.removeEventListener("sessionend",Ac),yi.stop()};function Ut(E){E.preventDefault(),zc("WebGLRenderer: Context Lost."),b=!0}function ce(){zc("WebGLRenderer: Context Restored."),b=!1;const E=A.autoReset,N=bt.enabled,z=bt.autoUpdate,B=bt.needsUpdate,k=bt.type;j(),A.autoReset=E,bt.enabled=N,bt.autoUpdate=z,bt.needsUpdate=B,bt.type=k}function ne(E){Yt("WebGLRenderer: A WebGL context could not be created. Reason: ",E.statusMessage)}function Rn(E){const N=E.target;N.removeEventListener("dispose",Rn),Vn(N)}function Vn(E){bd(E),v.remove(E)}function bd(E){const N=v.get(E).programs;N!==void 0&&(N.forEach(function(z){Mt.releaseProgram(z)}),E.isShaderMaterial&&Mt.releaseShaderCache(E))}this.renderBufferDirect=function(E,N,z,B,k,rt){N===null&&(N=ae);const mt=k.isMesh&&k.matrixWorld.determinant()<0,lt=wd(E,N,z,B,k);St.setMaterial(B,mt);let vt=z.index,Tt=1;if(B.wireframe===!0){if(vt=wt.getWireframeAttribute(z),vt===void 0)return;Tt=2}const Lt=z.drawRange,At=z.attributes.position;let Vt=Lt.start*Tt,re=(Lt.start+Lt.count)*Tt;rt!==null&&(Vt=Math.max(Vt,rt.start*Tt),re=Math.min(re,(rt.start+rt.count)*Tt)),vt!==null?(Vt=Math.max(Vt,0),re=Math.min(re,vt.count)):At!=null&&(Vt=Math.max(Vt,0),re=Math.min(re,At.count));const ye=re-Vt;if(ye<0||ye===1/0)return;pt.setup(k,B,lt,z,vt);let Me,oe=I;if(vt!==null&&(Me=H.get(vt),oe=ht,oe.setIndex(Me)),k.isMesh)B.wireframe===!0?(St.setLineWidth(B.wireframeLinewidth*Ae()),oe.setMode(R.LINES)):oe.setMode(R.TRIANGLES);else if(k.isLine){let Ct=B.linewidth;Ct===void 0&&(Ct=1),St.setLineWidth(Ct*Ae()),k.isLineSegments?oe.setMode(R.LINES):k.isLineLoop?oe.setMode(R.LINE_LOOP):oe.setMode(R.LINE_STRIP)}else k.isPoints?oe.setMode(R.POINTS):k.isSprite&&oe.setMode(R.TRIANGLES);if(k.isBatchedMesh)if(k._multiDrawInstances!==null)xr("WebGLRenderer: renderMultiDrawInstances has been deprecated and will be removed in r184. Append to renderMultiDraw arguments and use indirection."),oe.renderMultiDrawInstances(k._multiDrawStarts,k._multiDrawCounts,k._multiDrawCount,k._multiDrawInstances);else if(Qt.get("WEBGL_multi_draw"))oe.renderMultiDraw(k._multiDrawStarts,k._multiDrawCounts,k._multiDrawCount);else{const Ct=k._multiDrawStarts,ie=k._multiDrawCounts,Kt=k._multiDrawCount,Qe=vt?H.get(vt).bytesPerElement:1,qi=v.get(B).currentProgram.getUniforms();for(let tn=0;tn<Kt;tn++)qi.setValue(R,"_gl_DrawID",tn),oe.render(Ct[tn]/Qe,ie[tn])}else if(k.isInstancedMesh)oe.renderInstances(Vt,ye,k.count);else if(z.isInstancedBufferGeometry){const Ct=z._maxInstanceCount!==void 0?z._maxInstanceCount:1/0,ie=Math.min(z.instanceCount,Ct);oe.renderInstances(Vt,ye,ie)}else oe.render(Vt,ye)};function wc(E,N,z){E.transparent===!0&&E.side===Ze&&E.forceSinglePass===!1?(E.side=Je,E.needsUpdate=!0,Dr(E,N,z),E.side=vi,E.needsUpdate=!0,Dr(E,N,z),E.side=Ze):Dr(E,N,z)}this.compile=function(E,N,z=null){z===null&&(z=E),w=st.get(z),w.init(N),C.push(w),z.traverseVisible(function(k){k.isLight&&k.layers.test(N.layers)&&(w.pushLight(k),k.castShadow&&w.pushShadow(k))}),E!==z&&E.traverseVisible(function(k){k.isLight&&k.layers.test(N.layers)&&(w.pushLight(k),k.castShadow&&w.pushShadow(k))}),w.setupLights();const B=new Set;return E.traverse(function(k){if(!(k.isMesh||k.isPoints||k.isLine||k.isSprite))return;const rt=k.material;if(rt)if(Array.isArray(rt))for(let mt=0;mt<rt.length;mt++){const lt=rt[mt];wc(lt,z,k),B.add(lt)}else wc(rt,z,k),B.add(rt)}),w=C.pop(),B},this.compileAsync=function(E,N,z=null){const B=this.compile(E,N,z);return new Promise(k=>{function rt(){if(B.forEach(function(mt){v.get(mt).currentProgram.isReady()&&B.delete(mt)}),B.size===0){k(E);return}setTimeout(rt,10)}Qt.get("KHR_parallel_shader_compile")!==null?rt():setTimeout(rt,10)})};let Ya=null;function Ed(E){Ya&&Ya(E)}function Tc(){yi.stop()}function Ac(){yi.start()}const yi=new ed;yi.setAnimationLoop(Ed),typeof self<"u"&&yi.setContext(self),this.setAnimationLoop=function(E){Ya=E,et.setAnimationLoop(E),E===null?yi.stop():yi.start()},et.addEventListener("sessionstart",Tc),et.addEventListener("sessionend",Ac),this.render=function(E,N){if(N!==void 0&&N.isCamera!==!0){Yt("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(b===!0)return;const z=et.enabled===!0&&et.isPresenting===!0,B=D!==null&&(O===null||z)&&D.begin(_,O);if(E.matrixWorldAutoUpdate===!0&&E.updateMatrixWorld(),N.parent===null&&N.matrixWorldAutoUpdate===!0&&N.updateMatrixWorld(),et.enabled===!0&&et.isPresenting===!0&&(D===null||D.isCompositing()===!1)&&(et.cameraAutoUpdate===!0&&et.updateCamera(N),N=et.getCamera()),E.isScene===!0&&E.onBeforeRender(_,E,N,O),w=st.get(E,C.length),w.init(N),C.push(w),De.multiplyMatrices(N.projectionMatrix,N.matrixWorldInverse),Nt.setFromProjectionMatrix(De,Un,N.reversedDepth),$t=this.localClippingEnabled,yt=_t.init(this.clippingPlanes,$t),y=Q.get(E,T.length),y.init(),T.push(y),et.enabled===!0&&et.isPresenting===!0){const mt=_.xr.getDepthSensingMesh();mt!==null&&ja(mt,N,-1/0,_.sortObjects)}ja(E,N,0,_.sortObjects),y.finish(),_.sortObjects===!0&&y.sort(me,ue),Bt=et.enabled===!1||et.isPresenting===!1||et.hasDepthSensing()===!1,Bt&&it.addToRenderList(y,E),this.info.render.frame++,yt===!0&&_t.beginShadows();const k=w.state.shadowsArray;if(bt.render(k,E,N),yt===!0&&_t.endShadows(),this.info.autoReset===!0&&this.info.reset(),(B&&D.hasRenderPass())===!1){const mt=y.opaque,lt=y.transmissive;if(w.setupLights(),N.isArrayCamera){const vt=N.cameras;if(lt.length>0)for(let Tt=0,Lt=vt.length;Tt<Lt;Tt++){const At=vt[Tt];Rc(mt,lt,E,At)}Bt&&it.render(E);for(let Tt=0,Lt=vt.length;Tt<Lt;Tt++){const At=vt[Tt];Cc(y,E,At,At.viewport)}}else lt.length>0&&Rc(mt,lt,E,N),Bt&&it.render(E),Cc(y,E,N)}O!==null&&F===0&&(U.updateMultisampleRenderTarget(O),U.updateRenderTargetMipmap(O)),B&&D.end(_),E.isScene===!0&&E.onAfterRender(_,E,N),pt.resetDefaultState(),V=-1,q=null,C.pop(),C.length>0?(w=C[C.length-1],yt===!0&&_t.setGlobalState(_.clippingPlanes,w.state.camera)):w=null,T.pop(),T.length>0?y=T[T.length-1]:y=null};function ja(E,N,z,B){if(E.visible===!1)return;if(E.layers.test(N.layers)){if(E.isGroup)z=E.renderOrder;else if(E.isLOD)E.autoUpdate===!0&&E.update(N);else if(E.isLight)w.pushLight(E),E.castShadow&&w.pushShadow(E);else if(E.isSprite){if(!E.frustumCulled||Nt.intersectsSprite(E)){B&&ee.setFromMatrixPosition(E.matrixWorld).applyMatrix4(De);const mt=nt.update(E),lt=E.material;lt.visible&&y.push(E,mt,lt,z,ee.z,null)}}else if((E.isMesh||E.isLine||E.isPoints)&&(!E.frustumCulled||Nt.intersectsObject(E))){const mt=nt.update(E),lt=E.material;if(B&&(E.boundingSphere!==void 0?(E.boundingSphere===null&&E.computeBoundingSphere(),ee.copy(E.boundingSphere.center)):(mt.boundingSphere===null&&mt.computeBoundingSphere(),ee.copy(mt.boundingSphere.center)),ee.applyMatrix4(E.matrixWorld).applyMatrix4(De)),Array.isArray(lt)){const vt=mt.groups;for(let Tt=0,Lt=vt.length;Tt<Lt;Tt++){const At=vt[Tt],Vt=lt[At.materialIndex];Vt&&Vt.visible&&y.push(E,mt,Vt,z,ee.z,At)}}else lt.visible&&y.push(E,mt,lt,z,ee.z,null)}}const rt=E.children;for(let mt=0,lt=rt.length;mt<lt;mt++)ja(rt[mt],N,z,B)}function Cc(E,N,z,B){const{opaque:k,transmissive:rt,transparent:mt}=E;w.setupLightsView(z),yt===!0&&_t.setGlobalState(_.clippingPlanes,z),B&&St.viewport(G.copy(B)),k.length>0&&Ir(k,N,z),rt.length>0&&Ir(rt,N,z),mt.length>0&&Ir(mt,N,z),St.buffers.depth.setTest(!0),St.buffers.depth.setMask(!0),St.buffers.color.setMask(!0),St.setPolygonOffset(!1)}function Rc(E,N,z,B){if((z.isScene===!0?z.overrideMaterial:null)!==null)return;if(w.state.transmissionRenderTarget[B.id]===void 0){const Vt=Qt.has("EXT_color_buffer_half_float")||Qt.has("EXT_color_buffer_float");w.state.transmissionRenderTarget[B.id]=new kn(1,1,{generateMipmaps:!0,type:Vt?ti:rn,minFilter:pi,samples:le.samples,stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,colorSpace:jt.workingColorSpace})}const rt=w.state.transmissionRenderTarget[B.id],mt=B.viewport||G;rt.setSize(mt.z*_.transmissionResolutionScale,mt.w*_.transmissionResolutionScale);const lt=_.getRenderTarget(),vt=_.getActiveCubeFace(),Tt=_.getActiveMipmapLevel();_.setRenderTarget(rt),_.getClearColor(ut),at=_.getClearAlpha(),at<1&&_.setClearColor(16777215,.5),_.clear(),Bt&&it.render(z);const Lt=_.toneMapping;_.toneMapping=Fn;const At=B.viewport;if(B.viewport!==void 0&&(B.viewport=void 0),w.setupLightsView(B),yt===!0&&_t.setGlobalState(_.clippingPlanes,B),Ir(E,z,B),U.updateMultisampleRenderTarget(rt),U.updateRenderTargetMipmap(rt),Qt.has("WEBGL_multisampled_render_to_texture")===!1){let Vt=!1;for(let re=0,ye=N.length;re<ye;re++){const Me=N[re],{object:oe,geometry:Ct,material:ie,group:Kt}=Me;if(ie.side===Ze&&oe.layers.test(B.layers)){const Qe=ie.side;ie.side=Je,ie.needsUpdate=!0,Pc(oe,z,B,Ct,ie,Kt),ie.side=Qe,ie.needsUpdate=!0,Vt=!0}}Vt===!0&&(U.updateMultisampleRenderTarget(rt),U.updateRenderTargetMipmap(rt))}_.setRenderTarget(lt,vt,Tt),_.setClearColor(ut,at),At!==void 0&&(B.viewport=At),_.toneMapping=Lt}function Ir(E,N,z){const B=N.isScene===!0?N.overrideMaterial:null;for(let k=0,rt=E.length;k<rt;k++){const mt=E[k],{object:lt,geometry:vt,group:Tt}=mt;let Lt=mt.material;Lt.allowOverride===!0&&B!==null&&(Lt=B),lt.layers.test(z.layers)&&Pc(lt,N,z,vt,Lt,Tt)}}function Pc(E,N,z,B,k,rt){E.onBeforeRender(_,N,z,B,k,rt),E.modelViewMatrix.multiplyMatrices(z.matrixWorldInverse,E.matrixWorld),E.normalMatrix.getNormalMatrix(E.modelViewMatrix),k.onBeforeRender(_,N,z,B,E,rt),k.transparent===!0&&k.side===Ze&&k.forceSinglePass===!1?(k.side=Je,k.needsUpdate=!0,_.renderBufferDirect(z,N,B,k,E,rt),k.side=vi,k.needsUpdate=!0,_.renderBufferDirect(z,N,B,k,E,rt),k.side=Ze):_.renderBufferDirect(z,N,B,k,E,rt),E.onAfterRender(_,N,z,B,k,rt)}function Dr(E,N,z){N.isScene!==!0&&(N=ae);const B=v.get(E),k=w.state.lights,rt=w.state.shadowsArray,mt=k.state.version,lt=Mt.getParameters(E,k.state,rt,N,z),vt=Mt.getProgramCacheKey(lt);let Tt=B.programs;B.environment=E.isMeshStandardMaterial?N.environment:null,B.fog=N.fog,B.envMap=(E.isMeshStandardMaterial?$:X).get(E.envMap||B.environment),B.envMapRotation=B.environment!==null&&E.envMap===null?N.environmentRotation:E.envMapRotation,Tt===void 0&&(E.addEventListener("dispose",Rn),Tt=new Map,B.programs=Tt);let Lt=Tt.get(vt);if(Lt!==void 0){if(B.currentProgram===Lt&&B.lightsStateVersion===mt)return Ic(E,lt),Lt}else lt.uniforms=Mt.getUniforms(E),E.onBeforeCompile(lt,_),Lt=Mt.acquireProgram(lt,vt),Tt.set(vt,Lt),B.uniforms=lt.uniforms;const At=B.uniforms;return(!E.isShaderMaterial&&!E.isRawShaderMaterial||E.clipping===!0)&&(At.clippingPlanes=_t.uniform),Ic(E,lt),B.needsLights=Ad(E),B.lightsStateVersion=mt,B.needsLights&&(At.ambientLightColor.value=k.state.ambient,At.lightProbe.value=k.state.probe,At.directionalLights.value=k.state.directional,At.directionalLightShadows.value=k.state.directionalShadow,At.spotLights.value=k.state.spot,At.spotLightShadows.value=k.state.spotShadow,At.rectAreaLights.value=k.state.rectArea,At.ltc_1.value=k.state.rectAreaLTC1,At.ltc_2.value=k.state.rectAreaLTC2,At.pointLights.value=k.state.point,At.pointLightShadows.value=k.state.pointShadow,At.hemisphereLights.value=k.state.hemi,At.directionalShadowMap.value=k.state.directionalShadowMap,At.directionalShadowMatrix.value=k.state.directionalShadowMatrix,At.spotShadowMap.value=k.state.spotShadowMap,At.spotLightMatrix.value=k.state.spotLightMatrix,At.spotLightMap.value=k.state.spotLightMap,At.pointShadowMap.value=k.state.pointShadowMap,At.pointShadowMatrix.value=k.state.pointShadowMatrix),B.currentProgram=Lt,B.uniformsList=null,Lt}function Lc(E){if(E.uniformsList===null){const N=E.currentProgram.getUniforms();E.uniformsList=Ea.seqWithValue(N.seq,E.uniforms)}return E.uniformsList}function Ic(E,N){const z=v.get(E);z.outputColorSpace=N.outputColorSpace,z.batching=N.batching,z.batchingColor=N.batchingColor,z.instancing=N.instancing,z.instancingColor=N.instancingColor,z.instancingMorph=N.instancingMorph,z.skinning=N.skinning,z.morphTargets=N.morphTargets,z.morphNormals=N.morphNormals,z.morphColors=N.morphColors,z.morphTargetsCount=N.morphTargetsCount,z.numClippingPlanes=N.numClippingPlanes,z.numIntersection=N.numClipIntersection,z.vertexAlphas=N.vertexAlphas,z.vertexTangents=N.vertexTangents,z.toneMapping=N.toneMapping}function wd(E,N,z,B,k){N.isScene!==!0&&(N=ae),U.resetTextureUnits();const rt=N.fog,mt=B.isMeshStandardMaterial?N.environment:null,lt=O===null?_.outputColorSpace:O.isXRRenderTarget===!0?O.texture.colorSpace:ws,vt=(B.isMeshStandardMaterial?$:X).get(B.envMap||mt),Tt=B.vertexColors===!0&&!!z.attributes.color&&z.attributes.color.itemSize===4,Lt=!!z.attributes.tangent&&(!!B.normalMap||B.anisotropy>0),At=!!z.morphAttributes.position,Vt=!!z.morphAttributes.normal,re=!!z.morphAttributes.color;let ye=Fn;B.toneMapped&&(O===null||O.isXRRenderTarget===!0)&&(ye=_.toneMapping);const Me=z.morphAttributes.position||z.morphAttributes.normal||z.morphAttributes.color,oe=Me!==void 0?Me.length:0,Ct=v.get(B),ie=w.state.lights;if(yt===!0&&($t===!0||E!==q)){const Ve=E===q&&B.id===V;_t.setState(B,E,Ve)}let Kt=!1;B.version===Ct.__version?(Ct.needsLights&&Ct.lightsStateVersion!==ie.state.version||Ct.outputColorSpace!==lt||k.isBatchedMesh&&Ct.batching===!1||!k.isBatchedMesh&&Ct.batching===!0||k.isBatchedMesh&&Ct.batchingColor===!0&&k.colorTexture===null||k.isBatchedMesh&&Ct.batchingColor===!1&&k.colorTexture!==null||k.isInstancedMesh&&Ct.instancing===!1||!k.isInstancedMesh&&Ct.instancing===!0||k.isSkinnedMesh&&Ct.skinning===!1||!k.isSkinnedMesh&&Ct.skinning===!0||k.isInstancedMesh&&Ct.instancingColor===!0&&k.instanceColor===null||k.isInstancedMesh&&Ct.instancingColor===!1&&k.instanceColor!==null||k.isInstancedMesh&&Ct.instancingMorph===!0&&k.morphTexture===null||k.isInstancedMesh&&Ct.instancingMorph===!1&&k.morphTexture!==null||Ct.envMap!==vt||B.fog===!0&&Ct.fog!==rt||Ct.numClippingPlanes!==void 0&&(Ct.numClippingPlanes!==_t.numPlanes||Ct.numIntersection!==_t.numIntersection)||Ct.vertexAlphas!==Tt||Ct.vertexTangents!==Lt||Ct.morphTargets!==At||Ct.morphNormals!==Vt||Ct.morphColors!==re||Ct.toneMapping!==ye||Ct.morphTargetsCount!==oe)&&(Kt=!0):(Kt=!0,Ct.__version=B.version);let Qe=Ct.currentProgram;Kt===!0&&(Qe=Dr(B,N,k));let qi=!1,tn=!1,Us=!1;const he=Qe.getUniforms(),Ye=Ct.uniforms;if(St.useProgram(Qe.program)&&(qi=!0,tn=!0,Us=!0),B.id!==V&&(V=B.id,tn=!0),qi||q!==E){St.buffers.depth.getReversed()&&E.reversedDepth!==!0&&(E._reversedDepth=!0,E.updateProjectionMatrix()),he.setValue(R,"projectionMatrix",E.projectionMatrix),he.setValue(R,"viewMatrix",E.matrixWorldInverse);const je=he.map.cameraPosition;je!==void 0&&je.setValue(R,Xt.setFromMatrixPosition(E.matrixWorld)),le.logarithmicDepthBuffer&&he.setValue(R,"logDepthBufFC",2/(Math.log(E.far+1)/Math.LN2)),(B.isMeshPhongMaterial||B.isMeshToonMaterial||B.isMeshLambertMaterial||B.isMeshBasicMaterial||B.isMeshStandardMaterial||B.isShaderMaterial)&&he.setValue(R,"isOrthographic",E.isOrthographicCamera===!0),q!==E&&(q=E,tn=!0,Us=!0)}if(Ct.needsLights&&(ie.state.directionalShadowMap.length>0&&he.setValue(R,"directionalShadowMap",ie.state.directionalShadowMap,U),ie.state.spotShadowMap.length>0&&he.setValue(R,"spotShadowMap",ie.state.spotShadowMap,U),ie.state.pointShadowMap.length>0&&he.setValue(R,"pointShadowMap",ie.state.pointShadowMap,U)),k.isSkinnedMesh){he.setOptional(R,k,"bindMatrix"),he.setOptional(R,k,"bindMatrixInverse");const Ve=k.skeleton;Ve&&(Ve.boneTexture===null&&Ve.computeBoneTexture(),he.setValue(R,"boneTexture",Ve.boneTexture,U))}k.isBatchedMesh&&(he.setOptional(R,k,"batchingTexture"),he.setValue(R,"batchingTexture",k._matricesTexture,U),he.setOptional(R,k,"batchingIdTexture"),he.setValue(R,"batchingIdTexture",k._indirectTexture,U),he.setOptional(R,k,"batchingColorTexture"),k._colorsTexture!==null&&he.setValue(R,"batchingColorTexture",k._colorsTexture,U));const on=z.morphAttributes;if((on.position!==void 0||on.normal!==void 0||on.color!==void 0)&&zt.update(k,z,Qe),(tn||Ct.receiveShadow!==k.receiveShadow)&&(Ct.receiveShadow=k.receiveShadow,he.setValue(R,"receiveShadow",k.receiveShadow)),B.isMeshGouraudMaterial&&B.envMap!==null&&(Ye.envMap.value=vt,Ye.flipEnvMap.value=vt.isCubeTexture&&vt.isRenderTargetTexture===!1?-1:1),B.isMeshStandardMaterial&&B.envMap===null&&N.environment!==null&&(Ye.envMapIntensity.value=N.environmentIntensity),Ye.dfgLUT!==void 0&&(Ye.dfgLUT.value=Bv()),tn&&(he.setValue(R,"toneMappingExposure",_.toneMappingExposure),Ct.needsLights&&Td(Ye,Us),rt&&B.fog===!0&&Dt.refreshFogUniforms(Ye,rt),Dt.refreshMaterialUniforms(Ye,B,Ot,Gt,w.state.transmissionRenderTarget[E.id]),Ea.upload(R,Lc(Ct),Ye,U)),B.isShaderMaterial&&B.uniformsNeedUpdate===!0&&(Ea.upload(R,Lc(Ct),Ye,U),B.uniformsNeedUpdate=!1),B.isSpriteMaterial&&he.setValue(R,"center",k.center),he.setValue(R,"modelViewMatrix",k.modelViewMatrix),he.setValue(R,"normalMatrix",k.normalMatrix),he.setValue(R,"modelMatrix",k.matrixWorld),B.isShaderMaterial||B.isRawShaderMaterial){const Ve=B.uniformsGroups;for(let je=0,$a=Ve.length;je<$a;je++){const Mi=Ve[je];J.update(Mi,Qe),J.bind(Mi,Qe)}}return Qe}function Td(E,N){E.ambientLightColor.needsUpdate=N,E.lightProbe.needsUpdate=N,E.directionalLights.needsUpdate=N,E.directionalLightShadows.needsUpdate=N,E.pointLights.needsUpdate=N,E.pointLightShadows.needsUpdate=N,E.spotLights.needsUpdate=N,E.spotLightShadows.needsUpdate=N,E.rectAreaLights.needsUpdate=N,E.hemisphereLights.needsUpdate=N}function Ad(E){return E.isMeshLambertMaterial||E.isMeshToonMaterial||E.isMeshPhongMaterial||E.isMeshStandardMaterial||E.isShadowMaterial||E.isShaderMaterial&&E.lights===!0}this.getActiveCubeFace=function(){return L},this.getActiveMipmapLevel=function(){return F},this.getRenderTarget=function(){return O},this.setRenderTargetTextures=function(E,N,z){const B=v.get(E);B.__autoAllocateDepthBuffer=E.resolveDepthBuffer===!1,B.__autoAllocateDepthBuffer===!1&&(B.__useRenderToTexture=!1),v.get(E.texture).__webglTexture=N,v.get(E.depthTexture).__webglTexture=B.__autoAllocateDepthBuffer?void 0:z,B.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(E,N){const z=v.get(E);z.__webglFramebuffer=N,z.__useDefaultFramebuffer=N===void 0};const Cd=R.createFramebuffer();this.setRenderTarget=function(E,N=0,z=0){O=E,L=N,F=z;let B=null,k=!1,rt=!1;if(E){const lt=v.get(E);if(lt.__useDefaultFramebuffer!==void 0){St.bindFramebuffer(R.FRAMEBUFFER,lt.__webglFramebuffer),G.copy(E.viewport),W.copy(E.scissor),K=E.scissorTest,St.viewport(G),St.scissor(W),St.setScissorTest(K),V=-1;return}else if(lt.__webglFramebuffer===void 0)U.setupRenderTarget(E);else if(lt.__hasExternalTextures)U.rebindTextures(E,v.get(E.texture).__webglTexture,v.get(E.depthTexture).__webglTexture);else if(E.depthBuffer){const Lt=E.depthTexture;if(lt.__boundDepthTexture!==Lt){if(Lt!==null&&v.has(Lt)&&(E.width!==Lt.image.width||E.height!==Lt.image.height))throw new Error("WebGLRenderTarget: Attached DepthTexture is initialized to the incorrect size.");U.setupDepthRenderbuffer(E)}}const vt=E.texture;(vt.isData3DTexture||vt.isDataArrayTexture||vt.isCompressedArrayTexture)&&(rt=!0);const Tt=v.get(E).__webglFramebuffer;E.isWebGLCubeRenderTarget?(Array.isArray(Tt[N])?B=Tt[N][z]:B=Tt[N],k=!0):E.samples>0&&U.useMultisampledRTT(E)===!1?B=v.get(E).__webglMultisampledFramebuffer:Array.isArray(Tt)?B=Tt[z]:B=Tt,G.copy(E.viewport),W.copy(E.scissor),K=E.scissorTest}else G.copy(Y).multiplyScalar(Ot).floor(),W.copy(Z).multiplyScalar(Ot).floor(),K=xt;if(z!==0&&(B=Cd),St.bindFramebuffer(R.FRAMEBUFFER,B)&&St.drawBuffers(E,B),St.viewport(G),St.scissor(W),St.setScissorTest(K),k){const lt=v.get(E.texture);R.framebufferTexture2D(R.FRAMEBUFFER,R.COLOR_ATTACHMENT0,R.TEXTURE_CUBE_MAP_POSITIVE_X+N,lt.__webglTexture,z)}else if(rt){const lt=N;for(let vt=0;vt<E.textures.length;vt++){const Tt=v.get(E.textures[vt]);R.framebufferTextureLayer(R.FRAMEBUFFER,R.COLOR_ATTACHMENT0+vt,Tt.__webglTexture,z,lt)}}else if(E!==null&&z!==0){const lt=v.get(E.texture);R.framebufferTexture2D(R.FRAMEBUFFER,R.COLOR_ATTACHMENT0,R.TEXTURE_2D,lt.__webglTexture,z)}V=-1},this.readRenderTargetPixels=function(E,N,z,B,k,rt,mt,lt=0){if(!(E&&E.isWebGLRenderTarget)){Yt("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let vt=v.get(E).__webglFramebuffer;if(E.isWebGLCubeRenderTarget&&mt!==void 0&&(vt=vt[mt]),vt){St.bindFramebuffer(R.FRAMEBUFFER,vt);try{const Tt=E.textures[lt],Lt=Tt.format,At=Tt.type;if(!le.textureFormatReadable(Lt)){Yt("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(!le.textureTypeReadable(At)){Yt("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}N>=0&&N<=E.width-B&&z>=0&&z<=E.height-k&&(E.textures.length>1&&R.readBuffer(R.COLOR_ATTACHMENT0+lt),R.readPixels(N,z,B,k,tt.convert(Lt),tt.convert(At),rt))}finally{const Tt=O!==null?v.get(O).__webglFramebuffer:null;St.bindFramebuffer(R.FRAMEBUFFER,Tt)}}},this.readRenderTargetPixelsAsync=async function(E,N,z,B,k,rt,mt,lt=0){if(!(E&&E.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let vt=v.get(E).__webglFramebuffer;if(E.isWebGLCubeRenderTarget&&mt!==void 0&&(vt=vt[mt]),vt)if(N>=0&&N<=E.width-B&&z>=0&&z<=E.height-k){St.bindFramebuffer(R.FRAMEBUFFER,vt);const Tt=E.textures[lt],Lt=Tt.format,At=Tt.type;if(!le.textureFormatReadable(Lt))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(!le.textureTypeReadable(At))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");const Vt=R.createBuffer();R.bindBuffer(R.PIXEL_PACK_BUFFER,Vt),R.bufferData(R.PIXEL_PACK_BUFFER,rt.byteLength,R.STREAM_READ),E.textures.length>1&&R.readBuffer(R.COLOR_ATTACHMENT0+lt),R.readPixels(N,z,B,k,tt.convert(Lt),tt.convert(At),0);const re=O!==null?v.get(O).__webglFramebuffer:null;St.bindFramebuffer(R.FRAMEBUFFER,re);const ye=R.fenceSync(R.SYNC_GPU_COMMANDS_COMPLETE,0);return R.flush(),await uf(R,ye,4),R.bindBuffer(R.PIXEL_PACK_BUFFER,Vt),R.getBufferSubData(R.PIXEL_PACK_BUFFER,0,rt),R.deleteBuffer(Vt),R.deleteSync(ye),rt}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(E,N=null,z=0){const B=Math.pow(2,-z),k=Math.floor(E.image.width*B),rt=Math.floor(E.image.height*B),mt=N!==null?N.x:0,lt=N!==null?N.y:0;U.setTexture2D(E,0),R.copyTexSubImage2D(R.TEXTURE_2D,z,0,0,mt,lt,k,rt),St.unbindTexture()};const Rd=R.createFramebuffer(),Pd=R.createFramebuffer();this.copyTextureToTexture=function(E,N,z=null,B=null,k=0,rt=null){rt===null&&(k!==0?(xr("WebGLRenderer: copyTextureToTexture function signature has changed to support src and dst mipmap levels."),rt=k,k=0):rt=0);let mt,lt,vt,Tt,Lt,At,Vt,re,ye;const Me=E.isCompressedTexture?E.mipmaps[rt]:E.image;if(z!==null)mt=z.max.x-z.min.x,lt=z.max.y-z.min.y,vt=z.isBox3?z.max.z-z.min.z:1,Tt=z.min.x,Lt=z.min.y,At=z.isBox3?z.min.z:0;else{const on=Math.pow(2,-k);mt=Math.floor(Me.width*on),lt=Math.floor(Me.height*on),E.isDataArrayTexture?vt=Me.depth:E.isData3DTexture?vt=Math.floor(Me.depth*on):vt=1,Tt=0,Lt=0,At=0}B!==null?(Vt=B.x,re=B.y,ye=B.z):(Vt=0,re=0,ye=0);const oe=tt.convert(N.format),Ct=tt.convert(N.type);let ie;N.isData3DTexture?(U.setTexture3D(N,0),ie=R.TEXTURE_3D):N.isDataArrayTexture||N.isCompressedArrayTexture?(U.setTexture2DArray(N,0),ie=R.TEXTURE_2D_ARRAY):(U.setTexture2D(N,0),ie=R.TEXTURE_2D),R.pixelStorei(R.UNPACK_FLIP_Y_WEBGL,N.flipY),R.pixelStorei(R.UNPACK_PREMULTIPLY_ALPHA_WEBGL,N.premultiplyAlpha),R.pixelStorei(R.UNPACK_ALIGNMENT,N.unpackAlignment);const Kt=R.getParameter(R.UNPACK_ROW_LENGTH),Qe=R.getParameter(R.UNPACK_IMAGE_HEIGHT),qi=R.getParameter(R.UNPACK_SKIP_PIXELS),tn=R.getParameter(R.UNPACK_SKIP_ROWS),Us=R.getParameter(R.UNPACK_SKIP_IMAGES);R.pixelStorei(R.UNPACK_ROW_LENGTH,Me.width),R.pixelStorei(R.UNPACK_IMAGE_HEIGHT,Me.height),R.pixelStorei(R.UNPACK_SKIP_PIXELS,Tt),R.pixelStorei(R.UNPACK_SKIP_ROWS,Lt),R.pixelStorei(R.UNPACK_SKIP_IMAGES,At);const he=E.isDataArrayTexture||E.isData3DTexture,Ye=N.isDataArrayTexture||N.isData3DTexture;if(E.isDepthTexture){const on=v.get(E),Ve=v.get(N),je=v.get(on.__renderTarget),$a=v.get(Ve.__renderTarget);St.bindFramebuffer(R.READ_FRAMEBUFFER,je.__webglFramebuffer),St.bindFramebuffer(R.DRAW_FRAMEBUFFER,$a.__webglFramebuffer);for(let Mi=0;Mi<vt;Mi++)he&&(R.framebufferTextureLayer(R.READ_FRAMEBUFFER,R.COLOR_ATTACHMENT0,v.get(E).__webglTexture,k,At+Mi),R.framebufferTextureLayer(R.DRAW_FRAMEBUFFER,R.COLOR_ATTACHMENT0,v.get(N).__webglTexture,rt,ye+Mi)),R.blitFramebuffer(Tt,Lt,mt,lt,Vt,re,mt,lt,R.DEPTH_BUFFER_BIT,R.NEAREST);St.bindFramebuffer(R.READ_FRAMEBUFFER,null),St.bindFramebuffer(R.DRAW_FRAMEBUFFER,null)}else if(k!==0||E.isRenderTargetTexture||v.has(E)){const on=v.get(E),Ve=v.get(N);St.bindFramebuffer(R.READ_FRAMEBUFFER,Rd),St.bindFramebuffer(R.DRAW_FRAMEBUFFER,Pd);for(let je=0;je<vt;je++)he?R.framebufferTextureLayer(R.READ_FRAMEBUFFER,R.COLOR_ATTACHMENT0,on.__webglTexture,k,At+je):R.framebufferTexture2D(R.READ_FRAMEBUFFER,R.COLOR_ATTACHMENT0,R.TEXTURE_2D,on.__webglTexture,k),Ye?R.framebufferTextureLayer(R.DRAW_FRAMEBUFFER,R.COLOR_ATTACHMENT0,Ve.__webglTexture,rt,ye+je):R.framebufferTexture2D(R.DRAW_FRAMEBUFFER,R.COLOR_ATTACHMENT0,R.TEXTURE_2D,Ve.__webglTexture,rt),k!==0?R.blitFramebuffer(Tt,Lt,mt,lt,Vt,re,mt,lt,R.COLOR_BUFFER_BIT,R.NEAREST):Ye?R.copyTexSubImage3D(ie,rt,Vt,re,ye+je,Tt,Lt,mt,lt):R.copyTexSubImage2D(ie,rt,Vt,re,Tt,Lt,mt,lt);St.bindFramebuffer(R.READ_FRAMEBUFFER,null),St.bindFramebuffer(R.DRAW_FRAMEBUFFER,null)}else Ye?E.isDataTexture||E.isData3DTexture?R.texSubImage3D(ie,rt,Vt,re,ye,mt,lt,vt,oe,Ct,Me.data):N.isCompressedArrayTexture?R.compressedTexSubImage3D(ie,rt,Vt,re,ye,mt,lt,vt,oe,Me.data):R.texSubImage3D(ie,rt,Vt,re,ye,mt,lt,vt,oe,Ct,Me):E.isDataTexture?R.texSubImage2D(R.TEXTURE_2D,rt,Vt,re,mt,lt,oe,Ct,Me.data):E.isCompressedTexture?R.compressedTexSubImage2D(R.TEXTURE_2D,rt,Vt,re,Me.width,Me.height,oe,Me.data):R.texSubImage2D(R.TEXTURE_2D,rt,Vt,re,mt,lt,oe,Ct,Me);R.pixelStorei(R.UNPACK_ROW_LENGTH,Kt),R.pixelStorei(R.UNPACK_IMAGE_HEIGHT,Qe),R.pixelStorei(R.UNPACK_SKIP_PIXELS,qi),R.pixelStorei(R.UNPACK_SKIP_ROWS,tn),R.pixelStorei(R.UNPACK_SKIP_IMAGES,Us),rt===0&&N.generateMipmaps&&R.generateMipmap(ie),St.unbindTexture()},this.initRenderTarget=function(E){v.get(E).__webglFramebuffer===void 0&&U.setupRenderTarget(E)},this.initTexture=function(E){E.isCubeTexture?U.setTextureCube(E,0):E.isData3DTexture?U.setTexture3D(E,0):E.isDataArrayTexture||E.isCompressedArrayTexture?U.setTexture2DArray(E,0):U.setTexture2D(E,0),St.unbindTexture()},this.resetState=function(){L=0,F=0,O=null,St.reset(),pt.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return Un}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(t){this._outputColorSpace=t;const e=this.getContext();e.drawingBufferColorSpace=jt._getDrawingBufferColorSpace(t),e.unpackColorSpace=jt._getUnpackColorSpace()}}function Gv(s,t=!1){const e=s[0].index!==null,n=new Set(Object.keys(s[0].attributes)),i=new Set(Object.keys(s[0].morphAttributes)),r={},a={},o=s[0].morphTargetsRelative,l=new _e;let c=0;for(let h=0;h<s.length;++h){const u=s[h];let d=0;if(e!==(u.index!==null))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". All geometries must have compatible attributes; make sure index attribute exists among all geometries, or in none of them."),null;for(const f in u.attributes){if(!n.has(f))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+'. All geometries must have compatible attributes; make sure "'+f+'" attribute exists among all geometries, or in none of them.'),null;r[f]===void 0&&(r[f]=[]),r[f].push(u.attributes[f]),d++}if(d!==n.size)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". Make sure all geometries have the same number of attributes."),null;if(o!==u.morphTargetsRelative)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". .morphTargetsRelative must be consistent throughout all geometries."),null;for(const f in u.morphAttributes){if(!i.has(f))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+".  .morphAttributes must be consistent throughout all geometries."),null;a[f]===void 0&&(a[f]=[]),a[f].push(u.morphAttributes[f])}if(t){let f;if(e)f=u.index.count;else if(u.attributes.position!==void 0)f=u.attributes.position.count;else return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". The geometry must have either an index or a position attribute"),null;l.addGroup(c,f,h),c+=f}}if(e){let h=0;const u=[];for(let d=0;d<s.length;++d){const f=s[d].index;for(let p=0;p<f.count;++p)u.push(f.getX(p)+h);h+=s[d].attributes.position.count}l.setIndex(u)}for(const h in r){const u=$h(r[h]);if(!u)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+h+" attribute."),null;l.setAttribute(h,u)}for(const h in a){const u=a[h][0].length;if(u===0)break;l.morphAttributes=l.morphAttributes||{},l.morphAttributes[h]=[];for(let d=0;d<u;++d){const f=[];for(let x=0;x<a[h].length;++x)f.push(a[h][x][d]);const p=$h(f);if(!p)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+h+" morphAttribute."),null;l.morphAttributes[h].push(p)}}return l}function $h(s){let t,e,n,i=-1,r=0;for(let c=0;c<s.length;++c){const h=s[c];if(t===void 0&&(t=h.array.constructor),t!==h.array.constructor)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.array must be of consistent array types across matching attributes."),null;if(e===void 0&&(e=h.itemSize),e!==h.itemSize)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.itemSize must be consistent across matching attributes."),null;if(n===void 0&&(n=h.normalized),n!==h.normalized)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.normalized must be consistent across matching attributes."),null;if(i===-1&&(i=h.gpuType),i!==h.gpuType)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.gpuType must be consistent across matching attributes."),null;r+=h.count*e}const a=new t(r),o=new Ge(a,e,n);let l=0;for(let c=0;c<s.length;++c){const h=s[c];if(h.isInterleavedBufferAttribute){const u=l/e;for(let d=0,f=h.count;d<f;d++)for(let p=0;p<e;p++){const x=h.getComponent(d,p);o.setComponent(d+u,p,x)}}else a.set(h.array,l);l+=h.count*e}return i!==void 0&&(o.gpuType=i),o}const tr=Math.PI*2,ls=256,Kh=2200,cs=1100,Io=32,Do=["grunt","shooter","brute","boss"],hs={physical:new ct("#ffe3a2"),fire:new ct("#ff7a47"),ice:new ct("#79efff"),poison:new ct("#a5ef59"),electric:new ct("#a2a4ff"),enemy:new ct("#ff6d9d")},Uo=new ct("#b35046"),Zh=new ct("#a29e82"),Ws=new ct("#a92e3c"),Jh=new ct("#ecfff3"),Xs=new ct("#e95c50"),ca=new ct("#9cdeff"),us=new ct("#ffd274"),Qh=new ct("#b38543"),Vv=new ct("#ad4c35"),ha=new ct("#79858a"),ua=new ct("#9d9e89"),tu=new ct("#332628"),eu=new ct("#81f7c7"),No=new ct("#7bccff"),Fo=new ct("#9fa9ff"),da=new ct("#ff9c5e"),wa={pistol:{length:.48,width:.1,muzzle:.32,flash:1,recoil:.17,settle:8.8,handX:.39,handY:1.15,handZ:.47,casing:Qh},shotgun:{length:.96,width:.136,muzzle:.65,flash:3,recoil:.44,settle:5.6,handX:.26,handY:1.2,handZ:.47,casing:Vv},machineGun:{length:.89,width:.12,muzzle:.28,flash:1,recoil:.13,settle:11,handX:.22,handY:1.18,handZ:.4,casing:Qh},rocket:{length:1.19,width:.21,muzzle:.68,flash:2,recoil:.3,settle:4.1,handX:.43,handY:1.38,handZ:.19,casing:null}},Hv=typeof matchMedia<"u"&&matchMedia("(pointer: coarse)").matches;function Te(s,t=.1,e=.75){return new fe({color:s,metalness:t,roughness:e})}function Ar(s){return new Cn({color:s})}const Ee=new An(1,1,1),ge=new pc(.7,0),gi=new Cs(.7,0),En=new wr(.7),Ke=new Mr(.42,.55,1,7),Wv=new Tr(.5,12,8),te=Ar(16777215),nu=[Te(8419178,.06,.91),Te(4933957,.35,.8),Te(10921893,.22,.83),Te(12562603,.34,.8)],iu=new Cn({color:132616,transparent:!0,opacity:.45,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-1}),Pi=new Cn({color:16777215,transparent:!0,opacity:.28,depthWrite:!1,blending:Ra,side:Ze}),Xv=new Cn({color:16777215,transparent:!0,opacity:.31,depthWrite:!1});function dt(s,t,e,n,i,r=0){const a=new qt(t,e);return a.position.set(...n),a.scale.set(...i),a.rotation.z=r,a.castShadow=!0,s.add(a),a}function su(s){const t=new $u;for(let e=0;e<s.length;e++){const[n,i]=s[e];e===0?t.moveTo(n,i):t.lineTo(n,i)}return t.closePath(),new vc(t)}function In(s,t,e=tr,n=0){return new xc(s,t,48,1,n,e).rotateX(-Math.PI/2)}function de(s,t,e){const n=new Ri(s,t,e);return n.count=0,n.frustumCulled=!1,n.instanceMatrix.setUsage(Zs),n}function ko(s){const t=s.map(n=>(n.updateMatrix(),(n.geometry.index?n.geometry.toNonIndexed():n.geometry.clone()).applyMatrix4(n.matrix))),e=Gv(t);for(const n of t)n.dispose();if(!e)throw new Error("Failed to assemble actor geometry");return e}function ru(s,t){const e=new Se,n=s==="brute"||s==="boss",i=s==="grunt",r=n?1.22:.83,a=[dt(e,ge,te,[0,.93,0],[.85*r,.94,.57*r]),dt(e,n?gi:ge,te,[0,1.54,.04],[i?.52:.47,.63,.52]),dt(e,Ke,te,[-.27*r,.38,0],[.32*r,.73,.33],-.17),dt(e,Ke,te,[.27*r,.37,.03],[.32*r,.73,.33],.2),dt(e,gi,te,[-.53*r,1.09,0],[.45*r,.42,.47],.2),dt(e,gi,te,[.53*r,1.09,0],[.45*r,.42,.47],-.2),dt(e,Ke,te,[-.55*r,.8,.15],[.27*r,.58,.29],-.3),dt(e,Ke,te,[.55*r,.82,.23],[.29*r,.59,.3],.36)];if(n&&(a.push(dt(e,En,te,[-.73*r,1.28,.02],[.25,.58,.44],.6)),a.push(dt(e,En,te,[.73*r,1.28,.02],[.25,.58,.44],-.6))),s==="shooter"&&a.push(dt(e,Ee,te,[.42,.94,.5],[.17,.17,.64])),t==="arm")a.splice(7,1),a.splice(5,1),s==="shooter"&&a.pop();else if(t==="leg")a.splice(3,1);else if(t==="head"){const c=a[1];c.scale.x*=.53,c.position.x-=.12}const o=[dt(e,ge,te,[0,1.5,.29],[.34,.42,.11]),dt(e,ge,te,[0,.77,-.13],[.81*r,.92,.33]),dt(e,ge,te,[-.25*r,.105,.13],[.25*r,.22,.51]),dt(e,ge,te,[.25*r,.105,.13],[.25*r,.22,.51])],l=[dt(e,Ee,te,[0,1.61,.35],[i?.18:.24,.045,.04]),dt(e,En,te,[0,1.08,.383*r],[.11,.19,.06])];return[ko(a),ko(o),ko(l)]}function qv(){const s=new Se,t=new Se;s.add(t);const e=Te(3688510,.21,.72),n=Te(1515296,.25,.78),i=Te(7826256,.22,.6),r=Te(11975602,.78,.29),a=Te(9461322,.06,.76),o=Te(2303269,.06,.91),l=Ar(9043942),c=Te(3425085,.04,.98);c.side=Ze,dt(t,ge,n,[0,.96,0],[.53,.63,.45]),dt(t,ge,e,[0,1.19,.02],[.7,.61,.5]),dt(t,ge,n,[0,.8,.014],[.7,.24,.5]),dt(t,Ee,i,[0,.9,.27],[.41,.058,.08],.18),dt(t,Ee,l,[-.13,1.26,.32],[.073,.024,.024]),dt(t,Wv,a,[0,1.62,.035],[.43,.49,.42]),dt(t,ge,o,[0,1.72,-.015],[.52,.39,.48]),dt(t,ge,o,[0,1.65,-.23],[.28,.28,.29]),dt(t,Ke,o,[.04,1.48,-.27],[.14,.39,.15],.17),dt(t,Ee,n,[0,1.59,.223],[.36,.11,.08]),dt(t,Ee,l,[.006,1.616,.273],[.29,.033,.022],-.025);const h=dt(t,su([[-.41,.03],[-.29,-.81],[-.06,-.76],[.09,-.87],[.36,-.74],[.28,.05]]),c,[0,1.37,-.25],[1,1,1],.05);h.rotation.x=.3;const u=[dt(t,gi,Te(5774120),[-.19,1.2,.28],[.09,.043,.013],.31),dt(t,gi,Te(5774120),[.15,1.02,.23],[.11,.073,.012],-.2),dt(t,gi,Te(5774120),[.222,1.27,.25],[.054,.066,.012],-.62)];for(const S of u)S.visible=!1;const d=[-1,1].map(S=>{const y=new Se;return y.position.set(S*.38,1.32,.015),dt(y,ge,e,[0,0,0],[.29,.3,.4]),dt(y,Ke,n,[S*.05,-.15,.055],[.17,.38,.21],S*.28),dt(y,ge,e,[S*.085,-.34,.15],[.2,.28,.2],S*.28),dt(y,ge,n,[S*.09,-.48,.21],[.13,.18,.14]),t.add(y),y}),f=[-1,1].map(S=>{const y=new Se;return y.position.set(S*.185,.82,0),dt(y,Ke,n,[0,-.16,0],[.23,.41,.23],S*.08),dt(y,ge,e,[.015,-.35,.05],[.25,.21,.26]),dt(y,Ke,n,[.024,-.55,.03],[.19,.37,.25]),dt(y,ge,e,[.024,-.68,.105],[.2,.2,.37]),s.add(y),y}),p=new Se;p.position.set(.47,.84,.24),t.add(p);const x=new Se;x.rotation.set(Math.PI*.54,0,-.31),dt(x,Ee,Yv(),[0,.08,0],[.087,.32,.065]),dt(x,Ke,i,[0,.25,0],[.23,.046,.14]);const g=su([[-.037,.28],[-.036,1.17],[-.012,1.36],[.046,1.29],[.055,.28]]),m=r.clone();m.side=Ze,dt(x,g,m,[0,0,0],[1,1,1]),dt(x,Ee,jv(),[.035,.73,.008],[.018,.9,.017]),p.add(x);const M=new Map;for(const S of["pistol","shotgun","machineGun","rocket"]){const y=new Se,{length:w,width:T}=wa[S],C=new Se;y.add(C),dt(y,ge,n,[0,-.04,.05],[.13,.4,.19],.15),dt(y,Ee,e,[0,.08,w*.28],[T*1.29,T*1.55,w*.65]);const D=dt(S==="pistol"?C:y,Ke,r,[0,.088,w*.73],[T,w*.63,T]);D.rotation.x=Math.PI/2;const _=new Se;if(y.add(_),S==="pistol")dt(C,Ee,n,[0,.15,w*.27],[.125,.12,w*.7]),dt(_,Ee,r,[0,-.19,.025],[.086,.07,.12]);else if(S==="shotgun"){const b=dt(y,Ke,n,[0,.009,w*.69],[T*.7,w*.58,T*.7]);b.rotation.x=Math.PI/2,dt(C,Ee,i,[0,.016,w*.62],[T*1.65,.105,.24]),dt(y,ge,i,[0,.034,-.14],[.14,.14,.3]),dt(_,Ee,r,[0,-.07,.19],[.09,.02,.13])}else if(S==="machineGun")dt(y,Ee,r,[0,.195,.29],[.106,.032,.36]),dt(y,ge,n,[0,.07,-.14],[.16,.16,.36]),dt(_,Ee,n,[0,-.12,.18],[.16,.26,.14],.13),dt(C,Ee,r,[.105,.132,.24],[.06,.044,.11]);else{for(const L of[.13,.44,.82]){const F=dt(y,Ke,n,[0,.085,L],[.29,.078,.29]);F.rotation.x=Math.PI/2}const b=dt(_,En,l,[0,.1,-.16],[.16,.16,.31]);b.rotation.x=Math.PI/2,dt(C,Ee,i,[0,.27,.33],[.14,.06,.25])}dt(y,Ee,l,[0,.177,w*.18],[.049,.04,.084]),y.visible=!1,p.add(y),M.set(S,{model:y,action:C,magazine:_})}return{hero:s,trunk:t,shoulders:d,legs:f,cloak:h,weapon:p,sword:x,guns:M,stains:u}}function Yv(){return Te(2370602,.27,.6)}function jv(){return new Cn({color:13756379})}function $v(){const s=new Se,t=Te(10263426,.02,.95),e=Te(12827027,.02,.92),n=Te(4671294,.03,.94),i=Ar(13172707);dt(s,ge,t,[0,.26,0],[.41,.33,.68]),dt(s,ge,e,[0,.4,.3],[.31,.27,.34]),dt(s,En,n,[0,.36,.49],[.18,.15,.24]);for(const o of[-1,1]){dt(s,En,n,[o*.105,.57,.3],[.115,.24,.11],o*-.26),dt(s,Ee,i,[o*.09,.43,.455],[.049,.028,.016]);for(const l of[-1,1])dt(s,Ke,n,[o*.12,.13,l*.21],[.082,.25,.082],l*.14)}const r=dt(s,ge,e,[-.04,.29,-.48],[.2,.21,.5],.17),a=dt(s,In(.52,.59),Pi,[0,.11,0],[1,1,1]);return s.visible=!1,{pet:s,tail:r,aura:a}}class Kv{effects={blood:1,density:Hv?.63:1};root=new Se;hero=qv();companion=$v();heroShadow=new qt(new _s(.65,24).rotateX(-Math.PI/2),iu);reticle=new Se;aimTip=new qt(In(.1,.13),Ar(10548445));guard=new qt(In(.69,.83),Pi.clone());enemyBatches=Do.map((t,e)=>{const[n,i,r]=ru(t);return[de(n,nu[e],ls+Io),de(i,Te(2631205),ls),de(r,te,ls)]});damagedBodies=["grunt","shooter"].map((t,e)=>{const n=i=>{const[r,a,o]=ru(t,i);return a.dispose(),o.dispose(),de(r,nu[e],Io)};return{head:n("head"),arm:n("arm"),leg:n("leg")}});shadows=de(new _s(1,16).rotateX(-Math.PI/2),iu,ls);telegraphs=de(In(.92,1),te,ls);tellLines=de(Ee,te,ls);shots=de(new Tr(1,7,4),te,Kh);bolts=de(new Tr(1,7,4),te,Kh);loot=de(En,te,500);sparks=de(gi,te,cs);splatter=de(En,te,cs);debris=de(ge,Te(10189686),cs);stains=de(new _s(1,7).rotateX(-Math.PI/2),te,cs);rings=de(In(.86,1),Pi,cs);cases=de(Ke,Te(16777215,.58,.51),160);flares=de(En,Pi,160);smoke=de(gi,Xv,160);slashes=de(In(.79,1,Math.PI*.88,Math.PI*.05),Pi,80);auras=de(In(.965,1),Pi,48);streams=de(Ee,Pi,240);impacts=de(En,te,170);objectives=de(In(.87,1),te,50);objectiveTicks=de(In(.98,1.035,tr/32),te,120);objectiveCores=de(En,te,50);batches=[...this.enemyBatches.flat(),...this.damagedBodies.flatMap(t=>Object.values(t)),this.shadows,this.telegraphs,this.tellLines,this.shots,this.bolts,this.loot,this.sparks,this.splatter,this.debris,this.stains,this.rings,this.cases,this.flares,this.smoke,this.slashes,this.auras,this.streams,this.impacts,this.objectives,this.objectiveTicks,this.objectiveCores];fx=Array.from({length:cs},()=>({active:!1,type:"spark",x:0,y:0,z:0,dx:0,dy:0,dz:0,life:0,duration:1,scale:1,rotation:0,color:new ct,blood:!1}));marks=Array.from({length:170},()=>({enemy:0,generation:0,angle:0,height:0,scale:0,life:0,blood:!1}));fallen=Array.from({length:Io},()=>({kind:0,life:0,x:0,y:0,z:0,vx:0,vy:0,heading:0,size:1,blood:!1,missing:null,scarX:0,scarY:0,scars:0}));nextFallen=0;lineDirection=new P;nextMark=0;tickBudget=0;matrix=new Jt;modelPosition=new P;modelScale=new P;modelRotation=new Oi;leanRotation=new Oi;right=new P(1,0,0);up=new P(0,1,0);color=new ct;enemyTints=[new ct("#f5a888"),new ct("#ff7b99"),new ct("#ffb07a"),new ct("#fde38c")];nextFx=0;seen;seenTick=-1;strike=0;recoil=0;reloadDuration=1;hitTilt=0;dash=0;yaw=0;gait=0;previousX=0;previousY=0;facingRight=!1;bloodSpots=0;lastWeapon="katana";constructor(t){this.root.add(this.hero.hero,this.companion.pet,this.heroShadow,this.reticle,this.guard,...this.batches),this.reticle.add(this.aimTip);for(let e=0;e<4;e++){const n=new qt(In(.15,.17,Math.PI*.14,e*Math.PI/2),Ar(10548445));this.reticle.add(n)}this.guard.position.y=.09,this.guard.visible=!1,this.sparks.renderOrder=2,this.rings.renderOrder=1,this.flares.renderOrder=2,this.streams.renderOrder=2,this.telegraphs.renderOrder=2,this.stains.renderOrder=1,this.shots.renderOrder=3,this.bolts.renderOrder=3,this.heroShadow.position.y=.018,t.add(this.root)}clear(){this.seen=void 0,this.seenTick=-1,this.strike=0,this.recoil=0,this.hitTilt=0,this.dash=0,this.bloodSpots=0;for(const t of this.hero.stains)t.visible=!1;for(const t of this.batches)t.count=0;for(const t of this.fx)t.active=!1;for(const t of this.marks)t.life=0;for(const t of this.fallen)t.life=0;this.hero.hero.visible=!1,this.companion.pet.visible=!1,this.heroShadow.visible=!1,this.guard.visible=!1,this.reticle.visible=!1}dispose(){this.clear(),this.root.removeFromParent();for(const t of this.batches)t.dispose()}draw(t,e,n,i,r,a,o,l,c,h=0){t.count!==t.instanceMatrix.count&&(this.modelPosition.set(e,i,n),this.modelScale.set(r,a,o),this.modelRotation.setFromAxisAngle(this.up,l),h&&this.modelRotation.multiply(this.leanRotation.setFromAxisAngle(this.right,h)),this.matrix.compose(this.modelPosition,this.modelRotation,this.modelScale),t.setMatrixAt(t.count,this.matrix),c&&t.setColorAt(t.count,c),t.count++)}drawLine(t,e,n,i,r,a,o,l){if(this.streams.count===this.streams.instanceMatrix.count)return;this.lineDirection.set(i-t,a-n,r-e);const c=this.lineDirection.length();c<.003||(this.modelPosition.set((t+i)*.5,(n+a)*.5,(e+r)*.5),this.modelScale.set(o,c,o),this.modelRotation.setFromUnitVectors(this.up,this.lineDirection.multiplyScalar(1/c)),this.matrix.compose(this.modelPosition,this.modelRotation,this.modelScale),this.streams.setMatrixAt(this.streams.count,this.matrix),this.streams.setColorAt(this.streams.count,l),this.streams.count++)}poolFx(t,e,n,i,r,a,o,l,c,h,u=!1,d=Math.random()*tr){const f=this.fx[this.nextFx];this.nextFx=(this.nextFx+1)%this.fx.length,f.active=!0,f.type=t,f.x=e,f.y=n,f.z=i,f.dx=r,f.dy=a,f.dz=o,f.scale=c,f.life=l,f.duration=l,f.color.copy(h),f.rotation=d,f.blood=u}burst(t,e,n,i,r=!1,a=tr,o=t.x,l=t.y,c=t.z){const h=Math.min(this.tickBudget,Math.max(1,Math.round(e*this.effects.density)));this.tickBudget-=h;const u=Math.atan2(t.dy,t.dx);for(let d=0;d<h;d++){const f=u+(Math.random()-.5)*a,p=i*(.27+Math.random()*.73);this.poolFx("spark",o,l,Math.max(c,.18),Math.cos(f)*p,Math.sin(f)*p,p*(.33+Math.random()*.78),r?.39+Math.random()*.62:.15+Math.random()*.24,r?.034+Math.random()*.11:.027+Math.random()*.073,n,r)}}fire(t,e){const n=wa[e];this.recoil=Math.min(1,Math.max(this.recoil*.65,.76)+.1);const i=Math.atan2(t.dx,t.dy),r=n.handZ+n.length,a=t.x+t.dx*r+t.dy*n.handX,o=t.y+t.dy*r-t.dx*n.handX,l=n.handY+.1;for(let c=0;c<n.flash;c++){const h=i+(c-(n.flash-1)/2)*.26;this.poolFx("flare",a,o,l,0,0,e==="rocket"?2:1,.105,n.muzzle,c===0?us:hs[t.element],!1,h)}if(n.casing){const c=n.handX+.11;this.poolFx("case",t.x+t.dy*c,t.y-t.dx*c,l,t.dy*2.8-t.dx*1.4,-t.dx*2.8-t.dy*1.4,2.4,2,e==="shotgun"?.13:.083,n.casing)}(e!=="machineGun"||this.seenTick%3===0)&&this.poolFx("smoke",a,o,l,-t.dx*.24,-t.dy*.24,.75,.48,e==="rocket"?.47:e==="shotgun"?.28:.13,ha),e==="rocket"&&this.poolFx("smoke",t.x-t.dx*.45,t.y-t.dy*.45,l,-t.dx*4.1,-t.dy*4.1,.85,.75,.53,ha)}defeat(t,e,n,i){if(!t.enemyKind)return;const r=this.fallen[this.nextFallen];this.nextFallen=(this.nextFallen+1)%this.fallen.length;const a=i?6.1:t.weapon==="katana"?3.9:2.45,o=t.targetId===void 0?void 0:e.enemies[t.targetId];r.kind=Do.indexOf(t.enemyKind),r.life=2.9,r.x=r.scarX=t.x,r.y=r.scarY=t.y,r.z=Math.max(0,t.z-.7),r.vx=t.dx*a,r.vy=t.dy*a,r.heading=Math.atan2(t.dx,t.dy),r.size=o?Math.max(.67,o.radius*(r.kind===3?1.78:1.91)):.7,r.blood=n;const l=Math.hypot(t.x-e.player.x,t.y-e.player.y);r.missing=n&&!t.powerId&&t.zone!=="core"&&(t.weapon==="shotgun"&&l<5||t.weapon==="katana"&&t.zone==="head")?t.zone:null,r.scars=0}impact(t,e){const n=t.type==="kill",i=t.enemyKind==="grunt"||t.enemyKind==="shooter",r=!t.powerId&&t.weapon!=="katana"&&t.weapon!=="enemy",a=t.powerId==="meteor"||!t.powerId&&(t.weapon==="rocket"||t.weapon==="shotgun");if(n&&this.defeat(t,e,i,a),!n){const c=t.targetId===void 0?void 0:e.enemies[t.targetId];if(c?.active&&c.generation===t.targetGeneration){const h=this.marks[this.nextMark];this.nextMark=(this.nextMark+1)%this.marks.length,h.enemy=c.id,h.generation=c.generation;const u=Math.atan2(e.player.x-c.x,e.player.y-c.y),d=Math.atan2(t.x-c.x,t.y-c.y);h.angle=d-u,h.height=Math.min(1.48,Math.max(.39,t.z-c.z)),h.scale=r?.07:.11,h.life=r?3.2:2,h.blood=i}}if(t.element!=="physical"?this.burst(t,n?7:4,hs[t.element],a?6:3.6,!1,2.5):i?this.burst(t,r?2:3,us,2.6,!1,1.6):(this.burst(t,n?8:5,ua,5,!1,2.35),n||this.poolFx("smoke",t.x,t.y,t.z,0,0,.27,.29,.2,ha)),t.exitX!==void 0&&t.exitY!==void 0&&t.exitZ!==void 0&&(i&&this.effects.blood>0?this.burst(t,9*this.effects.blood,Ws,6.5,!0,.9,t.exitX,t.exitY,t.exitZ):this.burst(t,3,ua,3,!1,1.15,t.exitX,t.exitY,t.exitZ)),!i||this.effects.blood<=0)return;const o=(n?a?26:17:a?7:5)*this.effects.blood;if(this.burst(t,o,Ws,a?6.7:4.2,!0,a?2.3:1.65),!n)return;const l=Math.atan2(t.dx,t.dy);if(this.poolFx("stain",t.x,t.y,.031,0,0,0,12,.42,Ws,!0,l),a||!t.powerId&&t.weapon==="katana"){const c=t.zone==="head"?Zh:Uo;this.poolFx("debris",t.x,t.y,t.z,t.dx*4.5,t.dy*4.5,3.2,5,.26,c,!0)}Math.hypot(t.x-e.player.x,t.y-e.player.y)<1.9&&(this.bloodSpots=Math.min(this.hero.stains.length,this.bloodSpots+1))}power(t){const e=Math.max(.8,t.power);switch(t.powerId){case"aura":this.poolFx("aura",t.x,t.y,.16,0,0,0,.68,e,eu),this.burst(t,10,eu,e);break;case"meteor":if(t.powerPhase==="cast"){this.poolFx("meteor",t.x,t.y,.15,0,0,0,.31,e,da),this.poolFx("aura",t.x,t.y,.09,0,0,0,.39,e,da);break}this.poolFx("ring",t.x,t.y,.23,0,0,0,.49,e,da),this.poolFx("stain",t.x,t.y,.034,0,0,0,7,e*.55,tu),this.poolFx("debris",t.x,t.y,.35,.8,.52,4.2,1.4,e*.16,ua),this.poolFx("smoke",t.x,t.y,.52,0,0,1.1,.82,e*.5,ha),this.burst(t,25,da,7.6);break;case"waterfall":this.poolFx("waterfall",t.x,t.y,.21,t.dx,t.dy,0,.56,e,No),this.poolFx("ring",t.x,t.y,.18,0,0,0,.56,e,No),this.burst(t,16,No,5.7,!1,1.9);break;case"shock":case"lightning":this.poolFx("lightning",t.x,t.y,.12,t.dx,t.dy,0,.27,e,Fo),this.poolFx("ring",t.x,t.y,.11,0,0,0,.35,e,Fo),this.burst(t,10,Fo,5.8);break}}consume(t){if(!(this.seen===t&&this.seenTick===t.tick)){this.seen=t,this.seenTick=t.tick,this.tickBudget=Math.round(69*this.effects.density);for(const e of t.events)switch(e.type){case"attack":{if(e.weapon==="enemy")break;if(this.strike=1,this.facingRight=!this.facingRight,e.weapon!=="katana")this.fire(e,e.weapon);else{const n=Math.atan2(e.dx,e.dy);this.poolFx("slash",e.x,e.y,.62,0,0,this.facingRight?1:-1,.24,e.power>1?2.8:2.03,e.element==="physical"?Jh:hs[e.element],!1,n)}break}case"hit":case"kill":this.impact(e,t);break;case"power":this.power(e);break;case"reload":this.reloadDuration=e.power;break;case"parry":case"special":case"explosion":case"objective":{const n=e.type==="explosion"?Xs:e.type==="parry"?ca:us;this.burst(e,e.type==="explosion"?23:12,n,7),this.poolFx("ring",e.x,e.y,.11,0,0,0,.42,e.type==="explosion"?4.6:2.8,n);break}case"dash":{this.dash=1,this.burst(e,11,ca,2.2);break}case"hurt":this.hitTilt=1,this.burst(e,9,Xs,4);break}}}idle(t,e,n){this.hero.hero.visible=!0,this.companion.pet.visible=!1,this.heroShadow.visible=!0,this.reticle.visible=!1,this.guard.visible=!1,this.hero.hero.position.set(t,0,e),this.hero.hero.rotation.y=Math.PI*.15,this.heroShadow.position.set(t,.018,e),this.hero.trunk.rotation.set(.02,0,.04+Math.sin(n*1.8)*.025),this.hero.cloak.rotation.x=.27+Math.sin(n*2.6)*.09,this.hero.weapon.position.set(.47,.84,.24),this.hero.weapon.rotation.set(Math.PI*.12,-.07,.19),this.hero.shoulders[1].rotation.set(-.2,0,.17),this.setWeapon("katana")}setWeapon(t){if(t!==this.lastWeapon){this.lastWeapon=t,this.hero.sword.visible=t==="katana";for(const[e,n]of this.hero.guns)n.model.visible=e===t}}animateHero(t,e){const n=t.player,i=Math.min(1,Math.hypot(n.x-this.previousX,n.y-this.previousY)/(Math.max(.012,e)*4));this.previousX=n.x,this.previousY=n.y;const r=n.weapon,a=r==="katana",o=a?void 0:wa[r];this.strike=Math.max(0,this.strike-e*(a?3.8:9)),this.recoil*=Math.exp(-e*(o?.settle??9)),this.hitTilt*=Math.exp(-e*10),this.dash=Math.max(0,this.dash-e*5),this.gait+=e*(2+11*i);const l=Math.atan2(n.aimX,n.aimY),c=Math.atan2(Math.sin(l-this.yaw),Math.cos(l-this.yaw));this.yaw+=c*Math.min(1,e*25),this.hero.hero.visible=!0,this.heroShadow.visible=!0,this.hero.hero.position.set(n.x,n.z,n.y),this.hero.hero.rotation.y=this.yaw,this.heroShadow.position.set(n.x,.018,n.y),this.hero.trunk.position.y=Math.sin(this.gait*2)*i*.041,this.hero.trunk.rotation.set(.07+i*.1+this.dash*.22-this.recoil*.1,(a?this.strike*(this.facingRight?.33:-.33):-.09)+this.hitTilt*.12,Math.sin(this.gait)*.04+this.hitTilt*.16),this.hero.cloak.rotation.x=.29+Math.sin(this.gait)*.1+i*.46+this.dash*.3,this.hero.legs[0].rotation.x=Math.sin(this.gait)*.47*i-this.dash*.32,this.hero.legs[1].rotation.x=-Math.sin(this.gait)*.47*i+this.dash*.38;const u=n.reloadTimer>0?Math.max(0,Math.min(1,1-n.reloadTimer/Math.max(.001,this.reloadDuration))):0,d=Math.sin(u*Math.PI);if(this.hero.shoulders[0].rotation.set(n.blocking?-1.32:o?-.58-d*.94:Math.sin(this.gait)*.34*i,0,o?-.34:-.12),this.hero.shoulders[1].rotation.set(a?-.38-this.strike*1.15:-.87+this.recoil*.15+d*.34,0,a?.31+this.strike*(this.facingRight?1.17:-.55):-.24),this.setWeapon(r),r==="katana"){const p=this.strike*(this.facingRight?1.3:-1.3);this.hero.weapon.position.set(.46-this.strike*.24,.92+this.strike*.23,.34+this.strike*.19),this.hero.weapon.rotation.set(.24-this.strike*.31,p,.21+p*.27)}else{const p=this.hero.guns.get(r),x=wa[r];this.hero.weapon.position.set(x.handX,x.handY-d*.12,x.handZ-this.recoil*x.recoil*.4),this.hero.weapon.rotation.set(-x.recoil*this.recoil-d*.25,-d*.38,d*.64);const g=r==="shotgun"?Math.sin(Math.PI*Math.min(1,this.recoil*1.14))*.23:this.recoil*(r==="pistol"?.09:.035);p.action.position.z=-g,p.magazine.position.y=-d*(r==="machineGun"?.39:.22),p.magazine.position.z=-d*(r==="rocket"?.35:.09),p.magazine.rotation.z=d*.25}this.aimTip.visible=!a,this.reticle.visible=!0;const f=n.weapon==="katana"?1.48:2.4;this.reticle.position.set(n.x+n.aimX*f,.085,n.y+n.aimY*f),this.reticle.rotation.y=this.yaw,this.guard.visible=n.blocking,this.guard.position.set(n.x,.093,n.y);for(let p=0;p<this.hero.stains.length;p++)this.hero.stains[p].visible=this.effects.blood>0&&p<this.bloodSpots}sync(t,e){this.consume(t),this.animateHero(t,e);for(const i of this.batches)i.count=0;for(const i of t.enemies){if(!i.active)continue;const r=Do.indexOf(i.kind),a=this.enemyBatches[Math.max(0,r)],o=Math.max(.67,i.radius*(r===3?1.78:1.91)),l=Math.sin(t.elapsed*11+i.id*2.399),c=i.z+Math.abs(l)*.037,h=Math.atan2(t.player.x-i.x,t.player.y-i.y);this.color.copy(r>1?Zh:Uo),i.statusTime>0&&this.color.lerp(hs[i.statusElement],.31),i.flash>0&&this.color.lerp(Jh,.64);const u=i.flash>0?.055:0;if(this.draw(a[0],i.x,i.y,c,o*(1+u),o*(1+l*.025-u),o,h,this.color),this.draw(a[1],i.x,i.y,c,o,o,o,h),this.draw(a[2],i.x,i.y,c,o,o,o,h,this.enemyTints[Math.max(0,r)]),this.draw(this.shadows,i.x,i.y,.016,o*.64,1,o*.57,h),i.telegraph>0){const d=Math.max(.8,i.radius*1.6)*(1+.08*Math.sin(t.elapsed*25));this.draw(this.telegraphs,i.x,i.y,.055,d,1,d,0,Xs);const f=r===1?3.2:r===3?5.2:1.5,p=d+f*.5;this.color.copy(Xs).multiplyScalar(.47+.44*Math.min(1,i.telegraph*3)),this.draw(this.tellLines,i.x+Math.sin(h)*p,i.y+Math.cos(h)*p,.058,.036,.012,f,h,this.color)}}for(const i of t.projectiles){if(!i.active)continue;const r=Math.atan2(i.vx,i.vy),a=i.friendly?hs[i.element]??us:hs.enemy,o=i.friendly?Math.max(.052,i.radius):Math.max(.105,i.radius*1.2),l=i.friendly?i.weapon==="rocket"?.48:i.weapon==="pistol"?.22:i.weapon==="machineGun"?.3:.13:o*1.52;if(this.draw(this.shots,i.x,i.y,i.z+.115,o,o*.8,l,r,a),this.color.copy(a).multiplyScalar(.57),i.friendly&&(i.weapon!=="shotgun"||i.id%3===0)){const c=Math.hypot(i.vx,i.vy)||1,h=i.weapon==="rocket"?.55:.32,u=i.x-i.vx/c*h,d=i.y-i.vy/c*h;this.draw(this.bolts,u,d,i.z+.115,o*.45,o*.45,l*1.7,r,this.color)}}for(const i of t.pickups){if(!i.active)continue;const r=i.kind==="xp"?ca:i.kind==="health"?Xs:us,a=i.kind==="xp"?.16:.25,o=.25+Math.sin(t.elapsed*4+i.id)*.065;this.draw(this.loot,i.x,i.y,o,a,a*1.4,a,i.id+t.elapsed,r)}for(const i of t.objectives){const r=i.complete?ca:us,a=i.kind==="rune"?1.75:i.kind==="ore"?.93:1.4;this.color.copy(r).multiplyScalar(i.complete?.72:.36),this.draw(this.objectives,i.x,i.y,.06,a,1,a,t.elapsed*.2,this.color),this.draw(this.objectiveCores,i.x,i.y,.57+Math.sin(t.elapsed*2.5)*.15,.24,.68,.24,t.elapsed,r);const o=i.complete?24:Math.ceil(Math.min(1,i.progress/i.target)*24);for(let l=0;l<o;l++)this.draw(this.objectiveTicks,i.x,i.y,.067,a,1,a,-l*tr/24,r)}const n=t.pet;this.companion.pet.visible=!!n,n&&(this.companion.pet.position.set(n.x,n.z+Math.abs(Math.sin(t.elapsed*16))*.035,n.y),this.companion.pet.rotation.y=Math.atan2(t.player.x-n.x,t.player.y-n.y),this.companion.tail.rotation.y=Math.sin(t.elapsed*8)*.43,this.companion.aura.visible=n.flash>0),this.stepFallen(e),this.stepMarks(t,e),this.stepFx(e);for(const i of this.batches)i.count!==0&&(i.instanceMatrix.clearUpdateRanges(),i.instanceMatrix.addUpdateRange(0,i.count*16),i.instanceMatrix.needsUpdate=!0,i.instanceColor&&(i.instanceColor.clearUpdateRanges(),i.instanceColor.addUpdateRange(0,i.count*3),i.instanceColor.needsUpdate=!0))}stepFallen(t){const e=Math.exp(-t*4.1);for(const n of this.fallen){if(n.life<=0)continue;n.life-=t,n.x+=n.vx*t,n.y+=n.vy*t,n.vx*=e,n.vy*=e,n.z=Math.max(0,n.z-2.4*t);const i=Math.min(1,(2.9-n.life)*4.6),r=Math.PI*.48*(1-(1-i)**2),a=n.size*Math.max(.01,Math.min(1,n.life*2.6)),o=this.color.copy(n.kind>1?ua:Uo).multiplyScalar(.62),l=n.missing&&this.effects.blood>0?this.damagedBodies[n.kind]?.[n.missing]:null;this.draw(l??this.enemyBatches[n.kind][0],n.x,n.y,n.z+i*.25*a,a,a,a,n.heading,o,r),!(!n.blood||this.effects.blood<=0||n.scars>=4||Math.hypot(n.x-n.scarX,n.y-n.scarY)<.33)&&(n.scarX=n.x,n.scarY=n.y,n.scars++,this.poolFx("stain",n.x,n.y,.032,0,0,0,8.5,(.32-n.scars*.035)*this.effects.blood,Ws,!0,n.heading))}}stepMarks(t,e){for(const n of this.marks){if(n.life<=0)continue;n.life-=e;const i=t.enemies[n.enemy];if(!i?.active||i.generation!==n.generation){n.life=0;continue}if(n.blood&&this.effects.blood<=0)continue;const a=Math.atan2(t.player.x-i.x,t.player.y-i.y)+n.angle,o=i.radius*(Math.abs(Math.sin(n.angle))>.72?.8:.58),l=i.x+Math.sin(a)*o,c=i.y+Math.cos(a)*o,h=n.scale*Math.min(1,n.life*2);this.draw(this.impacts,l,c,i.z+n.height,h,h*1.12,h*.45,a,n.blood?Ws:tu)}}stepFx(t){for(const e of this.fx){if(!e.active)continue;if(e.life-=t,e.life<=0){e.active=!1;continue}const n=e.life/e.duration;if(!(e.blood&&this.effects.blood<=0))switch(e.type){case"debris":{(e.z>.11||e.dz>0)&&(e.x+=e.dx*t,e.y+=e.dy*t,e.z=Math.max(.11,e.z+e.dz*t),e.dz-=9*t,e.rotation+=t*13);const i=e.scale*Math.min(1,n*6);this.draw(this.debris,e.x,e.y,e.z,i,i*.78,i*1.18,e.rotation,e.color);break}case"spark":{if(e.x+=e.dx*t,e.y+=e.dy*t,e.z+=e.dz*t,e.dz-=9*t,e.z<=.035&&e.dz<0){e.blood?(e.type="stain",e.duration=7+Math.random()*5,e.life=e.duration,e.z=.027):e.active=!1;break}const i=e.scale*(.3+n*.7),r=e.blood?Math.atan2(e.dx,e.dy):e.rotation;this.draw(e.blood?this.splatter:this.sparks,e.x,e.y,e.z,i,i*.78,i*(e.blood?2.2:1.5),r,e.color);break}case"stain":{const i=e.scale*Math.min(1,n*3);this.color.copy(e.color).multiplyScalar(.34+n*.32),this.draw(this.stains,e.x,e.y,e.z,i*.77,1,i*1.48,e.rotation,this.color);break}case"ring":{const i=e.scale*(1-n*.76);this.color.copy(e.color).multiplyScalar(n),this.draw(this.rings,e.x,e.y,e.z,i,1,i,e.rotation,this.color);break}case"case":{(e.z>.045||e.dz>0)&&(e.x+=e.dx*t,e.y+=e.dy*t,e.z=Math.max(.045,e.z+e.dz*t),e.dz-=12*t,e.rotation+=t*13,e.z<=.045&&e.dz<-1.12&&(e.dz*=-.29,e.dx*=.51,e.dy*=.51));const i=e.scale*Math.min(1,n*4);this.draw(this.cases,e.x,e.y,e.z,i*.55,i*.76,i*1.27,e.rotation,e.color);break}case"flare":{const i=e.scale*Math.min(1,n*1.8);this.color.copy(e.color).multiplyScalar(n*2.4),this.draw(this.flares,e.x,e.y,e.z,i,i*.74,i*(1.45+e.dz),e.rotation,this.color);break}case"smoke":{e.x+=e.dx*t,e.y+=e.dy*t,e.z+=e.dz*t;const i=e.scale*(1.32-n*.58)*Math.min(1,n*2.5);this.color.copy(e.color).multiplyScalar(.49+n*.17),this.draw(this.smoke,e.x,e.y,e.z,i,i*.82,i,e.rotation+n,this.color);break}case"slash":{const i=e.rotation+(.32-n)*e.dz*1.7,r=e.scale*(1.12-.44*n);this.color.copy(e.color).multiplyScalar(n*1.9),this.draw(this.slashes,e.x,e.y,e.z,r,1,r,i,this.color);break}case"aura":{const i=e.scale*(1-.14*n),r=e.scale*(.43+.52*(1-n));this.color.copy(e.color).multiplyScalar(n*1.65),this.draw(this.auras,e.x,e.y,e.z,i,1,i,0,this.color),this.draw(this.auras,e.x,e.y,e.z,r,1,r,0,this.color);break}case"meteor":{const i=e.scale*.2,r=.5+6.8*n,a=n*3;this.draw(this.debris,e.x+a,e.y-a,r,i,i,i,e.rotation+n*3,e.color),this.color.copy(e.color).multiplyScalar(1.72),this.drawLine(e.x+a,e.y-a,r,e.x+a+1.15,e.y-a-1.15,r+3.3,i*.58,this.color);break}case"waterfall":{const i=Math.atan2(e.dx,e.dy),r=1-n;this.color.copy(e.color).multiplyScalar(n*1.65),this.draw(this.slashes,e.x,e.y,.32,e.scale,1,e.scale,i,this.color);const a=this.effects.density<.8?4:7;for(let o=0;o<a;o++){const l=(o/(a-1)-.5)*e.scale*1.42,c=e.x+Math.cos(i)*l+e.dx*r*1.1,h=e.y-Math.sin(i)*l+e.dy*r*1.1,u=(.45+Math.sin((o+1)*1.4)*.16)*e.scale*n;this.drawLine(c-e.dx*.4,h-e.dy*.4,u+.12,c,h,e.z,.085+n*.11,this.color)}break}case"lightning":{this.color.copy(e.color).multiplyScalar(Math.min(2.4,n*2.8));const i=Math.min(7.5,e.scale*2.1),r=5;let a=e.x,o=e.y,l=e.z;for(let c=1;c<=r;c++){const h=c===r?0:.61,u=e.x+Math.cos(e.rotation+c*6.25+n)*h,d=e.y+Math.sin(e.rotation+c*3.33+n)*h,f=e.z+i*c/r;this.drawLine(a,o,l,u,d,f,.035+n*.09,this.color),a=u,o=d,l=f}break}}}}}const ze={katana:{damage:31,cadence:.3,magazine:0,reserve:0,reload:0,velocity:0,pellets:0,spread:0},pistol:{damage:27,cadence:.2,magazine:12,reserve:108,reload:.72,velocity:36,pellets:1,spread:.025},shotgun:{damage:11,cadence:.52,magazine:5,reserve:48,reload:1.15,velocity:31,pellets:7,spread:.24},machineGun:{damage:13,cadence:.075,magazine:36,reserve:252,reload:1.24,velocity:40,pellets:1,spread:.13},rocket:{damage:105,cadence:.76,magazine:2,reserve:18,reload:1.3,velocity:19,pellets:1,spread:.015}},Oo=["aura","meteor","waterfall","lightning"],Zv=[{id:"aura",title:"Runvakt",description:"Pulser nära dig skadar fiender. Större radie och skada per nivå. Nivå 3 får elektriska pulser.",rarity:"Uncommon",kind:"power"},{id:"meteor",title:"Meteorregn",description:"En meteor faller vid en fiende, spränger ytan och antänder fiender i närheten.",rarity:"Epic",kind:"power"},{id:"waterfall",title:"Vattenfall",description:"En våg går mot närmaste hot, skjuter bort fiender och kyler dem.",rarity:"Rare",kind:"power"},{id:"lightning",title:"Kedjeblixt",description:"Blixtar hoppar mellan fiender. Fler mål och starkare urladdning per nivå.",rarity:"Rare",kind:"power"},{id:"shock",title:"Shock",description:"Elektriska träffar slår en båge till närliggande fiender. Var tredje manuell träff kan också utlösa den.",rarity:"Epic",kind:"weapon"},{id:"electric-shot",title:"Elprojektil",description:"Fysiska skott blir elektriska. Uppgraderingar höjer elskadan, och nivå 3 låter skott penetera.",rarity:"Rare",kind:"weapon"},{id:"edge",title:"Skärpa",description:"+18 % vapenskada. Nivå 3 ger genomborrande eld och längre katanasvep.",rarity:"Uncommon",kind:"weapon"},{id:"tempo",title:"Stridstempo",description:"+13 % attackhastighet. Nivå 3 ger snabbare omladdning.",rarity:"Uncommon",kind:"stat"},{id:"stride",title:"Fassteg",description:"+9 % rörelsefart och kortare dashcooldown.",rarity:"Common",kind:"stat"},{id:"vital",title:"Livskärna",description:"+18 maxhälsa och återställ 24 hälsa.",rarity:"Common",kind:"stat"},{id:"field",title:"Resonansfält",description:"Plocka upp fynd längre bort. Nivå 3 laddar eld med elektricitet.",rarity:"Uncommon",kind:"stat"},{id:"stock",title:"Fältförråd",description:"Fyll på ammunition och öka specialens skadebonus.",rarity:"Rare",kind:"weapon"}],fa={grunt:{radius:.45,health:44,move:2.15,damage:13,xp:8},shooter:{radius:.45,health:39,move:1.45,damage:11,xp:11},brute:{radius:.72,health:135,move:1.34,damage:25,xp:17},boss:{radius:1.28,health:860,move:1.75,damage:28,xp:140}},Zt=1/60,au=2*Math.PI,Jv=new Set([1,2,4,5,7,10]);function qs(s,t,e){return Math.max(t,Math.min(e,s))}function Ne(s,t){return Number.isFinite(s)?s:t}function ou(s,t,e,n,i,r,a){const o=s-i,l=t-r,c=o*o+l*l-a*a;if(c<=0)return 0;const h=e*e+n*n,u=o*e+l*n;if(h===0||u>0)return 1/0;const d=u*u-h*c;if(d<0)return 1/0;const f=(-u-Math.sqrt(d))/h;return f<=1?f:1/0}function Qv(s){return{id:s,generation:0,active:!1,x:0,y:0,z:0,radius:0,health:0,maxHealth:0,kind:"grunt",flash:0,telegraph:0,attackTimer:0,liftSpeed:0,knockX:0,knockY:0,statusTime:0,statusElement:"physical"}}function t_(s){return{id:s,active:!1,x:0,y:0,z:0,vx:0,vy:0,radius:0,friendly:!1,weapon:"enemy",element:"physical",damage:0,life:0,hitsRemaining:0,previousTarget:-1}}function e_(s){return{id:s,active:!1,x:0,y:0,kind:"xp",value:0}}class n_{player;pet;enemies=Array.from({length:256},(t,e)=>Qv(e));projectiles=Array.from({length:2048},(t,e)=>t_(e));pickups=Array.from({length:256},(t,e)=>e_(e));events=[];objectives;securedLoot={scrap:0,ore:0,essence:0};cardLevels={};loadout;powerLevels;stage;endless;duration;arenaRadius=21;status="active";endReason=null;phase=1;tick=0;score=0;combo=0;multiplier=1;level=1;xp=0;xpRequired=24;cardChoices=[];randomState;ammo;traceScenery;activePowerLevels;nextPowerTick={aura:46,meteor:12,waterfall:30,lightning:19};arcTargets=new Set;meteorImpact=null;shockSource=null;nextShockTick=0;shockCharge=0;baseElement;baseMoveSpeed;baseDamage;baseAttackSpeed;baseDashMultiplier;magazines;reserves;eventPool=[];enemyFree=this.enemies.map(t=>t.id).reverse();projectileFree=this.projectiles.map(t=>t.id).reverse();pickupFree=this.pickups.map(t=>t.id).reverse();activeEnemies=[];activeProjectiles=[];activePickups=[];spawnTimer=0;attackTimer=0;chainTimer=0;lastSource="";parryTimer=0;counterTimer=0;dashTimer=0;dashVX=0;dashVY=0;moveVX=0;moveVY=0;petTimer=0;bossSpawned=!1;bossExposed=0;heldDash=!1;heldSpecial=!1;heldBlock=!1;heldReload=!1;heldSwap=!1;katanaChain=0;lastObjectiveTick=-1;runeDamage=0;runeMove=0;constructor(t={}){this.randomState=(t.seed??732123)>>>0||732123,this.stage=qs(Math.floor(Ne(t.stage??1,1)),1,3),this.endless=t.endless??!1,this.duration=Math.max(3,Ne(t.duration??1800,1800));const e=t.primary??t.loadout?.[0]??"katana",n=t.secondary??(e==="pistol"?"katana":"pistol"),i=t.loadout?[e,...t.loadout,n]:[e,n,"shotgun"];this.loadout=Object.freeze([...new Set(i)]),this.ammo=t.ammo??"standard",this.traceScenery=t.traceScenery,this.activePowerLevels={aura:this.normalizePowerLevel(t.autoPowers?.aura??1),meteor:this.normalizePowerLevel(t.autoPowers?.meteor??0),waterfall:this.normalizePowerLevel(t.autoPowers?.waterfall??0),lightning:this.normalizePowerLevel(t.autoPowers?.lightning??0)},this.powerLevels=this.activePowerLevels;for(const o of Oo)this.powerLevels[o]>0&&(this.cardLevels[o]=this.powerLevels[o]);this.baseElement=t.element??"physical",this.baseMoveSpeed=Math.max(0,Ne(t.moveSpeed??5.2,5.2)),this.baseDamage=Math.max(0,Ne(t.damageMultiplier??1,1)),this.baseAttackSpeed=Math.max(.1,Ne(t.attackSpeed??1,1)),this.baseDashMultiplier=qs(Ne(t.dashMultiplier??1,1),.4,2.2),this.pet=t.pet?{x:-.75,y:.65,z:.18,flash:0}:null,this.magazines={katana:ze.katana.magazine,pistol:ze.pistol.magazine,shotgun:ze.shotgun.magazine,machineGun:ze.machineGun.magazine,rocket:ze.rocket.magazine},this.reserves={katana:ze.katana.reserve,pistol:ze.pistol.reserve,shotgun:ze.shotgun.reserve,machineGun:ze.machineGun.reserve,rocket:ze.rocket.reserve};const r=Math.max(1,Ne(t.maxHealth??100,100));this.player={x:0,y:0,z:0,health:r,maxHealth:r,aimX:1,aimY:0,radius:.38,guard:70,maxGuard:70,dashCooldown:0,specialCooldown:0,invulnerable:0,magazine:this.magazines[e],maxMagazine:this.magazines[e],reserve:this.reserves[e],reloadTimer:0,weapon:e,blocking:!1};const a=[["Runsten","Kalkåder","Tidsrelä"],["Prismasten","Glasmalm","Spegelrelä"],["Ekosten","Isotopåder","Ankarrelä"]][this.stage-1]??["Runsten","Kalkåder","Tidsrelä"];this.objectives=[{id:"rune",label:a[0]??"Runsten",kind:"rune",x:-7,y:-4,progress:0,target:126,complete:!1},{id:"ore",label:a[1]??"Malm",kind:"ore",x:8,y:4,progress:0,target:72,complete:!1},{id:"relay",label:a[2]??"Relä",kind:"relay",x:4,y:-11,progress:0,target:162,complete:!1}]}get elapsed(){return this.tick/60}get currentWeapon(){return this.player.weapon}step(t){this.events.length=0,this.status==="active"&&(this.tick+=1,this.advanceTimers(),this.updateAim(t),t.swap&&!this.heldSwap&&this.swap(),this.updateGuard(!!t.block),t.dash&&!this.heldDash&&this.startDash(t),this.updateMovement(t),t.reload&&!this.heldReload&&this.startReload(),t.special&&!this.heldSpecial&&this.special(t),t.attack&&!this.player.blocking&&this.attack(),this.heldDash=!!t.dash,this.heldSpecial=!!t.special,this.heldBlock=!!t.block,this.heldReload=!!t.reload,this.heldSwap=!!t.swap,t.interact&&this.interact(),this.updatePacing(),this.updateEnemies(),this.status==="active"&&(this.updateProjectiles(),this.status==="active"&&(this.updatePowers(),this.status==="active"&&(this.updatePickups(),this.pet&&this.updatePet(this.pet),!this.endless&&this.status==="active"&&this.elapsed>=this.duration&&(this.endReason="timeout",this.status="dead"),this.status==="active"&&this.xp>=this.xpRequired&&this.openCards()))))}chooseCard(t){if(this.status!=="cards")return!1;const e=this.cardChoices.find(n=>n.id===t);if(!e)return!1;this.cardLevels[t]=e.nextLevel;for(const n of Oo)n===t&&(this.activePowerLevels[n]=e.nextLevel);return t==="vital"&&(this.player.maxHealth+=18,this.player.health=Math.min(this.player.maxHealth,this.player.health+24)),t==="stock"&&this.refillAmmo(.32),this.cardChoices=[],this.status="active",!0}interact(){if(this.status!=="active"||this.lastObjectiveTick===this.tick)return!1;const t=this.objectives.find(e=>!e.complete&&Math.hypot(e.x-this.player.x,e.y-this.player.y)<=1.75);return t?(this.lastObjectiveTick=this.tick,t.progress+=1,t.progress<t.target||(t.complete=!0,t.kind==="rune"?(this.runeDamage=.2,this.runeMove=.35,this.securedLoot.essence+=2):t.kind==="ore"?this.securedLoot.ore+=8:(this.bossExposed=1,this.securedLoot.scrap+=16,this.refillAmmo(.5)),this.addScore(140,"objective"),this.emit("objective",t.x,t.y,0,140,0,0,this.currentWeapon,"electric","core",void 0,t.label)),!0):!1}random(){return this.randomState^=this.randomState<<13,this.randomState^=this.randomState>>>17,this.randomState^=this.randomState<<5,(this.randomState>>>0)/4294967296}cardLevel(t){return this.cardLevels[t]??0}normalizePowerLevel(t){return qs(Math.floor(Ne(t,0)),0,5)}emit(t,e,n,i,r=1,a=0,o=0,l=this.currentWeapon,c="physical",h="core",u,d){const f=this.events.length;if(f>=512)return;const p=this.eventPool[f]??{type:t,x:e,y:n,z:i,dx:a,dy:o,power:r,weapon:l,element:c,zone:h};return p.type=t,p.x=e,p.y=n,p.z=i,p.power=r,p.dx=a,p.dy=o,p.weapon=l,p.element=c,p.zone=h,p.enemyKind=u,p.message=d,p.targetId=void 0,p.targetGeneration=void 0,p.exitX=void 0,p.exitY=void 0,p.exitZ=void 0,p.powerId=void 0,p.powerPhase=void 0,this.eventPool[f]=p,this.events.push(p),p}advanceTimers(){const t=this.player;if(t.invulnerable=Math.max(0,t.invulnerable-Zt),t.dashCooldown=Math.max(0,t.dashCooldown-Zt),t.specialCooldown=Math.max(0,t.specialCooldown-Zt),this.attackTimer=Math.max(0,this.attackTimer-Zt),this.parryTimer=Math.max(0,this.parryTimer-Zt),this.counterTimer=Math.max(0,this.counterTimer-Zt),this.chainTimer=Math.max(0,this.chainTimer-Zt),this.chainTimer===0&&this.combo!==0&&(this.combo=0,this.multiplier=1),t.reloadTimer<=0||(t.reloadTimer=Math.max(0,t.reloadTimer-Zt),t.reloadTimer>0))return;const e=this.currentWeapon,n=Math.min(t.maxMagazine-t.magazine,this.reserves[e]);this.magazines[e]+=n,this.reserves[e]-=n,this.syncWeapon()}updateAim(t){const e=Ne(t.aimX,0),n=Ne(t.aimY,0),i=Math.hypot(e,n);i<.05||(this.player.aimX=e/i,this.player.aimY=n/i)}updateGuard(t){const e=this.player;e.blocking=t&&e.guard>0&&this.dashTimer<=0,e.blocking&&!this.heldBlock&&(this.parryTimer=.115),e.blocking||(e.guard=Math.min(e.maxGuard,e.guard+Zt*23))}startDash(t){const e=this.player;if(e.dashCooldown>0)return;let n=Ne(t.dashX??t.moveX,0),i=Ne(t.dashY??t.moveY,0),r=Math.hypot(n,i);r<.1&&(n=e.aimX,i=e.aimY,r=1);const a=qs(Ne(t.dashPower??1,1),.72,1.35)*this.baseDashMultiplier*17;this.dashVX=n/r*a,this.dashVY=i/r*a,this.dashTimer=.17,e.invulnerable=Math.max(e.invulnerable,.18),e.dashCooldown=Math.max(.37,.92-.065*this.cardLevel("stride")),e.blocking=!1,this.attackTimer=Math.min(this.attackTimer,.075),this.emit("dash",e.x,e.y,0,1,n/r,i/r)}updateMovement(t){const e=this.player;if(this.dashTimer>0)e.x+=this.dashVX*Zt,e.y+=this.dashVY*Zt,this.dashTimer=Math.max(0,this.dashTimer-Zt);else{const r=Ne(t.moveX,0),a=Ne(t.moveY,0),o=Math.max(1,Math.hypot(r,a)),l=(this.baseMoveSpeed*(1+.09*this.cardLevel("stride"))+this.runeMove)*(e.blocking?.57:1);this.moveVX+=(r/o*l-this.moveVX)*.38,this.moveVY+=(a/o*l-this.moveVY)*.38,e.x+=this.moveVX*Zt,e.y+=this.moveVY*Zt}const n=Math.hypot(e.x,e.y),i=this.arenaRadius-e.radius;n<=i||(e.x*=i/n,e.y*=i/n)}syncWeapon(){const t=this.currentWeapon;this.player.magazine=this.magazines[t],this.player.maxMagazine=ze[t].magazine,this.player.reserve=this.reserves[t]}swap(){const t=this.loadout.indexOf(this.currentWeapon),e=this.loadout[(t+1)%this.loadout.length];this.equip(e)}equip(t){t!==this.currentWeapon&&(this.player.weapon=t,this.player.reloadTimer=0,this.attackTimer=Math.min(this.attackTimer,.09),this.katanaChain=0,this.syncWeapon())}startReload(){const t=this.player,e=this.currentWeapon;e==="katana"||t.reloadTimer>0||t.reserve<=0||t.magazine>=t.maxMagazine||(t.reloadTimer=ze[e].reload*(this.cardLevel("tempo")>=3?.75:1),this.emit("reload",t.x,t.y,t.z,t.reloadTimer))}refillAmmo(t){for(const e of this.loadout){const n=ze[e];this.reserves[e]=Math.min(n.reserve,this.reserves[e]+Math.ceil(n.reserve*t))}this.syncWeapon()}get damageScale(){return this.baseDamage*(1+.18*this.cardLevel("edge")+this.runeDamage)}get attackElement(){return this.currentWeapon!=="katana"&&(this.ammo==="fire"||this.ammo==="ice"||this.ammo==="poison"||this.ammo==="electric")?this.ammo:this.currentWeapon!=="katana"&&this.cardLevel("electric-shot")>0||this.baseElement==="physical"&&this.cardLevel("field")>=3?"electric":this.baseElement}attack(){const t=this.player;if(this.attackTimer>0||t.reloadTimer>0)return;let e=this.currentWeapon;if(e!=="katana"&&t.magazine<=0){if(t.reserve>0){this.startReload();return}const o=this.loadout.find(l=>l!=="katana"&&(this.magazines[l]>0||this.reserves[l]>0))??this.loadout.find(l=>l==="katana");if(!o)return;if(this.equip(o),e=o,e!=="katana"&&t.magazine<=0){this.startReload();return}}const n=ze[e];this.attackTimer=n.cadence/(this.baseAttackSpeed*(1+.13*this.cardLevel("tempo")));const i=this.counterTimer>0;this.counterTimer=0,this.emit("attack",t.x,t.y,.95,i?1.7:1,t.aimX,t.aimY,e,this.attackElement);const r=n.damage*this.damageScale*(i?1.65:1);if(e==="katana"){this.katanaChain=(this.katanaChain+1)%3,this.swing(r,i||this.katanaChain===0,!1);return}this.magazines[e]-=1,this.syncWeapon();const a=Math.atan2(t.aimY,t.aimX);for(let o=0;o<n.pellets;o+=1){const c=((n.pellets>1?(o/(n.pellets-1)-.5)*2:0)+(this.random()-.5)*(n.pellets>1?.22:.8))*n.spread;this.fireFriendly(a+c,r,e,this.attackElement)}}special(t){const e=this.player;if(e.specialCooldown>0)return;e.specialCooldown=Math.max(2.8,6.35-this.cardLevel("stock")*.24),this.attackTimer=Math.max(this.attackTimer,.2);const n=this.currentWeapon,i=this.attackElement,r=Ne(t.specialX??0,0),a=Ne(t.specialY??0,0),o=Math.hypot(r,a),l=o>.05?r/o:e.aimX,c=o>.05?a/o:e.aimY;this.emit("special",e.x,e.y,.9,2.2,l,c,n,i);const h=ze[n].damage*this.damageScale*(1+this.cardLevel("stock")*.08);if(n==="katana"){this.swing(h*1.8,!0,!0,l,c);return}const u=Math.atan2(c,l),d=n==="rocket"?.16:.34,f=n==="rocket"?3:7;for(let p=0;p<f;p+=1)this.fireFriendly(u+(p/(f-1)-.5)*d,h*.82,n,i)}swing(t,e,n,i=this.player.aimX,r=this.player.aimY){const a=this.player,o=(n?3.4:2.08)+(this.cardLevel("edge")>=3?.46:0);for(let l=this.activeEnemies.length-1;l>=0;l-=1){const c=this.activeEnemies[l];if(!c?.active)continue;const h=c.x-a.x,u=c.y-a.y,d=Math.hypot(h,u);if(d>o+c.radius||(d<.01?1:(h*i+u*r)/d)<(n?-.5:.16))continue;const p=d>.01?h/d:i,x=d>.01?u/d:r,g=c.z>.12&&c.liftSpeed<0,m=n&&c.kind!=="boss"&&c.health<=c.maxHealth*.31,M=m||g?"head":e?"leg":this.katanaChain===1?"arm":"core";e&&c.kind!=="boss"&&(c.liftSpeed=c.kind==="brute"?3.25:6.5),c.knockX=p*(n?5.8:2),c.knockY=x*(n?5.8:2),this.hit(c,m?c.health+1:t*(g?1.5:1),"katana",this.attackElement,p,x,M,g?"air":e?"launch":"katana")}}fireFriendly(t,e,n,i){const r=this.player,a=ze[n],o=Math.cos(t),l=Math.sin(t),c=n==="rocket",h=i==="electric"?this.cardLevel("electric-shot"):0;this.spawnProjectile(r.x+o*.42,r.y+l*.42,c?.7:.93,o,l,a.velocity,e*(1+.13*h),!0,n,i,c?.22:.075,n==="shotgun"?.37:c?1.15:.83,!c&&(this.ammo==="armor"||this.cardLevel("edge")>=3||h>=3)?2:1)}spawnProjectile(t,e,n,i,r,a,o,l,c,h,u,d,f){const p=this.projectileFree.pop();if(p===void 0)return;const x=this.projectiles[p];x&&(x.active=!0,x.x=t,x.y=e,x.z=n,x.vx=i*a,x.vy=r*a,x.radius=u,x.friendly=l,x.weapon=c,x.element=h,x.damage=o,x.life=d,x.hitsRemaining=f,x.previousTarget=-1,this.activeProjectiles.push(x))}updateProjectiles(){const t=this.player;for(let e=this.activeProjectiles.length-1;e>=0;e-=1){const n=this.activeProjectiles[e];if(!n)continue;const i=n.vx*Zt,r=n.vy*Zt;if(n.life-=Zt,n.friendly){let a,o=1/0;for(const u of this.activeEnemies){if(!u.active||n.previousTarget===u.id)continue;const d=ou(n.x,n.y,i,r,u.x,u.y,u.radius+n.radius);d<o&&(o=d,a=u)}const l=Math.min(1,o),c=n.weapon==="rocket"?3:n.weapon==="shotgun"?.55:1,h=this.traceScenery?.(n.x,n.y,n.x+i*l,n.y+r*l,c);if(h!==void 0&&Number.isFinite(h)&&h>=0&&h<=1){n.weapon==="rocket"&&this.explode(n,n.x+i*l*h,n.y+r*l*h),this.releaseProjectile(e,n);continue}if(a){const u=Math.hypot(n.vx,n.vy)||1,d=n.vx/u,f=n.vy/u;if(n.weapon==="rocket")this.explode(n,n.x+i*o,n.y+r*o);else{const p=this.random(),x=p<.13?"head":p<.26?"arm":p<.34?"leg":"core",g=a.kind!=="brute"&&a.kind!=="boss",m=this.ammo==="hollow"&&g?1.22:this.ammo==="dumdum"?g?1.13:.85:1;this.ammo==="dumdum"&&g&&(a.knockX+=d*1.7,a.knockY+=f*1.7);const M=n.x+i*o-a.x,S=n.y+r*o-a.y,y=Math.hypot(M,S),w=a.x+(y>.001?M/y:-d)*a.radius,T=a.y+(y>.001?S/y:-f)*a.radius,C=2*((a.x-w)*d+(a.y-T)*f);this.hit(a,n.damage*m*(x==="head"?1.22:1),n.weapon,n.element,d,f,x,n.weapon,{x:w,y:T,exitDistance:n.hitsRemaining>1&&C>.02?C:void 0})}if(n.previousTarget=a.id,n.hitsRemaining-=1,n.hitsRemaining<=0){this.releaseProjectile(e,n);continue}}}else if(ou(n.x,n.y,i,r,t.x,t.y,t.radius+n.radius)!==1/0&&t.invulnerable<=0){if(this.parryTimer>0&&t.blocking){this.parry(n.damage),n.friendly=!0,n.vx*=-1.42,n.vy*=-1.42,n.element="electric",n.damage*=4,n.life=1,n.hitsRemaining=1;continue}this.hurt(n.damage),this.releaseProjectile(e,n);continue}n.x+=i,n.y+=r,!(n.life>0&&Math.hypot(n.x,n.y)<=this.arenaRadius+1)&&(n.weapon==="rocket"&&n.friendly&&this.explode(n,n.x,n.y),this.releaseProjectile(e,n))}}releaseProjectile(t,e){e.active=!1,this.activeProjectiles.splice(t,1),this.projectileFree.push(e.id)}explode(t,e,n){this.emit("explosion",e,n,.25,2.6,0,0,"rocket",t.element);for(let i=this.activeEnemies.length-1;i>=0;i-=1){const r=this.activeEnemies[i];if(!r?.active)continue;const a=r.x-e,o=r.y-n,l=Math.hypot(a,o);if(l>2.75+r.radius)continue;const c=a/Math.max(.1,l),h=o/Math.max(.1,l);r.knockX=c*5.1,r.knockY=h*5.1,this.hit(r,t.damage*qs(1-l*.2,.32,1),"rocket",t.element,c,h,l<1?"core":"leg","explosion")}}updatePacing(){const t=this.endless?120:this.duration/3,e=Math.min(3,Math.floor(this.elapsed/t)+1),n=this.objectives[0].complete,i=this.objectives[2].complete,r=this.endless?1:i&&this.phase>=2?3:n?2:1,a=Math.max(this.phase,e,r);a>this.phase&&(this.phase=a,this.emit("phase",0,0,0,a,0,0,this.currentWeapon,"physical","core",void 0,"Ny sektor"));const o=this.tick/3600;if(this.endless&&Number.isInteger(o)&&(Jv.has(o)||o>10)&&(this.securedLoot.essence+=o<10?2:3,this.emit("checkpoint",this.player.x,this.player.y,0,o)),!this.bossSpawned&&!this.endless&&this.elapsed>=this.duration*.8&&this.spawnEnemy("boss",6.2)&&(this.bossSpawned=!0),this.spawnTimer-=Zt,this.spawnTimer>0||this.activeEnemies.length>=180)return;const l=this.endless?o*.42:this.elapsed/this.duration*3.2,c=this.random();let h="grunt";this.tick>240&&c<Math.min(.38,.18+l*.045)?h="shooter":this.phase>1&&c>Math.max(.66,.86-l*.025)&&(h="brute"),this.spawnEnemy(h,this.tick===1?3.7:5+this.random()*4.5),this.phase>1&&l>1&&c>.6&&this.spawnEnemy("grunt",6.6+this.random()*3),this.spawnTimer=Math.max(.24,1.12-.15*l-(this.stage-1)*.09)}spawnEnemy(t,e){const n=this.enemyFree.pop();if(n===void 0)return!1;const i=this.enemies[n];if(!i)return!1;const r=this.random()*au,a=this.player.x+Math.cos(r)*e,o=this.player.y+Math.sin(r)*e,l=Math.min(1,(this.arenaRadius-1.2)/Math.max(.01,Math.hypot(a,o))),c=fa[t],h=this.endless?1+this.elapsed/660:1+(this.phase-1)*.22;return i.active=!0,i.generation+=1,i.x=a*l,i.y=o*l,i.z=0,i.radius=c.radius,i.maxHealth=Math.round(c.health*h*(1+.24*(this.stage-1))),i.health=i.maxHealth,i.kind=t,i.flash=0,i.telegraph=0,i.attackTimer=.25+this.random()*.72,i.liftSpeed=0,i.knockX=0,i.knockY=0,i.statusTime=0,i.statusElement="physical",this.activeEnemies.push(i),!0}updateEnemies(){const t=this.player;for(let e=this.activeEnemies.length-1;e>=0;e-=1){const n=this.activeEnemies[e];if(!n?.active)continue;const i=fa[n.kind];if(n.flash=Math.max(0,n.flash-Zt),n.attackTimer=Math.max(0,n.attackTimer-Zt),n.statusTime=Math.max(0,n.statusTime-Zt),n.statusTime>0&&(n.statusElement==="fire"||n.statusElement==="poison")&&(n.health-=Zt*(n.statusElement==="fire"?12:8)*this.damageScale,n.health<=0)){this.kill(n,this.currentWeapon,n.statusElement,0,0,"core");continue}if(n.x+=n.knockX*Zt,n.y+=n.knockY*Zt,n.knockX*=.9,n.knockY*=.9,(n.z>0||n.liftSpeed>0)&&(n.z=Math.max(0,n.z+n.liftSpeed*Zt),n.liftSpeed-=17*Zt,n.z===0&&(n.liftSpeed=0),n.z>.1))continue;const r=t.x-n.x,a=t.y-n.y,o=Math.hypot(r,a),l=r/Math.max(o,.001),c=a/Math.max(o,.001),h=n.kind==="shooter"||n.kind==="boss",u=n.radius+t.radius+(n.kind==="brute"?.55:.32);if(n.telegraph>0){if(n.telegraph=Math.max(0,n.telegraph-Zt),n.telegraph>0)continue;h?this.enemyFire(n,l,c):o<=u+.18&&(this.parryTimer>0&&t.blocking&&t.invulnerable<=0?(this.parry(i.damage),this.hit(n,15*this.damageScale,this.currentWeapon,"physical",-l,-c,"core","counter"),n.knockX=-l*6,n.knockY=-c*6):this.hurt(i.damage*(1+.15*(this.stage-1)))),n.attackTimer=h?n.kind==="boss"?1.65:2.15:.78;continue}const d=h?n.kind==="boss"?13:10.5:u;if(n.attackTimer===0&&o<d){n.telegraph=h?.46:n.kind==="brute"?.48:.27;continue}const f=h?n.kind==="boss"?4:6.2:u*.77;if(o<=f)continue;const p=n.statusTime>0&&n.statusElement==="ice"?.52:1,x=i.move*p*(1+(this.phase-1)*.1+(this.stage-1)*.07);n.x+=l*x*Zt,n.y+=c*x*Zt}}enemyFire(t,e,n){const i=Math.atan2(n,e),r=t.kind==="boss",a=r?12+this.stage*3:this.stage===1?1:3;for(let o=0;o<a;o+=1){const l=r?o/a*au:(o-(a-1)/2)*.19,c=Math.cos(i+l),h=Math.sin(i+l);this.spawnProjectile(t.x+c*t.radius,t.y+h*t.radius,.72,c,h,r?6.1:8.2,fa[t.kind].damage,!1,"enemy",this.stage===3?"electric":this.stage===2?"fire":"physical",.15,3.8,1)}}hit(t,e,n,i,r,a,o,l,c){if(!t.active)return;let h=e;t.kind==="boss"&&!this.bossExposed&&(h*=.84),t.kind==="brute"&&n!=="katana"&&this.ammo!=="armor"&&(h*=.78),t.statusTime>0&&t.statusElement==="ice"&&(l==="explosion"||l==="launch")&&(h*=1.42,t.statusTime=0,l="shatter"),i!=="physical"&&(t.statusElement=i,t.statusTime=i==="ice"?1.75:i==="fire"?1.2:2.2),t.health-=h,t.flash=.105;const u=t.z+(o==="head"?1.5:o==="leg"?.35:.9),d=this.emit("hit",c?.x??t.x-r*t.radius,c?.y??t.y-a*t.radius,u,h,r,a,n,i,o,t.kind);d&&(d.targetId=t.id,d.targetGeneration=t.generation,d.powerId=c?.powerId,c?.exitDistance&&(d.exitX=d.x+r*c.exitDistance,d.exitY=d.y+a*c.exitDistance,d.exitZ=u)),this.addScore(7+Math.round(h*.14),l),h>0&&!c?.powerId&&l!=="pet"&&n!=="enemy"&&this.chargeShock(t,i),t.health<=0&&this.kill(t,n,i,r,a,o,c?.powerId)}kill(t,e,n,i,r,a,o){t.active=!1,t.health=0;const l=this.activeEnemies.indexOf(t);l!==-1&&this.activeEnemies.splice(l,1),this.enemyFree.push(t.id);const c=fa[t.kind];this.addScore(t.kind==="boss"?1250:t.kind==="brute"?115:52,"kill");const h=this.emit("kill",t.x,t.y,t.z+.7,c.health,i,r,e,n,a,t.kind);h&&(h.targetId=t.id,h.targetGeneration=t.generation,h.powerId=o),this.spawnPickup(t.x,t.y,"xp",c.xp),this.random()<.57&&this.spawnPickup(t.x+.22,t.y,"scrap",t.kind==="brute"?5:2);const u=this.random();u<.11&&this.spawnPickup(t.x-.24,t.y,"health",12),u>.84&&this.refillAmmo(.08),!(t.kind!=="boss"||this.endless)&&(this.securedLoot.essence+=10+this.stage*3,this.securedLoot.ore+=6+this.stage,this.status="victory")}parry(t){const e=this.player;this.parryTimer=0,this.counterTimer=.8,e.guard=Math.min(e.maxGuard,e.guard+10),this.addScore(85,"parry"),this.emit("parry",e.x,e.y,.9,t,e.aimX,e.aimY,this.currentWeapon,"electric")}hurt(t){const e=this.player;e.invulnerable>0||this.status!=="active"||(e.blocking&&e.guard>0&&(e.guard=Math.max(0,e.guard-t*1.25),t*=.22),e.health=Math.max(0,e.health-t),e.invulnerable=.44,this.combo=Math.floor(this.combo/2),this.multiplier=Math.max(1,this.multiplier-2),this.emit("hurt",e.x,e.y,.75,t,0,0,"enemy"),e.health===0&&(this.endReason="defeat",this.status="dead"))}addScore(t,e){this.chainTimer===0&&(this.combo=0);const n=e===this.lastSource?1:1.28;this.lastSource=e,this.combo+=e==="parry"||e==="objective"?3:1,this.chainTimer=3.25,this.multiplier=Math.min(12,Math.max(this.multiplier,1+Math.floor(this.combo/5))),this.score+=Math.round(t*n*this.multiplier)}spawnPickup(t,e,n,i){const r=this.pickupFree.pop();if(r===void 0)return;const a=this.pickups[r];a&&(a.active=!0,a.x=t,a.y=e,a.kind=n,a.value=i,this.activePickups.push(a))}updatePickups(){const t=this.player,e=2.75+this.cardLevel("field")*.65;for(let n=this.activePickups.length-1;n>=0;n-=1){const i=this.activePickups[n];if(!i)continue;const r=t.x-i.x,a=t.y-i.y,o=Math.hypot(r,a);if(!(o>e)){if(o>.43){const l=Math.min(1,Zt*(7.5+2.8*(e-o))/o);i.x+=r*l,i.y+=a*l;continue}i.kind==="xp"?this.xp+=i.value:i.kind==="scrap"?this.securedLoot.scrap+=i.value:i.kind==="ore"?this.securedLoot.ore+=i.value:t.health=Math.min(t.maxHealth,t.health+i.value),this.emit("pickup",i.x,i.y,.2,i.value,0,0,this.currentWeapon,"physical","core",void 0,i.kind),i.active=!1,this.activePickups.splice(n,1),this.pickupFree.push(i.id)}}}updatePet(t){const e=this.player;if(t.x+=(e.x-e.aimX*.8-t.x)*.08,t.y+=(e.y-e.aimY*.8+.62-t.y)*.08,t.z=.18+Math.sin(this.elapsed*6)*.08,t.flash=Math.max(0,t.flash-Zt),this.petTimer-=Zt,this.petTimer>0)return;let n,i=4.8;for(const r of this.activeEnemies){const a=Math.hypot(r.x-e.x,r.y-e.y);a<i&&(n=r,i=a)}n&&(this.petTimer=1.75,t.flash=.18,this.hit(n,10*this.damageScale,"pistol","electric",(n.x-e.x)/Math.max(i,.01),(n.y-e.y)/Math.max(i,.01),"leg","pet"))}chargeShock(t,e){this.cardLevel("shock")===0||this.tick<this.nextShockTick||(this.shockCharge+=1,!(e!=="electric"&&this.shockCharge<3)&&(this.shockCharge=0,this.nextShockTick=this.tick+26,this.shockSource={x:t.x,y:t.y}))}updatePowers(){if(this.shockSource){const{x:e,y:n}=this.shockSource,i=this.cardLevel("shock");this.shockSource=null,this.emitPower("shock",e,n,.7,.8,0,0,"electric"),this.chainPower("shock",e,n,2.8+i*.3,10+i*4,1+i)}if(this.status!=="active")return;const t=this.meteorImpact;if(t&&this.tick>=t.tick){this.meteorImpact=null;const e=this.powerLevels.meteor;this.areaPower("meteor",t.x,t.y,1.95+.32*e,26+9*e,"fire")}if(this.status==="active")for(const e of Oo){const n=this.powerLevels[e];if(n<=0||this.tick<this.nextPowerTick[e])continue;const i=this.player;if(e==="aura")this.areaPower(e,i.x,i.y,2.35+n*.3,8+5.2*n,n>=3?"electric":"physical"),this.nextPowerTick[e]=this.tick+83-n*6;else{const r=this.nearestEnemy(i.x,i.y,e==="waterfall"?8:13);if(!r)continue;e==="meteor"?(this.emitPower(e,r.x,r.y,0,1.95+.32*n,0,0,"fire","cast"),this.meteorImpact={x:r.x,y:r.y,tick:this.tick+19},this.nextPowerTick[e]=this.tick+298-n*19):e==="waterfall"?(this.waterfallPower(r,n),this.nextPowerTick[e]=this.tick+222-n*16):(this.chainPower(e,i.x,i.y,13,17+6*n,2+n,3.8+.25*n),this.nextPowerTick[e]=this.tick+207-n*14)}if(this.status!=="active")return}}emitPower(t,e,n,i,r,a,o,l,c="impact"){const h=this.emit("power",e,n,i,r,a,o,this.currentWeapon,l);h&&(h.powerId=t,h.powerPhase=c)}areaPower(t,e,n,i,r,a){this.emitPower(t,e,n,.15,i,0,0,a);for(let o=this.activeEnemies.length-1;o>=0;o-=1){const l=this.activeEnemies[o],c=l.x-e,h=l.y-n,u=Math.hypot(c,h);if(u>i+l.radius)continue;const d=c/Math.max(u,.01),f=h/Math.max(u,.01),p=t==="meteor"?Math.max(.55,1-u*.12):1;t==="meteor"&&(l.knockX+=d*4.2,l.knockY+=f*4.2),this.hit(l,r*p*this.damageScale,this.currentWeapon,a,d,f,"core",t,{powerId:t})}}waterfallPower(t,e){const n=this.player,i=t.x-n.x,r=t.y-n.y,a=Math.hypot(i,r),o=a>.01?i/a:n.aimX,l=a>.01?r/a:n.aimY,c=7.5+e*.6,h=.95+e*.26;this.emitPower("waterfall",n.x,n.y,.22,c,o,l,"ice");for(let u=this.activeEnemies.length-1;u>=0;u-=1){const d=this.activeEnemies[u],f=d.x-n.x,p=d.y-n.y,x=f*o+p*l,g=Math.abs(f*l-p*o);x<-d.radius||x>c+d.radius||g>h+d.radius||(d.knockX+=o*(2.9+e*.5),d.knockY+=l*(2.9+e*.5),this.hit(d,(12+e*5)*this.damageScale,this.currentWeapon,"ice",o,l,"leg","waterfall",{powerId:"waterfall"}))}}nearestEnemy(t,e,n,i){let r=n*n,a;for(const o of this.activeEnemies){if(i?.has(o.id))continue;const l=o.x-t,c=o.y-e,h=l*l+c*c;h>r||(r=h,a=o)}return a}chainPower(t,e,n,i,r,a,o=i){this.arcTargets.clear();let l=e,c=n;for(let h=0;h<a;h+=1){const u=this.nearestEnemy(l,c,h===0?i:o,this.arcTargets);if(!u)break;this.arcTargets.add(u.id);const d=u.x-l,f=u.y-c,p=Math.hypot(d,f),x=d/Math.max(p,.01),g=f/Math.max(p,.01);if(this.emitPower(t,u.x,u.y,u.z+.7,Math.max(.9,p),x,g,"electric"),this.hit(u,r*this.damageScale*Math.max(.55,1-h*.11),this.currentWeapon,"electric",x,g,"core",t,{powerId:t}),this.status!=="active")break;l=u.x,c=u.y}}openCards(){this.xp-=this.xpRequired,this.level+=1,this.xpRequired=Math.round(24+(this.level-1)*10+(this.level-1)**1.12);const t=Zv.filter(i=>i.kind!=="power"&&i.id!=="shock"&&i.id!=="electric-shot"||this.cardLevel(i.id)<5),e=t.filter(i=>i.kind==="power"),n=this.level===2?e.filter(i=>i.id!=="aura"):[];this.cardChoices=[];for(let i=0;i<3;i+=1){const r=n.length>0?n:i===0&&e.length>0?e:t,a=r[Math.floor(this.random()*r.length)];if(!a)continue;r!==t&&r.splice(r.indexOf(a),1),t.splice(t.indexOf(a),1);const o=this.cardLevel(a.id),l=a.kind==="power"||a.id==="shock"||a.id==="electric-shot",c=l&&o===4?"Mythical":l&&o===3?"Legendary":a.rarity;this.cardChoices.push({id:a.id,title:a.title,description:a.description,level:o,nextLevel:o+1,rarity:c,kind:a.kind})}this.status="cards"}}const ur={x:0,y:0},i_={Space:"dash",KeyF:"special",KeyR:"reload",Digit1:"swap",Tab:"swap"},s_=new Set(["KeyW","KeyA","KeyS","KeyD","ArrowUp","ArrowLeft","ArrowDown","ArrowRight","KeyE","KeyQ","ShiftLeft","ShiftRight"]);function pa(s,t,e){const n=Math.hypot(s,t);if(n<=e)return{x:0,y:0};const i=(Math.min(n,1)-e)/(1-e)/n;return{x:s*i,y:t*i}}function r_(s,t,e){return s<=.26&&t>=.86&&e>=0&&e<=145}function un(){return{from:0,started:0,armed:!0}}function a_(s,t,e){return t<=.26?(s.from=t,s.started=0,s.armed=!0,!1):s.armed?(s.started||(s.started=e),e-s.started>145?(s.armed=!1,!1):r_(s.from,t,e-s.started)?(s.armed=!1,!0):!1):!1}function lu(s){const t=document.createElement("div");t.className="touch-stick",t.dataset.stick=s,t.setAttribute("role","group"),t.setAttribute("aria-label",s==="move"?"Rörelse och dash":"Sikta och skjut");const e=document.createElement("span");return e.className="touch-knob",t.append(e),{element:t,pointerId:null,origin:ur,vector:ur,swipe:un()}}function o_(s){return s instanceof Element&&!!s.closest('button, a[href], input, select, textarea, [contenteditable], [role="button"]')}function l_(s){return s instanceof Element&&!!s.closest("input, select, textarea, [contenteditable]")}function cu(s,t){try{s.setPointerCapture?.(t)}catch(e){if(!(e instanceof DOMException)||e.name!=="NotFoundError")throw e}}class c_{listeners=new AbortController;keys=new Set;actions=new Set;moveStick=lu("move");aimStick=lu("aim");touchControls=document.createElement("div");touchHeld=new Map;surface;aimAt;enabled=!1;hasTouch=!1;mouse=null;mouseButtons=0;lastAim={x:0,y:-1};aimMode="mouse";dashIntent=null;specialIntent=null;padButtons=null;padIndex=null;padMoveSwipe=un();padAimSwipe=un();settings={moveDeadzone:.17,aimDeadzone:.2,invertAimX:!1,invertAimY:!1,swipes:!0};constructor(t,e){this.surface=t,this.aimAt=e;const n=this.listeners.signal,i={signal:n},r=window.matchMedia?.("(any-pointer: coarse)");this.hasTouch=navigator.maxTouchPoints>0||r?.matches===!0,r?.addEventListener("change",this.onPointerCapability,i),window.addEventListener("keydown",this.keyDown,i),window.addEventListener("keyup",this.keyUp,i),window.addEventListener("pointerdown",this.observePointer,{signal:n,capture:!0}),window.addEventListener("pointermove",this.pointerMove,i),window.addEventListener("pointerup",this.pointerUp,i),window.addEventListener("pointercancel",this.pointerUp,i),window.addEventListener("blur",this.onBlur,i),document.addEventListener("visibilitychange",this.onVisibility,i),t.addEventListener("pointerdown",this.pointerDown,i),t.addEventListener("contextmenu",this.onContextMenu,i),this.mountTouchControls(),this.setEnabled(!1)}setEnabled(t){this.enabled!==t&&this.clear(),this.enabled=t,this.updateTouchControls()}configure(t){this.settings={...this.settings,...t},this.settings.moveDeadzone=Math.max(0,Math.min(.9,this.settings.moveDeadzone)),this.settings.aimDeadzone=Math.max(0,Math.min(.9,this.settings.aimDeadzone)),this.padMoveSwipe=un(),this.padAimSwipe=un(),this.moveStick.swipe=un(),this.aimStick.swipe=un()}clear(){this.keys.clear(),this.actions.clear(),this.mouseButtons=0,this.dashIntent=null,this.specialIntent=null,this.padButtons=null,this.padIndex=null,this.padMoveSwipe=un(),this.padAimSwipe=un(),this.touchHeld.clear(),this.releaseStick(this.moveStick),this.releaseStick(this.aimStick)}dispose(){this.clear(),this.listeners.abort(),this.touchControls.remove()}sample(){if(!this.enabled)return{moveX:0,moveY:0,aimX:this.lastAim.x,aimY:this.lastAim.y,attack:!1,interact:!1};const t=this.readPad(),e=pa(Number(this.keys.has("KeyD")||this.keys.has("ArrowRight"))-Number(this.keys.has("KeyA")||this.keys.has("ArrowLeft")),Number(this.keys.has("KeyS")||this.keys.has("ArrowDown"))-Number(this.keys.has("KeyW")||this.keys.has("ArrowUp")),0),n=this.moveStick.pointerId!==null?this.moveStick.vector:e.x||e.y?e:t.move,i=this.aimStick.pointerId!==null,r=i&&(this.aimStick.vector.x!==0||this.aimStick.vector.y!==0);if(i)r&&(this.lastAim=this.aimStick.vector),this.aimMode="stick";else if(t.aim.x||t.aim.y)this.lastAim=t.aim,this.aimMode="stick";else if(this.mouse&&this.aimMode==="mouse"){const c=this.aimAt(this.mouse.x,this.mouse.y);Number.isFinite(c.x)&&Number.isFinite(c.y)&&Math.hypot(c.x,c.y)>.001&&(this.lastAim=c)}let a=!1,o=!1;for(const c of this.touchHeld.values())c==="block"&&(a=!0),c==="interact"&&(o=!0);const l={moveX:n.x,moveY:n.y,aimX:this.lastAim.x,aimY:this.lastAim.y,attack:i?r:!!(this.mouseButtons&1)||t.attack,block:!!(this.mouseButtons&2)||this.keys.has("KeyQ")||this.keys.has("ShiftLeft")||this.keys.has("ShiftRight")||t.block||a,interact:this.keys.has("KeyE")||t.interact||o,dash:this.actions.has("dash"),dashX:this.dashIntent?.direction.x,dashY:this.dashIntent?.direction.y,dashPower:this.dashIntent?.power,special:this.actions.has("special"),specialX:this.specialIntent?.x,specialY:this.specialIntent?.y,reload:this.actions.has("reload"),swap:this.actions.has("swap")};return this.actions.clear(),this.dashIntent=null,this.specialIntent=null,l}readPad(){const t=navigator.getGamepads?.(),e=t&&Array.from(t).find(u=>u?.connected);if(!e)return this.padButtons=null,this.padIndex=null,{move:ur,aim:ur,attack:!1,block:!1,interact:!1};this.padIndex!==e.index&&(this.padButtons=null,this.padIndex=e.index,this.padMoveSwipe=un(),this.padAimSwipe=un());const n=e.buttons.map(u=>u.pressed);if(this.padButtons){const u=d=>n[d]&&!this.padButtons?.[d];u(0)&&this.actions.add("dash"),u(2)&&this.actions.add("reload"),u(3)&&this.actions.add("swap"),u(5)&&this.actions.add("special")}const i=e.axes[0]??0,r=e.axes[1]??0,a=(e.axes[2]??0)*(this.settings.invertAimX?-1:1),o=(e.axes[3]??0)*(this.settings.invertAimY?-1:1),l=performance.now();this.padButtons?(this.detectSwipe(this.padMoveSwipe,i,r,"dash",l),this.detectSwipe(this.padAimSwipe,a,o,"special",l)):(this.padMoveSwipe.armed=Math.hypot(i,r)<=.26,this.padAimSwipe.armed=Math.hypot(a,o)<=.26),this.padButtons=n;const c=pa(i,r,this.settings.moveDeadzone),h=pa(a,o,this.settings.aimDeadzone);return{move:c,aim:h,attack:!!n[7]||Math.hypot(h.x,h.y)>.22,block:!!(n[4]||n[6]),interact:!!n[1]}}keyDown=t=>{if(!this.enabled||l_(t.target)||t.ctrlKey||t.metaKey||t.altKey||(t.code==="Space"||t.code==="Tab")&&o_(t.target))return;const e=i_[t.code];e&&(t.preventDefault(),t.repeat||this.actions.add(e)),s_.has(t.code)&&(t.preventDefault(),this.keys.add(t.code))};keyUp=t=>{this.keys.delete(t.code)};pointerDown=t=>{!this.enabled||t.pointerType==="touch"||t.button!==0&&t.button!==2||(this.mouse={x:t.clientX,y:t.clientY},this.aimMode="mouse",this.mouseButtons|=t.button===0?1:2)};pointerMove=t=>{if(this.enabled){if(this.moveStick.pointerId===t.pointerId){this.moveTouchStick(this.moveStick,"dash",t);return}if(this.aimStick.pointerId===t.pointerId){this.moveTouchStick(this.aimStick,"special",t);return}t.pointerType!=="touch"&&(t.target!==this.surface&&this.mouseButtons===0||(this.mouse={x:t.clientX,y:t.clientY},this.aimMode="mouse",this.mouseButtons&=t.buttons))}};pointerUp=t=>{this.touchHeld.delete(t.pointerId),this.moveStick.pointerId===t.pointerId&&this.releaseStick(this.moveStick),this.aimStick.pointerId===t.pointerId&&this.releaseStick(this.aimStick),t.pointerType!=="touch"&&(this.mouseButtons&=t.buttons)};observePointer=t=>{t.pointerType==="touch"&&!this.hasTouch&&(this.hasTouch=!0,this.updateTouchControls())};onPointerCapability=t=>{t.matches&&!this.hasTouch&&(this.hasTouch=!0,this.updateTouchControls())};updateTouchControls(){this.touchControls.hidden=!this.enabled||!this.hasTouch,this.touchControls.classList.toggle("is-active",this.enabled),this.touchControls.classList.toggle("has-touch",this.hasTouch)}onContextMenu=t=>{this.enabled&&t.preventDefault()};onBlur=()=>{this.clear()};onVisibility=()=>{document.hidden&&this.clear()};mountTouchControls(){this.touchControls.className="touch-controls";const t=document.createElement("div");t.className="touch-actions";const e=[["dash","Dash"],["special","Special"],["block","Block"],["interact","Använd"],["reload","Ladda"],["swap","Byt"]];for(const[n,i]of e){const r=document.createElement("button");r.type="button",r.dataset.action=n,r.textContent=i;const a=this.listeners.signal;r.addEventListener("pointerdown",l=>{this.enabled&&(l.preventDefault(),cu(r,l.pointerId),n==="block"||n==="interact"?this.touchHeld.set(l.pointerId,n):this.actions.add(n))},{signal:a});const o=l=>{this.touchHeld.delete(l.pointerId)};r.addEventListener("lostpointercapture",o,{signal:a}),r.addEventListener("click",l=>{!this.enabled||l.detail!==0||n==="block"||n==="interact"||this.actions.add(n)},{signal:a}),t.append(r)}this.bindStick(this.moveStick),this.bindStick(this.aimStick),this.touchControls.addEventListener("contextmenu",this.onContextMenu,{signal:this.listeners.signal}),this.touchControls.append(this.moveStick.element,t,this.aimStick.element),this.surface.parentElement?.append(this.touchControls)}bindStick(t){const e=this.listeners.signal;t.element.addEventListener("pointerdown",n=>{!this.enabled||t.pointerId!==null||n.pointerType==="mouse"||(n.preventDefault(),t.pointerId=n.pointerId,t.origin={x:n.clientX,y:n.clientY},cu(t.element,n.pointerId),t.element.classList.add("is-held"))},{signal:e}),t.element.addEventListener("lostpointercapture",n=>{t.pointerId===n.pointerId&&this.releaseStick(t)},{signal:e})}moveTouchStick(t,e,n){const i=Math.max(28,t.element.clientWidth*.39),r=(n.clientX-t.origin.x)/i,a=(n.clientY-t.origin.y)/i,o=e==="special",l=pa(r,a,o?this.settings.aimDeadzone:this.settings.moveDeadzone),c=o&&this.settings.invertAimX?-1:1,h=o&&this.settings.invertAimY?-1:1;t.vector={x:l.x*c,y:l.y*h},t.element.style.setProperty("--stick-x",`${l.x*i}px`),t.element.style.setProperty("--stick-y",`${l.y*i}px`),this.detectSwipe(t.swipe,r*c,a*h,e,n.timeStamp)}detectSwipe(t,e,n,i,r){const a=Math.hypot(e,n);if(!this.settings.swipes||!a_(t,a,r))return;const o={x:e/a,y:n/a};if(i==="dash"){const l=1-(r-t.started)/145,c=Math.min(1,(a-.86)/.65);this.dashIntent={direction:o,power:.76+.22*l+.3*c}}else this.specialIntent=o;this.actions.add(i)}releaseStick(t){const e=t.pointerId;t.pointerId=null,t.vector=ur,t.swipe=un(),t.element.classList.remove("is-held"),t.element.style.setProperty("--stick-x","0px"),t.element.style.setProperty("--stick-y","0px"),e!==null&&t.element.hasPointerCapture?.(e)&&t.element.releasePointerCapture(e)}}const Cr=["wood","stone","ore","scrap","essence"],ad=["strength","agility","vitality","precision"],gn=["Common","Uncommon","Rare","Epic","Legendary","Relic","Mythical"],Fa=["melee","ranged","armor"],od=["mossling","sparkwing"],h_=["egg","juvenile","adult"],ld=["home","expedition","patrol"],u_=1e9,$n={hearth:{label:"Härd",requires:[],phases:[{label:"Röj gläntan",cost:{}},{label:"Lägg stenringen",cost:{stone:3}},{label:"Tänd elden",cost:{wood:3}}]},home:{label:"Stuga",requires:["hearth"],phases:[{label:"Lägg grunden",cost:{stone:5}},{label:"Sätt syllar och res reglarna",cost:{wood:8}},{label:"Spika väggar, golv och tak",cost:{wood:8,scrap:2}},{label:"Möblera stugan",cost:{wood:3}}]},forge:{label:"Smedja",requires:["hearth"],phases:[{label:"Lägg grunden",cost:{stone:5}},{label:"Res reglarna",cost:{wood:6}},{label:"Lägg taket",cost:{wood:4}},{label:"Montera ässjan",cost:{stone:3,ore:3}}]},shop:{label:"Handelsbod",requires:["hearth","stash"],phases:[{label:"Lägg golvet",cost:{wood:5,stone:2}},{label:"Res väggar och tak",cost:{wood:6}},{label:"Montera disken",cost:{wood:3,scrap:2}}]},questboard:{label:"Missionshus",requires:["hearth"],phases:[{label:"Lägg grunden",cost:{stone:3}},{label:"Res stommen",cost:{wood:5}},{label:"Häng upp uppdragstavlan",cost:{wood:2,scrap:1}}]},stash:{label:"Förråd",requires:["hearth"],phases:[{label:"Lägg golvet",cost:{stone:3}},{label:"Res väggar och tak",cost:{wood:5}},{label:"Montera lådorna",cost:{wood:3}}]},hatchery:{label:"Kläckeri",requires:["hearth"],phases:[{label:"Röj och hägna in",cost:{wood:5}},{label:"Bygg ett skydd",cost:{wood:4,stone:2}},{label:"Montera kuvösen",cost:{scrap:4,essence:2}}]},ripperdoc:{label:"Implantatklinik",requires:["forge","questboard"],phases:[{label:"Lägg grunden",cost:{stone:5}},{label:"Res väggar och tak",cost:{wood:6,scrap:3}},{label:"Starta klinikens system",cost:{ore:6,essence:4}}]}},ys={dash:{label:"Kedjedash",cost:1,requires:[]},counter:{label:"Kontring",cost:1,requires:[]},"dual-wield":{label:"Dubbla pistoler",cost:2,requires:["dash"]},finisher:{label:"Luftavslut",cost:2,requires:["counter"]}},ka={"wood-bundle":{label:"Virke",cost:{scrap:3},gain:{wood:5}},"stone-bundle":{label:"Byggsten",cost:{scrap:3},gain:{stone:5}},"ore-bundle":{label:"Smältmalm",cost:{scrap:5},gain:{ore:3}}},Rr={"hydraulic-legs":{label:"Hydrauliska ben",description:"Ökad rörelsehastighet.",cost:{ore:4,scrap:6}},"infrared-optics":{label:"Infraröd optik",description:"Förstärkta distansträffar.",cost:{scrap:5,essence:3}},"titan-frame":{label:"Titanskelett",description:"Ökad maximal hälsa.",cost:{ore:8,scrap:3}},"neural-link":{label:"Neurolänk",description:"Snabbare återhämtning för specialförmågor.",cost:{scrap:7,essence:6}}},pe={katana:{label:"Katana",slot:"melee",cost:{ore:3,wood:1},mods:["wrap"]},pistol:{label:"Pistol",slot:"ranged",cost:{ore:2,scrap:2},mods:["sight","magazine","barrel"]},shotgun:{label:"Hagelgevär",slot:"ranged",cost:{ore:4,scrap:3},mods:["sight","magazine","barrel"]},machinegun:{label:"Kulspruta",slot:"ranged",cost:{ore:6,scrap:6},mods:["sight","magazine","barrel"]},launcher:{label:"Raketkastare",slot:"ranged",cost:{ore:9,scrap:6},mods:["sight","barrel"]},armor:{label:"Skyddsväst",slot:"armor",cost:{ore:2,scrap:3}},"ember-rune":{label:"Glödruna",slot:"rune",cost:{essence:3,stone:1}},"frost-rune":{label:"Frostruna",slot:"rune",cost:{essence:3,stone:1}},optic:{label:"Reflexsikte",slot:"sight",cost:{scrap:3,essence:1}},magazine:{label:"Större magasin",slot:"magazine",cost:{ore:2,scrap:2}},barrel:{label:"Precisionspipa",slot:"barrel",cost:{ore:3,scrap:1}},wrap:{label:"Handtagslindning",slot:"wrap",cost:{wood:1,scrap:2}}};function we(s,t=u_){return typeof s=="number"&&Number.isSafeInteger(s)&&s>=0?Math.min(s,t):0}function Sn(s){return typeof s=="object"&&s!==null&&!Array.isArray(s)?s:{}}function ps(s){return Array.isArray(s)?s:[]}function mn(s,t){return typeof t=="string"&&s.some(e=>e===t)}function ui(s,t){return typeof t=="string"&&Object.hasOwn(s,t)}function Bo(s,t){return Object.fromEntries(s.map(e=>[e,t(e)]))}const d_=Object.keys($n);function cd(s){return we(s)===s&&(s>=10||[1,2,4,5,7].includes(s))}function hd(s){return 1+Math.floor((Math.sqrt(1+s/12.5)-1)/2)}function f_(s){const t=new Map,e=new Map;for(const i of ps(s)){const r=Sn(i);if(typeof r.id!="string"||!r.id||!ui(pe,r.kind)||t.has(r.id))continue;const a=we(r.tier,5)||1;t.set(r.id,{id:r.id,kind:r.kind,level:we(r.level,a*3)||1,rarity:mn(gn,r.rarity)?r.rarity:"Common",tier:a,mods:{}}),e.set(r.id,r)}const n=new Set;for(const i of t.values()){const r=pe[i.kind];if(!mn(Fa,r.slot))continue;const a=e.get(i.id),o=typeof a.runeId=="string"?t.get(a.runeId):void 0;o&&pe[o.kind].slot==="rune"&&!n.has(o.id)&&(i.runeId=o.id,n.add(o.id));const l=Sn(a.mods);for(const c of r.mods??[]){const h=l[c],u=typeof h=="string"?t.get(h):void 0;u&&pe[u.kind].slot===c&&!n.has(u.id)&&(i.mods[c]=u.id,n.add(u.id))}}return t}function p_(s){const t=Sn(s),e=Sn(t.resources),n=Sn(t.buildings),i=Sn(t.hero),r=Sn(i.attributes),a=Sn(t.inventory),o=Sn(a.equipped),l=Sn(t.stats),c=f_(a.items),h={};for(const p of Fa){const x=o[p],g=typeof x=="string"?c.get(x):void 0;g&&pe[g.kind].slot===p&&(h[p]=g.id)}const u=new Map;let d=!1;for(const p of ps(t.pets)){const x=Sn(p);if(typeof x.id!="string"||!x.id||u.has(x.id)||!mn(od,x.species))continue;const g=mn(h_,x.stage)?x.stage:"egg";let m=mn(ld,x.assignment)&&g==="adult"?x.assignment:"home";m==="expedition"&&(d&&(m="home"),d=!0),u.set(x.id,{id:x.id,species:x.species,stage:g,assignment:m})}const f=we(i.xp);return{version:1,unlockedStage:we(t.unlockedStage,3)||1,resources:Bo(Cr,p=>we(e[p])),buildings:Bo(d_,p=>we(n[p],$n[p].phases.length)),hero:{level:hd(f),xp:f,rarity:mn(gn,i.rarity)?i.rarity:"Common",attributePoints:we(i.attributePoints),skillPoints:we(i.skillPoints),attributes:Bo(ad,p=>we(r[p])),skills:[...new Set(ps(i.skills).filter(p=>ui(ys,p)))],implants:[...new Set(ps(i.implants).filter(p=>ui(Rr,p)))]},inventory:{items:[...c.values()],equipped:h},pets:[...u.values()],milestones:[...new Set(ps(t.milestones).filter(cd))].sort((p,x)=>p-x),stats:{deaths:we(l.deaths),extractions:we(l.extractions),victories:we(l.victories)},completedRuns:[...new Set(ps(t.completedRuns).filter(p=>typeof p=="string"&&p.length>0))],nextId:we(t.nextId)||1}}function Vl(s){if(typeof s!="object"||s===null)return s;for(const t of Object.values(s))Vl(t);return Object.freeze(s)}function ds(s,t={}){for(const e of Cr)s.resources[e]=we(s.resources[e]+we(t[e]))}function Ln(s,t){if(Cr.some(e=>s.resources[e]<(t[e]??0)))return!1;for(const e of Cr)s.resources[e]-=t[e]??0;return!0}function Mn(s,t){return s.buildings[t]===$n[t].phases.length}function ma(s,t){return s.inventory.items.some(e=>e.runeId===t||Object.values(e.mods).includes(t))}function zo(s,t){let e;do e=t+s.nextId++;while(s.inventory.items.some(n=>n.id===e)||s.pets.some(n=>n.id===e));return e}class m_{#e;#i;#n=!1;constructor(t,e){this.#e=Vl(p_(t)),this.#i=e}get state(){return this.#e}#t(t){if(this.#n)return!1;const e=structuredClone(this.#e);if(!t(e))return!1;this.#n=!0;try{const n=Vl(e);return this.#i?.(n),this.#e=n,!0}finally{this.#n=!1}}gather(t,e=1){return!mn(Cr,t)||we(e)===0?!1:this.#t(n=>(ds(n,{[t]:e}),!0))}buildInfo(t){const e=$n[t],n=this.#e.buildings[t],i=e.phases[n];return{label:e.label,phase:n,completed:!i,next:i?.label??null,cost:{...i?.cost},blockedBy:e.requires.filter(r=>!Mn(this.#e,r))}}build(t){if(!ui($n,t))return!1;const e=this.buildInfo(t);return e.completed||e.blockedBy.length?!1:this.#t(n=>Ln(n,e.cost)?(n.buildings[t]++,!0):!1)}finishRun(t){if(!["death","extract","victory"].includes(t.outcome)||t.id&&this.#e.completedRuns.includes(t.id))return!1;const e=t.stage??1;return!Number.isInteger(e)||e<1||e>this.#e.unlockedStage?!1:this.#t(n=>{t.id&&n.completedRuns.push(t.id);const i=t.outcome==="death"?"deaths":t.outcome==="extract"?"extractions":"victories";n.stats[i]++,t.outcome==="victory"&&(n.unlockedStage=Math.max(n.unlockedStage,Math.min(3,e+1))),ds(n,t.secured),t.outcome!=="death"&&ds(n,t.loot),n.hero.xp=we(n.hero.xp+we(t.xp));const r=hd(n.hero.xp),a=r-n.hero.level;n.hero.level=r,n.hero.attributePoints=we(n.hero.attributePoints+a),n.hero.skillPoints=we(n.hero.skillPoints+a);for(const o of n.pets)o.assignment==="expedition"&&(o.assignment="home");return!0})}awardMilestone(t){return!cd(t)||this.#e.milestones.includes(t)?!1:this.#t(e=>(e.milestones.push(t),e.milestones.sort((n,i)=>n-i),ds(e,{essence:Math.min(t,10)}),!0))}spendAttribute(t){return!mn(ad,t)||!this.#e.hero.attributePoints?!1:this.#t(e=>(e.hero.attributePoints--,e.hero.attributes[t]++,!0))}learnSkill(t){if(!ui(ys,t))return!1;const e=ys[t],n=this.#e.hero;return n.skills.includes(t)||n.skillPoints<e.cost||e.requires.some(i=>!n.skills.includes(i))?!1:this.#t(i=>(i.hero.skillPoints-=e.cost,i.hero.skills.push(t),!0))}ascendHero(){return this.#t(t=>{const e=gn.indexOf(t.hero.rarity)+1;return e>=gn.length||t.hero.level<(e+1)*2||!Ln(t,{essence:e*4})?!1:(t.hero.rarity=gn[e],!0)})}trade(t){return!ui(ka,t)||!Mn(this.#e,"shop")?!1:this.#t(e=>{const n=ka[t];return Ln(e,n.cost)?(ds(e,n.gain),!0):!1})}installImplant(t){return!ui(Rr,t)||!Mn(this.#e,"ripperdoc")||this.#e.hero.implants.includes(t)?!1:this.#t(e=>Ln(e,Rr[t].cost)?(e.hero.implants.push(t),!0):!1)}forge(t){return!ui(pe,t)||!Mn(this.#e,"forge")?!1:this.#t(e=>Ln(e,pe[t].cost)?(e.inventory.items.push({id:zo(e,"item-"),kind:t,level:1,rarity:"Common",tier:1,mods:{}}),!0):!1)}equip(t){return this.#t(e=>{const n=e.inventory.items.find(r=>r.id===t);if(!n)return!1;const i=pe[n.kind].slot;return mn(Fa,i)?(e.inventory.equipped[i]=t,!0):!1})}upgradeItem(t){return this.#t(e=>{if(!Mn(e,"forge"))return!1;const n=e.inventory.items.find(i=>i.id===t);return!n||n.level>=n.tier*3||!Ln(e,{scrap:n.level+1})?!1:(n.level++,!0)})}ascendItem(t){return this.#t(e=>{if(!Mn(e,"forge"))return!1;const n=e.inventory.items.find(i=>i.id===t);return!n||n.tier>=5||n.level<n.tier*3||!Ln(e,{ore:n.tier*3,essence:n.tier*2})?!1:(n.tier++,!0)})}mergeItems(t,e){return t===e?!1:this.#t(n=>{if(!Mn(n,"forge")||ma(n,e)||Object.values(n.inventory.equipped).includes(e))return!1;const i=n.inventory.items.find(o=>o.id===t),r=n.inventory.items.find(o=>o.id===e);if(!i||!r||i.kind!==r.kind||i.tier!==r.tier||i.rarity!==r.rarity)return!1;const a=gn[gn.indexOf(i.rarity)+1];return a?(i.rarity=a,i.level=Math.max(i.level,r.level),n.inventory.items=n.inventory.items.filter(o=>o.id!==e),!0):!1})}salvageItem(t){return this.#t(e=>{if(!Mn(e,"forge")||ma(e,t)||Object.values(e.inventory.equipped).includes(t))return!1;const n=e.inventory.items.find(i=>i.id===t);return n?(e.inventory.items=e.inventory.items.filter(i=>i.id!==t),ds(e,{scrap:n.tier+n.level-1}),!0):!1})}socketRune(t,e){return this.#t(n=>{if(!Mn(n,"forge"))return!1;const i=n.inventory.items.find(a=>a.id===t);if(!i||!mn(Fa,pe[i.kind].slot))return!1;if(e===void 0)return delete i.runeId,!0;const r=n.inventory.items.find(a=>a.id===e);return!r||pe[r.kind].slot!=="rune"||ma(n,e)?!1:(i.runeId=e,!0)})}attachMod(t,e,n){return this.#t(i=>{if(!Mn(i,"forge"))return!1;const r=i.inventory.items.find(o=>o.id===t);if(!r||!pe[r.kind].mods?.includes(e))return!1;if(n===void 0)return delete r.mods[e],!0;const a=i.inventory.items.find(o=>o.id===n);return!a||pe[a.kind].slot!==e||ma(i,n)?!1:(r.mods[e]=n,!0)})}findEgg(t){return mn(od,t)?this.#t(e=>!Mn(e,"hatchery")||!Ln(e,{essence:1})?!1:(e.pets.push({id:zo(e,"pet-"),species:t,stage:"egg",assignment:"home"}),!0)):!1}petCare(t){return this.#t(e=>{const n=e.pets.find(i=>i.id===t);return!n||n.assignment!=="home"||n.stage==="adult"||!Ln(e,{essence:1})?!1:(n.stage=n.stage==="egg"?"juvenile":"adult",!0)})}assignPet(t,e){return mn(ld,e)?this.#t(n=>{const i=n.pets.find(r=>r.id===t);return!i||i.stage!=="adult"||e==="expedition"&&n.pets.some(r=>r.id!==t&&r.assignment==="expedition")?!1:(i.assignment=e,!0)}):!1}breedPets(t,e){return t===e?!1:this.#t(n=>{const i=n.pets.filter(r=>r.id===t||r.id===e);return i.length!==2||i.some(r=>r.stage!=="adult"||r.assignment!=="home")||i[0].species!==i[1].species||!Ln(n,{essence:3})?!1:(n.pets.push({id:zo(n,"pet-"),species:i[0].species,stage:"egg",assignment:"home"}),!0)})}}const hu={build:"Bygg",arsenal:"Arsenal",character:"Liv",pets:"Följeslagare",journal:"Journal"},dr={wood:"Trä",stone:"Sten",ore:"Malm",scrap:"Skrot",essence:"Essens"},g_={hearth:"Röj gläntan och bygg en lägereld.",home:"Bygg Livs stuga med ett tak över bädden.",forge:"Tillverka vapen, delar och runor.",shop:"Byt förnödenheter med återvändande expeditioner.",questboard:"Samla fältrapporter och förbered nästa uppdrag.",stash:"Förvara material och utrustning inför nästa försök.",hatchery:"Kläck ägg och låt dina följeslagare växa.",ripperdoc:"Förbered Liv för svårare expeditioner med teknologi."},x_={dash:"Förbättra utrymmet för snabba undanmanövrer.",counter:"Gör den tajmade pareringen till ett offensivt verktyg.","dual-wield":"Öppna vägen till ett snabbare avståndsbygge.",finisher:"Öppna ett avslut när fiendens balans bryts."},ga={strength:"Styrka",agility:"Smidighet",vitality:"Uthållighet",precision:"Precision"},xa={melee:"Närstrid",ranged:"Distans",armor:"Skydd"},v_={katana:"KAT",pistol:"PST",shotgun:"HAG",machinegun:"KSP",launcher:"RKT",armor:"VST","ember-rune":"ELD","frost-rune":"IS",optic:"SIK",magazine:"MAG",barrel:"PIP",wrap:"LIN"},ud="noll.loadout.ammo",Ys=60,ms={standard:{label:"Standard",description:"Vanliga projektiler med vapnets grundegenskaper."},hollow:{label:"Hålspets",description:"Högre skada mot lätt skyddade mål."},dumdum:{label:"Dumdum",description:"Mer balansskada mot oskyddade mål och sämre verkan mot rustning."},armor:{label:"Pansarbrytande",description:"Tränger igenom mål och kringgår tung rustning."},ice:{label:"Is",description:"Saktar ner träffade mål."},fire:{label:"Eld",description:"Antänder träffade mål."},poison:{label:"Gift",description:"Orsakar skada över tid."},electric:{label:"Elektrisk",description:"Laddar träffen med elektricitet."}};function Hl(s){return typeof s=="string"&&Object.hasOwn(ms,s)}function __(){try{const s=JSON.parse(localStorage.getItem(ud)??"{}");return!s||typeof s!="object"||Array.isArray(s)?{}:Object.fromEntries(Object.entries(s).filter(t=>Hl(t[1])))}catch{return{}}}function dn(s){return Object.keys(s)}function Rt(s,t="",e=""){const n=document.createElement(s);return t&&(n.className=t),e&&(n.textContent=e),n}function Ci(s){return dn(dr).filter(t=>(s[t]??0)>0).map(t=>`${s[t]} ${dr[t].toLocaleLowerCase("sv-SE")}`).join(" · ")}function cn(s,t=""){const e=Rt("section","hideout-section");return e.append(Rt("h3","",s)),t&&e.append(Rt("p","hideout-muted",t)),e}function $e(s,t,e="ready"){const n=Rt("article","hideout-item");n.dataset.state=e;const i=Rt("div");i.append(Rt("strong","",s),Rt("span","hideout-detail",t));const r=Rt("div","hideout-actions");return n.append(i,r),{view:n,text:i,actions:r}}class y_{root;progression;onChange;activeTab="build";message="";selectedItem="";inventoryPage=0;ammoByItem=__();constructor(t,e,n){this.root=t,this.progression=e,this.onChange=n,t.classList.add("hideout-panel")}select(t){this.activeTab=t,this.message="",this.render()}activeAmmo(){const t=this.progression.state.inventory.equipped.ranged,e=t?this.ammoByItem[t]:void 0;return Hl(e)?e:"standard"}selectAmmo(t,e){this.ammoByItem[t]=e;try{localStorage.setItem(ud,JSON.stringify(this.ammoByItem))}catch{}this.message=`${ms[e].label} laddad för nästa expedition.`,this.onChange?.(),this.render()}render(){const t=document.activeElement instanceof HTMLElement&&this.root.contains(document.activeElement)?document.activeElement.dataset.campAction:void 0,e=Rt("nav","hideout-nav");e.setAttribute("aria-label","Fristaden");for(const r of dn(hu)){const a=Rt("button","hideout-tab",hu[r]);a.type="button",a.dataset.campAction=`tab-${r}`,a.setAttribute("aria-pressed",String(this.activeTab===r)),a.addEventListener("click",()=>this.select(r)),e.append(a)}const n=Rt("p","hideout-status",this.message);n.setAttribute("role","status");const i={build:()=>this.renderBuild(),arsenal:()=>this.renderArsenal(),character:()=>this.renderCharacter(),pets:()=>this.renderPets(),journal:()=>this.renderJournal()};if(this.root.replaceChildren(e,this.renderResources(),n,i[this.activeTab]()),t){const r=Array.from(this.root.querySelectorAll("[data-camp-action]")).find(a=>a.dataset.campAction===t);r&&!r.hasAttribute("disabled")&&r.focus({preventScroll:!0})}}action(t,e,n,i=!1,r=""){const a=Rt("button","hideout-action",e);return a.type="button",a.dataset.campAction=t,a.disabled=i,a.addEventListener("click",()=>{try{const o=n(),l=o!==!1&&o!==null&&!(typeof o=="object"&&o!==null&&"ok"in o&&o.ok===!1);this.message=l?r:"Handlingen kan inte genomföras ännu.",l&&this.onChange?.()}catch(o){this.message=o instanceof Error?o.message:"Handlingen kunde inte genomföras."}this.render()}),a}canPay(t){return dn(dr).every(e=>this.progression.state.resources[e]>=(t[e]??0))}renderResources(){const t=Rt("div","hideout-inventory");t.setAttribute("aria-label","Material i förrådet");for(const e of dn(dr)){const n=Rt("div","hideout-resource");n.append(Rt("span","",dr[e]),Rt("b","",String(this.progression.state.resources[e]))),t.append(n)}return t}renderBuild(){const t=Rt("div"),e=cn("Samla material"),n=Rt("div","hideout-actions");n.append(this.action("gather-wood","Samla ved",()=>this.progression.gather("wood",2),!1,"+2 trä"),this.action("gather-stone","Bryt kalksten",()=>this.progression.gather("stone",2),!1,"+2 sten"),this.action("gather-scrap","Röj skrot",()=>this.progression.gather("scrap",1),!1,"+1 skrot")),e.append(n),t.append(e);const i=cn("Byggprojekt"),r=Rt("div","hideout-list");for(const a of dn($n)){const o=this.progression.buildInfo(a),l=o.blockedBy.length>0,c=!l&&this.canPay(o.cost),h=o.completed?"I drift":l?`${g_[a]} Först ${o.blockedBy.map(f=>$n[f].label.toLocaleLowerCase("sv-SE")).join(", ")}.`:`${o.next??"Bygg"}${Ci(o.cost)?` · ${Ci(o.cost)}`:""}`,u=$e(o.label,h,o.completed?"done":c?"ready":"locked"),d=Rt("div","hideout-construction");d.setAttribute("aria-label",`${o.phase} av ${$n[a].phases.length} delsteg`);for(let f=0;f<$n[a].phases.length;f+=1){const p=Rt("span");p.dataset.built=String(f<o.phase),d.append(p)}u.text.append(d),o.completed||u.actions.append(this.action(`build-${a}`,"Arbeta",()=>this.progression.build(a),!c,`${o.label} uppdaterad.`)),r.append(u.view)}return i.append(r),t.append(i),t}renderCharacter(){const t=Rt("div"),e=this.progression.state.hero,n=cn(`Liv · nivå ${e.level}`,`${e.rarity} · ${e.xp} XP · ${e.attributePoints} attributpoäng`),i=Rt("div","hideout-attributes");for(const c of dn(ga)){const h=c,u=$e(ga[h],String(e.attributes[h]));u.actions.append(this.action(`attribute-${h}`,"+",()=>this.progression.spendAttribute(h),e.attributePoints<1,`${ga[h]} ökade.`)),u.actions.firstElementChild?.setAttribute("aria-label",`Höj ${ga[h].toLocaleLowerCase("sv-SE")}`),i.append(u.view)}n.append(i);const r=cn("Färdighetsträd",`${e.skillPoints} färdighetspoäng`);for(const c of dn(ys)){const h=ys[c],u=e.skills.includes(c),d=h.requires.filter(x=>!e.skills.includes(x)),f=d.length?` · Först ${d.map(x=>ys[x].label).join(", ")}`:"",p=$e(h.label,u?"Upplåst":`${x_[c]} · ${h.cost} poäng${f}`,u?"done":d.length?"locked":"ready");u||p.actions.append(this.action(`skill-${c}`,"Lär dig",()=>this.progression.learnSkill(c),e.skillPoints<h.cost||!!d.length,`${h.label} upplåst.`)),r.append(p.view)}t.append(n,r);const a=gn.indexOf(e.rarity)+1;if(a<gn.length){const c=a*4,h=(a+1)*2,u=cn("Minnesresonans",`Nästa steg ${gn[a]} · Nivå ${h} · ${c} essens`);u.append(this.action("ascend-hero","Stärk resonansen",()=>this.progression.ascendHero(),e.level<h||!this.canPay({essence:c}),"Minnesresonansen har stärkts.")),t.append(u)}const o=this.progression.buildInfo("ripperdoc").completed,l=cn("Implantatklinik",o?"Installera teknik för nästa expedition.":"Bygg implantatkliniken för att installera teknik.");if(o)for(const c of dn(Rr)){const h=Rr[c],u=e.implants.includes(c),d=$e(h.label,u?h.description:`${h.description} · ${Ci(h.cost)}`,u?"done":this.canPay(h.cost)?"ready":"locked");u||d.actions.append(this.action(`implant-${c}`,"Installera",()=>this.progression.installImplant(c),!this.canPay(h.cost),`${h.label} installerad.`)),l.append(d.view)}return t.append(l),t}renderJournal(){const t=this.progression.state.stats,e=cn("Fältrapport"),n=this.progression.buildInfo("hearth").completed,i=this.progression.buildInfo("questboard").completed;return e.append($e("En plats att vakna på",n?"Liv har en plats att återvända till.":"Röj tomten och färdigställ lägerelden.",n?"done":"ready").view,$e("En signal under Salisbury",i?"Välj nästa expedition när du har förberett utrustningen.":"Färdigställ uppdragstavlan vid lägret.",i?"ready":"locked").view,$e("Dödsfall",String(t.deaths)).view,$e("Extraktioner",String(t.extractions)).view,$e("Kartsegrar",String(t.victories)).view,$e("Endless",this.progression.state.milestones.length?`Säkrade minuter ${this.progression.state.milestones.join(", ")}`:"Inga milstolpar säkrade").view),e}renderArsenal(){const t=Rt("div");this.progression.state.inventory;const e=this.progression.buildInfo("forge").completed,n=this.renderEquipment(),i=this.renderInventory(e),r=cn("Smedja",e?"Välj ett recept.":"Färdigställ smedjan innan du kan tillverka och bearbeta utrustning.");if(e)for(const l of dn(pe)){const c=pe[l],h=this.canPay(c.cost),u=$e(c.label,Ci(c.cost),h?"ready":"locked");u.actions.append(this.action(`forge-${l}`,"Tillverka",()=>this.progression.forge(l),!h,`${c.label} tillverkad.`)),r.append(u.view)}const a=this.progression.buildInfo("shop").completed,o=cn("Handelsbod",a?"Byt material i disken.":"Bygg handelsboden för att börja handla.");if(a)for(const l of dn(ka)){const c=ka[l],h=this.canPay(c.cost),u=$e(c.label,`${Ci(c.gain)} för ${Ci(c.cost)}`,h?"ready":"locked");u.actions.append(this.action(`trade-${l}`,"Byt",()=>this.progression.trade(l),!h,"Material lagt i förrådet.")),o.append(u.view)}return t.append(n,i,r,o),t}inspectItem(t){const n=this.progression.state.inventory.items.findIndex(i=>i.id===t);n<0||(this.selectedItem=this.selectedItem===t?"":t,this.inventoryPage=Math.floor(n/Ys),this.message="",this.render())}renderEquipment(){const t=this.progression.state.inventory,e=cn("Utrustad"),n=Rt("div","hideout-equipment");for(const r of dn(xa)){const a=t.items.find(l=>l.id===t.equipped[r]);if(!a){const l=Rt("div","hideout-slot hideout-slot-empty");l.append(Rt("span","",xa[r]),Rt("strong","","Tom plats")),n.append(l);continue}const o=Rt("button","hideout-slot");o.type="button",o.dataset.campAction=`slot-${r}`,o.dataset.rarity=a.rarity.toLowerCase(),o.setAttribute("aria-pressed",String(this.selectedItem===a.id)),o.setAttribute("aria-label",`${xa[r]}, ${pe[a.kind].label}, ${a.rarity}`),o.append(Rt("span","",xa[r]),Rt("strong","",pe[a.kind].label)),o.addEventListener("click",()=>this.inspectItem(a.id)),n.append(o)}e.append(n);const i=t.equipped.ranged;if(i){const r=this.activeAmmo(),a=Rt("div","hideout-ammo"),o=this.pick("Ammunition till distansvapnet",dn(ms).map(h=>({id:h,label:ms[h].label})));o.id="hideout-ammo-select",o.dataset.campAction="ammo",o.value=r,o.addEventListener("change",()=>{Hl(o.value)&&this.selectAmmo(i,o.value)});const l=Rt("label","","Ammunition");l.htmlFor=o.id;const c=Rt("p","hideout-muted",ms[r].description);c.id="hideout-ammo-description",o.setAttribute("aria-describedby",c.id),a.append(l,o,c),e.append(a)}return e}renderInventory(t){const e=this.progression.state.inventory,n=e.items.length,i=Math.max(1,Math.ceil(n/Ys));this.inventoryPage=Math.min(this.inventoryPage,i-1);const r=this.inventoryPage*Ys,a=e.items.slice(r,r+Ys),o=new Set(Object.values(e.equipped)),l=cn("Ryggsäck",`${n} föremål`),c=Rt("div","hideout-pack");c.setAttribute("aria-label","Ryggsäck, tio kolumner och sex rader");for(let u=0;u<Ys;u+=1){const d=a[u];if(!d){const x=Rt("span","hideout-pack-empty");x.setAttribute("aria-hidden","true"),c.append(x);continue}const f=Rt("button","hideout-pack-cell",v_[d.kind]);f.type="button",f.dataset.campAction=`item-${d.id}`,f.dataset.rarity=d.rarity.toLowerCase(),f.dataset.equipped=String(o.has(d.id)),f.setAttribute("aria-pressed",String(this.selectedItem===d.id));const p=`${pe[d.kind].label}, ${d.rarity}, nivå ${d.level}${o.has(d.id)?", utrustad":""}`;f.title=p,f.setAttribute("aria-label",p),f.addEventListener("click",()=>this.inspectItem(d.id)),c.append(f)}if(l.append(c),i>1){const u=Rt("div","hideout-actions"),d=f=>{this.inventoryPage+=f,this.selectedItem=""};u.append(this.action("inventory-prev","Föregående",()=>d(-1),this.inventoryPage===0),Rt("span","hideout-muted",`${this.inventoryPage+1} / ${i}`),this.action("inventory-next","Nästa",()=>d(1),this.inventoryPage>=i-1)),l.append(u)}const h=a.find(u=>u.id===this.selectedItem);if(h){const u=o.has(h.id),d=`${h.rarity} · Tier ${h.tier} · Nivå ${h.level}${u?" · Utrustad":""}`,f=$e(pe[h.kind].label,d,u?"done":"ready");f.view.dataset.rarity=h.rarity.toLowerCase(),l.append(f.view,this.renderItemActions(h,t,u))}return l}renderItemActions(t,e,n){const i=Rt("div","hideout-item-options"),r=Rt("div","hideout-actions"),a=pe[t.kind],o=["melee","ranged","armor"].includes(a.slot);if(o&&r.append(this.action(`equip-${t.id}`,"Utrusta",()=>this.progression.equip(t.id),n,`${a.label} utrustad.`)),!e)return i.append(r),i;r.append(this.action(`upgrade-${t.id}`,`Uppgradera · ${t.level+1} skrot`,()=>this.progression.upgradeItem(t.id),t.level>=t.tier*3||!this.canPay({scrap:t.level+1}),"Föremålet fick en ny nivå."),this.action(`ascend-${t.id}`,`Höj tier · ${Ci({ore:t.tier*3,essence:t.tier*2})}`,()=>this.progression.ascendItem(t.id),t.level<t.tier*3||t.tier>=5||!this.canPay({ore:t.tier*3,essence:t.tier*2}),"Föremålet har nått nästa tier.")),i.append(r);const l=this.progression.state.inventory.items,c=this.mountedIds(),h=l.filter(p=>p.id!==t.id&&p.kind===t.kind&&p.tier===t.tier&&p.rarity===t.rarity&&!c.has(p.id)&&!Object.values(this.progression.state.inventory.equipped).includes(p.id)),u=gn[gn.indexOf(t.rarity)+1];if(h.length&&u){const p=this.pick("Välj förbrukad kopia",h.map((g,m)=>({id:g.id,label:`${a.label} ${m+1} · Nivå ${g.level}`}))),x=Rt("div","hideout-actions");x.append(p,this.action(`merge-${t.id}`,`Slå ihop · ${u}`,()=>this.progression.mergeItems(t.id,p.value),!1,"Kopiorna förenades.")),i.append(x)}const d=l.filter(p=>pe[p.kind].slot==="rune"&&!c.has(p.id)),f=l.find(p=>p.id===t.runeId);if(f&&i.append(this.action(`unsocket-${t.id}`,`Ta loss ${pe[f.kind].label}`,()=>this.progression.socketRune(t.id),!1,"Runan ligger nu lös i förrådet.")),d.length&&o){const p=this.pick("Välj runa",d.map(g=>({id:g.id,label:`${pe[g.kind].label} · ${g.rarity}`}))),x=Rt("div","hideout-actions");x.append(p,this.action(`socket-${t.id}`,"Sätt i runa",()=>this.progression.socketRune(t.id,p.value),!1,"Runan är infattad.")),i.append(x)}for(const p of a.mods??[]){const x=l.find(M=>M.id===t.mods[p]),g=l.filter(M=>pe[M.kind].slot===p&&!c.has(M.id)),m=Rt("div","hideout-actions");if(x&&m.append(this.action(`detach-${t.id}-${p}`,`Ta loss ${pe[x.kind].label}`,()=>this.progression.attachMod(t.id,p),!1,"Delen ligger nu lös i förrådet.")),g.length){const M=this.pick("Välj kompatibel del",g.map(S=>({id:S.id,label:pe[S.kind].label})));m.append(M,this.action(`attach-${t.id}-${p}`,"Montera",()=>this.progression.attachMod(t.id,p,M.value),!1,"Delen monterades."))}m.childElementCount&&i.append(m)}if(!n&&!c.has(t.id)){const p=Rt("details","hideout-salvage");p.append(Rt("summary","","Bryt ned föremålet"),Rt("p","hideout-muted",`${a.label} förbrukas och blir material.`)),p.append(this.action(`salvage-${t.id}`,"Bekräfta nedbrytning",()=>this.progression.salvageItem(t.id),!1,"Material lagt i förrådet.")),i.append(p)}return i}mountedIds(){const t=new Set;for(const e of this.progression.state.inventory.items){e.runeId&&t.add(e.runeId);for(const n of Object.values(e.mods))t.add(n)}return t}pick(t,e){const n=Rt("select","hideout-select");n.setAttribute("aria-label",t);for(const i of e){const r=Rt("option","",i.label);r.value=i.id,n.append(r)}return n}renderPets(){const t=this.progression.state.pets,e=this.progression.buildInfo("hatchery").completed,n=cn("Djurhuset",e?"Sköt om djuren och välj vem som följer med ut.":"Bygg ett djurhus för att ta hand om dina fynd.");t.length||n.append(Rt("p","hideout-empty","Inga ägg ännu. Skaffa essens under en expedition."));for(const i of t)n.append(this.renderPet(i,e));if(e){const i=Rt("div","hideout-actions"),r=this.progression.state.resources.essence<1;i.append(this.action("egg-mossling","Kalkrävsägg · 1 essens",()=>this.progression.findEgg("mossling"),r,"Kalkrävsägget ligger i djurhuset."),this.action("egg-sparkwing","Gnisterägg · 1 essens",()=>this.progression.findEgg("sparkwing"),r,"Gnisterägget ligger i djurhuset.")),n.append(i)}return n}renderPet(t,e){const n=t.species==="mossling"?"Kalkräv":"Gnistervinge",i={egg:"Ägg",juvenile:"Unge",adult:"Vuxen"},r={home:"Vila",patrol:"Patrull",expedition:"Expedition"},a=$e(n,[i[t.stage],r[t.assignment]].filter(Boolean).join(" · "),t.assignment==="expedition"?"done":"ready");if(e){const o=this.progression.state.resources.essence;if(t.stage!=="adult"){const l=t.stage==="egg"?"Kläck · 1 essens":"Mata · 1 essens";a.actions.append(this.action(`care-${t.id}`,l,()=>this.progression.petCare(t.id),o<1,`${n} växte.`))}if(t.stage==="adult"){const l=[{id:"home",label:"Vila"},{id:"patrol",label:"Patrull"},{id:"expedition",label:"Expedition"}],c=this.progression.state.pets.some(u=>u.id!==t.id&&u.assignment==="expedition");for(const u of l){const d=t.assignment===u.id||u.id==="expedition"&&c;a.actions.append(this.action(`pet-${t.id}-${u.id}`,u.label,()=>this.progression.assignPet(t.id,u.id),d,`${n} tilldelad ${u.label.toLocaleLowerCase("sv-SE")}.`))}const h=this.progression.state.pets.filter(u=>u.stage==="adult"&&u.species===t.species&&u.id!==t.id&&u.assignment==="home");if(h.length&&t.assignment==="home"){const u=this.pick("Välj förälder",h.map((d,f)=>({id:d.id,label:`${n} ${f+1}`})));a.actions.append(u,this.action(`breed-${t.id}`,"Avla · 3 essens",()=>this.progression.breedPets(t.id,u.value),o<3,"Ett nytt ägg har lagts till."))}}}return a.view}}const M_={salisbury:{sky:1124133,ground:4215621,stone:8884871,forest:3560778,glow:8978400,sun:11530971,fill:11912902,fog:.022},quarry:{sky:1581348,ground:4999488,stone:9536633,forest:5260349,glow:16761736,sun:15192746,fill:10267071,fog:.027},vault:{sky:1122090,ground:2702661,stone:4610915,forest:3491415,glow:8060888,sun:10668259,fill:9219008,fog:.026},gobekli:{sky:3286815,ground:7493443,stone:10390120,forest:5457706,glow:16763010,sun:16765094,fill:12497060,fog:.02},desert:{sky:3217964,ground:6961990,stone:10580081,forest:4861261,glow:16755363,sun:16759950,fill:12101082,fog:.022},antarctica:{sky:1188914,ground:6458003,stone:6715008,forest:3497328,glow:10155519,sun:14020607,fill:10275071,fog:.02},hollow:{sky:1053478,ground:3487823,stone:5395060,forest:3486553,glow:11377663,sun:10140414,fill:10785256,fog:.022},hideout:{sky:2438964,ground:5398597,stone:7238756,forest:3558448,glow:16170881,sun:16766353,fill:11061964,fog:.019}};function Ta(s){let t=s>>>0;return()=>(t=Math.imul(1664525,t)+1013904223>>>0,t/4294967296)}function Li(s,t){const e=_r.smoothstep(Math.hypot(s,t),13,30);return-.035+(Math.sin(s*.19)*.42+Math.sin(t*.25+s*.08)*.28+Math.cos(s*.31-t*.23)*.13)*e}function Go(s){const t=Ta(s),e=new An(1,1,1,6,8,6),n=e.getAttribute("position"),i=new Float32Array(n.count*3),r=t()*6;for(let a=0;a<n.count;a++){const o=n.getX(a),l=n.getY(a),c=n.getZ(a),h=Math.sin(o*9+l*14+c*6+r),u=Math.sin(o*53+l*27-c*17+r),f=1-Math.pow(Math.abs(o)*2*Math.abs(l)*2*Math.abs(c)*2,1.15)*.22+h*.048+u*.021;n.setXYZ(a,o*f+.065*l,l*f+.024*Math.cos(o*10+c*6),c*f-.075*l);const p=.8+.14*h+.09*u+l*.2;i.set([p*.97,p,p*.94],a*3)}return e.setAttribute("color",new Ge(i,3)),e.computeVertexNormals(),e}function S_(s){const e=new Uint8Array(65536);for(let i=0;i<128;i++)for(let r=0;r<128;r++){const a=r/128*Math.PI*2,o=i/128*Math.PI*2,c=221+Math.sin(a*3+o*5+Math.cos(o*8))*Math.cos(o*9-a*7)*20-s()*31;e.set([c,c,c,255],(r+i*128)*4)}const n=new dc(e,128,128);return n.wrapS=n.wrapT=Pa,n.repeat.set(28,28),n.magFilter=ke,n.minFilter=pi,n.generateMipmaps=!0,n.needsUpdate=!0,n}function b_(s,t){const e=new Is(150,150,170,170);e.rotateX(-Math.PI/2);const n=e.getAttribute("position"),i=new Float32Array(n.count*3),r=new ct(s.ground),a=r.clone().multiplyScalar(1.28),o=r.clone().lerp(new ct(7693655),.29),l=new ct;for(let u=0;u<n.count;u++){const d=n.getX(u),f=n.getZ(u),p=Math.hypot(d,f),x=Math.sin(d*.3+f*.109)*Math.sin(f*.25-d*.17),g=Math.max(0,1-Math.abs(d+Math.sin(f*.14)*2.7)/3.5)*.65,m=Math.max(0,1-Math.abs(p-10.1)/1.95)*.45;l.copy(r).lerp(a,.43+x*.34).lerp(o,Math.max(g,m)).multiplyScalar(.78+t()*.29),i.set([l.r,l.g,l.b],u*3),n.setY(u,Li(d,f))}e.setAttribute("color",new Ge(i,3)),e.computeVertexNormals();const c=S_(t),h=new qt(e,new fe({vertexColors:!0,map:c,bumpMap:c,bumpScale:.08,roughness:.97}));return h.receiveShadow=!0,h}function E_(){const s=new Cs(1,1),t=s.getAttribute("position");for(let e=0;e<t.count;e++){const n=t.getX(e),i=t.getY(e),r=t.getZ(e),a=1+Math.sin(n*21-r*13+i*15)*.18;t.setXYZ(e,n*a,i*a,r*a)}return s.computeVertexNormals(),s}const w_=4,Wl=12,Vo=128,T_={tree:[8957776,11975030,13280617],crystal:[11967487,8813311,15194623],rock:[9669237,11905419,6973530]};function hn(s){return Math.max(-Wl,Math.min(Wl,Math.floor(s/w_)))}function Ho(s,t){return s+t*(Wl*2+1)}class A_{root=new Se;campStructures=new Se;capsule=new Se;construction=[];buildingProgress={};time=0;water=[];emitters=[];motes;biome;scenery=new Map;shakenTrees=new Set;trunkMesh;crownMesh;debrisMesh;debris=Array.from({length:Vo},()=>({life:0,x:0,y:0,z:0,vx:0,vy:0,vz:0,spin:0,size:0,color:0,leaf:!1}));debrisCursor=0;debrisActive=0;debrisRandom=Ta(25);matrix=new Jt;debrisTransform=new ve;debrisColor=new ct;scene;constructor(t){this.scene=t,this.scene.add(this.root),this.setBiome("salisbury")}setBiome(t,e=1933){if(this.biome===t&&e===this.root.userData.seed)return;this.clear(),this.biome=t,this.root.userData.seed=e;const n=M_[t],i=Ta(e);this.debrisRandom=Ta(e^8337828),this.scene.background=new ct(n.sky),this.scene.fog=new uc(n.sky,n.fog),this.root.add(new zp(n.fill,2303276,1.78));const r=new wo(n.sun,t==="hideout"?2.55:2.1);r.position.set(-15,23,-10),r.castShadow=!0,r.shadow.bias=-29e-5,r.shadow.normalBias=.045,r.shadow.radius=3,r.shadow.mapSize.set(1536,1536),Object.assign(r.shadow.camera,{left:-26,right:26,top:26,bottom:-26,near:.5,far:77});const a=new wo(n.glow,.45);a.position.set(13,14,17),this.root.add(r,r.target,a,b_(n,i)),t==="salisbury"?this.ring(n,i):t==="quarry"||t==="vault"?this.underground(n,i,t==="vault"):t==="gobekli"?this.pillars(n,i):t==="antarctica"?this.station(n,i):t==="desert"?this.pyramids(n):t==="hollow"?this.crystals(n,i):this.hideout(n,i),(t==="salisbury"||t==="hideout")&&this.forest(n,i,t==="hideout"),(t==="gobekli"||t==="vault"||t==="desert"||t==="antarctica")&&this.rockClusters(n,i,t==="antarctica"),this.groundCover(n,i,t==="salisbury"||t==="hideout"),this.air(n,i),this.setupDebris()}update(t){const e=Math.min(.06,Math.max(0,t-this.time));this.time=t,this.updateTrees(),this.updateDebris(e);for(const n of this.water)n.uniforms.time.value=t;this.motes&&(this.motes.uniforms.time.value=t);for(const n of this.emitters)n.light.intensity=n.intensity*(.86+.1*Math.sin(t*4.37+n.phase)+.04*Math.sin(t*13.97+n.phase));for(let n=this.construction.length-1;n>=0;n--){const i=this.construction[n],r=_r.smoothstep(t-i.userData.started,0,.54);i.position.y=(1-r)*.75,i.scale.y=.87+r*.13,r===1&&this.construction.splice(n,1)}}impact(t,e,n,i,r=1){const a=n-t,o=i-e,l=a*a+o*o;if(!(l>0)||!Number.isFinite(l))return;const c=hn(Math.min(t,n)),h=hn(Math.max(t,n)),u=hn(Math.min(e,i)),d=hn(Math.max(e,i));let f=1/0,p;for(let m=u;m<=d;m++)for(let M=c;M<=h;M++){const S=this.scenery.get(Ho(M,m));if(S)for(const y of S){if(y.health<=0)continue;const w=t-y.x,T=e-y.z,C=w*w+T*T-y.radius*y.radius,D=w*a+T*o,_=D*D-l*C;if(C>0&&(D>=0||_<0))continue;const b=C<=0?0:(-D-Math.sqrt(_))/l;b<f&&b<=1&&(f=b,p=y)}}if(!p)return;const x=Math.sqrt(l),g=Number.isFinite(r)?_r.clamp(r,.1,4):1;return this.strike(p,t+a*f,e+o*f,a/x,o/x,g),f}contact(t,e,n){if(!this.trunkMesh||!Number.isFinite(t)||!Number.isFinite(e)||!(n>.18))return;const i=hn(t-.66),r=hn(t+.66),a=hn(e-.66),o=hn(e+.66);for(let l=a;l<=o;l++)for(let c=i;c<=r;c++){const h=this.scenery.get(Ho(c,l));if(h)for(const u of h){if(!u.tree||this.time-u.lastEffect<.6)continue;const d=u.x-t,f=u.z-e,p=d*d+f*f;if(p>(u.radius+.66)**2)continue;const x=Math.sqrt(p)||1;this.shakeTree(u,p>0?d/x:.6,f/x,.45+Math.min(1,n)*.5);return}}}setBuildings(t){if(this.biome!=="hideout")return;const e={home:{x:2.4,z:1.6,width:3.8,depth:3.2,color:9465681},forge:{x:4.2,z:-5.8,width:4.9,depth:3.8,color:9461316},shop:{x:9.5,z:-1.6,width:4,depth:3.15,color:10845008},questboard:{x:-4.7,z:-6.2,width:3.2,depth:2.8,color:8941913},stash:{x:5.9,z:5,width:3.1,depth:3.2,color:7954763},hatchery:{x:-8,z:4.3,width:3.65,depth:3.2,color:6977875},ripperdoc:{x:.5,z:-11.1,width:4.1,depth:3,color:5404541}},n=["hearth",...Object.keys(e)];for(const i of n){const r=Math.max(0,Math.floor(t[i]||0)),a=this.buildingProgress[i];if(a===r)continue;const o=this.campStructures.getObjectByName(i);if(o&&(this.disposeGroup(o),this.campStructures.remove(o)),this.buildingProgress[i]=r,!r)continue;const l=i==="hearth"?this.hearth(r):this.cabin(e[i],r,i);l.name=i,this.campStructures.add(l),a!==void 0&&r>a&&(l.userData.started=this.time,this.construction.push(l))}}setCapsule(t,e,n=!0){this.capsule.parent&&this.removeCapsule(),this.capsule.position.set(t,0,e);const i=new fe({color:3425875,metalness:.52,roughness:.47}),r=new fe({color:8427162,metalness:.33,roughness:.54}),a=new fe({color:1987156,metalness:.2,roughness:.3,emissive:1653303,emissiveIntensity:.8}),o=new Cn({color:10485737}),l=new qt(new or(.65,1.7,5,12),i);l.position.y=.48,l.rotation.x=Math.PI/2,l.castShadow=!0;const c=new qt(new or(.58,1.54,4,12),r);c.position.y=.69,c.rotation.x=Math.PI/2,c.scale.set(1,1,.61);const h=new qt(new or(.52,1.52,5,12),a);h.position.set(n?.52:0,n?1.02:.88,0),h.rotation.x=Math.PI/2,h.rotation.z=n?.25:0,h.scale.z=.59,h.castShadow=!0;const u=new qt(new An(.035,.025,1.55),o);u.position.set(-.49,.91,0),this.capsule.add(l,c,h,u),this.root.add(this.capsule)}removeCapsule(){this.disposeGroup(this.capsule),this.root.remove(this.capsule)}dispose(){this.clear(),this.scene.remove(this.root),this.scene.fog=null,this.scene.background=null}clear(){this.disposeGroup(this.root),this.campStructures.clear(),this.capsule.clear(),this.construction=[],this.buildingProgress={},this.emitters=[],this.water=[],this.motes=void 0,this.scenery.clear(),this.shakenTrees.clear(),this.trunkMesh=void 0,this.crownMesh=void 0,this.debrisMesh=void 0,this.debrisCursor=0,this.debrisActive=0;for(const t of this.debris)t.life=0}addScenery(t){const e=hn(t.x-t.radius),n=hn(t.x+t.radius),i=hn(t.z-t.radius),r=hn(t.z+t.radius);for(let a=i;a<=r;a++)for(let o=e;o<=n;o++){const l=Ho(o,a),c=this.scenery.get(l);c?c.push(t):this.scenery.set(l,[t])}}destructible(t,e,n,i){this.addScenery({x:t.position.x,z:t.position.z,radius:i,kind:e,height:n,ground:Li(t.position.x,t.position.z),health:e==="crystal"?1.4:2,lastEffect:-1/0,mesh:t})}strike(t,e,n,i,r,a){if(t.tree){this.time-t.lastEffect>=.16&&this.shakeTree(t,i,r,Math.min(1.65,.65+a*.36));return}t.health-=a,t.health<=0&&t.mesh?(t.mesh.visible=!1,this.emitDebris(t.x,t.ground+t.height*.45,t.z,i,r,t.kind,14)):this.time-t.lastEffect>=.09&&this.emitDebris(e,t.ground+Math.min(t.height*.65,1.15),n,-i,-r,t.kind,4),t.lastEffect=this.time}shakeTree(t,e,n,i){const r=t.tree;r&&(r.start=this.time,r.nudgeX=e*i,r.nudgeZ=n*i,t.lastEffect=this.time,this.shakenTrees.add(t),this.emitDebris(t.x,t.ground+t.height*.56,t.z,e,n,"tree",i>1?9:6))}updateTrees(){if(!(!this.shakenTrees.size||!this.trunkMesh||!this.crownMesh)){for(const t of this.shakenTrees){const e=t.tree,n=this.time-e.start,i=n<.74?Math.sin(n*19)*(1-n/.74)*.48:0;this.matrix.copy(e.trunk),this.matrix.elements[12]+=e.nudgeX*i*.16,this.matrix.elements[14]+=e.nudgeZ*i*.16,this.matrix.elements[4]+=e.nudgeX*i*.32,this.matrix.elements[6]+=e.nudgeZ*i*.32,this.trunkMesh.setMatrixAt(e.index,this.matrix);for(let r=0;r<e.crowns.length;r++)this.matrix.copy(e.crowns[r]),this.matrix.elements[12]+=e.nudgeX*i*(.5+r*.24),this.matrix.elements[14]+=e.nudgeZ*i*(.5+r*.24),this.crownMesh.setMatrixAt(e.index*3+r,this.matrix);n>=.74&&this.shakenTrees.delete(t)}this.trunkMesh.instanceMatrix.needsUpdate=!0,this.crownMesh.instanceMatrix.needsUpdate=!0}}setupDebris(){const t=new Ri(new wr(1,0),new fe({color:16777215,roughness:.84,flatShading:!0}),Vo);t.count=0,t.frustumCulled=!1,t.instanceMatrix.setUsage(Zs),t.setColorAt(0,this.debrisColor.setHex(16777215)),t.instanceColor?.setUsage(Zs),this.debrisMesh=t,this.root.add(t)}emitDebris(t,e,n,i,r,a,o){const l=this.debrisRandom,c=a==="tree",h=T_[a];for(let u=0;u<o;u++){const d=this.debris[this.debrisCursor];d.life<=0&&this.debrisActive++,this.debrisCursor=(this.debrisCursor+1)%Vo,d.leaf=c,d.life=.5+l()*(c?1.25:.78),d.x=t+(l()-.5)*(c?1.55:.24),d.y=e+l()*(c?.55:.16),d.z=n+(l()-.5)*(c?1.55:.24),d.vx=i*(.4+l()*1.4)+(l()-.5)*3,d.vz=r*(.4+l()*1.4)+(l()-.5)*3,d.vy=c?l()*1.1+.15:l()*4.1+.7,d.spin=l()*6.28,d.size=(c?.075:.09)+l()*(c?.1:.13),d.color=h[u%h.length]}}updateDebris(t){const e=this.debrisMesh;if(!e||!this.debrisActive&&!e.count)return;let n=0;for(const i of this.debris){if(i.life<=0)continue;if(i.life-=t,i.life<=0){this.debrisActive--;continue}i.vy-=t*(i.leaf?3.8:13),i.x+=i.vx*t,i.y+=i.vy*t,i.z+=i.vz*t;const r=Li(i.x,i.z)+.075;i.y<r&&(i.y=r,i.vy*=-.29,i.vx*=.72,i.vz*=.72),i.spin+=t*(i.leaf?5.7:9.2);const a=i.size*Math.min(1,i.life*4.5);this.debrisTransform.position.set(i.x,i.y,i.z),this.debrisTransform.rotation.set(i.spin,i.spin*.63,i.spin*.27),this.debrisTransform.scale.set(a,a*(i.leaf?.24:.83),a*(i.leaf?.62:.72)),this.debrisTransform.updateMatrix(),e.setMatrixAt(n,this.debrisTransform.matrix),e.setColorAt(n,this.debrisColor.setHex(i.color)),n++}e.count=n,e.instanceMatrix.needsUpdate=!0,e.instanceColor&&(e.instanceColor.needsUpdate=!0)}disposeGroup(t){const e=new Set,n=new Set;t.traverse(r=>{if(r instanceof qt||r instanceof fh||r instanceof uh){e.add(r.geometry);for(const a of[r.material].flat())n.add(a)}(r instanceof wo||r instanceof aa)&&r.shadow.dispose(),r instanceof Ri&&r.dispose()});for(const r of e)r.dispose();const i=new Set;for(const r of n)r instanceof fe&&(r.map&&i.add(r.map),r.bumpMap&&i.add(r.bumpMap)),r.dispose();for(const r of i)r.dispose();t.clear()}part(t,e,n,i,r,a,o,l){const c=new qt(new An(a,o,l),e);return c.position.set(n,i,r),c.castShadow=!0,c.receiveShadow=!0,t.add(c),c}hearth(t){const e=new Se;e.position.set(-3.1,0,3.3);const n=new qt(new _s(1.38,22),new fe({color:5064764,roughness:1}));n.rotation.x=-Math.PI/2,n.position.y=.02,e.add(n);const i=new fe({color:7828585,roughness:.92,vertexColors:!0}),r=new fe({color:5718071,roughness:.92});if(t>=2)for(let a=0;a<10;a++){const o=a*Math.PI/5,l=new qt(Go(a+108),i);l.position.set(Math.sin(o)*1.19,.14,Math.cos(o)*1.19),l.scale.set(.5,.27,.34),l.rotation.y=Math.PI/2-o,e.add(l)}if(t>=3){for(const l of[-.5,.65,1.57])this.part(e,r,0,.14,0,.27,.28,1.25).rotation.y=l;const a=new qt(new Cs(.34,0),new Cn({color:16751185}));a.scale.y=1.62,a.position.y=.59;const o=new aa(16751957,37,13,2);o.position.set(0,1.15,0),e.add(a,o),this.part(e,r,0,.52,2.2,2.25,.17,.68),this.part(e,r,-.75,.22,2.2,.22,.48,.4),this.part(e,r,.75,.22,2.2,.22,.48,.4)}return e}cabin(t,e,n){const i=new Se;i.position.set(t.x,0,t.z);const{width:r,depth:a}=t,o=new fe({color:7565409,roughness:1}),l=new fe({color:6046260,roughness:.88}),c=new fe({color:n==="ripperdoc"?4679273:4673090,roughness:.92});this.part(i,o,0,.09,0,r+.5,.26,a+.46);const h=Array.from({length:4},(u,d)=>new fe({color:new ct(t.color).multiplyScalar(.84+d*.11),roughness:.93}));for(let u=0;u<9;u++)this.part(i,h[u%4],(u-4)*r/9,.26,0,r/9-.024,.13,a);if(e===1)return i;for(const u of[-1,1]){for(const d of[-1,1])this.part(i,l,u*(r/2-.1),1.42,d*(a/2-.11),.2,2.35,.21);for(let d=0;d<5;d++)this.part(i,h[(d+1)%4],u*(r/2-.08),.55+d*.35,-.08,.12,.32,a-.18);this.part(i,l,u*(r/2-.09),2.47,0,.15,.17,a)}for(let u=0;u<6;u++)this.part(i,h[u%4],0,.52+u*.34,-a/2+.065,r,.32,.14);if(e>=(n==="forge"?3:2)){for(const u of[-1,1]){const d=(r/2+.36)/Math.cos(.34),f=this.part(i,c,u*(r/4+.13),2.73,0,d,.17,a+.52);f.rotation.z=-u*.34;for(let p=0;p<5;p++){const x=this.part(i,l,u*(r/4+.13),2.825,(p-2)*(a+.42)/5,d,.046,.07);x.rotation.z=-u*.34}}this.part(i,l,0,3.145,0,.15,.15,a+.56)}if(e>=(n==="forge"?4:3)){const u=n==="ripperdoc"?10485225:16760697,d=new Cn({color:u});this.part(i,d,-r/2+.27,1.89,a/2+.06,.17,.23,.22),this.part(i,l,r*.16,.65,a*.3,r*.57,.82,.62),n==="forge"&&this.part(i,o,-r*.3,2.54,-a*.27,.73,2.95,.65),n==="questboard"&&this.part(i,h[3],0,1.49,-a*.43,r*.62,.8,.12);const f=new aa(u,14,6,2);f.position.set(-r/2+.27,1.85,a/2+.26),i.add(f)}return i}lamp(t,e,n,i,r,a){const o=new aa(t,e,n,2);o.position.set(i,r,a),this.root.add(o),this.emitters.push({light:o,intensity:e,phase:i+a})}rock(t,e,n,i,r,a,o,l,c=0){const h=new qt(Go(e),t);return h.scale.set(r,a,o),h.position.set(n,c+a/2,i),h.rotation.y=l,h.castShadow=!0,h.receiveShadow=!0,this.root.add(h),h}stoneMaterial(t){return new fe({color:t.stone,roughness:.91,vertexColors:!0})}rockClusters(t,e,n){const i=new ct(n?10077131:t.stone).multiplyScalar(1.13),r=new fe({color:i,roughness:n?.52:.94,vertexColors:!0});for(let a=0;a<7;a++){const o=(a+.25+e()*.5)*Math.PI*2/7,l=10.5+e()*7.5,c=Math.cos(o)*l,h=Math.sin(o)*l,u=.95+e()*.92,d=.72+e()*.48,f=1+e()*.53,p=this.rock(r,420+a,c,h,u,d,f,o,Li(c,h));this.destructible(p,n?"crystal":"rock",d,Math.min(u,f)*.51)}}ring(t,e){const n=this.stoneMaterial(t),i=[1,3,5,6,10,11,12,16,20,21,22,24,26,29],r=new Set([5,10,11,20,21]);for(const l of i){const c=l*Math.PI*2/30,h=Math.cos(c)*10,u=Math.sin(c)*10,d=3.32+e()*.67,f=this.rock(n,230+l,h,u,1.22+e()*.38,d,.89+e()*.28,Math.PI/2-c);if(f.rotation.z=(e()-.5)*.11,r.has(l)){const p=c+Math.PI/30;this.rock(n,730+l,Math.cos(p)*9.94,Math.sin(p)*9.94,3.05,.66,1.13,Math.PI/2-p,3.45)}}const a=[.2,2.2,3.6,4.9];for(let l=0;l<a.length;l++){const c=a[l],h=Math.cos(c)*6.55,u=Math.sin(c)*6.55,d=Math.sin(c)*1.23,f=-Math.cos(c)*1.23,p=4.15+l*.19;this.rock(n,440+l,h-d,u-f,1.38,p,1.1,Math.PI/2-c+.08),this.rock(n,550+l,h+d,u+f,1.37,p-.12,1.13,Math.PI/2-c),l!==0&&this.rock(n,660+l,h,u,4.04,.65,1.25,Math.PI/2-c,p-.04)}for(let l=0;l<13;l++){const c=e()*Math.PI*2,h=10.8+e()*7,u=.45+e()*1.3,d=.28+e()*.62,f=.5+e()*.95,p=this.rock(n,900+l,Math.cos(c)*h,Math.sin(c)*h,u,d,f,c);d>=.48&&this.destructible(p,"rock",d,Math.min(u,f)*.52)}const o=this.rock(n,970,0,0,3.4,.32,2.35,-.46);o.receiveShadow=!1,this.sigil(t.glow,0,0,4.2,.013),this.sigil(t.glow,0,0,.89,.34),this.lamp(t.glow,47,13,0,2.1,0),this.lamp(13864019,54,13,-9,1.45,5),this.rock(n,622,-11.8,-15,1.1,3,1,.16,Li(-11.8,-15))}underground(t,e,n){const i=new fe({color:t.stone,roughness:.9,vertexColors:!0}),r=n?28:40,a=new Ri(Go(n?121:241),i,r),o=new ve;for(let l=0;l<r;l++){const c=l*Math.PI*2/r,h=23+e()*2.5,u=4.5+e()*3.5;o.position.set(Math.cos(c)*h,u/2-.9,Math.sin(c)*h),o.scale.set(3.6+e()*2.6,u,3.3+e()*2.6),o.rotation.set(0,-c+(e()-.5)*.4,(e()-.5)*.26),o.updateMatrix(),a.setMatrixAt(l,o.matrix)}if(a.castShadow=!0,a.receiveShadow=!0,this.root.add(a),n){this.sigil(t.glow,0,0,9.2,.032),this.sigil(t.glow,0,0,5.7,.029);for(let l=0;l<6;l++){const c=l*Math.PI/3,h=Math.cos(c)*13.8,u=Math.sin(c)*13.8;this.rock(i,123+l,h,u,.95,4.4,1.15,-c),this.sigil(t.glow,h,u,.95,.025)}}else{this.lamp(t.glow,35,10,-5,1.8,-8),this.lamp(t.glow,28,8,7,1.6,8);for(let l=0;l<14;l++){const c=e()*Math.PI*2,h=14+e()*6,u=.9+e()*2.2,d=.4+e()*.75,f=.8+e()*1.8,p=this.rock(i,320+l,Math.cos(c)*h,Math.sin(c)*h,u,d,f,c);d>=.55&&this.destructible(p,"rock",d,Math.min(u,f)*.55)}}}sigil(t,e,n,i,r){const a=[],o=(h,u,d,f)=>a.push(h,r,u,d,r,f),l=(h,u)=>[e+Math.cos(u)*h,n+Math.sin(u)*h];for(let h=0;h<72;h++){const u=h*Math.PI*2/72;h%6<5&&o(...l(i,u),...l(i,u+Math.PI*2/72)),h%4===0&&(o(...l(i*1.02,u),...l(i*1.12,u)),o(...l(i*.92,u-.035),...l(i*.92,u+.035)))}const c=new _e;c.setAttribute("position",new Wt(a,3)),this.root.add(new uh(c,new Hu({color:t,transparent:!0,opacity:.66})))}forest(t,e,n){const r=new Ri(new Mr(.14,.29,1,6),new fe({color:4077614,roughness:1}),178),a=new Ri(E_(),new fe({color:16777215,roughness:.99}),534);r.instanceMatrix.setUsage(Zs),a.instanceMatrix.setUsage(Zs);const o=new ve,l=new ct(t.forest);for(let c=0;c<178;c++){const h=e()*Math.PI*2;let u=16.8+Math.pow(e(),1.4)*42;n&&(u+=4),Math.abs(Math.cos(h))<.16&&Math.sin(h)>0&&(u+=15);const d=Math.cos(h)*u,f=Math.sin(h)*u,p=Li(d,f),x=3+e()*5.2;o.rotation.set(0,e()*6.28,(e()-.5)*.09),o.position.set(d,p+x*.44,f),o.scale.setScalar(1),o.scale.y=x*.88,o.updateMatrix(),r.setMatrixAt(c,o.matrix);const g=u<25?{index:c,trunk:o.matrix.clone(),crowns:[],start:0,nudgeX:0,nudgeZ:0}:void 0,m=.65+e()*.55;for(let M=0;M<3;M++){const S=(1.3-M*.27)*m*x*.22;o.position.set(d+(e()-.5)*.45,p+x*(.51+M*.19),f+(e()-.5)*.45),o.scale.set(S,x*(.27-M*.034),S),o.updateMatrix(),a.setMatrixAt(c*3+M,o.matrix),g&&g.crowns.push(o.matrix.clone()),a.setColorAt(c*3+M,l.clone().multiplyScalar(.64+e()*.8+M*.12))}g&&this.addScenery({x:d,z:f,height:x,ground:p,radius:.31,kind:"tree",health:1/0,lastEffect:-1/0,tree:g})}r.receiveShadow=!0,r.castShadow=!0,a.receiveShadow=!0,a.castShadow=!0,this.trunkMesh=r,this.crownMesh=a,this.root.add(r,a)}groundCover(t,e,n){const i=new _e;i.setAttribute("position",new Wt([-.08,0,0,.05,0,0,-.1,.28,-.04,0,0,-.1,0,0,.07,.055,.35,.1,.1,0,.09,.18,0,.12,.19,.22,.16],3)),i.computeVertexNormals();const r=n?i:new Cs(.32,0);n||i.dispose();const a=n?2400:470,o=new Ri(r,new fe({color:16777215,roughness:1,side:Ze}),a),l=new ve,c=new ct(n?t.forest:t.stone);for(let h=0;h<a;h++){const u=e()*Math.PI*2,d=3.6+Math.sqrt(e())*38,f=Math.cos(u)*d,p=Math.sin(u)*d;let x=.34+e()*1.49;(d<11.7||Math.abs(f+Math.sin(p*.14)*2.7)<2.2&&p>1)&&(x*=.36),l.position.set(f,Li(f,p)-.02,p),l.rotation.set(0,e()*6.28,0),l.scale.set(x,x*(n?1:.45),x),l.updateMatrix(),o.setMatrixAt(h,l.matrix),o.setColorAt(h,c.clone().multiplyScalar(.6+e()*.92))}o.receiveShadow=!0,this.root.add(o)}pillars(t,e){const n=this.stoneMaterial(t);for(let i=0;i<3;i++){const r=6.2+i*5.3;for(let a=0;a<10+i*3;a++){const o=a*Math.PI*2/(10+i*3)+i*.12;if(Math.sin(o)>.88&&Math.abs(Math.cos(o))<.31)continue;const l=2.1+e()*1.25,c=Math.cos(o)*r,h=Math.sin(o)*r;this.rock(n,219+a+i*20,c,h,.94,l,.52,-o),this.rock(n,318+a+i*24,c,h,1.75,.53,.68,-o,l-.15)}}this.sigil(t.glow,0,0,3.4,.02),this.lamp(t.glow,35,17,0,2.7,0)}station(t,e){const n=new fe({color:4610404,metalness:.43,roughness:.61}),i=new fe({color:9100799,emissive:3646169,emissiveIntensity:1.9}),r=new An(1,1,1),a=(l,c,h,u,d,f,p)=>{const x=new qt(r,l);x.position.set(c,h,u),x.scale.set(d,f,p),x.castShadow=!0,x.receiveShadow=!0,this.root.add(x)};for(const[l,c]of[[-13,-12],[13,-9],[-15,6],[16,8],[0,-17]])a(n,l,1.8,c,6,3.6,4.2),a(n,l,3.65,c,6.4,.27,4.6),a(i,l,2.45,c+2.14,3.85,.18,.1),this.lamp(t.glow,17,8,l,2.1,c+2.6);const o=this.stoneMaterial(t);for(let l=0;l<24;l++){const c=e()*6.28,h=20+e()*27;this.rock(o,601+l,Math.cos(c)*h,Math.sin(c)*h,1+e()*4,1+e()*5.6,1+e()*4.2,c)}this.sigil(t.glow,0,-4,3.3,.025)}pyramids(t){const e=new fe({color:t.stone,roughness:.88,flatShading:!0}),n=new Mr(0,1,1,4,1);for(const[i,r,a]of[[0,-17,12],[-18,-1,8],[18,7,6]]){const o=new qt(n,e);o.scale.set(a,a*.79,a),o.position.set(i,a*.395,r),o.rotation.y=Math.PI/4,o.receiveShadow=!0,o.castShadow=!0,this.root.add(o)}this.sigil(t.glow,0,-5,2.6,.025)}crystals(t,e){const n=new fe({color:6512383,emissive:3351914,emissiveIntensity:.86,roughness:.53,flatShading:!0}),i=new wr(1,0);for(let r=0;r<24;r++){const a=e()*Math.PI*2,o=9+e()*28,l=1+e()*4,c=new qt(i,n);c.position.set(Math.cos(a)*o,l*.54,Math.sin(a)*o),c.scale.set(.24*l,l,.27*l),c.rotation.set(a*.15,a,-.21),this.root.add(c),o<23&&this.destructible(c,"crystal",l,l*.25)}this.sigil(t.glow,0,0,4.1,.018),this.lamp(t.glow,34,15,0,1.9,0)}waterSurface(t,e,n,i,r,a){const o=new xn({uniforms:{time:{value:0},fall:{value:a?1:0}},vertexShader:`
        varying vec2 uvSurface;
        void main() {
          uvSurface = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }`,fragmentShader:`
        uniform float time;
        uniform float fall;
        varying vec2 uvSurface;
        void main() {
          vec2 uv = uvSurface;
          float ripples = sin(uv.y * (26.0 + 74.0 * fall) + time * (2.1 + fall * 8.0) + sin(uv.x * 23.0) * 1.6);
          float strands = sin(uv.x * 36.0 + sin(uv.y * 16.0 + time * 2.0) * 0.4);
          float glint = pow(max(0.0, ripples * 0.5 + 0.5), 4.0) * (0.14 + 0.36 * fall);
          float edge = smoothstep(0.0, 0.16, uv.x) * (1.0 - smoothstep(0.86, 1.0, uv.x));
          vec3 water = mix(vec3(0.065, 0.30, 0.29), vec3(0.55, 0.85, 0.78), fall * 0.56 + glint + strands * 0.057);
          gl_FragColor = vec4(water, (0.68 + glint * 0.18) * edge);
        }`,transparent:!0,depthWrite:!1,side:Ze}),l=new qt(new Is(t,e),o);l.position.set(n,i,r),l.rotation.x=a?-.1:-Math.PI/2,this.water.push(o),this.root.add(l)}hideout(t,e){const n=this.stoneMaterial(t);for(let a=0;a<15;a++){const o=-24+a*1.3,l=-14+Math.cos(a*.6)*1.6,c=2.7+e()*4;this.rock(n,812+a,o,l,2.4,c,4+e()*1.6,e()*6.28)}this.waterSurface(3.2,5.8,-16.7,2.9,-11,!0),this.waterSurface(4,20,-16.7,.022,-1,!1);const i=new fe({color:8478269,roughness:.94}),r=new An(.23,.2,3.5);for(let a=0;a<7;a++){const o=new qt(r,i);o.position.set(-16.7,.21+Math.sin(a/6*Math.PI)*.1,2+a*.26),o.rotation.y=Math.PI/2,o.castShadow=!0,this.root.add(o)}this.root.add(this.campStructures)}air(t,e){const n=new Float32Array(378),i=new Float32Array(378);for(let o=0;o<126;o++)i.set([(e()-.5)*53,e()*5+.28,(e()-.5)*48],o*3),n.set([e()*Math.PI*2,.35+e()*.65,.5+e()*1.8],o*3);const r=new _e;r.setAttribute("position",new Ge(i,3)),r.setAttribute("phase",new Ge(n,3));const a=new xn({uniforms:{time:{value:0},tint:{value:new ct(t.glow)}},vertexShader:`
        uniform float time;
        attribute vec3 phase;
        varying float alpha;
        void main() {
          vec3 drift = vec3(sin(time * phase.y * 0.21 + phase.x), sin(time * 0.31 + phase.x), cos(time * 0.21 + phase.x));
          vec4 view = modelViewMatrix * vec4(position + drift * phase.z, 1.0);
          gl_Position = projectionMatrix * view;
          gl_PointSize = clamp(54.0 * phase.z / -view.z, 1.0, 6.0);
          alpha = (0.18 + 0.25 * sin(time * 0.71 * phase.y + phase.x)) * exp(-length(view.xyz) * 0.018);
        }`,fragmentShader:`
        uniform vec3 tint;
        varying float alpha;
        void main() {
          float falloff = exp(-12.0 * dot(gl_PointCoord - 0.5, gl_PointCoord - 0.5));
          gl_FragColor = vec4(tint, max(alpha, 0.0) * falloff);
        }`,transparent:!0,depthWrite:!1,blending:Ra});this.motes=a,this.root.add(new fh(r,a))}}class C_{enabled=!0;context;output;noiseBuffer;last=new Map;start(){if(this.enabled)try{if(!this.context){this.context=new AudioContext,this.output=this.context.createGain(),this.output.gain.value=.26;const t=this.context.createDynamicsCompressor();this.output.connect(t).connect(this.context.destination),this.noiseBuffer=this.context.createBuffer(1,this.context.sampleRate,this.context.sampleRate);const e=this.noiseBuffer.getChannelData(0);for(let n=0;n<e.length;n++)e[n]=Math.random()*2-1}this.context.resume().catch(()=>{})}catch{this.enabled=!1}}play(t){if(!(!this.enabled||!this.context||!this.output||this.context.state!=="running"))for(const e of t)switch(e.type){case"attack":if(e.weapon==="enemy")break;e.weapon==="katana"?(this.noise("blade",2200,.13,.23),this.tone("blade-tone",420,105,.12,.14,"triangle")):e.weapon==="shotgun"?(this.noise("shotgun",1050,.24,.85),this.tone("shotgun-low",115,28,.24,.65,"sine")):e.weapon==="machineGun"?(this.noise("automatic",3100,.07,.43),this.tone("automatic-low",155,64,.075,.3,"triangle")):e.weapon==="rocket"?(this.noise("rocket",390,.27,.64),this.tone("rocket-low",81,32,.32,.66,"sine")):(this.noise("pistol",4100,.105,.55),this.tone("pistol-low",225,59,.12,.36,"triangle"));break;case"hit":this.noise("hit",e.element==="electric"?1750:510,.085,.16),this.tone("hit-tone",e.element==="electric"?710:107,48,.075,.23,"triangle");break;case"reload":this.noise("reload",3300,.115,.19),this.tone("clip",900,480,.13,.14,"triangle");break;case"power":e.powerId==="lightning"||e.powerId==="shock"?(this.noise("thunder",1800,.27,.42),this.tone("thunder-low",78,28,.31,.32,"sine")):e.powerId==="meteor"?(this.noise("meteor",560,.48,.65),this.tone("meteor-low",105,25,.48,.55,"triangle")):e.powerId==="waterfall"?this.noise("water",620,.43,.34):this.tone("aura",156,74,.26,.15,"sine");break;case"explosion":this.tone("boom",93,18,.43,.52,"sawtooth");break;case"hurt":this.tone("hurt",64,32,.25,.5,"square");break;case"parry":this.tone("parry",950,270,.25,.26,"triangle");break;case"dash":this.tone("dash",135,410,.12,.12,"sine");break;case"objective":case"checkpoint":this.tone("signal",355,715,.55,.19,"sine");break}}reward(){this.tone("reward-root",261.63,261.63,.55,.28,"sine"),this.tone("reward-fifth",392,392,.63,.18,"triangle",.07),this.tone("reward-octave",523.25,523.25,.74,.14,"sine",.15)}noise(t,e,n,i){const r=this.context;if(!this.enabled||!r||!this.output||!this.noiseBuffer||r.state!=="running")return;const a=r.currentTime;if(a-(this.last.get(t)??-1)<.06)return;this.last.set(t,a);const o=r.createBufferSource(),l=r.createBiquadFilter(),c=r.createGain();o.buffer=this.noiseBuffer,l.type="bandpass",l.Q.value=.48,l.frequency.setValueAtTime(e,a),l.frequency.exponentialRampToValueAtTime(Math.max(80,e/4),a+n),c.gain.setValueAtTime(i,a),c.gain.exponentialRampToValueAtTime(.001,a+n),o.connect(l).connect(c).connect(this.output),o.start(a,Math.random()*.4),o.stop(a+n)}tone(t,e,n,i,r,a,o=0){const l=this.context;if(!this.enabled||!l||!this.output||l.state!=="running")return;const c=l.currentTime+o;if(c-(this.last.get(t)??-1)<.039)return;this.last.set(t,c);const h=l.createOscillator(),u=l.createGain();h.type=a,h.frequency.setValueAtTime(e,c),h.frequency.exponentialRampToValueAtTime(n,c+i),u.gain.setValueAtTime(.001,c),u.gain.linearRampToValueAtTime(r,c+.008),u.gain.exponentialRampToValueAtTime(.001,c+i),h.connect(u).connect(this.output),h.start(c),h.stop(c+i)}}const Sc=[{title:"Ringen under Salisbury",location:"Stonehenge · Salisbury Plain",coordinate:"51°10′44″ N",biomes:["salisbury","quarry","vault"],places:["Stonehenge","Kalkgångarna","Ringen under stenarna"]},{title:"Minnet i sanden",location:"Göbekli Tepe · Glasöknen",coordinate:"37°13′23″ N",biomes:["gobekli","desert","desert"],places:["Göbekli Tepe","Glasöknen","Pyramidkomplexet"]},{title:"Under den vita horisonten",location:"Antarktis · Hollow Earth",coordinate:"77°50′ S",biomes:["antarctica","antarctica","hollow"],places:["Stationen","Isschaktet","Hollow Earth"]}];function Xl(s){const t=Math.max(0,Math.floor(s));return[Math.floor(t/60),t%60].map(e=>String(e).padStart(2,"0")).join(":")}function R_(s,t){const e=[];for(let n=Math.floor(s/60)+1;n<=Math.floor(t/60);n++)(n>=10||[1,2,4,5,7].includes(n))&&e.push(n);return e}function P_(){const s={sound:!0,blood:1,shake:!0,firstSignal:!1,firstHome:!1};try{const t=JSON.parse(localStorage.getItem("noll.settings")??"{}");return{sound:typeof t.sound=="boolean"?t.sound:s.sound,blood:typeof t.blood=="number"&&Number.isFinite(t.blood)?Math.min(1,Math.max(0,t.blood)):s.blood,shake:typeof t.shake=="boolean"?t.shake:s.shake,firstSignal:t.firstSignal===!0,firstHome:t.firstHome===!0}}catch{return s}}function fr(s){try{localStorage.setItem("noll.settings",JSON.stringify(s))}catch{}}const uu="noll.profile";async function L_(){let s;try{s=JSON.parse(localStorage.getItem(uu)??"null")}catch{s=null}let t;try{if(t=await new Promise((e,n)=>{const i=indexedDB.open("nollpunkten",1);i.onupgradeneeded=()=>i.result.createObjectStore("profile"),i.onblocked=()=>n(new Error("Profile database blocked")),i.onsuccess=()=>e(i.result),i.onerror=()=>n(i.error)}),!s){const e=t;s=await new Promise((n,i)=>{const r=e.transaction("profile").objectStore("profile").get("primary");r.onsuccess=()=>n(r.result),r.onerror=()=>i(r.error)})}}catch{}return{snapshot:s,save(e){let n=!1;try{localStorage.setItem(uu,JSON.stringify(e)),n=!0}catch{if(!t)throw new Error("Profilen kunde inte sparas.")}try{t?.transaction("profile","readwrite").objectStore("profile").put(e,"primary")}catch(i){if(!n)throw i}}}}function Et(s){const t=document.getElementById(s);if(!t)throw new Error("Missing element: "+s);return t}const Pe=P_(),Oa=Et("game"),Rs=Et("main-menu"),I_=Et("hud"),D_=Et("camp"),Ba=Et("modal"),gs=Et("modal-content"),za=Et("notification"),U_=Et("hideout-panel"),Ps=matchMedia("(any-pointer: coarse)").matches,zi=new C_;zi.enabled=Pe.sound;let Xe;try{Xe=new zv({antialias:!Ps,powerPreference:"high-performance"})}catch{const s=document.createElement("p");throw s.className="modal-content",s.textContent="Nollpunkten behöver WebGL 2. Aktivera grafikacceleration eller öppna spelet i en webbläsare med WebGL 2.",Oa.append(s),Rs.hidden=!0,new Error("WebGL 2 unavailable")}const ql=Math.min(window.devicePixelRatio||1,Ps?1.2:1.5);Xe.setPixelRatio(ql);Xe.shadowMap.enabled=!0;Xe.shadowMap.type=sr;Xe.toneMapping=Jl;Xe.toneMappingExposure=1.15;Xe.domElement.setAttribute("aria-label","Nollpunktens spelvärld");Oa.append(Xe.domElement);const Xa=new Zf,Ni=new sn(54,1,.1,160),zn=new A_(Xa),Nn=new Kv(Xa);Nn.effects.blood=Pe.blood;const N_=new ci(new P(0,1,0),0),du=new Wp,Wo=new P,fu=new gt,di=new P,va=new P,Fi={x:0,y:7.6},fn={...Fi};let Aa="stone";const _i=new qt(new _c(.73,.035,8,48),new Cn({color:11403232}));_i.rotation.x=-Math.PI/2;_i.position.set(0,.08,0);_i.visible=!1;Xa.add(_i);const pu=await L_(),Xi=new m_(pu.snapshot,pu.save),dd=new y_(U_,Xi,md);let an="menu",Pt,Qn="",Kn=1,er=0,Ms=!1,Yl="",jl="",_a=16.7,mu=0,Ca=0,fd="",nr=0,js=0,pd=0,gu=0,xu=performance.now(),ir=null;const Pr=new c_(Xe.domElement,(s,t)=>{const e=Xe.domElement.getBoundingClientRect();if(fu.set((s-e.left)/e.width*2-1,1-(t-e.top)/e.height*2),du.setFromCamera(fu,Ni),!du.ray.intersectPlane(N_,Wo))return{x:0,y:-1};const n=an==="intro"?fn:Pt?.player;return{x:Wo.x-(n?.x??0),y:Wo.z-(n?.y??0)}});function qa(s){an=s,Rs.hidden=s!=="menu",I_.hidden=s!=="run"&&s!=="intro",D_.hidden=s!=="camp",_i.visible=s==="intro",za.hidden=!0,Pr.setEnabled(s==="run"||s==="intro"),nr=0}function ni(s,t,e=!1){Ba.hidden&&(ir=document.activeElement instanceof HTMLElement?document.activeElement:null),Qn=s,Pr.setEnabled(!1),gs.classList.toggle("wide",e),gs.classList.toggle("reward-modal",s==="cards"),gs.innerHTML=t,Ba.hidden=!1,gs.querySelector("button, input")?.focus()}function xi(){Ba.hidden=!0,Qn="",Pr.setEnabled(an==="run"||an==="intro"),ir?.isConnected&&!ir.closest("[hidden]")&&ir.focus(),ir=null}function bc(){const s=Sc[Kn-1];Et("region-title").textContent=s.title,Et("region-location").textContent=s.location,Et("region-coordinate").textContent=s.coordinate;const t=Kn<=Xi.state.unlockedStage,e=Rs.querySelector('[data-action="start"]');e.disabled=!t,Et("start-label").textContent=t?"Starta expedition":"Expedition låst",Et("region-duration").textContent=t?"30 MIN":"KLARA FÖRRA KARTAN",Rs.querySelectorAll("[data-stage]").forEach(n=>{const i=Number(n.dataset.stage)===Kn;n.classList.toggle("chosen",i),n.setAttribute("aria-pressed",String(i))})}function md(){const s=Xi.state;zn.setBuildings(s.buildings);const t=Et("endless");t.disabled=s.stats.victories===0,t.title=t.disabled?"Klara Salisbury för att låsa upp":"Spela utan slut"}function gd(){xi(),qa("camp"),Pt=void 0,Nn.clear(),zn.setBiome("hideout",11),zn.setCapsule(-1.9,3.9,!0),md(),dd.render(),di.set(-3.1,0,0),Nn.idle(-1.5,1.9,0),Pe.firstHome||(Pe.firstHome=!0,fr(Pe),ni("home",'<span class="kicker">ELVA METER FRÅN VATTENFALLET</span><h2 id="modal-heading">En plats att vakna på</h2><p>Kapseln öppnas i en glänta. Stigen till Stonehenge är borta. En eld skulle synas hit genom regnet. Ett tak skulle göra det möjligt att sova.</p><div class="modal-actions"><button class="primary" data-action="close">Röj gläntan</button></div>'))}function xd(){xi(),Pt=void 0,Nn.clear(),qa("menu"),bc()}function F_(){zi.start(),xi(),qa("intro"),zn.setBiome("salisbury",31),zn.setCapsule(Fi.x,Fi.y,!0),Object.assign(fn,Fi),Aa="stone",_i.position.set(0,.08,0),fi("health",100,100),fi("guard",70,70),fi("xp",0,100),Et("boss-hud").hidden=!0,Et("power-hud").hidden=!0,Et("loadout").replaceChildren(),di.set(0,0,5),Et("hud-chapter").textContent="PROLOG",Et("hud-place").textContent="Salisbury Plain",Et("clock").textContent="—",Et("phase").textContent="KAPSELN",Et("objective-kind").textContent="HUVUDUPPDRAG",Et("objective").textContent="Följ det gröna ljuset till stenen.",Et("objective-guide").textContent=Ps?"Vänster spak uppåt. Håll Använd vid cirkeln.":"Rör dig norrut och håll E vid cirkeln.",Et("objective-progress").hidden=!0,Et("weapon-label").textContent="OBEVÄPNAD",Et("ammo").textContent="—",Et("weapon-detail").textContent="",pr("Kapseln har öppnats")}const k_={katana:"katana",pistol:"pistol",shotgun:"shotgun",machinegun:"machineGun",launcher:"rocket"},Xo={katana:"Katana",pistol:"Pistol",shotgun:"Hagelgevär",machineGun:"Kulspruta",rocket:"Raketkastare"},O_={aura:"Aura",meteor:"Meteor",waterfall:"Vattenfall",lightning:"Blixt"},vd={aura:"◎",meteor:"☄",waterfall:"≋",lightning:"ϟ","electric-shot":"ϟ",shock:"↯",edge:"⟡",vital:"+",stock:"▰",stride:"»",cadence:"▤"},vu={Common:"#b0b5bf",Uncommon:"#57dc82",Rare:"#66a7ff",Epic:"#bc83ff",Legendary:"#ffac50",Mythical:"#ff687d"},B_={pistol:"P",shotgun:"H",machineGun:"K",rocket:"R",katana:"刃"},z_=new Intl.NumberFormat("sv-SE"),G_=240;let _d="";function $s(s=!1,t=!1){const e=Xi.state;if(Kn>e.unlockedStage||s&&e.stats.victories===0)return;xi(),zi.start(),qa("run"),Ms=t,Yl="",jl="",Ca=Math.floor(Math.random()*2147483647),fd=crypto.randomUUID?.()??Date.now()+"-"+Ca;const n=e.inventory.items.find(g=>g.id===e.inventory.equipped.ranged),i=e.inventory.items.find(g=>g.id===e.inventory.equipped.melee),r=e.inventory.items.find(g=>g.id===n?.runeId||g.id===i?.runeId),a=e.inventory.items.find(g=>g.id===e.inventory.equipped.armor),o=e.hero.attributes,l=e.hero.implants,c=Number(l.includes("infrared-optics")),h=Number(l.includes("hydraulic-legs")),u=Number(l.includes("titan-frame")),d=Number(l.includes("neural-link")),f=k_[n?.kind??"pistol"]??"pistol",p=dd.activeAmmo(),x=p!=="standard"?p:r?.kind==="ember-rune"?"fire":r?.kind==="frost-rune"?"ice":"standard";_d=ms[x]?.label??"Standard",Pt=new n_({stage:Kn,seed:Ca,endless:s,duration:Ms?G_:void 0,traceScenery:(g,m,M,S,y)=>zn.impact(g,m,M,S,y),maxHealth:100+o.vitality*6+u*20+(a?12+a.level*2:0),moveSpeed:6+o.agility*.11+h*.45,damageMultiplier:1+o.strength*.045+o.precision*.015+c*.07+((n?.level??1)+(i?.level??1)-2)*.035,primary:f,secondary:"katana",loadout:[f,"shotgun","pistol","katana"],pet:e.pets.some(g=>g.assignment==="expedition"),ammo:x,dashMultiplier:1+Number(e.hero.skills.includes("dash"))*.22+h*.2,attackSpeed:1+d*.12+ +!!n?.mods.magazine*.06}),Ms&&(Pt.xpRequired=12),Nn.clear(),zn.removeCapsule(),er=0,yd(),di.set(Pt.player.x,0,Pt.player.y),Ec(),pr(s?"Endless · överlev så länge du kan":Ps?"Vänster spak rör dig. Höger spak siktar och skjuter.":"Sikta med musen och håll vänster musknapp.")}function yd(){if(!Pt||er===Pt.phase)return;er=Pt.phase;const s=Sc[Pt.stage-1],t=s.biomes[er-1];t&&zn.setBiome(t,Ca),Et("hud-chapter").textContent=Pt.endless?"ENDLESS":Ms?"SNABBSTRID · SALISBURY":s.title.toUpperCase(),Et("hud-place").textContent=s.places[er-1]}function pr(s){za.textContent=s,za.hidden=!1,pd=performance.now()+3e3}function Ec(){if(!Pt)return;const s=Pt.player,t=Xl(Pt.elapsed);Et("clock").textContent=t,Et("phase").textContent=Pt.endless?"ÖVERLEVNAD":"SEKTOR "+Pt.phase+" / 3",Et("score").textContent=z_.format(Pt.score),Et("combo").textContent="×"+Pt.multiplier+" · KEDJA "+Pt.combo,Et("health-number").textContent=Math.ceil(s.health)+" / "+s.maxHealth,fi("health",s.health,s.maxHealth),fi("guard",s.guard,s.maxGuard),fi("xp",Pt.xp,Pt.xpRequired),Et("level").textContent="NIVÅ "+Pt.level,Et("dash-state").textContent=s.dashCooldown>0?"DASH LADDAR":"DASH REDO",Et("weapon-label").textContent=Xo[Pt.currentWeapon].toUpperCase(),Et("ammo").textContent=Pt.currentWeapon==="katana"?"∞":s.magazine+" / "+s.reserve,Et("weapon-detail").textContent=s.reloadTimer>0?"LADDAR OM":Pt.currentWeapon==="katana"?"NÄRSTRID":_d.toUpperCase();const e=Pt.objectives.find(l=>!l.complete);Et("objective-kind").textContent=e?.kind==="ore"?"FYNDIGHET":"HUVUDUPPDRAG";const n=Pt.enemies.find(l=>l.active&&l.kind==="boss");if(Et("boss-hud").hidden=!n,n&&(Et("boss-name").textContent=["Ringväktaren","Prisman","Kuratorn"][Pt.stage-1],fi("boss-health",n.health,n.maxHealth)),Et("objective").textContent=n?"Besegra "+Et("boss-name").textContent:e?.label??"Överlev nästa våg.",n)Et("objective-guide").textContent="Tidsfönstret stängs vid "+Xl(Pt.duration)+".";else if(e){const l=e.x-s.x,c=e.y-s.y,h=Math.hypot(l,c),u=["↑","↗","→","↘","↓","↙","←","↖"][Math.round(Math.atan2(l,-c)*4/Math.PI+8)%8];Et("objective-guide").textContent=h<1.75?"Håll E / Använd för att aktivera.":u+"  "+Math.ceil(h)+" m till markeringen"}else Et("objective-guide").textContent="Håll dig i rörelse.";const i=Et("objective-progress");i.hidden=!e||e.progress<=0,e&&fi("objective-progress",e.progress,e.target);const r=Pt.loadout.join(",")+":"+Pt.currentWeapon;Yl!==r&&(Yl=r,Et("loadout").replaceChildren(...Pt.loadout.map(c=>{const h=document.createElement("span");return h.className="weapon-slot"+(c===Pt?.currentWeapon?" active":""),h.textContent=B_[c],h.title=Xo[c],h.setAttribute("aria-label",Xo[c]),h})));const a=Object.entries(Pt.powerLevels).filter(l=>l[1]>0),o=a.map(([l,c])=>l+c).join(",");if(jl!==o||Et("power-hud").hidden){jl=o;const l=Et("power-hud");l.hidden=a.length===0,l.replaceChildren(...a.map(([c,h])=>{const u=document.createElement("span");u.className="power-slot",u.dataset.power=c,u.title=O_[c]+" "+h,u.setAttribute("aria-label",u.title),u.textContent=vd[c];const d=document.createElement("small");return d.className="power-rank",d.textContent=String(h),u.append(d),u}))}}function fi(s,t,e){const n=Et(s);n.max=Math.max(1,e),n.value=Math.max(0,t)}function $l(s){if(!Pt)return;const{score:t,level:e,stage:n,endless:i,securedLoot:r,elapsed:a,endReason:o}=Pt,l=(i||Ms)&&s==="victory"?"extract":s,c={scrap:Math.floor(r.scrap/2),ore:Math.floor(r.ore/2),essence:r.essence};try{Xi.finishRun({id:fd,stage:n,outcome:l,xp:Math.max(6,Math.floor(t/55)+e*4),loot:{scrap:r.scrap-c.scrap,ore:r.ore-c.ore},secured:c})}catch{ni("save-error",'<h2 id="modal-heading">Rapporten behöver sparas</h2><p>Webbläsaren kunde inte skriva till spellagringen.</p><div class="modal-actions"><button class="primary" data-action="retry-save">Försök igen</button></div>');return}const u=Ms&&s==="victory"?"Snabbstriden är vunnen":o==="timeout"?"Tidsfönstret stängdes":l==="death"?"Ankaret drar dig hem":l==="victory"?"Expeditionen är säkrad":"Tillbaka till gläntan";gd(),Qn!=="home"&&ni("result",'<span class="kicker">EXPEDITIONSRAPPORT · '+Xl(a)+'</span><h2 id="modal-heading">'+u+"</h2><p>"+t.toLocaleString("sv-SE")+" poäng · runnivå "+e+". "+(l==="death"?"Säkrad last och erfarenhet följde med.":"Lasten är överförd till Hideout.")+'</p><div class="modal-actions"><button class="primary" data-action="close">Till Hideout</button></div>')}function V_(){if(!Pt)return;ni("cards",'<span class="kicker">RUNNIVÅ '+Pt.level+'</span><h2 id="modal-heading">Välj uppgradering</h2><div class="cards"></div>',!0),zi.reward();const s=gs.querySelector(".cards");for(const t of Pt.cardChoices){const e=document.createElement("button");e.className="upgrade-card reward-card",e.dataset.card=t.id,e.style.setProperty("--rarity",vu[t.rarity]??vu.Common);const n=document.createElement("span");n.className="card-icon",n.setAttribute("aria-hidden","true"),n.dataset.power=t.id,n.textContent=vd[t.id]??"◇";const i=document.createElement("small");i.className="card-rank";const r=t.kind==="power"?"Automatisk":t.kind==="weapon"?"Vapen":"Passiv";i.textContent=t.rarity+" · "+r;const a=document.createElement("strong");a.textContent=t.title;const o=document.createElement("span");o.textContent=t.description;const l=document.createElement("span");l.className="card-growth",l.textContent=t.level?"Rang "+t.level+" → "+t.nextLevel:"Lås upp · Rang "+t.nextLevel,e.append(n,i,a,o,l),s.append(e)}s.querySelector("button")?.focus()}function Kl(){ni("pause",'<span class="kicker">EXPEDITION PAUSAD</span><h2 id="modal-heading">Paus</h2><div class="modal-actions"><button class="secondary" data-action="controls">Styrning</button><button class="secondary" data-action="settings">Inställningar</button>'+(an==="run"?'<button class="secondary" data-action="extract">Extrahera</button>':'<button class="secondary" data-action="menu">Huvudmeny</button>')+'<button class="primary" data-action="close">Fortsätt</button></div>')}function H_(){ni("controls",'<span class="kicker">KONTROLLER</span><h2 id="modal-heading">Styrning</h2><dl><dt><kbd>WASD</kbd></dt><dd>Rörelse</dd><dt><kbd>MUS</kbd></dt><dd>Sikta och attackera</dd><dt><kbd>SPACE</kbd></dt><dd>Dash</dd><dt><kbd>Q</kbd></dt><dd>Blockera. Tajma trycket för att parera.</dd><dt><kbd>F</kbd></dt><dd>Special eller finisher</dd><dt><kbd>1</kbd> <kbd>R</kbd></dt><dd>Byt vapen / ladda om</dd><dt><kbd>E</kbd></dt><dd>Håll vid mål för att interagera</dd></dl><p>På pekskärm rör du dig med vänster spak. Håll höger spak utåt för att sikta och skjuta. Ett snabbt svep med vänster spak gör en dash, och ett med höger spak använder specialdraget. Krafter du väljer under rundan utlöses automatiskt.</p><div class="modal-actions"><button class="primary" data-action="back">Tillbaka</button></div>')}function W_(){ni("settings",'<span class="kicker">PERSONLIGA VAL</span><h2 id="modal-heading">Inställningar</h2><label class="settings-row">Ljud <input id="sound-setting" type="checkbox"></label><label class="settings-row">Kameraimpuls <input id="shake-setting" type="checkbox"></label><label class="settings-row">Blodeffekter <input id="blood-setting" type="range" min="0" max="1" step=".1"></label><div class="modal-actions"><button class="primary" data-action="back">Tillbaka</button></div>');const s=Et("sound-setting"),t=Et("blood-setting"),e=Et("shake-setting");s.checked=Pe.sound,t.value=String(Pe.blood),e.checked=Pe.shake,s.onchange=()=>{zi.enabled=Pe.sound=s.checked,Pe.sound&&zi.start(),fr(Pe)},t.oninput=()=>{Nn.effects.blood=Pe.blood=Number(t.value),fr(Pe)},e.onchange=()=>{Pe.shake=e.checked,fr(Pe)}}function X_(){const s=Sc.map((t,e)=>{const n=e+1>Xi.state.unlockedStage;return'<button class="upgrade-card" data-deploy-stage="'+(e+1)+'" '+(n?"disabled":"")+"><small>"+(n?"LÅST":"30 MIN")+"</small><strong>"+t.title+"</strong><span>"+t.location+"</span></button>"}).join("");ni("deploy",'<span class="kicker">UPPDRAG</span><h2 id="modal-heading">Välj expedition</h2><div class="cards">'+s+'</div><div class="modal-actions"><button class="secondary" data-action="close">Tillbaka</button></div>',!0)}document.addEventListener("click",s=>{const t=s.target instanceof Element?s.target.closest("button"):null;if(!(!t||t.disabled)){if(t.dataset.stage){Kn=Number(t.dataset.stage),bc();return}if(t.dataset.deployStage){Kn=Number(t.dataset.deployStage),$s();return}if(t.dataset.card&&Pt?.chooseCard(t.dataset.card)){xi(),Ec();return}switch(t.dataset.action){case"start":!Pe.firstSignal&&Kn===1?F_():$s();break;case"trial":Kn=1,$s(!1,!0);break;case"hideout":gd();break;case"menu":xd();break;case"pause":Kl();break;case"close":xi();break;case"controls":H_();break;case"settings":W_();break;case"back":an==="run"||an==="intro"?Kl():xi();break;case"deploy":X_();break;case"endless":$s(!0);break;case"extract":$l("extract");break;case"retry-save":$l(Pt?.status==="dead"?"death":Pt?.status==="victory"?"victory":"extract");break;case"signal":Pe.firstSignal=!0,fr(Pe),$s();break}}});document.addEventListener("keydown",s=>{if(s.code==="Escape"){if(Qn==="cards"||Qn==="signal")return;Qn?xi():an==="intro"||an==="run"?Kl():an==="camp"&&xd()}if(s.code==="Tab"&&!Ba.hidden){const t=Array.from(gs.querySelectorAll("button:not(:disabled), input")),e=t.indexOf(document.activeElement);t.length&&(s.shiftKey?e<=0:e===t.length-1)&&(s.preventDefault(),t[s.shiftKey?t.length-1:0].focus())}});function Md(){const s=Math.max(1,Oa.clientWidth),t=Math.max(1,Oa.clientHeight);Xe.setSize(s,t),Ni.aspect=s/t,Ni.updateProjectionMatrix()}window.addEventListener("resize",Md);Md();bc();Rs.inert=!1;Rs.removeAttribute("aria-busy");function Sd(s){requestAnimationFrame(Sd);const t=s-xu,e=Math.min(.085,t/1e3);if(xu=s,an==="menu")return;if(Ps&&!Qn&&t<100&&(_a+=(t-_a)*.045,s-mu>2500)){mu=s;const i=Xe.getPixelRatio();_a>24&&i>.84?Xe.setPixelRatio(Math.max(.82,i-.12)):_a<17&&i<ql&&Xe.setPixelRatio(Math.min(ql,i+.06))}if(pd<s&&(za.hidden=!0),an==="intro"){if(!Qn){const i=Pr.sample();fn.x=_r.clamp(fn.x+i.moveX*e*4.5,-12,12),fn.y=_r.clamp(fn.y+i.moveY*e*4.5,-12,12);const r=Aa==="stone"?{x:0,y:0}:Fi;Math.hypot(fn.x-r.x,fn.y-r.y)<=1.6&&i.interact&&(Aa==="stone"?(Aa="capsule",_i.position.set(Fi.x,.08,Fi.y-.5),Pe.shake&&(js=.65),Et("phase").textContent="SIGNALEN",Et("objective").textContent="Tillbaka till kapseln.",Et("objective-guide").textContent=Ps?"Gå söderut. Håll Använd vid kapseln.":"Följ ljuset söderut. Håll E vid kapseln.",pr("Plattan sjunker. Bakom dig skriker någon: !!#^!#")):ni("signal",'<span class="kicker">STONEHENGE · SIGNAL 01</span><h2 id="modal-heading">Sera</h2><p>En främling kastar en katana till dig. När du vänder dig står den första väktaren redan på stigen.</p><p>Sera trycker in en modul i din nacke. Minnet återvänder. Meridian skickade dig hit för att hitta plattan innan porten stängs.</p><div class="modal-actions"><button class="primary" data-action="signal">Dra katanan <span>↗</span></button></div>'))}_i.scale.setScalar(1+Math.sin(s/310)*.1),Nn.idle(fn.x,fn.y,s/1e3),va.set(fn.x,0,fn.y-1.2)}else if(an==="run"&&Pt){const i=Pt;if(!Qn){nr+=e;const r=1/60;for(;nr>=r&&i.status==="active";){const a=Pr.sample(),o=i.elapsed;i.step(a),zn.contact(i.player.x,i.player.y,Math.hypot(a.moveX,a.moveY)),Nn.consume(i),nr-=r,zi.play(i.events);for(const l of i.events)Pe.shake&&["explosion","hurt","parry"].includes(l.type)&&(js=Math.max(js,l.type==="explosion"?.31:.15)),l.message&&["objective","checkpoint","phase"].includes(l.type)&&pr(l.message);if(i.endless)for(const l of R_(o,i.elapsed))Xi.awardMilestone(l)&&pr("Permanent milstolpe · "+l+" min")}yd(),i.status==="cards"?(nr=0,V_()):(i.status==="dead"||i.status==="victory")&&$l(i.status==="dead"?"death":"victory")}Pt&&(s-gu>85&&(Ec(),gu=s),Nn.sync(Pt,e),va.set(Pt.player.x+Pt.player.aimX*.55,0,Pt.player.y+Pt.player.aimY*.55))}else va.set(-3.1,0,0),Nn.idle(-1.5,1.9,s/1e3);zn.update(s/1e3),di.lerp(va,1-Math.exp(-e*9)),js*=Math.pow(.06,e);const n=Ni.aspect<.8?24:18.5;Ni.position.set(di.x+Math.sin(s/20)*js,n,di.z+n*.46),Ni.lookAt(di.x,0,di.z),Xe.render(Xa,Ni)}requestAnimationFrame(Sd);
