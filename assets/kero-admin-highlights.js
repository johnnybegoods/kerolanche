/* Kero: ajustes opcionais nos destaques publicados. Mantém o HTML original se a consulta falhar. */
(() => {
  'use strict';
  const API = 'https://keropedidosapi.johnnythejota.workers.dev/site/highlights';
  const ids = [131,129,126,89,87,88];
  const sections = {
    hero: document.querySelector('section.hero'),
    snacks: document.getElementById('destaques'),
    pizzas: document.getElementById('destaques-pizza')
  };
  const visibility = new WeakMap();
  function visible(el, show) {
    if (!el) return;
    if (!visibility.has(el)) visibility.set(el, { value: el.style.getPropertyValue('display'), priority: el.style.getPropertyPriority('display') });
    const old = visibility.get(el);
    if (!show) el.style.setProperty('display','none','important');
    else if (old.value) el.style.setProperty('display',old.value,old.priority);
    else el.style.removeProperty('display');
  }
  const cards = new Map();
  for (const id of ids) {
    const link = document.querySelector('#destaques [data-kero-product="'+id+'"], #destaques-pizza [data-kero-product="'+id+'"]');
    const el = link?.closest('article.card');
    if (!el) continue;
    const tag = el.querySelector('.tag'), desc = el.querySelector('.card-body p'), img = el.querySelector('img');
    cards.set(id,{ el,tag,desc,img,originalTag:tag?.textContent,originalDesc:desc?.textContent,originalImg:img?.getAttribute('src'),customImg:'' });
  }
  function imageAllowed(s) {
    if (!s) return true;
    if (/^\/assets\/[a-zA-Z0-9_.%/\-]+$/.test(s) && !s.includes('..')) return true;
    try { const u = new URL(s); return u.protocol === 'https:' && !u.username && !u.password; } catch { return false; }
  }
  function validate(v) {
    return v && ['hero','snacks','pizzas'].every(k => typeof v[k]==='boolean') &&
      Array.isArray(v.cards) && v.cards.length === ids.length &&
      ids.every(id => v.cards.filter(c=>c?.id===id && typeof c.enabled==='boolean' &&
        typeof c.tag==='string' && c.tag.length<=60 && typeof c.description==='string' && c.description.length<=250 &&
        typeof c.image==='string' && c.image.length<=1500 && imageAllowed(c.image)).length===1);
  }
  function apply(v) {
    for (const k of Object.keys(sections)) visible(sections[k],v[k]);
    for (const k of ['snacks','pizzas']) {
      if (!sections[k]) continue;
      for (const a of document.querySelectorAll('a[href="#'+sections[k].id+'"]')) visible(a,v[k]);
    }
    for (const c of v.cards) {
      const p=cards.get(c.id); if (!p) continue;
      visible(p.el,c.enabled);
      if (p.tag) p.tag.textContent=c.tag||p.originalTag;
      if (p.desc) p.desc.textContent=c.description||p.originalDesc;
      if (p.img && p.originalImg && p.customImg !== c.image) {
        p.customImg=c.image;
        p.img.onerror=null;
        if (c.image) {
          const expected = c.image;
          p.img.onerror=()=>{if(p.customImg===expected){p.img.onerror=null;p.img.setAttribute('src',p.originalImg);}};
          p.img.setAttribute('src',c.image);
        } else p.img.setAttribute('src',p.originalImg);
      }
    }
  }
  let busy=false,last=0;
  async function refresh(){
    if(busy||Date.now()-last<15000)return;
    busy=true;last=Date.now();
    const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),6500);
    try {
      const r=await fetch(API,{cache:'no-store',credentials:'omit',signal:controller.signal});
      if(!r.ok)return;
      const data=await r.json();
      if(data.ok && validate(data.highlights))apply(data.highlights);
    } catch { /* Sem configuração válida, os destaques originais continuam disponíveis. */ }
    finally{clearTimeout(timer);busy=false;}
  }
  void refresh();
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)void refresh();});
  setInterval(()=>{if(!document.hidden)void refresh();},60000);
})();