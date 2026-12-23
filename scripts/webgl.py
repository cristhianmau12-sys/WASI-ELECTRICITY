"""Auditoría de recursos WebGL en Chromium de desarrollo."""
import os
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path=os.getenv("CHROME_PATH"), args=["--enable-unsafe-swiftshader"])
    p = b.new_page(viewport={"width": 390, "height": 844}, service_workers="block")
    p.add_init_script("""delete HTMLCanvasElement.prototype.transferControlToOffscreen; window.recursos = {};
    const proto = WebGL2RenderingContext.prototype;
    for (const type of ['Texture','Program','Shader','Framebuffer','Buffer']) {
        recursos[type] = 0;
        for (const key of ['create','delete']) {
            const original = proto[key+type];
            proto[key+type] = function(...args) {
                const result = original.apply(this,args);
                if (key==='create' && result) recursos[type]++;
                if (key==='delete' && args[0]) recursos[type]--;
                return result;
            }
        }
    }""")
    p.goto(os.getenv("WASI_URL", "http://localhost:3000"))
    p.evaluate("window.marca = true")
    for i in range(10):
        p.wait_for_selector(".inm.pready", timeout=60000)
        p.evaluate("scrollTo(0, scrollY === 150 ? 100 : 150)")
        p.wait_for_selector(".inm.ready", timeout=60000)
        p.locator('a[href="/catalogo"]').first.evaluate("e => e.click()")
        p.wait_for_url("**/catalogo")
        p.locator(".inm").wait_for(state="hidden")
        p.wait_for_timeout(300)
        assert p.evaluate("window.marca"), "Se recargó el documento"
        counts = p.evaluate("recursos")
        print(i+1, counts, flush=True)
        assert not any(counts.values())
        p.locator('a[href="/"]').first.evaluate("e => e.click()")
        p.wait_for_url("**/")
    p.wait_for_selector(".inm.pready")
    p.evaluate("scrollTo(0, scrollY === 150 ? 100 : 150)")
    p.wait_for_selector(".inm.ready")
    for sel, cls in [("#inm-pgl canvas", "pready"), ("#inm-gl", "ready")]:
        p.locator(sel).evaluate("""cv => {
            window.ext = cv.getContext("webgl2").getExtension("WEBGL_lose_context");
            ext.loseContext();
        }""")
        p.locator(".inm."+cls).wait_for(state="hidden")
        p.evaluate("ext.restoreContext()")
        p.wait_for_selector(".inm."+cls)
        print(sel, "restaurado", flush=True)
