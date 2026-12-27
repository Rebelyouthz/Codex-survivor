"""Integration check for a served production build. Uses temporary browser profiles."""
import argparse
from pathlib import Path
import shutil
from playwright.sync_api import sync_playwright

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('url')
parser.add_argument('--pictures', type=Path)
args = parser.parse_args()
if args.pictures:
    args.pictures.mkdir(exist_ok=True, parents=True)

portrait = dict(width=393, height=852)
landscape = dict(width=852, height=393)
film = '.meridian-film'
video = film + ' video'
start = '#main-menu [data-action=start]'
replay = '#main-menu .watch-opening'


def save(page, name):
    if args.pictures:
        page.screenshot(path=args.pictures / (name + '.jpg'), quality=94)


def visit(page):
    page.goto(args.url, wait_until='domcontentloaded')
    page.wait_for_selector('#main-menu:not([inert])')
    page.wait_for_selector('.studio-ident', state='detached')


def reach(page, seconds, location):
    page.wait_for_function(
        """([seconds, location]) =>
        document.querySelector('.meridian-film video')?.currentTime > seconds &&
        document.querySelector('.reel-location')?.textContent === location""", arg=[seconds, location])


def check(browser):
    context = browser.new_context(viewport=portrait, has_touch=True, is_mobile=True)
    page = context.new_page()
    page.set_default_timeout(30000)
    requests, errors = [], []
    page.on('request', lambda r: requests.append(r.url))
    page.on('pageerror', lambda e: errors.append(str(e)))
    visit(page)
    assert not any('meridian-dawn' in url for url in requests)
    save(page, 'menu')
    page.tap(start)
    reach(page, 3.4, 'Meridian Camp')
    assert page.eval_on_selector(video, 'v => !v.muted && v.playsInline && v.videoWidth === 1536')
    save(page, 'studio')
    page.tap('.reel-audio')
    assert page.eval_on_selector(video, 'v => v.muted')
    page.set_viewport_size(landscape)
    reach(page, 6.8, 'Stonehenge')
    save(page, 'stones')
    page.set_viewport_size(portrait)
    reach(page, 10.4, 'Göbekli Tepe')
    save(page, 'tepe')
    reach(page, 17.1, 'Giza')
    save(page, 'title')
    page.wait_for_selector(film, state='detached')
    assert page.evaluate('localStorage.getItem("noll.opening.meridian")') == '1'
    page.wait_for_selector('#main-menu', state='hidden')
    print('No menu prefetch. First launch, sound, rotation, four cues and handoff passed.', flush=True)
    visit(page)
    page.tap(replay)
    reach(page, .2, 'Meridian Camp')
    page.keyboard.press('Escape')
    page.wait_for_selector(film, state='detached')
    assert not page.eval_on_selector('#main-menu', 'menu => menu.inert')
    page.tap(start)
    page.wait_for_selector('#main-menu', state='hidden')
    assert not page.locator(film).count()
    print('Escape, replay and once-only automatic screening passed.', flush=True)
    visit(page)
    page.route('**/meridian-dawn.mp4', lambda route: route.abort())
    page.tap(replay)
    page.wait_for_selector(film, state='detached')
    assert not page.eval_on_selector('#main-menu', 'menu => menu.inert')
    assert not errors, errors
    context.close()

    context = browser.new_context(viewport=portrait, has_touch=True, is_mobile=True, reduced_motion='reduce')
    page = context.new_page()
    requests.clear()
    page.on('request', lambda r: requests.append(r.url))
    visit(page)
    page.tap(start)
    page.wait_for_selector('#main-menu', state='hidden')
    assert not any('meridian-dawn' in url for url in requests)
    print('Network error and reduced-motion bypass passed.', flush=True)
    context.close()


with sync_playwright() as pw:
    chrome = pw.chromium.launch(executable_path=shutil.which('chromium'),
                                args=['--enable-unsafe-swiftshader', '--autoplay-policy=user-gesture-required'])
    check(chrome)
    chrome.close()
