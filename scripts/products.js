// scripts/products.js
// Loads products.json and renders products for all companies with category filters
(function(){
  function slugify(text){
    if(!text) return '';
    return String(text).replace(/\s+/g,'-').replace(/[^\u0600-\u06FF0-9a-zA-Z\-]/g,'').toLowerCase();
  }

  function createProductHTML(p){
    return `
      <article class="product" data-category="${p.category || ''}">
        <div class="thumb">${p.image?`<img src="${p.image}" alt="${p.name}">`:'<div class="no-image"><i class="fas fa-image"></i><span>لا توجد صورة</span></div>'}</div>
        <div class="info">
          <h3>${p.name}</h3>
          <p class="meta">${p.brand||''} • ${p.model||''} • ${p.sku||''}</p>
          <p class="specs">${p.specs||''}</p>
          <p class="desc">${p.desc||''}</p>
          <div class="meta-row"><p class="price">${p.price||''}</p><span class="stock ${p.stock==='متوفر'?'in':'out'}">${p.stock||''}</span></div>
          <div class="actions"><button class="btn details">عرض التفاصيل</button><a class="btn buy" href="${p.buy_link||'#'}">اشترِ الآن</a></div>
        </div>
      </article>`;
  }

  function renderCompanySection(container, companyName, items){
    const id = 'company-' + slugify(companyName);
    const section = document.createElement('section');
    section.className = 'company-section';
    section.id = id;

    const header = document.createElement('div');
    header.className = 'company-header';

    const title = document.createElement('h3');
    title.textContent = companyName;

    // categories
    const categories = Array.from(new Set(items.map(i => i.category || 'أخرى')));
    const filters = document.createElement('div');
    filters.className = 'category-filters';

    const allBtn = document.createElement('button');
    allBtn.className = 'category-filter active';
    allBtn.textContent = 'الكل';
    allBtn.addEventListener('click', ()=>{
      filters.querySelectorAll('.category-filter').forEach(b=>b.classList.remove('active'));
      allBtn.classList.add('active');
      renderProductsGrid(grid, items);
    });
    filters.appendChild(allBtn);

    categories.forEach(cat=>{
      const b = document.createElement('button');
      b.className = 'category-filter';
      b.textContent = cat;
      b.addEventListener('click', ()=>{
        filters.querySelectorAll('.category-filter').forEach(x=>x.classList.remove('active'));
        b.classList.add('active');
        const filtered = items.filter(i=> (i.category||'أخرى')===cat);
        renderProductsGrid(grid, filtered);
      });
      filters.appendChild(b);
    });

    header.appendChild(title);
    header.appendChild(filters);

    const grid = document.createElement('div');
    grid.className = 'company-products';

    section.appendChild(header);
    section.appendChild(grid);

    // initial render all
    renderProductsGrid(grid, items);

    container.appendChild(section);
  }

  function renderProductsGrid(grid, items){
    if(!items || items.length===0){
      grid.innerHTML = '<p class="empty">لا توجد منتجات في هذا التصنيف.</p>';
      return;
    }
    grid.innerHTML = items.map(createProductHTML).join('');
  }

  function showCompany(companyName){
    const id = 'company-' + slugify(companyName);
    const sections = document.querySelectorAll('.company-section');
    const target = document.getElementById(id);
    if(!target) return;

    sections.forEach(s=>{
      s.style.display = (s.id===id) ? '' : 'none';
    });

    // mark active company card
    document.querySelectorAll('.company-card').forEach(c=>{
      if((c.dataset.company||'').trim()===companyName.trim()) c.classList.add('active-company'); else c.classList.remove('active-company');
    });

    // show 'show all' button
    const showBtn = document.getElementById('show-all-btn');
    if(showBtn){ showBtn.style.display = 'inline-block'; showBtn.focus(); }

    setTimeout(()=> target.scrollIntoView({behavior:'smooth', block:'start'}),80);
  }

  function showAll(){
    document.querySelectorAll('.company-section').forEach(s=> s.style.display='');
    const showBtn = document.getElementById('show-all-btn');
    if(showBtn) showBtn.style.display='none';
    document.querySelectorAll('.company-card').forEach(c=>c.classList.remove('active-company'));
    setTimeout(()=> document.querySelector('#products-area').scrollIntoView({behavior:'smooth', block:'start'}),80);
  }

  fetch('products.json')
    .then(r=>r.json())
    .then(items=>{
      const container = document.querySelector('#products-area-inner') || document.querySelector('#el-zahraa .products');
      if(!container) return;
      container.innerHTML = '';

      // group by company
      const companies = items.reduce((acc, p)=>{
        if(!acc[p.company]) acc[p.company]=[];
        acc[p.company].push(p);
        return acc;
      },{});

      Object.keys(companies).forEach(companyName=>{
        renderCompanySection(container, companyName, companies[companyName]);
      });

      // attach handlers to companies icons (exists in the page outside this module)
      document.querySelectorAll('.company-card').forEach(card=>{
        card.addEventListener('click', ()=>{
          const name = (card.dataset.company||card.querySelector('h3')?.textContent||'').trim();
          if(name) showCompany(name);
        });
        card.addEventListener('keypress', e=>{ if(e.key==='Enter' || e.key===' ') { e.preventDefault(); card.click(); } });
      });

      const showBtn = document.getElementById('show-all-btn');
      if(showBtn){ showBtn.addEventListener('click', showAll); }

    })
    .catch(err=>{
      console.error('Error loading products.json', err);
      const c = document.querySelector('#products-area-inner') || document.querySelector('#el-zahraa .products');
      if(c) c.innerHTML = '<p class="empty">تعذر تحميل المنتجات حالياً.</p>';
    });
})();