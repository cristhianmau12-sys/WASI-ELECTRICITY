// Ejecutar desde la raíz con Playwright instalado fuera del proyecto.
import { chromium } from "playwright-core";
import assert from "node:assert/strict";
const [fase,port,ancho,modo] = process.argv.slice(2);
const width=Number(ancho), antes=fase==="antes";
const base="http://127.0.0.1:"+port+"/panel";
const b=await chromium.launch({executablePath:process.env.CHROMIUM||"/usr/bin/chromium",args:["--no-sandbox"]});
const p=await b.newPage({serviceWorkers:"block",viewport:{width,height:width===390?844:900},hasTouch:width===390});
p.setDefaultTimeout(7000);
const sel=s=>p.locator(s).first(), field=n=>sel('[name="'+n+'"]'), btn=name=>p.getByRole("button",{name,exact:true}).first();
const rutas={hoy:"",solicitudes:"/solicitudes",nueva:"/solicitudes/nueva",solicitud:"/solicitudes/WASI-7KQ2M",clientes:"/clientes",cliente:"/clientes/CLI-0001",cotizaciones:"/cotizaciones",cotizar:"/cotizaciones/nueva?solicitud=WASI-7KQ2M",cotizacion:"/cotizaciones/COT-2026-005",editar:"/cotizaciones/COT-2026-005/editar",imprimir:"/cotizaciones/COT-2026-005/imprimir",agenda:"/agenda",trabajos:"/trabajos",trabajo:"/trabajos/TRB-0002",programar:"/trabajos/nuevo?cotizacion=COT-2026-002",productos:"/productos",producto:"/productos/focos-led-sylvania",crear:"/productos/nuevo",eliminar:"/productos/focos-led-sylvania/eliminar",indicadores:"/indicadores",reporte:"/reporte",mas:"/mas"};
const go=async path=>{await p.goto(base+path);await p.waitForTimeout(250)};
async function shot(name){
 await p.evaluate(()=>document.fonts.ready);
 const h=await sel("h1").innerText();
 console.log(name,h.slice(0,36),await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth));
 await p.screenshot({path:"docs/panel-pro/"+fase+"/"+name+width+".jpg",quality:77,fullPage:true});
}
let clicks,campos,t;
const start=async path=>{await go(path);clicks=campos=0;t=performance.now()};
const end=name=>console.log("METRICA",name,clicks,campos,((performance.now()-t)/1000).toFixed(2));
const click=async l=>{clicks++;await (width===390?l.tap():l.click())};
const fill=async(l,v)=>{campos++;if(!await l.evaluate(el=>el===document.activeElement))await click(l);await l.fill(v)};
try{
 await go("/ingresar");
 if(!modo)await shot("ingreso");
 await field("clave").fill("wasi-demo");await btn("Ingresar").click();await p.waitForURL(base);
 await p.getByText(/Datos ficticios/).first().waitFor();
 if(!modo)for(const [name,path] of Object.entries(rutas)){await go(path);await shot(name)}
 await start("");
 await click(sel('a[href="/panel/solicitudes/nueva"]:visible'));
 await field("telefono").waitFor();
 if(!antes)await sel("input[name=telefono]:focus").waitFor();
 await fill(field("telefono"),"0990000108");
 await field("telefono").blur();
 await fill(field("descripcion"),"Pedido de focos para el local (ejemplo)");
 await p.getByText(/se sumará a su ficha/).waitFor();
 await click(btn("Registrar solicitud"));await p.waitForURL(/solicitudes\/WASI-/);end("solicitud");
 await start("/solicitudes/WASI-7KQ2M");
 await click(sel('a[href*="cotizaciones/nueva"]'));
 const buscador=p.getByRole("searchbox").last();
 await buscador.waitFor();
 if(antes){await fill(field("titulo"),"Iluminación (ejemplo)");await fill(buscador,"sylvania")}
 await click(p.getByRole("button",{name:/Focos LED Sylvania/}).first());
 if(antes)await fill(field("item_precio"),"1,25");
 if(antes){
 await click(btn("Guardar borrador"));await p.waitForURL(/cotizaciones\/COT-/);
 const wa=sel('main a[href*="wa.me"]');
 await wa.waitFor();assert.match(await wa.getAttribute("href"),/wa.me/);
 await wa.evaluate(a=>a.addEventListener("click",e=>e.preventDefault(),{once:true}));
 await click(wa);
 }else{
  assert.equal(await field("item_precio").inputValue(),"1,25");
  await p.route("https://wa.me/**",route=>route.fulfill({contentType:"text/plain",body:"Interceptado"}));
  const salida=p.waitForRequest("https://wa.me/**");
  await click(btn("Guardar y abrir WhatsApp"));
  const url=new URL((await salida).url());
  assert.match(url.searchParams.get("text"),/pedido\?c=WASI-7KQ2M/);
  await p.waitForURL("https://wa.me/**");
 }
 end("cotizar");
 await start("/solicitudes/WASI-7KQ2M");
 await click(btn("Agendar seguimiento"));
 if(antes){const fecha=field("fecha");await fill(fecha,await fecha.getAttribute("min"));campos++;clicks+=2;await sel('select[name=motivo]').selectOption({index:1})}
 await click(btn("Agendar"));await p.getByText("Seguimiento agendado.").first().waitFor();end("seguimiento");
 await start("");
 if(antes)await click(sel('main a[href="/panel/trabajos/TRB-0002"]'));
 await click(btn("Terminar"));await click(btn("Marcar terminado"));if(antes)await p.getByText("Terminado",{exact:true}).first().waitFor();
 else await sel('main a[href="/panel/trabajos/TRB-0002"]').waitFor({state:"detached"});
 end("trabajo");
 await go("/trabajos/TRB-0002");
 await p.getByText("Terminado",{exact:true}).first().waitFor();
} catch(e){console.error(p.url(),(await p.locator('body').innerText()).slice(-550));throw e}finally{await b.close()}
