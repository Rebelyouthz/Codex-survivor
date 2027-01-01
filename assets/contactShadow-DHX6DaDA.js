import{M as n}from"./three-a4bq6CPQ.js";function o(){const t=new n({color:132616,transparent:!0,opacity:.45,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-1});return t.onBeforeCompile=e=>{e.vertexShader=`varying vec2 contactUv;
`+e.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
contactUv=uv*2.-1.;`),e.fragmentShader=`varying vec2 contactUv;
`+e.fragmentShader.replace("#include <opaque_fragment>",`diffuseColor.a*=1.-smoothstep(.15,1.,dot(contactUv,contactUv));
#include <opaque_fragment>`)},t}export{o as c};
