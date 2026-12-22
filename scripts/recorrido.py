"""Prueba de desarrollo. Requiere Playwright Python y WASI en producción local."""
import os
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser = pw.chromium.launch(
        executable_path=os.getenv("CHROME_PATH"),
        args=["--enable-unsafe-swiftshader"],
    )
    for width, height in [(1366, 650), (390, 844)]:
        page = browser.new_page(viewport={"width": width, "height": height})
        page.add_init_script("""
            window.saltos = [];
            new PerformanceObserver(list => {
                for (const e of list.getEntries()) {
                    if (!e.hadRecentInput) saltos.push(e.value);
                }
            }).observe({type:'layout-shift', buffered:true});
        """)
        page.goto(os.getenv("WASI_URL", "http://localhost:3000"))
        page.wait_for_selector(".inm.pready", timeout=60000)
        page.locator('#inm-poster').wait_for(state='hidden')
        rayo = page.locator("#inm-rayo")
        assert not rayo.is_visible()
        page.evaluate("h => scrollTo(0, h)", height)
        rayo.wait_for(state="visible")
        page.wait_for_selector(".inm.pready.ready", timeout=60000)
        page.evaluate("scrollTo(0, 0)")
        rayo.wait_for(state="hidden")
        end = page.evaluate("document.documentElement.scrollHeight")
        sides = set()
        for y in [*range(0, end, 100), end, 4*height, 0, 4*height]:
            page.evaluate("y => scrollTo(0, y)", y)
            page.wait_for_timeout(150)
            if 4*height <= y <= 6*height:
                page.locator('#inm-pstage').wait_for(state='hidden')
                assert not page.locator("#inm-poster").is_visible()
            card = page.locator("#inm-card.on")
            if card.count():
                sides.add(card.evaluate("el => el.classList.contains('left')"))
        page.wait_for_timeout(500)
        shifts = page.evaluate("saltos")
        print(width, sides, shifts, flush=True)
        assert sum(shifts) < 0.05, shifts
        if width == 1366:
            assert sides == {False, True}, "No se observaron ambos lados"
        page.close()
