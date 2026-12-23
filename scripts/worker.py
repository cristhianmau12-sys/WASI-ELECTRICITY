"""Portada en worker, salida y regreso a inicio, y respaldo tras un fallo."""
import os
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROME_PATH"),
                                 args=["--enable-unsafe-swiftshader"])
    page = browser.new_page(viewport={"width": 390, "height": 844}, service_workers="block")
    page.set_default_timeout(60000)
    page.goto(os.getenv("WASI_URL", "http://localhost:3000"))
    page.wait_for_selector(".inm.pready")
    for i in range(3):
        assert len(page.workers) == 1
        with page.workers[0].expect_event("close"):
            page.locator('a[href="/catalogo"]').first.evaluate("a => a.click()")
        page.wait_for_url("**/catalogo")
        page.go_back()
        page.wait_for_selector(".inm.pready")
        print("Regreso", i + 1, flush=True)
    assert len(page.workers) == 1
    # Simula la señal de fallo del motor al perder el contexto WebGL.
    with page.workers[0].expect_event("close"):
        page.workers[0].evaluate("self.postMessage(null)")
    page.wait_for_selector(".inm.pready")
    assert page.locator("#inm-pgl canvas").evaluate("c => !!c.getContext('webgl2')")
    page.evaluate("scrollTo(0, innerHeight)")
    page.locator("#inm-rayo").wait_for(state="visible")
    page.evaluate("scrollTo(0, 0)")
    page.locator("#inm-rayo").wait_for(state="hidden")
    print("Respaldo activo y encendido reversible")
