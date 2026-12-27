"""Chromium + Python Playwright, against a local Vite dev server. No profile is loaded."""
from playwright.sync_api import sync_playwright
from pathlib import Path
import re
import sys

# CSS pixel viewport and simulated top, horizontal and bottom device insets.
SCREENS = [
    (320, 568, 8, 8, 8), (320, 486, 8, 8, 8), (360, 640, 8, 8, 8),
    (375, 667, 20, 8, 8), (390, 844, 47, 8, 34), (390, 665, 47, 8, 34),
    (430, 932, 59, 8, 34), (568, 320, 8, 8, 8), (568, 260, 8, 44, 21),
    (667, 375, 8, 8, 8), (844, 390, 8, 47, 21), (932, 430, 8, 59, 21),
    (800, 320, 8, 38, 21), (768, 1024, 24, 8, 20), (1280, 720, 8, 8, 8),
]

with sync_playwright() as playwright:
    browser = playwright.chromium.launch(executable_path='/usr/bin/chromium', args=['--no-sandbox'])
    page = browser.new_page(viewport={'width': 390, 'height': 844}, has_touch=True, reduced_motion='reduce')
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    origin = sys.argv[1] if len(sys.argv) > 1 else 'http://127.0.0.1:5173'
    page.goto(origin.rstrip('/') + '/cards.html')
    page.wait_for_selector('.tablet-face')
    page.set_default_timeout(10000)
    # Use the same CSS cascade as the game without starting its 3D renderer.
    sheets = re.findall(r"import './([^']+\.css)'", Path('src/boot.ts').read_text())
    page.evaluate("""async sheets => {
      const css = await Promise.all([...sheets,'expeditionMap.css','tablet.css'].map(
        s => fetch('/src/' + s + '?direct').then(r=>r.text())))
      document.querySelectorAll('style').forEach(e=>e.remove())
      const style=document.createElement('style')
      style.textContent=css.join('\\n')
      document.head.append(style)
      const inset=document.createElement('style')
      inset.id='inset'
      document.head.append(inset)
      const {CombatSim}=await import('/src/combat.ts')
      const {handTools}=await import('/src/handTools.ts')
      window.grid=document.querySelector('.tablets')
      window.actions=document.querySelector('.card-voice-controls')
      actions.remove()
      window.run=new CombatSim({seed:321,profileLevel:9})
      run.banishes=1
      run.rerolls=2
      window.locked=false
      handTools(grid,run,()=>{},()=>{},()=>locked)
      document.querySelector('.hand-title span').textContent='Lv 3'
      const hud=document.createElement('section')
      hud.id='hud'
      const sticks=document.createElement('div')
      sticks.className='touch-controls'
      document.body.append(hud,sticks)
      await document.fonts.ready
    }""", sheets)
    for count in (3, 4):
        if count == 4:
            page.evaluate("actions.querySelector('#another').click()")
            page.wait_for_selector('[data-count="4"]')
        page.evaluate("window.original=Array.from(grid.children); original[1].focus()")
        for width, height, top, side, bottom in SCREENS:
            page.set_viewport_size(dict(width=width, height=height))
            failures = page.evaluate("""async ([n,t,s,b])=>{
              document.querySelector('#inset').textContent='#modal {padding:'+t+'px '+s+'px '+b+'px !important}'
              await document.fonts.ready
              const errors=[], box=e=>e.getBoundingClientRect()
              if (grid.children.length!==n || original.some((e,i)=>e!==grid.children[i])) errors.push('changed cards')
              if (document.activeElement!==original[1]) errors.push('lost focus')
              const wide=innerWidth-2*s>innerHeight-t-b
              const square=n===4 && (innerWidth-2*s<714 || innerHeight-t-b<300)
              const cols=wide?(square?2:n):1
              if(new Set(original.map(e=>box(e).left)).size!==cols) errors.push('columns')
              if(document.querySelector('#hud').offsetWidth || document.querySelector('.touch-controls').offsetWidth)
                errors.push('HUD')
              for(const e of document.querySelectorAll('button,.tablet-face,.tablet-face>*,.type-crest,.hand-title>*')){
                const r=box(e)
                if(!r.height) continue
                const card=e.closest('[data-card]')
                const bounds=card?box(card):box(document.querySelector('#modal-content'))
                if(r.top<Math.max(t,bounds.top)-.1 || r.bottom>Math.min(innerHeight-b,bounds.bottom)+.1 ||
                   r.left<Math.max(s,bounds.left)-.1 || r.right>Math.min(innerWidth-s,bounds.right)+.1 ||
                   e.scrollWidth>e.clientWidth+1 || (e.matches('button') && e.scrollHeight>e.clientHeight+1))
                  errors.push('overflow '+e.className+' '+e.textContent)
                if(e.matches('button')){
                  if(r.width<44 || r.height<44) errors.push('small target')
                  for(const [x,y] of [[.5,.5],[.12,.17],[.88,.83],[.88,.17],[.12,.83]])
                    if(document.elementFromPoint(r.x+x*r.width,r.y+y*r.height)?.closest('button')!==e)
                      errors.push('obstructed '+e.textContent)
                }
              }
              for(const e of original){
                const pic=e.querySelector('.card-portrait'), crest=box(e.querySelector('.tablet-socket .type-crest'))
                if(!pic||getComputedStyle(pic).backgroundImage==='none') errors.push('missing painting')
                const face=box(e.querySelector('.tablet-face'))
                if(innerWidth===390) {
                  const link=e.querySelector('.tablet-link'), r=box(link)
                  if(!link.textContent.trim() || !r.height || parseFloat(getComputedStyle(link).fontSize)<11 ||
                     r.top<box(e.querySelector('strong')).bottom-.5 ||
                     r.bottom>box(e.querySelector('.card-stat')).top+.5 || link.scrollWidth>link.clientWidth+1)
                    errors.push('fit label '+link.textContent+' '+getComputedStyle(link).fontSize)
                }
                if(crest.right>face.left+1 && crest.bottom>face.top+1) errors.push('crest overlaps stats')
                for(const selector of ['.inlay-art','.type-crest','.card-grade','.card-kind','strong','.card-stat','.card-growth']){
                  const el=e.querySelector(selector)
                  if(!el || !box(el).height) {errors.push('hidden '+selector); continue}
                  const size=parseFloat(getComputedStyle(el).fontSize)
                  if((selector==='strong' && size<16)||(selector==='.card-stat' && size<13)) errors.push('font '+el.textContent+' '+size.toFixed(1))
                }
              }
              return errors
            }""", [count, top, side, bottom])
            assert not failures, (width, height, count, failures)
        print(count, 'cards,', len(SCREENS), 'viewports OK')

    # The same element retains keyboard focus on return and on a change of input method.
    page.set_viewport_size(dict(width=568, height=260))
    page.evaluate("document.querySelector('#inset').textContent='#modal{padding:8px 44px 21px!important}'")
    page.emulate_media(reduced_motion='no-preference')
    page.evaluate("actions.querySelector('#replay').click()")
    page.wait_for_selector('.spinning')
    page.evaluate("grid.querySelector('[data-card=meteor]').click()")
    assert not page.locator('.spinning,dialog[open]').count()
    page.evaluate("window.original=Array.from(grid.children)")
    page.emulate_media(reduced_motion='reduce')
    # The unedited reverse and front must agree even on a tuning rank.
    front = re.findall(r'\d+(?:\.\d+)?', page.locator('[data-card=meteor] .card-stat').text_content())
    page.locator('[data-card=meteor]').tap()
    page.wait_for_selector('.tablet-info[open]')
    # The art crop is intentional. Text and controls, including expanded
    # tuning and the selected path, must fit without sideways scrolling.
    page.emulate_media(reduced_motion='reduce')
    assert len(front) >= 2 and front[-1] in page.locator('.readout').text_content(), front
    assert page.locator('.route-pick').count() == 4
    assert not page.locator('.rank-facts[open]').count()
    assert page.locator('[value=take]').is_disabled()
    projection = page.locator('.projection')
    before = projection.text_content()
    page.locator('.route-pick').first.tap()
    assert projection.text_content() != before
    picked = page.locator('.route-pick[aria-pressed=true] b').first.inner_text()
    assert not page.locator('.route-row [data-first]').first.is_visible()
    page.locator('[data-edit]').tap()
    assert page.locator('.route-row [data-first]').first.is_visible()
    page.locator('[data-edit]').tap()
    page.locator('.advanced > summary').tap()
    page.locator('.tune summary').tap()
    before = projection.text_content()
    page.locator('[data-stat=tempo]').tap()
    assert projection.text_content() != before
    for width, height, top, side, bottom in SCREENS:
        page.set_viewport_size(dict(width=width, height=height))
        failures = page.evaluate("""async ([t,s,b,picked])=>{
          const dlg=document.querySelector('dialog.tablet-info')
          dlg.style.setProperty('--edge-y',Math.max(t,b)+'px')
          dlg.style.setProperty('--edge-x',s+'px')
          document.querySelector('#inset').textContent='#modal{padding:'+t+'px '+s+'px '+b+'px!important}'
          await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))
          const errors=[]
          const front=grid.querySelector('[data-card=meteor]')
          const back=dlg.querySelector('.tablet-overview')
          const a=front.getBoundingClientRect(),r=back.getBoundingClientRect()
          if(Math.abs(r.width/r.height-a.width/a.height)>.002) errors.push('frame changed shape')
          const rim=e=>getComputedStyle(e.querySelector('.astrolabe'))
          if(rim(front).backgroundImage!==rim(back).backgroundImage || rim(front).maskImage!==rim(back).maskImage ||
             new DOMMatrix(getComputedStyle(back.querySelector('.reverse-skin')).transform).a!==-1)
            errors.push('reverse frame')
          const routes=back.querySelectorAll('.route-pick')
          if(routes.length!==4 || dlg.querySelectorAll('.route-pick').length!==4) errors.push('path count')
          for(const node of routes){
            const pos=node.getBoundingClientRect()
            if(pos.width<44 || pos.height<44 || pos.left<r.left || pos.right>r.right ||
               pos.top<r.top || pos.bottom>r.bottom || node.scrollHeight>node.clientHeight+1 ||
               document.elementFromPoint(pos.x+pos.width/2,pos.y+pos.height/2)?.closest('button')!==node)
              errors.push('unreachable '+node.value)
            if(!node.getAttribute('aria-label') || node.labels.length!==1 ||
               node.labels[0].querySelector('span').id!==node.getAttribute('aria-describedby'))
              errors.push('unlabelled '+node.value)
          }
          const take=dlg.querySelector('[value=take]')
          if(take.disabled || !take.textContent.includes(picked)) errors.push('lost selection')
          for(const node of [dlg,...dlg.querySelectorAll('.tablet-overview,.tablet-body,section,footer,button')]){
            if(node.scrollWidth>node.clientWidth+1) errors.push('overflow '+node.className)
          }
          for(const button of dlg.querySelectorAll('footer button')){
            const r=button.getBoundingClientRect()
            if(r.left<s || r.top<t || r.right>innerWidth-s || r.bottom>innerHeight-b ||
               r.height<44 || r.width<44 ||
               document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)?.closest('button')!==button)
              errors.push('inaccessible '+button.textContent)
          }
          return errors
        }""", [top,side,bottom,picked])
        assert not failures, (width,height,failures)
    print('Inspection, tuning, path selection and rotation OK')
    page.set_viewport_size(dict(width=568, height=260))
    page.keyboard.press('Escape')
    page.wait_for_selector('.tablet-info', state='detached')
    page.wait_for_function('document.activeElement===original[1]')
    page.keyboard.press('Enter')
    page.locator('.tablet-info [value=back]').click()
    page.wait_for_selector('.tablet-info', state='detached')
    page.wait_for_function('document.activeElement===original[1]')
    page.evaluate("""async()=>{
      const {PadMenus}=await import('/src/pad.ts')
      const pad={index:0,connected:true,axes:[0,0,0,0],buttons:Array.from({length:16},()=>({pressed:false}))}
      Object.defineProperty(navigator,'getGamepads',{value:()=>[pad]})
      const menus=new PadMenus(()=>{})
      window.press=i=>{
        pad.buttons[i].pressed=true
        menus.update(performance.now())
        pad.buttons[i].pressed=false
        menus.update(performance.now())
      }
    }""")
    page.evaluate('press(0)')
    page.wait_for_selector('.tablet-info[open]')
    page.evaluate('press(1)')
    page.wait_for_selector('.tablet-info', state='detached')
    page.wait_for_function('document.activeElement===original[1]')
    page.evaluate('press(13)')
    assert page.evaluate('document.activeElement===original[3]')
    page.locator('[data-card=pistol]').tap()
    assert not page.locator('.rank-facts[open]').count()
    page.locator('.advanced > summary').tap()
    page.locator('.rank-facts summary').tap()
    page.wait_for_selector('.rank-facts[open] .facts')
    assert not page.locator('.route-pick').count()
    assert page.locator('[value=take]').is_enabled()
    page.locator('[value=back]').tap()
    page.wait_for_selector('.tablet-info', state='detached')
    page.get_by_role('button', name='More').tap()
    page.get_by_role('button', name='Banish · 1').tap()
    assert page.evaluate("grid.dataset.mode==='banish'")
    page.evaluate('press(1)')
    assert page.evaluate("!grid.dataset.mode")
    page.get_by_role('button', name='Listen').tap()
    assert page.evaluate("grid.dataset.mode==='listen'")
    page.get_by_role('button', name='Cancel').tap()
    page.evaluate('locked=true')
    page.get_by_role('button', name='More').tap()
    assert not page.locator('dialog[open]').count()
    # A path swap should not commit a card, cost a hand banish or silently
    # select the replacement. Reset must return the original order.
    page.evaluate('locked=false')
    page.set_viewport_size(dict(width=393,height=852))
    page.locator('[data-card=meteor]').tap()
    picks=page.locator('.route-pick')
    original=picks.evaluate_all('rows=>rows.map(r=>r.value)')
    page.locator('.route-row label').first.tap()
    assert picks.first.get_attribute('aria-pressed') == 'true'
    page.locator('[data-exclude]').first.tap()
    swapped=picks.evaluate_all('rows=>rows.map(r=>r.value)')
    assert len(set(swapped))==4 and original[0] not in swapped and swapped[-1] not in original
    assert page.locator('[value=take]').is_disabled()
    assert page.locator('.route-pick.dealt').count()==1
    page.locator('[data-reset]').tap()
    assert picks.evaluate_all('rows=>rows.map(r=>r.value)')==original
    print('Path banish, replacement, empty selection and restore OK')
    assert not errors, errors
    print('Touch, keyboard, controller, toolbar modes and lock OK')
    browser.close()
