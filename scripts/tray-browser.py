"""Exercise the actual HUD DOM and canvas against a local Vite server, without a profile."""
import sys
from playwright.sync_api import sync_playwright

origin = sys.argv[1] if len(sys.argv) > 1 else 'http://127.0.0.1:5173'
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path='/usr/bin/chromium', args=['--no-sandbox'])
    page = browser.new_page(viewport={'width': 844, 'height': 390}, reduced_motion='reduce')
    page.goto(origin.rstrip('/') + '/cards.html')
    page.wait_for_selector('.tablet-face')
    for touch in (True, False):
        result = page.evaluate("""async touch => {
          const {BuildTray}=await import('/src/tray.ts')
          const {lootIcon}=await import('/src/rewards.ts')
          await import('/src/tray.css')
          document.body.innerHTML='<section id="hud" data-screen="run"><div class="hud-readout">'+
            '<div id="build-tray" style="position:relative;inset:auto;width:520px"></div></div></section>'
          const root=document.querySelector('#build-tray')
          const tray=new BuildTray(root,touch)
          let cooling=true,spent=true
          const sim={
            loadout:['katana','pistol'],currentWeapon:'katana',canDash:true,blessingEnds:{},
            cardLevels:{lodestar:7,sunbee:8,'second-wind':1},
            readClock(id,clock){
              clock.phase=id==='second-wind'&&spent?'spent':id==='dash'&&cooling?'wait':'steady'
              clock.left=clock.phase==='wait'?1.5:0
              clock.total=3
            }
          }
          const frame=()=>{tray.update(sim);tray.draw(sim,1/60)}
          const el=id=>root.querySelector('[data-id="'+id+'"]')
          const errors=[]
          const check=(ok,message)=>{if(!ok)errors.push(message)}
          const checkState=()=>{
            check(el('dash')?.classList.contains('cooling'),'dash lost cooldown')
            check(el('second-wind')?.classList.contains('spent'),'spent rescue looks available')
          }
          frame()
          checkState()
          const group=root.querySelector('.tray-group')
          const overlay=root.querySelector('.tray-dials')
          const changes=new MutationObserver(()=>{})
          changes.observe(root,{childList:true})
          for(let i=0;i<20;i++){
            const to=i%2?'katana':'pistol', from=sim.currentWeapon
            sim.currentWeapon=to
            frame()
            check(el(to).classList.contains('active')&&!el(from).classList.contains('active'),'wrong weapon')
            check(!el(to).querySelector('kbd')&&!!el(from).querySelector('kbd')!==touch,'wrong shortcut')
          }
          const replacements=changes.takeRecords().length
          changes.disconnect()
          check(!replacements && group.isConnected && overlay.isConnected,'tray replaced on swap')
          checkState()
          sim.cardLevels.lodestar=8
          frame()
          const expected=document.createElement('i')
          expected.innerHTML=lootIcon('eclipse')
          check(el('lodestar').querySelector('.tray-icon').innerHTML===expected.innerHTML && !el('sunbee'),'stale fusion')
          checkState()
          cooling=spent=false
          frame()
          check(!el('dash').classList.contains('cooling'),'stuck cooling')
          check(!el('second-wind').classList.contains('spent'),'stuck rescue')
          root.style.width='245px'
          sim.loadout.push('shotgun','rifle','smg','rocket','storm','sun','flame','lantern','nailer')
          frame()
          check(el('nailer').hidden,'test did not overflow')
          sim.currentWeapon='nailer'
          frame()
          check(!el('nailer').hidden && el('nailer').classList.contains('active'),'hidden active weapon')
          check(!el('dash').hidden && !el('lodestar').hidden,'hidden timer')
          return {touch,replacements,errors}
        }""", touch)
        print(result)
        assert not result['errors']
    browser.close()
