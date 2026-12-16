import asyncio, pathlib
from playwright.async_api import async_playwright
exec(open('b3.py').read().split('# EN 15:00')[0])
N='tp-2026-12-16-tr-post1-whatsappvsplan-v2'
H=f'''<html><head><meta charset="utf-8">{F}{CSS}</head><body><div class="bg"></div>
<div style="position:absolute;left:80px;right:80px;top:96px">
 <div class="thin" style="font-size:50px;line-height:1.15">Hasta fiyattan değil,</div>
 <div class="bold" style="font-size:84px;line-height:1.1;margin-top:10px"><span class="chip" style="background:#E11D48">belirsizlikten</span> kaçar.</div>
 <div class="rule" style="background:#E11D48;margin-top:34px"></div>
 <div style="font-size:30px;line-height:1.45;color:#C6D4EC;margin-top:30px;max-width:860px;font-weight:500">Önce <b style="color:#fff">neden</b>, sonra <b style="color:#fff">ne kadar</b>: planı görsel anlatın.</div>
</div>
<div style="position:absolute;left:80px;top:700px;width:440px">
 <div style="font-size:20px;letter-spacing:.2em;font-weight:600;color:#9DB6DE;margin-bottom:16px">DÜZ METİN (KURGUSAL)</div>
 <div style="background:#1E2B3F;border:1px solid #2F4466;border-radius:26px 26px 26px 6px;padding:30px 32px;font-size:26px;line-height:1.5;color:#DCE6F6;font-weight:500">
  Merhaba, fiyat listesi:<br>İmplant …<br>Kron …<br>Dolgu …<br>Toplam: …<br><span style="color:#8FA6CC">Düşünüp haber verin.</span></div>
</div>
<div style="position:absolute;left:535px;top:820px;font-size:64px;font-weight:300;color:#7FA8FF">→</div>
<div style="position:absolute;right:80px;top:600px;width:330px;display:flex;flex-direction:column;align-items:center">
 <div style="font-size:20px;letter-spacing:.2em;font-weight:600;color:#9DB6DE;margin-bottom:16px;align-self:flex-start">GÖRSEL PLAN</div>
 <img src="phone.png" style="height:540px;border-radius:30px;mix-blend-mode:lighten;-webkit-mask-image:radial-gradient(ellipse 98% 98% at 50% 50%,#000 90%,transparent 100%)"></div>
<div style="position:absolute;left:80px;bottom:150px;font-size:26px;font-weight:600;color:#C6D4EC">Örnek plan için <span style="color:#7FA8FF">DM ile ulaşın.</span></div>
{foot('İSTANBUL · TÜRKİYE')}</body></html>'''
async def main():
    pathlib.Path(N+'.html').write_text(H,encoding='utf-8')
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
        pg=await b.new_page(viewport={'width':1080,'height':1350})
        await pg.goto('file://'+str(pathlib.Path(N+'.html').resolve())); await pg.wait_for_timeout(1500)
        await pg.screenshot(path='out/'+N+'.png'); await b.close()
asyncio.run(main())
