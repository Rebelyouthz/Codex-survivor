import * as THREE from 'three'
import type { Kit } from './gunModels.ts'
import type { FieldWeapon } from './fieldWeapons.ts'

// The magazine on a bow is the visible shaft. Its brass point, vanes and
// fitted edge travel together while the string stretches about fixed tips.
function bow(long: boolean, length: number, body: Kit, string: Kit, arrow: Kit) {
  const bore = .088, nock = long ? -.525 : -.03, tip = long ? -.105 : .47
  if (long) {
    body.box('wood',.066,.46,.085,0,0,0,.019)
    body.box('brass',.063,.15,.076,0,.126,.024,.01)
    for (let i=0; i<9; i++)
      body.add(new THREE.CylinderGeometry(.051,.052,.022,10),i%3===0 ? 'brass':'dark',0,.02-i*.026,0)
  } else {
    body.box('wood',.115,.118,1.035,0,.014,.134,.025)
    body.box('wood',.126,.169,.217,0,-.025,-.345,.023,-.15)
    body.box('brass',.132,.18,.029,0,-.042,-.447,.009,-.15)
    body.box('metal',.118,.11,.286,0,.103,-.063,.012)
    body.box('brass',.133,.022,.23,0,.155,-.045,.004)
    body.box('metal',.235,.117,.18,0,.046,.576,.018)
    body.add(new THREE.TorusGeometry(.098,.014,6,16),'dark',0,.02,.728,Math.PI/2)
  }
  for(const side of [-1,1]) {
    const point = (r:number,z:number) => new THREE.Vector3(long ? 0 : r*side, long ? bore+r*side : bore,z)
    const points = long
      ? [point(.115,.008),point(.263,.055),point(.44,.033),point(.69,-.124),point(.82,tip)]
      : [point(.05,.6),point(.19,.654),point(.34,.62),point(.46,.529),point(.51,tip)]
    const path = new THREE.CatmullRomCurve3(points)
    body.add(new THREE.TubeGeometry(path,22,long ? .028:.032,8),long ? 'wood':'metal',0,0,0)
    body.add(new THREE.TubeGeometry(path,22,.009,5),'brass',long ? .021:0,long ? 0:.027,.012)
    const end = points[points.length-1]
    body.add(new THREE.IcosahedronGeometry(.034,1),'brass',end.x,end.y,end.z)
    for(const t of [.09,.14,.19,.79,.84,.89]) {
      const p=path.getPoint(t)
      body.add(new THREE.CylinderGeometry(.035,.035,.017,10),'brass',p.x,p.y,p.z,0,0,long?0:Math.PI/2)
    }
    const cord = new THREE.LineCurve3(end,point(0,nock))
    string.add(new THREE.TubeGeometry(cord,1,.0055,5),'bright',0,0,0)
    arrow.box('ember',.009,.029,.147,side*.018,bore,nock+.109,.002,0,side*.13)
    arrow.box('bright',.021,.014,.091,side*.021,bore,length-.057,.003,0,-side*.54)
    if (!long) body.box('brass',.018,.032,.55,side*.043,bore-.004,.286,.003)
  }
  arrow.tube(long?'wood':'bright',long?.011:.015,length-nock-.04,0,bore,(length+nock-.04)*.5,8)
  arrow.tube('brass',.02,.045,0,bore,length-.098,10)
  arrow.tube('bright',.03,.095,0,bore,length-.0475,6,.001)
  arrow.tube('bright',.018,.028,0,bore,nock+.014,8)
}

export function buildFieldWeapon(id:FieldWeapon, L:number, body:Kit, action:Kit, mag:Kit) {
  if (id==='longbow'||id==='crossbow') return bow(id==='longbow',L,body,action,mag)
  const y=.088
  // Rear bridge carries sights and joins the grip. The taller elevation
  // keeps the rail clear of moving cylinders and spinning blades.
  body.box('metal',.105,.093,.216,0,.048,.008,.016)
  body.box('brass',.092,.029,.223,0,.143,.042,.006)
  for(const s of [-1,1]) {
    body.box('brass',.012,.11,.047,s*.047,.094,-.046,.003)
    body.add(new THREE.CylinderGeometry(.013,.013,.012,8),'bright',s*.055,.1,-.04,0,0,Math.PI/2)
  }
  if(id==='revolver') {
    // Six exposed chamber mouths rotate on the cylinder axis.
    action.tube('metal',.078,.155,0,.076,.068,24)
    for(let i=0;i<6;i++) {
      const a=i*Math.PI/3, x=.053*Math.sin(a), h=.076+.053*Math.cos(a)
      action.tube('dark',.023,.159,x,h,.068,10)
      action.tube('brass',.018,.014,x,h,-.012,10)
      action.tube('bright',.009,.017,x,h,-.012,8)
    }
    body.tube('bright',.035,L-.148,0,y,.5*(L+.148),8)
    body.tube('dark',.019,.032,0,y,L-.015,10)
    body.tube('brass',.018,.267,0,.048,.283,10)
    body.box('bright',.067,.023,.34,0,.166,.107,.005)
    body.box('metal',.064,.049,.119,0,.144,.211,.009)
    body.box('brass',.02,.047,.045,0,.137,L-.035,.005)
    // The hammer stays on the frame. The movable feed assembly is the
    // crane, hinged below the bore, carrying the cylinder on its upper axle.
    body.box('brass',.035,.069,.061,0,.133,-.092,.011,-.57)
    body.box('metal',.059,.109,.051,0,-.013,.199,.008)
    mag.box('metal',.03,.136,.021,0,.008,.158,.005)
    mag.tube('brass',.02,.049,0,-.06,.166,12)
    mag.tube('bright',.016,.043,0,.076,.15,12)
    return
  }
  if(id==='chakram') {
    body.box('wood',.087,.068,.49,0,.022,.237,.016)
    body.add(new THREE.TorusGeometry(.178,.019,7,28),'brass',0,.06,.32,Math.PI/2)
    action.add(new THREE.TorusGeometry(.205,.027,6,32),'bright',0,y,.32,Math.PI/2)
    action.add(new THREE.TorusGeometry(.16,.009,5,28),'glow',0,y,.32,Math.PI/2)
    for(let i=0;i<8;i++){
      const a=i*Math.PI/4
      action.add(new THREE.OctahedronGeometry(1).scale(.052,.018,.083),'brass',
        .205*Math.sin(a),y,.32+.205*Math.cos(a),0,a+.58)
      action.box('dark',.017,.02,.057,.18*Math.sin(a),y,.32+.18*Math.cos(a),.002,0,a)
    }
    mag.tube('metal',.044,.192,0,-.03,.29,10)
    return
  }
  const rail=id==='railgun'
  body.box(rail?'polymer':'wood',.113,.126,.775,0,.026,-.036,.025)
  body.box(rail?'metal':'wood',.123,.192,.232,0,-.021,-.327,.021,-.18)
  body.box('brass',.124,.186,.031,0,-.04,-.44,.008,-.18)
  body.box('metal',.103,.097,.325,0,.074,.124,.013)
  action.box('bright',.082,.031,.273,0,.129,.125,.006)
  if(id==='blunderbuss') {
    body.tube('brass',.053,L-.23,0,y,(L+.23)/2,18,.151)
    body.tube('dark',.133,.034,0,y,L-.016,18)
    body.add(new THREE.TorusGeometry(.144,.014,7,24),'bright',0,y,L)
    for(const z of [.29,.31,.52,.57,.67])
      body.tube('metal',.064+(z-.23)*.2,.019,0,y,z,18)
    mag.box('wood',.13,.074,.195,0,-.014,.327,.013)
    action.box('brass',.045,.12,.038,.065,.131,-.011,.008,-.45)
    return
  }
  body.box('brass',.082,.024,.39,0,.149,.172,.003)
  mag.box('dark',.078,.206,.115,0,-.078,.178,.009,.12)
  for(let i=0;i<3;i++)mag.box(rail?'glow':'brass',.081,.014,.104,0,-.079-i*.031,.164,.002)
  for (const s of [-1,1]) {
    const x = s*(rail ? .065:.035)
    body.tube(rail?'metal':'bright',rail?.044:.031,L-.213,x,y,(L+.213)/2,rail?8:12)
    body.tube('dark',rail?.031:.019,.02,x,y,L-.009,10)
    body.box(rail?'glow':'wood',.021,.017,L-.31,x,y+.033,(L+.213)/2,.003)
    for(let i=0;i<(rail?7:3);i++)
      body.tube(rail?'violet':'brass',rail?.049:.036,.018,x,y,.33+i*(rail?.112:.181),12)
  }
  if(rail) {
    body.tube('glow',.025,L-.27,0,y,L*.5+.114,12)
    body.box('dark',.22,.119,.16,0,y,.34,.018)
    body.box('bright',.204,.088,.035,0,y,L-.087,.006)
  } else {
    action.add(new THREE.TorusGeometry(.082,.011,7,22).scale(1,.7,1),'brass',0,-.055,.084,0,Math.PI/2)
    body.box('wood',.131,.064,.334,0,.019,.459,.017)
  }
}
