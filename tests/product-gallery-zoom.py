import asyncio, re
from pathlib import Path
from playwright.async_api import async_playwright, expect

Path("/tmp/browser/product-gallery-zoom").mkdir(parents=True, exist_ok=True)

async def main():
    async with async_playwright() as p:
        browser = await p.chromium.launch(headless=True)
        for mobile in (False, True):
            context = await browser.new_context(viewport={"width":390,"height":844} if mobile else {"width":1280,"height":1800}, has_touch=mobile, is_mobile=mobile)
            page = await context.new_page()
            page.on('pageerror', lambda e: print('PAGEERROR:', e))
            try:
                for slug in ('diy-bead-box', 'playhouse-tent-kids-indoor-outdoor', 'dancing-cactus'):
                    await page.goto('http://localhost:8080/products/'+slug, wait_until='domcontentloaded')
                    # The Search field verifies hydration before interacting with the gallery.
                    await page.get_by_role('button',name='Search',exact=True).click()
                    await expect(page.get_by_role('textbox',name='Search products',exact=True)).to_be_visible()
                    await page.get_by_role('button',name='Search',exact=True).filter(visible=True).first.click()
                    stage = page.get_by_role('img').filter(has=page.locator('img[draggable="false"]'))
                    image = stage.locator('img')
                    await expect(image).to_be_visible()
                    await page.wait_for_function("() => {const i=document.querySelector('img[draggable=false]');return i && i.complete && i.naturalWidth>0}")
                    await expect(image).to_have_css('object-fit','contain')
                    for _ in range(2):
                        if mobile: await stage.tap()
                        else: await stage.click()
                        await expect(image).to_have_attribute('style',re.compile(r'scale\(1\.5\)'))
                        await expect(page.get_by_role('button',name='Zoom in',exact=True)).to_be_disabled()
                        await page.get_by_role('button',name='Zoom in',exact=True).evaluate('(e)=>e.click()')
                        await expect(image).to_have_attribute('style',re.compile(r'scale\(1\.5\)'))
                        if mobile: await stage.tap()
                        else: await stage.click()
                        await expect(image).to_have_attribute('style',re.compile(r'scale\(1\)'))
                    await page.get_by_role('button',name='Photo 2',exact=True).click()
                    await expect(image).to_have_attribute('style',re.compile(r'scale\(1\)'))
                    await page.get_by_role('button',name='Full screen',exact=True).click()
                    dialog=page.get_by_role('dialog')
                    await expect(dialog).to_be_visible()
                    fs=dialog.get_by_role('img').filter(has=page.locator('img[draggable="false"]'))
                    await page.wait_for_function("() => {const i=document.querySelector('[role=dialog] img');return i && i.complete && i.naturalWidth>0}")
                    await fs.click()
                    await expect(fs.locator('img')).to_have_attribute('style',re.compile(r'scale\(1\.5\)'))
                    await fs.click()
                    await expect(fs.locator('img')).to_have_attribute('style',re.compile(r'scale\(1\)'))
                    before=await fs.locator('img').get_attribute('src')
                    await dialog.get_by_role('button',name='Next photo',exact=True).click()
                    await expect(fs.locator('img')).not_to_have_attribute('src',before)
                    await dialog.get_by_role('button',name='Previous photo',exact=True).click()
                    await expect(fs.locator('img')).to_have_attribute('src',before)
                    await dialog.get_by_role('button',name='Close',exact=True).click()
                    await expect(dialog).to_have_count(0)
                    dims=await image.evaluate('(i)=>({width:i.naturalWidth,height:i.naturalHeight,src:i.currentSrc})')
                    print('check ok:', 'mobile' if mobile else 'desktop', slug, dims)
                await page.screenshot(path='/tmp/browser/product-gallery-zoom/'+('mobile' if mobile else 'desktop')+'.png')
            except Exception:
                print('FAILED at',page.url)
                print(await page.locator('body').aria_snapshot())
                await page.screenshot(path='/tmp/browser/product-gallery-zoom/failure.png')
                raise
            await context.close()
        await browser.close()
asyncio.run(main())
