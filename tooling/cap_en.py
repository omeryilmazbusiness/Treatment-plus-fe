import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
        ctx=await b.new_context(viewport={'width':1440,'height':900},device_scale_factor=2)
        pg=await ctx.new_page()
        await pg.goto('https://www.treatment-plus.com/',wait_until='load',timeout=60000)
        await pg.wait_for_timeout(2500)
        await pg.get_by_text('TR',exact=True).first.click(); await pg.wait_for_timeout(800); await pg.get_by_text('English',exact=True).first.click()
        await pg.wait_for_timeout(1500)
        print(await pg.evaluate('document.body.innerText.slice(0,300)'))
        await pg.wait_for_timeout(2500)
        await pg.evaluate('''()=>{for(const t of ['Sent in Arabic','3D movie ready','Plan approved','Secure link']){const el=[...document.querySelectorAll('*')].find(e=>e.children.length==0&&e.textContent.trim()==t);if(el){let p=el;while(p.parentElement&&p.parentElement.getBoundingClientRect().width<420)p=p.parentElement;p.style.visibility='hidden';}}}''')
        await pg.wait_for_timeout(500)
        await pg.screenshot(path='shots/en-hero.png')
        await b.close()
asyncio.run(main())
