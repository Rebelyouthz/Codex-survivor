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
  if (id === 'arcfork') {
    // Two copper-wound prongs straddle the discharge channel. The battery
    // drops out as a single cage and the two armatures recoil together.
    body.box('dark',.15,.132,.231,0,.068,.071,.024)
    body.box('metal',.174,.115,.115,0,.058,.172,.012)
    action.tube('ice',.022,.177,0,y,.251,10)
    action.tube('dark',.032,.04,0,y,.324,10)
    for (const s of [-1,1]) {
      const x = s*.066
      action.tube('metal',.031,L-.132,x,y,(L+.132)/2,12)
      action.tube('ice',.034,.201,x,y,.279,12)
      for (let i=0;i<8;i++) action.tube('brass',i%7===0?.046:.042,.016,x,y,.195+i*.026,12)
      action.tube('bright',.031,.057,x,y,L-.028,10,.019)
      action.add(new THREE.TorusGeometry(.025,.007,5,12),'ice',x,y,L-.014)
      body.box('brass',.009,.063,.133,s*.076,.064,.054,.004)
      body.box('dark',.012,.045,.099,s*.077,.064,.055,.003)
      for (const z of [.026,.054,.082]) body.box('ice',.008,.032,.011,s*.084,.066,z,.002,-.34)
      mag.add(new THREE.CylinderGeometry(.026,.026,.153,12),'ice',s*.031,-.052,.181)
      for (const h of [-.066,-.085,-.104])
        mag.add(new THREE.CylinderGeometry(.032,.032,.011,12),'brass',s*.031,h,.181)
    }
    mag.box('dark',.14,.033,.091,0,-.127,.181,.009)
    mag.box('brass',.131,.008,.083,0,-.141,.181,.003)
    return
  }
  if (id === 'sunjaw') {
    // Stacked bores keep the gold side cheeks readable in profile.
    body.box('wood',.116,.123,.36,0,.014,-.183,.027,.12)
    body.box('metal',.121,.178,.068,0,-.016,-.352,.011,-.21)
    body.box('dark',.151,.147,.288,0,.048,.172,.024)
    body.box('brass',.172,.166,.14,0,.062,.259,.017)
    for (const s of [-1,1]) {
      const h=y+s*.046
      action.tube('metal',.046,L-.262,0,h,(L+.262)/2,18)
      action.tube('brass',.051,.174,0,h,L-.087,16,.059)
      action.tube('dark',.047,.015,0,h,L-.004,16)
      action.add(new THREE.TorusGeometry(.05,.009,6,16),'bright',0,h,L)
      action.tube('ember',.05,.022,0,h,.482,14)
      for (const z of [.326,.397,.513,L-.041]) action.tube('brass',.055,.019,0,h,z,16)
      body.box('wood',.033,.079,.218,s*.057,.062,.435,.009)
      // Radiating mane, black sockets and bright eyes.
      for (let i=0;i<6;i++) body.box('brass',.017,.094,.023,s*.081,.05,.077+i*.023,.005,-.59+i*.22)
      body.add(new THREE.CylinderGeometry(.042,.039,.028,8),'dark',s*.085,.084,.257,0,0,Math.PI/2)
      body.box('ember',.014,.016,.047,s*.102,.083,.253,.004,.28)
      body.box('bright',.014,.042,.016,s*.09,.016,.279,.004,.31)
    }
    mag.box('metal',.12,.154,.124,0,-.06,.213,.019)
    for (let i=0;i<3;i++) mag.box('brass',.125,.018,.105,0,-.057-i*.029,.212,.004)
    mag.box('wood',.132,.044,.149,0,-.138,.213,.011)
    return
  }
  if (id === 'thornjack') {
    body.box('wood',.115,.126,.841,0,.019,-.034,.021,-.085)
    body.box('dark',.121,.169,.145,0,-.044,-.414,.021,-.26)
    body.box('brass',.126,.165,.027,0,-.056,-.471,.006,-.26)
    body.tube('metal',.041,L-.132,0,y,(L+.132)/2,14,.029)
    body.box('wood',.112,.064,.48,0,.028,.435,.018)
    body.tube('dark',.016,.366,0,.022,.78,10)
    for (let k=0;k<8;k++) body.tube('enamel',.047,.019,0,y,.693+.024*k,12)
    for (const z of [.323,.39,.66,.886,L-.147]) body.tube('brass',.051,.023,0,y,z,14)
    action.tube('bright',.014,L+.094,0,.142,L*.5-.047,9)
    action.tube('bright',.033,.131,0,.142,L-.0655,6,.001)
    for(const s of [-1,1]) {
      action.box('bright',.018,.027,.131,s*.036,.142,L-.093,.004,0,-s*.55)
      action.tube('metal',.019,.331,s*.057,y,.162,10)
      action.tube('brass',.025,.057,s*.057,y,.068,10)
      body.box('metal',.009,.077,.219,s*.057,.006,-.237,.006)
      for(let j=0;j<4;j++) body.box('enamel',.009,.072,.017,s*.062,.008,-.287+.031*j,.003,.48)
      mag.tube('bright',.009,.191,s*.048,-.071,.239,8)
    }
    mag.box('metal',.09,.123,.196,0,-.065,.233,.011)
    mag.box('brass',.109,.015,.213,0,-.129,.232,.004)
    return
  }
  if (id === 'flaregun') {
    // The bright break-action shroud rides on a dark bore. The cartridges
    // sit low enough to keep the top of the frame clear for the optic.
    body.box('wood', .094, .102, .183, 0, .011, .093, .018)
    body.tube('dark', .061, L - .086, 0, y, (L + .086) / 2, 20)
    action.tube('enamel', .079, L - .14, 0, y, (L + .11) / 2, 20)
    for (const z of [.137, .192, L - .033]) action.tube('brass', .081, .023, 0, y, z, 20)
    action.tube('ember', .078, .012, 0, y, L - .056, 20)
    body.add(new THREE.TorusGeometry(.065, .011, 7, 24), 'bright', 0, y, L)
    body.tube('dark', .056, .019, 0, y, L - .008, 20)
    for (const s of [-1,1]) {
      body.add(new THREE.CylinderGeometry(.026,.026,.016,12),'brass',s*.06,.043,.115,0,0,Math.PI/2)
      body.add(new THREE.CylinderGeometry(.017,.017,.007,10),'dark',s*.07,.043,.115,0,0,Math.PI/2)
      body.add(new THREE.CylinderGeometry(.009,.009,.009,6),'bright',s*.072,.043,.115,0,0,Math.PI/2)
      action.box('dark', .009, .036, .165, s*.078, y, .287, .004)
      action.box('brass', .005, .006, .14, s*.083, y, .287, .001)
      for (let i=0;i<4;i++) {
        action.box('dark', .007, .019, .011, s*.062, y+.045, .235+i*.034, .001, -.25)
        mag.box('polymer', .004, .008, .053, s*.042, -.025-i*.016, .165, .001)
      }
      body.box('wood', .012, .055, .079, s*.055, .045, .014, .009)
      for (const z of [-.011,.036]) body.add(new THREE.CylinderGeometry(.006,.006,.007,8),'brass',s*.061,.045,z,0,0,Math.PI/2)
    }
    for (const z of [.16,.365]) action.tube('dark',.08,.009,0,y,z,20)
    body.box('brass',.027,.049,.04,0,.178,L-.04,.006)
    mag.box('metal', .082,.125,.095,0,-.038,.171,.011,-.1)
    mag.box('enamel',.094,.028,.115,0,-.105,.18,.006)
    mag.box('brass',.096,.008,.116,0,-.09,.18,.003)
    return
  }
  if (id === 'needler') {
    body.box('wood',.102,.122,.65,0,.028,-.096,.021)
    body.box('wood',.117,.172,.158,0,-.017,-.36,.018,-.22)
    body.box('brass',.119,.17,.025,0,-.038,-.434,.007,-.22)
    body.box('metal',.078,.023,.24,0,.098,-.198,.006)
    for (const z of [.68,.73,.78,.83]) body.tube('brass',.025,.01,0,y,z,12)
    body.tube('brass',.045, .44,0,y,.31,14)
    body.tube('bright',.023,L-.45,0,y,(L+.45)/2,12,.011)
    for (const z of [.185,.21,.484,.517,.63,L-.15])
      body.tube('dark', z<.55 ? .05 : .029,.017,0,y,z,14)
    for (const s of [-1,1]) {
      body.box('metal',.007,.065,.247,s*.053,.026,-.175,.003)
      body.box('wood',.009,.034,.225,s*.055,.025,-.175,.004)
      for (const z of [-.27,-.083])
        body.add(new THREE.CylinderGeometry(.011,.011,.011,8),'brass',s*.057,.023,z,0,0,Math.PI/2)
      for(let j=0;j<4;j++) body.box('brass',.004,.013,.024,s*.06,.026,-.23+.036*j,.001,.45)
      action.tube('bright',.014,.343,s*.053,y,.194,10)
      action.tube('brass',.023,.074,s*.054,y,.043,10)
      body.tube('glow',.008,.224,s*.048,y+.019,.352,8)
    }
    // A removable twin vial, with the dosing marks sunk into the brass cage.
    for(const z of [.242,.339]) {
      mag.add(new THREE.CylinderGeometry(.038,.038,.16,12),'glow',0,-.034,z)
      for (const [h,r] of [[.038,.046],[-.115,.044],[-.044,.039]])
        mag.add(new THREE.CylinderGeometry(r,r,.023,12),'brass',0,h,z)
      for (let i=0;i<5;i++) mag.box('dark',.08,.005,.012,0,-.014*i,z,.001)
    }
    mag.box('wood',.094,.037,.199,0,-.13,.29,.008)
    return
  }
  if (id === 'slugger') {
    body.box('polymer', .143,.148,.675,0,.043,-.055,.026)
    body.box('metal',.147,.201,.115,0,.013,-.378,.021)
    body.box('metal',.157,.171,.376,0,.064,.218,.019)
    action.tube('dark',.086,L-.15,0,y,(L+.15)/2,18)
    action.tube('ice',.098,.39,0,y,L-.225,18)
    for(let i=0;i<6;i++) action.tube(i%2 === 0?'metal':'bright',.106,.037,0,y,L-.038-i*.072,18)
    for(const s of [-1,1]) {
      body.box('metal', .01,.093,.239,s*.071,.05,-.191,.004)
      body.box('polymer', .008,.059,.203,s*.078,.05,-.191,.003)
      for(let j=0;j<6;j++)
        body.box('metal',.01,.066,.011,s*.083,.051,-.274+.033*j,.001,-.41)
      for(const z of [-.294,-.086,.072,.126,.184])
        body.add(new THREE.CylinderGeometry(.011,.011,.009,8),'brass',s*.08,.084,z,0,0,Math.PI/2)
      body.box('metal',.026,.061,.455,s*.099,y-.034,.459,.011)
      body.box('ice',.012,.012,.271,s*.115,y-.034,.435,.004)
      body.tube('brass',.013,.335,s*.075,y+.059,.438,8)
    }
    body.add(new THREE.TorusGeometry(.088,.016,8,24),'bright',0,y,L)
    body.tube('dark',.073,.012,0,y,L,20)
    mag.box('metal',.117,.201,.176,0,-.063,.225,.02)
    for(let i=0;i<3;i++) mag.box('ice',.12,.017,.106,0,-.063-.03*i,.22,.006)
    mag.box('polymer',.128,.03,.184,0,-.162,.225,.007)
    return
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
