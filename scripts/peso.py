"""Mide recursos del documento y de sus workers con Chromium de desarrollo."""
import os
from playwright.sync_api import sync_playwright

entries = """() => performance.getEntriesByType('resource').map(
    e => [decodeURIComponent(e.name), e.encodedBodySize, e.transferSize])"""


def medir(page, etapa):
    page.wait_for_load_state("networkidle")
    principal = page.evaluate(entries)
    secundarios = [item for worker in page.workers for item in worker.evaluate(entries)]
    recursos = principal + secundarios
    total = sum(size for _, size, _ in recursos)
    capas = [(url, size) for url, size, _ in recursos if "/img/inmersiva/" in url]
    print(etapa, len(principal), len(secundarios), "bytes", total, "capas", len(capas),
          sum(size for _, size in capas), flush=True)
    if os.getenv("DETALLE"):
        for row in recursos:
            print(*row)
    return total, capas


with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROME_PATH"),
                                 args=["--enable-unsafe-swiftshader"])
    page = browser.new_page(viewport={"width": 390, "height": 844}, device_scale_factor=2,
                            is_mobile=True, service_workers="block")
    page.add_init_script("performance.setResourceTimingBufferSize(2000)")
    page.on("pageerror", lambda error: print(error, flush=True))
    page.goto(os.getenv("WASI_URL", "http://localhost:3000"))
    page.wait_for_timeout(8000)
    medir(page, "Inicio")
    for y in range(0, page.evaluate("document.documentElement.scrollHeight"), 720):
        page.evaluate("y => scrollTo(0,y)", y)
        page.wait_for_timeout(180)
    page.wait_for_timeout(5000)
    page.wait_for_selector(".inm.pready.ready")
    total, capas = medir(page, "Recorrido")
    assert len(capas) >= 21, "No se midieron todas las capas"
    assert total < 1_600_000, total
