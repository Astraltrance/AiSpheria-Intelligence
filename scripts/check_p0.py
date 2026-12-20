"""Kör från projektroten med Playwright och Chromium."""
import http.server
import json
import shutil
import threading
from playwright.sync_api import sync_playwright


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


server = http.server.ThreadingHTTPServer(('127.0.0.1', 0), Quiet)
threading.Thread(target=server.serve_forever, daemon=True).start()
url = 'http://127.0.0.1:' + str(server.server_port)
errors = []


def settled(page):
    page.wait_for_function("""() => {
      const status=document.querySelector('#status').textContent
      return status.includes('Senaste försök') && !/Lägesbild hämtas|Historik hämtas/.test(status)
    }""")


def start(file=None, mode='abort'):
    page = browser.new_page(viewport={'width':360,'height':800},is_mobile=True,service_workers='block')
    page.on('pageerror',lambda error: errors.append(str(error)))
    page.set_default_timeout(5000)
    page.add_init_script('navigator.storage.persist=async()=>false;navigator.storage.persisted=async()=>false')
    if file:
        page.route('**/data/'+file+'*',lambda route: route.abort() if mode=='abort' else
                   route.fulfill(status=500 if mode=='500' else 200,body='{'))
    page.clock.install()
    page.goto(url)
    settled(page)
    page.get_by_text('Historik · lokal lagring och filer').click()
    return page


def export(page):
    with page.expect_download() as dl:
        page.locator('#exportJson').click()
    return json.loads(dl.value.path().read_text())


def restore(page, copy):
    page.locator('#importJson').set_input_files(dict(name='kopia.json',mimeType='application/json',buffer=json.dumps(copy).encode()))
    page.wait_for_function("document.querySelector('#importJson').value===''")
    return page.locator('#importStatus').inner_text()


def reload_offline(page):
    page.unroute_all()
    page.route('https://**/*',lambda route:route.abort())
    page.route('**/data/**', lambda route: route.abort())
    page.reload()
    settled(page)
    page.get_by_text('Historik · lokal lagring och filer').click()


with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=shutil.which('chromium'))
    a=start()
    copy=export(a)
    assert copy['current'] and copy['history']
    a.locator('#persistArchive').click()
    assert 'behöll' in a.locator('#protection').inner_text()
    assert 'Sparat' in a.locator('#storageStatus').inner_text()
    a.get_by_text('Visa hela lägesbilden').click()
    box=a.locator('article details').first
    box.evaluate('b=>b.open=true')
    a.clock.set_fixed_time(a.evaluate("Date.parse(current.security.time)+14400000"))
    a.clock.fast_forward(31000)
    assert 'Tidigare bedömning' in a.locator('.threat').inner_text()
    assert 'äldre' in a.locator('#note').inner_text()
    assert box.evaluate('b=>b.open')
    assert a.evaluate('document.documentElement.scrollWidth<=innerWidth')
    print('Ålder, paneler, mobilbredd och rensningsskydd OK')
    t=start('*')
    assert str(t.evaluate('enabled.length'))+' saknas' in t.locator('#note').inner_text()
    t.route('https://**/*',lambda route:route.abort())
    copy['place']=dict(name='Heby',latitude=59.94,longitude=16.86)
    copy['places']['59.9400,16.8600']=[dict(time='2026-01-01T10:00:00.000Z',data={'weather':copy['current']['data']['weather']})]
    print(restore(t,copy))
    reload_offline(t)
    saved=export(t)
    assert saved['current']['data']==copy['current']['data']
    assert saved['place']==copy['place'] and saved['places']==copy['places']
    assert saved['history']==copy['history']
    old=dict(copy,current=dict(copy['current'],time='2020-01-01T00:00:00Z'))
    assert 'Ingen nyare' in restore(t,old)
    assert export(t)['current']==saved['current']
    copy['current']['data']['security']['threat']['source']='http://example.org'
    assert 'misslyckades' in restore(t,copy)
    print('Återläsning i tom profil, äldre fil och ogiltig länk OK')
    for file in ('history.json','current.json'):
        for mode in ('abort','500','json'):
            x=start(file,mode)
            reload_offline(x)
            data=export(x)
            assert bool(data['current'])==(file=='history.json')
            assert bool(data['history'])==(file=='current.json')
            x.close()
            print(file,mode,'OK')
    broken=browser.new_page()
    broken.add_init_script("IDBObjectStore.prototype.put=()=>{throw new Error('test')}")
    broken.goto(url)
    settled(broken)
    assert 'Kunde inte spara' in broken.locator('#storageWarning').inner_text()
    offline=browser.new_page()
    offline.goto(url)
    settled(offline)
    offline.evaluate('navigator.serviceWorker.ready.then(()=>true)')
    offline.context.set_offline(True)
    offline.reload()
    settled(offline)
    assert offline.locator('.threat strong').count()==1
    print('Synligt skrivfel och verklig offlinecache OK')
    assert not errors,errors
