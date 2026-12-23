"""Con producción local y Playwright Python. Prueba enlaces y recargas en WebKit."""
import os
from playwright.sync_api import sync_playwright

base = os.getenv("WASI_URL", "http://localhost:3000").rstrip("/")
paths = ["/", "/catalogo", "/energia-solar", "/herramientas"]
with sync_playwright() as pw:
    browser = pw.webkit.launch()
    failures = []
    for sw in ("allow", "block"):
        for fast in (True, False):
            page = browser.new_page(
                viewport={"width": 390, "height": 844},
                reduced_motion="reduce",
                service_workers=sw,
            )
            page.add_init_script("""
                Object.defineProperty(window, 'localStorage', {
                    get() { throw new DOMException('blocked', 'SecurityError'); }
                });
            """)
            errors = []
            page.on("pageerror", lambda error: errors.append(str(error)))
            for path in paths:
                if fast or path == "/":
                    response = page.goto(base + path, wait_until="domcontentloaded" if fast else "networkidle")
                    assert response.status == 200, (path, response.status)
                else:
                    page.locator('[aria-label="Abrir menú"]').click()
                    page.locator(f'#menu-movil a[href="{path}"]').click()
                    page.wait_for_url(base + path)
                page.wait_for_timeout(500)
            print(sw, "recarga" if fast else "menú", errors, flush=True)
            page.close()
            failures.extend(errors)
    assert not failures, failures
