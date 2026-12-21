"""Regressionsprov med testdata i separata Chromium-profiler."""
import json
import http.server
import threading
import shutil
import asyncio
from pathlib import Path
from playwright.async_api import async_playwright


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


async def test(url):
    async with async_playwright() as pw:
        browser = await pw.chromium.launch(executable_path=shutil.which('chromium'))
        context = await browser.new_context(viewport={'width': 360, 'height': 800}, service_workers='block')
        data = json.loads(Path('data/current.json').read_text())
        vma = next(f for f in data['data']['security']['feeds'] if f['name']=='VMA')
        vma['entries'] = []
        await context.route('**/data/current.json*', lambda route: route.fulfill(json=data))
        a,b = await context.new_page(),await context.new_page()
        for page in [a,b]:
            page.set_default_timeout(6000)
            await page.goto(url)
            await page.wait_for_function("document.querySelector('#status').textContent.includes('Historik hämtad') && !busy")
        toggle = a.locator('#navToggle')
        await toggle.focus()
        await a.keyboard.press('Enter')
        assert await a.evaluate("getComputedStyle(document.querySelector('#sideList')).display==='block' && document.querySelectorAll('#sideList svg.ico').length===20")
        await a.click('#sideList button[data-topic="geopolitics"]')
        assert await a.evaluate("active==='geopolitics' && document.querySelector('#navToggle').getAttribute('aria-expanded')==='false'")
        await a.click('#nav > button[data-topic="security"]')
        assert await a.evaluate("active==='security'")
        vma['entries'] = [dict(title='TEST VMA',text='Testmeddelande')]
        await a.evaluate('refresh()')
        assert await a.get_by_text('Testmeddelande',exact=True).is_visible()
        await a.get_by_text('TEST VMA',exact=True).click()
        await a.locator('details[data-state-key^="vma:"] > summary').click()
        await a.evaluate('refresh()')
        assert not await a.get_by_text('TEST VMA',exact=True).is_visible()
        vma['entries'][0]['text']='Ändrad text'
        await a.evaluate('refresh()')
        assert await a.get_by_text('Ändrad text',exact=True).is_visible()
        print('Tangentbord och VMA OK')

        async def write(page, key):
            await page.evaluate("""async id=>{
                rememberLocal({latitude:59.94,longitude:16.86},id,current[id])
                await saveArchive()
            }""",key)
        await asyncio.gather(write(a,'weather'),write(b,'astronomy'))
        await b.evaluate('refresh()')
        stored=await a.evaluate("storage('readonly')")
        rows=stored['places']['59.9400,16.8600']
        assert {k for row in rows for k in row['data']}=={'weather','astronomy'}
        print('Samtidiga flikar OK')

        original=stored['current']
        stored['current']={'time':await a.evaluate('new Date().toISOString()'),'data':{'weather':original['data']['weather']}}
        await a.get_by_text('Historik · lokal lagring och filer').click()
        await a.locator('#importJson').set_input_files(dict(name='partial.json',mimeType='application/json',buffer=json.dumps(stored).encode()))
        await a.get_by_text('Ofullständig kopia.',exact=False).wait_for()
        await context.route('**/data/**', lambda route:route.abort())
        await a.reload()
        await a.wait_for_function('archiveCurrent && !busy')
        result=await a.evaluate('archiveCurrent.data')
        assert len(result)==len(original['data']) and result['security']['time']==original['data']['security']['time']
        assert result['security']['error']
        print('Partiell import och omladdning OK')

        offline=await browser.new_page()
        offline.set_default_timeout(8000)
        await offline.goto(url)
        await offline.wait_for_function('!!navigator.serviceWorker.controller')
        title=await offline.title()
        await offline.goto(url+'privacy.html')
        privacy=await offline.title()
        assert privacy!=title
        await offline.context.set_offline(True)
        for path,expected in [('',title),('privacy.html',privacy),('index.html?v=test',title)]:
            await offline.goto(url+path)
            assert await offline.title()==expected
        print('Separata offlinesidor OK')
        await browser.close()


if __name__=='__main__':
    server=http.server.ThreadingHTTPServer(('127.0.0.1',0),Quiet)
    threading.Thread(target=server.serve_forever,daemon=True).start()
    asyncio.run(test('http://127.0.0.1:'+str(server.server_port)+'/'))
