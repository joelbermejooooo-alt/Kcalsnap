"use strict";
const $ = s => document.querySelector(s);
const KEY = "kcalsnap";
const MICRO = { fib:["Fibra","g",30], azu:["Azúcares","g",50,1], sat:["Grasa saturada","g",20,1], sod:["Sodio","mg",2000,1], pot:["Potasio","mg",3500], cal:["Calcio","mg",1000], hie:["Hierro","mg",14], mag:["Magnesio","mg",375], vc:["Vitamina C","mg",80], vd:["Vitamina D","µg",15], b12:["Vitamina B12","µg",4] };
const NUM = ["kcal","p","c","g",...Object.keys(MICRO)];
let S = { perfil:null, dias:{}, ai:{key:"",model:"gemini-3.8-flash"}, horas:["09:00","14:30","18:00","21:30"] };
try { S = { ...S, ...JSON.parse(localStorage.getItem(KEY) || "{}") }; } catch (e) {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { alert("No se pudo guardar: almacenamiento lleno o bloqueado."); } };
const esc = t => String(t ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const num = v => { const n = parseFloat(String(v ?? "").replace(",", ".")); return isFinite(n) && n > 0 ? n : 0; };
const iso = d => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
const hoy = () => iso(new Date());
const menos = n => { const d = new Date(); d.setHours(12); d.setDate(d.getDate()-n); return iso(d); };
const items = d => S.dias[d] || [];
const total = d => items(d).reduce((t,i) => { NUM.forEach(k => t[k] = (t[k]||0) + (i[k]||0)); return t; }, Object.fromEntries(NUM.map(k=>[k,0])));
function racha() { let i = items(hoy()).length ? 0 : 1, n = 0; while (items(menos(i)).length) { n++; i++; } return n; }

// Mifflin-St Jeor + factor de actividad
function objetivo(p = S.perfil) {
  const tmb = 10*p.peso + 6.25*p.altura - 5*p.edad + (p.sexo === "h" ? 5 : -161);
  const gasto = tmb * p.act, imc = p.peso / (p.altura/100)**2;
  let meta = p.meta; if (meta === "b" && imc < 18.5) meta = "k";
  let kcal = gasto * (meta === "m" ? 1.1 : meta === "b" ? 0.82 : 1);
  kcal = Math.round(Math.max(kcal, tmb, p.sexo === "h" ? 1500 : 1200) / 10) * 10;
  const ref = Math.min(p.peso, 27 * (p.altura/100)**2);
  const prot = Math.round(ref * (meta === "k" ? 1.6 : 1.8)), gras = Math.round(kcal * 0.28 / 9);
  return { kcal, p:prot, g:gras, c:Math.max(0, Math.round((kcal - prot*4 - gras*9)/4)), meta, aviso: meta !== p.meta };
}

let vista = "hoy", dia = hoy(), filtro = null, borrador = null, foto = null;
const ir = v => { vista = v; borrador = null; foto = null; if (v === "hoy") dia = hoy(); render(); scrollTo(0,0); };

function barra(nombre, v, max, u, limite) {
  return `<div><div class="mu">${nombre}</div><b>${Math.round(v*10)/10}</b><span class="mu">/${max} ${u}</span><div class="bar"><i class="${limite && v>max ? "over":""}" style="width:${Math.min(100, v/max*100)}%"></i></div></div>`;
}

const V = {};
V.hoy = () => {
  const o = objetivo(), t = total(dia), queda = o.kcal - Math.round(t.kcal), r = racha();
  const semana = [6,5,4,3,2,1,0].map(n => { const d = menos(n), k = total(d).kcal; return { d, k, l:"DLMXJVS"[new Date(d+"T12:00").getDay()] }; });
  const max = Math.max(o.kcal, ...semana.map(x=>x.k));
  return `<div class="top"><h1>Kcalsnap</h1><span class="pill">🔥 ${r} ${r===1?"día":"días"}</span></div>
  ${dia!==hoy() ? `<button class="sec" data-a="hoy">Viendo ${dia} · volver a hoy</button><br>` : ""}
  ${dia===hoy() && !items(dia).length ? `<div class="card">Aún no has registrado nada hoy.${r?" Registra algo para mantener la racha.":""}</div>` : ""}
  <div class="card"><div class="ring" style="background:conic-gradient(var(--ac) ${Math.min(360,t.kcal/o.kcal*360)}deg,var(--ln) 0)"><div><b>${Math.abs(queda)}</b><span class="mu">kcal ${queda>=0?"restantes":"por encima"}</span><span class="mu">${Math.round(t.kcal)} de ${o.kcal}</span></div></div>
  <div class="g3">${barra("Proteína",t.p,o.p,"g")}${barra("Carbos",t.c,o.c,"g")}${barra("Grasas",t.g,o.g,"g",1)}</div></div>
  <h2>Comidas</h2>${items(dia).map((i,n) => `<div class="card row"><div><b>${esc(i.nombre)}</b><div class="mu">${Math.round(i.kcal)} kcal · P ${Math.round(i.p)} · C ${Math.round(i.c)} · G ${Math.round(i.g)}</div></div><button class="ghost" data-a="borrar" data-n="${n}" aria-label="Borrar">✕</button></div>`).join("") || `<div class="mu">Nada todavía.</div>`}
  <h2>Micronutrientes</h2><div class="card"><details><summary>Ver detalle</summary><p class="mu">Estimaciones y referencias generales para adultos. Las comidas sin estos datos cuentan como 0.</p><div class="g2">${Object.entries(MICRO).map(([k,m]) => barra(m[0],t[k],m[2],m[1],m[3])).join("")}</div></details></div>
  <h2>Últimos 7 días</h2><div class="card week">${semana.map(x => `<div data-a="dia" data-d="${x.d}"><i style="height:${x.k/max*60}px"></i>${x.l}</div>`).join("")}</div>`;
};

V.add = () => {
  if (borrador) {
    const b = borrador, campo = (k,l) => `<div><label>${l}</label><input inputmode="decimal" id="f_${k}" value="${b[k] ? Math.round(b[k]*10)/10 : ""}"></div>`;
    return `<h1>Revisar</h1>${foto?`<br><img class="prev" src="${foto}" alt="">`:""}
    ${b.nota?`<p class="mu">${esc(b.nota)}</p>`:""}
    <label>Nombre</label><input id="f_nombre" value="${esc(b.nombre)}">
    <label>Cantidad (1 = lo mostrado; 0,5 = la mitad)</label><input id="f_x" inputmode="decimal" value="1">
    <div class="g2">${campo("kcal","Kcal")}${campo("p","Proteína (g)")}${campo("c","Carbohidratos (g)")}${campo("g","Grasas (g)")}</div>
    <details><summary>Micronutrientes</summary><div class="g2">${Object.entries(MICRO).map(([k,m])=>campo(k,`${m[0]} (${m[1]})`)).join("")}</div></details><br>
    <div class="stack"><button data-a="guardar">Guardar</button><button class="sec" data-a="cancelar">Descartar</button></div>`;
  }
  const rec = []; const vistos = new Set();
  Object.keys(S.dias).sort().reverse().forEach(d => S.dias[d].slice().reverse().forEach(i => { if (!vistos.has(i.nombre) && rec.length<8) { vistos.add(i.nombre); rec.push(i); } }));
  V.rec = rec;
  return `<h1>Añadir</h1><h2>Foto con IA</h2><div class="card stack">
  <input id="detalle" placeholder="Detalle opcional: 'con 1 cucharada de aceite'">
  <label class="btn" style="color:#fff">📷 Hacer o elegir foto<input type="file" accept="image/*" id="foto" hidden></label>
  <button class="sec" data-a="texto">Estimar solo con el texto</button><div class="mu" id="estado"></div></div>
  <h2>A mano</h2><button class="sec" data-a="manual">Introducir valores</button>
  ${rec.length?`<h2>Repetir</h2>${rec.map((i,n)=>`<div class="card row" data-a="repetir" data-n="${n}"><span>${esc(i.nombre)}</span><span class="mu">${Math.round(i.kcal)} kcal</span></div>`).join("")}`:""}`;
};

V.recetas = () => {
  const o = objetivo(), f = filtro || o.meta;
  return `<h1>Recetas</h1><br><div class="chips">${[["m","Ganar músculo"],["k","Mantener"],["b","Bajar grasa"]].map(([k,l])=>`<button class="${f===k?"":"sec"}" data-a="filtro" data-k="${k}">${l}</button>`).join("")}</div>
  <div class="card stack"><button data-a="idea">✨ Idea de receta para lo que me queda hoy</button><div class="mu" id="estado"></div><div id="idea"></div></div>
  ${RECETAS.map((r,n)=>r[1].includes(f)?`<div class="card"><details><summary>${r[0]}</summary><p class="mu">${r[6]}</p><p>${r[7]}</p><button class="sec" data-a="receta" data-n="${n}">Añadir al diario</button></details><div class="mu">${r[2]} kcal · P ${r[3]} · C ${r[4]} · G ${r[5]}</div></div>`:"").join("")}`;
};

V.ajustes = () => {
  const p = S.perfil || { sexo:"h", act:1.375, meta:"k" };
  const op = (v,l,a) => `<option value="${v}" ${String(a)===String(v)?"selected":""}>${l}</option>`;
  const perfil = `<div class="card"><label>Sexo (para la fórmula)</label><select id="sexo">${op("h","Hombre",p.sexo)}${op("m","Mujer",p.sexo)}</select>
  <div class="g3"><div><label>Edad</label><input id="edad" inputmode="numeric" value="${p.edad||""}"></div><div><label>Peso (kg)</label><input id="peso" inputmode="decimal" value="${p.peso||""}"></div><div><label>Altura (cm)</label><input id="altura" inputmode="numeric" value="${p.altura||""}"></div></div>
  <label>Actividad</label><select id="act">${op(1.2,"Sedentaria",p.act)}${op(1.375,"Ligera (1-3 días/semana)",p.act)}${op(1.55,"Moderada (3-5 días)",p.act)}${op(1.725,"Alta (6-7 días)",p.act)}</select>
  <label>Objetivo</label><select id="meta">${op("m","Ganar músculo",p.meta)}${op("k","Mantener",p.meta)}${op("b","Bajar grasa",p.meta)}</select><br><br><button data-a="perfil">Guardar y calcular</button></div>`;
  if (!S.perfil) return `<h1>Kcalsnap</h1><p class="mu">Tus datos se quedan en este móvil.</p>${perfil}<label class="btn sec">Restaurar copia<input type="file" id="importar" accept=".json" hidden></label>`;
  const o = objetivo();
  return `<h1>Ajustes</h1><h2>Tu objetivo</h2><div class="card"><b>${o.kcal} kcal</b><div class="mu">Proteína ${o.p} g · Carbos ${o.c} g · Grasas ${o.g} g${o.aviso?"<br>Con tu peso actual no conviene un déficit: se usa mantenimiento.":""}</div></div>${perfil}
  <h2>IA para fotos</h2><div class="card"><label>Clave API de Gemini</label><input id="key" type="password" autocomplete="off" value="${esc(S.ai.key)}"><label>Modelo</label><input id="model" autocapitalize="off" value="${esc(S.ai.model)}"><br><br><button class="sec" data-a="ai">Guardar clave</button><p class="mu">Créala en aistudio.google.com. La clave se guarda solo en este móvil.</p></div>
  <h2>Recordatorios</h2><div class="card stack"><div class="g2">${S.horas.map((h,n)=>`<input type="time" id="h${n}" value="${h}">`).join("")}</div><button data-a="ics">Añadir avisos diarios al Calendario</button><p class="mu">Suenan aunque Kcalsnap esté cerrada. Para cambiarlos, borra antes los eventos anteriores.</p></div>
  <h2>Copia de seguridad</h2><div class="card stack"><button class="sec" data-a="exportar">Guardar copia</button><label class="btn sec">Restaurar copia<input type="file" id="importar" accept=".json" hidden></label></div>`;
};

function render() {
  if (!S.perfil) vista = "ajustes";
  $("#app").innerHTML = V[vista]();
  $("#nav").hidden = !S.perfil;
  $("#nav").innerHTML = [["hoy","Hoy"],["recetas","Recetas"],["add","＋ Añadir"],["ajustes","Ajustes"]].map(([v,l])=>`<button class="${v==="add"?"add":v===vista?"on":""}" data-a="ir" data-v="${v}">${l}</button>`).join("");
}

// ---------- IA ----------
const ESQUEMA = `Responde solo con JSON: {"nombre":string,"nota":string (supuestos sobre la ración),"kcal":number,"p":number,"c":number,"g":number,"fib":number,"azu":number,"sat":number,"sod":number,"pot":number,"cal":number,"hie":number,"mag":number,"vc":number,"vd":number,"b12":number}. p, c, g, fib, azu y sat en gramos; sod, pot, cal, hie, mag y vc en mg; vd y b12 en µg. Valores totales de la ración, en español.`;
async function gemini(partes) {
  if (!S.ai.key) throw new Error("Primero pega tu clave API en Ajustes.");
  let res;
  for (const m of [S.ai.model, "gemini-3.5-flash-lite"]) {
    res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(m)}:generateContent`, { method:"POST", headers:{ "Content-Type":"application/json", "x-goog-api-key":S.ai.key }, body:JSON.stringify({ contents:[{ parts:partes }], generationConfig:{ responseMimeType:"application/json" } }) });
    if (![404,429,503].includes(res.status)) break;
  }
  const j = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(`Error ${res.status}: ${j.error?.message || "sin detalle"}`);
  const txt = (j.candidates?.[0]?.content?.parts || []).filter(x=>!x.thought).map(x=>x.text||"").join("");
  try { return JSON.parse(txt.replace(/^```(json)?|```$/g,"").trim()); } catch (e) { throw new Error("La IA no devolvió datos válidos. Inténtalo otra vez."); }
}
const comoBorrador = r => ({ nombre:String(r.nombre||"Comida"), nota:String(r.nota||""), ...Object.fromEntries(NUM.map(k=>[k,num(r[k])])) });
function reducir(file) {
  return new Promise((ok, mal) => { const u = URL.createObjectURL(file), i = new Image();
    i.onload = () => { const s = Math.min(1, 1024/Math.max(i.width,i.height)), c = document.createElement("canvas"); c.width = i.width*s; c.height = i.height*s; c.getContext("2d").drawImage(i,0,0,c.width,c.height); URL.revokeObjectURL(u); ok(c.toDataURL("image/jpeg",.8)); };
    i.onerror = () => mal(new Error("No se pudo abrir la imagen.")); i.src = u; });
}
async function analizar(file) {
  const est = $("#estado"), detalle = $("#detalle").value.trim();
  if (!file && !detalle) { est.textContent = "Escribe qué has comido."; return; }
  est.textContent = "Analizando…";
  try {
    const partes = [{ text:`Estima la nutrición de esta comida. ${detalle ? "Detalle: "+detalle+"." : ""} ${ESQUEMA}` }];
    let img = null;
    if (file) { img = await reducir(file); partes.push({ inline_data:{ mime_type:"image/jpeg", data:img.split(",")[1] } }); }
    const r = await gemini(partes);
    if (vista !== "add") return;
    foto = img; borrador = comoBorrador(r); render(); scrollTo(0,0);
  } catch (e) { est.textContent = e.message; }
}

// ---------- acciones ----------
const meter = (d, i) => { (S.dias[d] ||= []).push(i); save(); };
function descargar(nombre, tipo, texto) {
  const f = new File([texto], nombre, { type:tipo });
  if (navigator.canShare?.({ files:[f] })) { navigator.share({ files:[f] }).catch(()=>{}); return; }
  const a = document.createElement("a"); a.href = URL.createObjectURL(f); a.download = nombre; a.click();
}
const A = {
  ir: e => ir(e.v),
  hoy: () => ir("hoy"),
  dia: e => { dia = e.d; render(); scrollTo(0,0); },
  borrar: e => { if (confirm("¿Borrar esta comida?")) { S.dias[dia].splice(+e.n,1); save(); render(); } },
  manual: () => { borrador = comoBorrador({ nombre:"" }); foto = null; render(); },
  repetir: e => { borrador = comoBorrador(V.rec[+e.n]); foto = null; render(); scrollTo(0,0); },
  texto: () => analizar(null),
  cancelar: () => { borrador = null; foto = null; render(); },
  guardar: () => {
    const x = num($("#f_x").value) || 1;
    const i = { nombre:$("#f_nombre").value.trim() || "Comida" };
    NUM.forEach(k => i[k] = num($("#f_"+k).value) * x);
    meter(hoy(), i); ir("hoy");
  },
  filtro: e => { filtro = e.k; render(); },
  receta: e => { const r = RECETAS[+e.n]; meter(hoy(), { ...comoBorrador({ nombre:r[0], kcal:r[2], p:r[3], c:r[4], g:r[5] }), nota:"" }); ir("hoy"); },
  idea: async () => {
    const o = objetivo(), t = total(hoy()), est = $("#estado"), caja = $("#idea");
    const k = Math.round(o.kcal - t.kcal);
    if (k < 150) { est.textContent = "Ya estás cerca de tu objetivo de hoy. Si tienes hambre, come algo igualmente; mañana seguimos."; return; }
    est.textContent = "Pensando…";
    try {
      const r = await gemini([{ text:`Propón una receta sencilla (cocina española) de unas ${Math.min(k,800)} kcal para alguien cuyo objetivo es ${{m:"ganar músculo",k:"mantener peso",b:"bajar grasa"}[o.meta]}. Le faltan ${Math.max(0,Math.round(o.p-t.p))} g de proteína hoy. Incluye en "nota" los ingredientes con cantidades y los pasos. ${ESQUEMA}` }]);
      const b = comoBorrador(r); V.idea = b; est.textContent = "";
      caja.innerHTML = `<b>${esc(b.nombre)}</b><div class="mu">${Math.round(b.kcal)} kcal · P ${Math.round(b.p)} · C ${Math.round(b.c)} · G ${Math.round(b.g)}</div><p style="white-space:pre-wrap">${esc(b.nota)}</p><button class="sec" data-a="usarIdea">Añadir al diario</button>`;
    } catch (e) { est.textContent = e.message; }
  },
  usarIdea: () => { meter(hoy(), { ...V.idea, nota:"" }); ir("hoy"); },
  perfil: () => {
    const p = { sexo:$("#sexo").value, edad:num($("#edad").value), peso:num($("#peso").value), altura:num($("#altura").value), act:+$("#act").value, meta:$("#meta").value };
    if (p.edad<18 || p.edad>100 || p.peso<35 || p.peso>300 || p.altura<130 || p.altura>230) return alert("Revisa los datos: edad 18-100, peso 35-300 kg, altura 130-230 cm.");
    S.perfil = p; save(); filtro = null; ir("hoy");
  },
  ai: () => { S.ai = { key:$("#key").value.trim(), model:$("#model").value.trim() || "gemini-3.8-flash" }; save(); alert("Guardado."); },
  ics: () => {
    S.horas = S.horas.map((h,n)=>$("#h"+n).value || h); save();
    const d = hoy().replace(/-/g,""), sello = new Date().toISOString().replace(/[-:]|\.\d+/g,"");
    const ev = S.horas.map((h,n)=>["BEGIN:VEVENT",`UID:kcalsnap-${n}@local`,`DTSTAMP:${sello}`,`DTSTART:${d}T${h.replace(":","")}00`,"DURATION:PT5M","RRULE:FREQ=DAILY","SUMMARY:🍽️ Registra tu comida en Kcalsnap","BEGIN:VALARM","ACTION:DISPLAY","DESCRIPTION:Registra tu comida en Kcalsnap","TRIGGER:PT0S","END:VALARM","END:VEVENT"].join("\r\n"));
    descargar("kcalsnap-avisos.ics","text/calendar",["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//Kcalsnap//ES",...ev,"END:VCALENDAR",""].join("\r\n"));
  },
  exportar: () => descargar(`kcalsnap-copia-${hoy()}.json`,"application/json",JSON.stringify({ ...S, ai:{ ...S.ai, key:"" } }))
};
document.addEventListener("click", e => { const el = e.target.closest("[data-a]"); if (el) A[el.dataset.a](el.dataset); });
document.addEventListener("change", async e => {
  const f = e.target.files?.[0]; if (!f) return;
  if (e.target.id === "foto") analizar(f);
  if (e.target.id === "importar") {
    try { const d = JSON.parse(await f.text()); if (!d.perfil || !d.dias) throw 0; S = { ...S, ...d, ai:{ ...d.ai, key:S.ai.key } }; save(); ir("hoy"); }
    catch (x) { alert("Ese archivo no es una copia de Kcalsnap."); }
  }
});
document.addEventListener("visibilitychange", () => { if (!document.hidden && vista === "hoy") { dia = hoy(); render(); } });
navigator.storage?.persist?.();
if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(()=>{});
render();
