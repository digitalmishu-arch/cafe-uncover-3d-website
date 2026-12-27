/* Asset fallback: if local assets/ missing (e.g. GitHub Pages), load from live deployment */
document.addEventListener('error',e=>{const t=e.target;if(t.tagName==='IMG'&&t.src.includes('/assets/')&&!t.dataset.fb){t.dataset.fb=1;t.src='https://cafe-uncover-3d.vercel.app/assets/'+t.src.split('/assets/')[1];}},true);
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
window.addEventListener('load',()=>setTimeout(()=>$('#loader').classList.add('done'),450));
addEventListener('scroll',()=>$('.nav').classList.toggle('scrolled',scrollY>40));
$('.burger').onclick=()=>$('.mobile-menu').classList.add('open');
$('.close-menu').onclick=()=>$('.mobile-menu').classList.remove('open');
$$('.mobile-menu a').forEach(a=>a.onclick=()=>$('.mobile-menu').classList.remove('open'));
const cur=$('.cursor');addEventListener('mousemove',e=>{cur.style.left=e.clientX+'px';cur.style.top=e.clientY+'px'});
$$('a,button,.dish-card,figure').forEach(el=>{el.addEventListener('mouseenter',()=>{cur.style.width='58px';cur.style.height='58px'});el.addEventListener('mouseleave',()=>{cur.style.width='34px';cur.style.height='34px'})});

/* ---------- Branches ---------- */
const branches={
sector12:{tag:'Flagship',name:'Cafe Uncover — Sector 12',img:'assets/patio.jpg',desc:'The original: brick walls, pink floral corners, a leafy patio and live-music evenings. Three kitchens, one long table, pets under it.',address:'Plot 14, Block A, Sector 12, Dwarka, New Delhi',hours:'Daily from 12 noon · till 10:30–11:30 pm',cost:'₹1,300–₹1,500 for two',best:'Birthdays, family lunches, date nights, pets',call:'tel:+917701936379',order:'https://www.zomato.com/ncr/cafe-uncover-sector-12-dwarka-new-delhi/order',ratings:['Google 4.6★ · 7,904','Zomato 4.4★ dining','Swiggy 4.6★ · 8,188','District 4.4★']},
sector13:{tag:'Open-air',name:'Uncover — Sector 13',img:'assets/interior2.jpg',desc:'The stylised Sector 13 sibling: Instagram-ready décor, open-air seating and the same crowd-pleasing swing from honey chilli potato to mac n cheese.',address:'Sector 13 Main Road, Dwarka, New Delhi 110078',hours:'Daily 12 noon – 11:30 pm',cost:'Moderate · cafe pricing',best:'Dates, family gatherings, group hangs',call:'tel:+917701936379',order:'https://www.zomato.com/ncr/cafe-uncover-sector-12-dwarka-new-delhi/order',ratings:['Google listing active','Known for mac n cheese','Honey chilli potato','Crispy corn']},
avenue:{tag:'Sister venue',name:'Uncover Avenue · ESAK — Sector 13',img:'assets/banner.jpg',desc:'The newer, grander Avenue experience near Reliance Mall, home to ESAK: contemporary interiors, private dining, live entertainment and a premium multi-cuisine table.',address:'Uncover Avenue, near Reliance Mall, Sector 13, Dwarka, New Delhi 110078',hours:'Daily 12 noon – 12:30 am (Avenue)',cost:'₹1,200–₹2,100 for two',best:'Celebrations, private dining, late evenings',call:'tel:+919654040440',order:'https://www.zomato.com/ncr/esak-sector-13-dwarka-new-delhi/order',ratings:['Avenue Google 4.2★ · 313','ESAK Zomato 4.3★ · 3,344','ESAK Swiggy 4.8★ · 1,688']}
};
function setBranch(key){const b=branches[key];$$('.branch-tab').forEach(t=>t.classList.toggle('active',t.dataset.branch===key));
 const img=$('#branchImg');img.style.opacity=0;setTimeout(()=>{img.src=b.img;img.onload=()=>img.style.opacity=1;setTimeout(()=>img.style.opacity=1,350)},220);
 $('#branchTag').textContent=b.tag;$('#branchName').textContent=b.name;$('#branchDesc').textContent=b.desc;$('#branchAddress').textContent=b.address;$('#branchHours').textContent=b.hours;$('#branchCost').textContent=b.cost;$('#branchBest').textContent=b.best;$('#branchCall').href=b.call;$('#branchOrder').href=b.order;
 $('#branchRatings').innerHTML=b.ratings.map(r=>`<span>${r}</span>`).join('');
 $('#rBranch').selectedIndex={sector12:0,sector13:1,avenue:2}[key];}
$$('.branch-tab').forEach(t=>t.onclick=()=>setBranch(t.dataset.branch));setBranch('sector12');

/* ---------- Spaces ---------- */
const spaces=[
['The Leafy Patio','assets/patio.jpg','Outdoor · pets welcome','Green on all sides, striped shade, the section that fills first on cooler evenings.'],
['Brick Bistro','assets/hero-interior.jpg','Indoor · soft lamps','Exposed brick, framed corners and long tables made for twelve-person Saturdays.'],
['Pink Bloom Corner','assets/floral.jpg','Photo spot','The signature floral installation Dwarka poses in front of.'],
['Courtyard Evenings','assets/interior2.jpg','Live music','Lower light, fuller room, kitchen at its busiest.'],
['The Long Table','assets/table.jpg','Groups & birthdays','Where the whole gang orders across all three kitchens.'],
['Bakery & Coffee','assets/chef.jpg','All day','Artisan bakes, cold coffee and slow weekday corners.']];
$('#spaceTrack').innerHTML=spaces.map(s=>`<article class="space-card"><img loading="lazy" src="${s[1]}" alt="${s[0]} at Cafe Uncover"><div><small>${s[2]}</small><h3>${s[0]}</h3><p>${s[3]}</p></div></article>`).join('');
let drag=false,sx=0,sl=0;const track=$('#spaceTrack');
track.addEventListener('pointerdown',e=>{drag=true;sx=e.clientX;sl=track.scrollLeft});addEventListener('pointerup',()=>drag=false);
addEventListener('pointermove',e=>{if(drag)track.scrollLeft=sl-(e.clientX-sx)});

/* ---------- Signatures ---------- */
const dishes=[
['Margherita Thin Crust','assets/margherita.jpg','₹709','Crowd favourite','Mozzarella, rich tomato, herbs — the pizza reviewers keep naming.'],
['Uncover Mac N Cheese','assets/pizza-pasta.jpg','₹647','Signature','Baked golden, extra cheesy, unapologetically comforting.'],
['Uncover Butter Chicken','assets/thali.jpg','₹869','Signature','Tandoori chicken simmered in buttery tomato makhani.'],
['The Full Spread','assets/food-spread.jpg','₹1,300 for two','For the table','Pizza, pasta, shakes and starters — order across kitchens.']];
$('#dishGrid').innerHTML=dishes.map(d=>`<article class="dish-card" data-tilt><img loading="lazy" src="${d[1]}" alt="${d[0]}"><div><span class="tag">${d[3]}</span><h3>${d[0]}</h3><p>${d[4]}</p><span class="price">${d[2]}</span> <button class="add-btn" data-add="${d[0]}|${String(d[2]).replace(/[^0-9]/g,'')}">Add to table +</button></div></article>`).join('');

/* ---------- Menu ---------- */
const M=[
['Small Plates','Crispy Corn',666,1,'Golden corn, garlic, herbs, mild spice'],['Small Plates','Dahi Ke Kebab',598,1,'Hung-curd kebabs, crisp outside, soft inside'],['Small Plates','Tandoori Paneer',718,1,'Kashmiri chilli, spiced yogurt, clay-oven char'],['Small Plates','Dragon Paneer',718,1,'Indo-Chinese garlic-chilli toss'],['Small Plates','Uncover Cotton Kebab',695,1,'Melt-in-mouth signature veg kebab'],['Small Plates','Korean Corn Dog',589,0,'Crispy batter, sweet-savoury crunch'],['Small Plates','Afgani Chicken Tikka',799,0,'Cashew-cream and cheese marinade'],['Small Plates','Drums of Heaven',753,0,'Spicy garlic sauce, bell peppers'],['Small Plates','Gochujang Chicken Wings',753,0,'Korean glaze, sesame, spring onion'],['Small Plates','Prawn Tikka',999,0,'Tandoori masala, flash-seared'],
['Dimsum & Asian','Veg Momos',623,1,'Steamed, herbed, spicy chutney'],['Dimsum & Asian','Momo Jhol',652,1,'Nepali sesame-tomato-chilli broth'],['Dimsum & Asian','Honey Chilli Potato',543,1,'Sweet-spicy sesame glaze'],['Dimsum & Asian','Chilli Garlic Noodles',591,1,'Burnt garlic, red chillies, wok fire'],['Dimsum & Asian','Thai Green Curry Veg',519,1,'Coconut milk, Thai basil'],['Dimsum & Asian','Thai Red Curry Chicken',589,0,'Creamy coconut, herbs'],['Dimsum & Asian','Gochujang Chicken Bowl',569,0,'Korean chicken over rice'],['Dimsum & Asian','Korean Chicken Bao',719,0,'Pillowy bao, crispy Korean chicken'],
['Pizza & Pasta','Margherita Pizza',709,1,'Mozzarella, tomato, herbs'],['Pizza & Pasta','Mediterranean Pizza',699,1,'Olives, peppers, jalapeno'],['Pizza & Pasta','Makhani Paneer Tikka Pizza',719,1,'Smoky paneer, makhani sauce'],['Pizza & Pasta','Peri Peri Chicken Pizza',819,0,'Fiery chicken, mozzarella, onion'],['Pizza & Pasta','Chicken Pepperoni Hot Honey',829,0,'Pepperoni with a hot-honey drizzle'],['Pizza & Pasta','Alfredo Pasta',768,1,'Rich cheese-cream sauce'],['Pizza & Pasta','Penne Parma Rosa',623,1,'Creamy pink sauce — a reviewer favourite'],['Pizza & Pasta','Uncover Mac N Cheese',647,1,'Baked, golden, extra cheesy'],['Pizza & Pasta','Aglio Olio Peperoncino',623,1,'Olive oil, roasted garlic, chilli flakes'],
['Indian Mains','Uncover Dal Makhani',724,1,'Black lentils simmered overnight'],['Indian Mains','Kadai Paneer',761,1,'Capsicum, onion, spicy kadai masala'],['Indian Mains','Paneer Kali Mirch',761,1,'Creamy black-pepper gravy'],['Indian Mains','Uncover Butter Chicken',869,0,'The signature makhani'],['Indian Mains','Murg Tikka Nawabi',894,0,'Saffron, cream, royal spices'],['Indian Mains','Chicken Chettinad',894,0,'Roasted Chettinad spices, curry leaves'],['Indian Mains','Rogan-e-Josh',966,0,'Slow-braised mutton, red gravy'],['Indian Mains','Hyderabadi Murgh Dum Biryani',785,0,'Layered basmati, dum-sealed'],['Indian Mains','Butter Naan',85,1,'Charred, butter-basted'],['Indian Mains','Garlic Naan',99,1,'Roasted garlic, coriander'],['Indian Mains','Uncover Family Naan',135,1,'Colossal, made for tearing and sharing'],
['Continental','Grilled Fish Lemon Sauce',700,0,'Herbed lemon-butter finish'],['Continental','Lemon Rosemary Chicken',719,0,'Light, juicy, herb-grilled'],['Continental','Chicken Ala King',719,0,'Creamy mushroom sauce'],['Continental','Mushroom Stroganoff',598,1,'Creamy multi-mushroom classic'],['Continental','Cottage Cheese Timbale',669,1,'Baked layers, cheese sauce'],['Continental','Turkish Eggs',579,0,'Hung curd, garlic butter, chilli'],['Continental','Avocado Smash Toast',467,1,'Smashed avo, chilli flakes'],['Continental','Uncover Croissant Sandwich',539,1,'Buttery, flaky, garden-filled'],
['Platters & Brunch','Tandoori Veg Feast',1049,1,'Paneer, mushroom, broccoli, kebabs'],['Platters & Brunch','Tandoori Non-Veg Feast',1199,0,'Tikka, malai, seekh, tandoori chicken'],['Platters & Brunch','Macho Nachos',529,1,'Cheese sauce, jalapeno, crunch'],['Platters & Brunch','Vada Pao Slider',489,1,'Mumbai street soul, mini bun'],
['Drinks & Dessert','Cold Coffee',329,1,'Chilled, creamy — a known-for'],['Drinks & Dessert','Brownie Shake',349,1,'Rich, decadent, crowd favourite'],['Drinks & Dessert','Kit Kat Shake',349,1,'Chocolate-lover territory'],['Drinks & Dessert','Mango Bubble Tea',389,1,'Tropical, chewy pearls'],['Drinks & Dessert','Matcha Bubble Tea',389,1,'Refreshing matcha hint'],['Drinks & Dessert','Blueberry Blast Smoothie',419,1,'Fruity and fresh'],['Drinks & Dessert','Brownie with Ice Cream',359,1,'Warm, fudgy, vanilla scoop'],
['Winter Specials','Murgh Saag + Kalonji Naan',849,0,'Seasonal saag, crisp naan'],['Winter Specials','Paneer Da Saag + Makki Roti',659,1,'Punjabi winter on a plate'],['Winter Specials','Mutton Saag Punjabi Style',949,0,'With crispy naan']];
const cats=['All',...new Set(M.map(m=>m[0]))];let activeCat='All';
$('#menuCats').innerHTML=cats.map(c=>`<button data-cat="${c}" class="${c==='All'?'active':''}">${c}</button>`).join('');
function renderMenu(){const q=$('#menuSearch').value.toLowerCase(),veg=$('#vegOnly').checked;
 const list=M.filter(m=>(activeCat==='All'||m[0]===activeCat)&&(!veg||m[3])&&(m[1]+m[4]+m[0]).toLowerCase().includes(q));
 $('#menuCount').textContent=list.length+' dishes';
 $('#menuGrid').innerHTML=list.length?list.map(m=>`<article class="menu-item"><div><h4><span class="dot ${m[3]?'':'nonveg'}"></span>${m[1]}</h4><p>${m[4]}</p><small>${m[0]}</small></div><div class="menu-buy"><b>₹${m[2]}</b><button class="add-btn" data-add="${m[1]}|${m[2]}">Add +</button></div></article>`).join(''):'<p>No dish matches — try “paneer” or clear the veg filter.</p>';}
$$('#menuCats button').forEach(b=>b.onclick=()=>{activeCat=b.dataset.cat;$$('#menuCats button').forEach(x=>x.classList.toggle('active',x===b));renderMenu()});
$('#menuSearch').oninput=renderMenu;$('#vegOnly').onchange=renderMenu;renderMenu();

/* ---------- Gallery ---------- */
const gallery=[['assets/hero-interior.jpg','The brick bistro'],['assets/patio.jpg','Leafy patio'],['assets/floral.jpg','Pink bloom corner'],['assets/food-spread.jpg','The full spread'],['assets/interior2.jpg','Courtyard evenings'],['assets/margherita.jpg','Margherita, thin crust'],['assets/table.jpg','The long table'],['assets/thali.jpg','North Indian soul'],['assets/banner.jpg','Uncover Avenue mood'],['assets/chef.jpg','From the kitchen'],['assets/pizza-pasta.jpg','Pizza + pasta night']];
$('#galleryGrid').innerHTML=gallery.map(g=>`<figure data-cap="${g[1]}"><img loading="lazy" src="${g[0]}" alt="${g[1]} at Cafe Uncover"><figcaption>${g[1]}</figcaption></figure>`).join('');
$$('#galleryGrid figure').forEach(f=>f.onclick=()=>{$('#lbImg').src=f.querySelector('img').src;$('#lbCap').textContent=f.dataset.cap;$('#lightbox').classList.add('open')});
$('#lbClose').onclick=()=>$('#lightbox').classList.remove('open');$('#lightbox').onclick=e=>{if(e.target.id==='lightbox')e.target.classList.remove('open')};

/* ---------- Reviews ---------- */
const reviews=[
['“We hosted a birthday party here for our kid. Awesome menu, beautiful ambience and vibe, live music and lots of space. The staff is super efficient and polite.”','Ocean Blue · birthday host'],
['“Went for dinner at Uncover, Dwarka Sector 12. Amazing experience — must try their penne pasta. A good place with family or friends.”','Anshi · dinner guest'],
['“Highly recommend — ambience is perfect for family. You will find peace in music and overall a perfect dining setting.”','Sarvesh Yadav · family dinner'],
['“An absolute 5-star experience. Every dish freshly prepared, full of flavour, presented beautifully — and extraordinary hospitality.”','Sanjeev Malik · 5-star review'],
['“The ambience is cozy and perfect for chilling with friends. Food was tasty, especially the pizzas and the overall variety.”','Dwarka regular · via public reviews']];
let ri=0;function showReview(){$('#reviewBox').innerHTML=reviews[ri][0]+`<cite>— ${reviews[ri][1]}</cite>`}
$('#revNext').onclick=()=>{ri=(ri+1)%reviews.length;showReview()};$('#revPrev').onclick=()=>{ri=(ri-1+reviews.length)%reviews.length;showReview()};
showReview();setInterval(()=>{ri=(ri+1)%reviews.length;showReview()},6000);

/* ---------- Reserve via WhatsApp ---------- */
$('#rDate').min=new Date().toISOString().split('T')[0];
$('#reserveForm').onsubmit=e=>{e.preventDefault();
 const msg=`Hi Cafe Uncover! I'd like to reserve a table.%0A%0ABranch: ${encodeURIComponent($('#rBranch').value)}%0AName: ${encodeURIComponent($('#rName').value)}%0ADate: ${$('#rDate').value}%0ATime: ${$('#rTime').value}%0AGuests: ${$('#rGuests').value}%0AOccasion: ${encodeURIComponent($('#rOccasion').value)}%0ANote: ${encodeURIComponent($('#rNote').value||'-')}`;
 open(`https://wa.me/919310431335?text=${msg}`,'_blank');};

/* ---------- Tilt ---------- */
$$('[data-tilt]').forEach(el=>{el.addEventListener('mousemove',e=>{const r=el.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;el.style.transform=`perspective(900px) rotateY(${x*10}deg) rotateX(${-y*10}deg)`});el.addEventListener('mouseleave',()=>el.style.transform='')});

/* ---------- GSAP motion ---------- */
if(window.gsap){gsap.registerPlugin(ScrollTrigger);
 gsap.to('.reveal',{opacity:1,y:0,duration:1,stagger:.12,ease:'power3.out',delay:.55});
 gsap.from('.hero h1 .line',{yPercent:110,duration:1.1,stagger:.15,ease:'power4.out',delay:.45});
 gsap.utils.toArray('.section-head,.branch-panel,.dish-card,.rating-card,.occ-grid article,.reserve-form').forEach(el=>gsap.from(el,{y:50,opacity:0,duration:.9,ease:'power3.out',scrollTrigger:{trigger:el,start:'top 88%'}}));
 gsap.to('.arch img',{yPercent:10,ease:'none',scrollTrigger:{trigger:'.hero',start:'top top',end:'bottom top',scrub:true}});
 $$('.stats b').forEach(b=>{const end=+b.dataset.count;ScrollTrigger.create({trigger:b,start:'top 90%',once:true,onEnter:()=>gsap.fromTo(b,{innerText:0},{innerText:end,duration:1.6,snap:{innerText:1},onUpdate:function(){b.textContent=Math.round(+b.textContent).toLocaleString('en-IN')+(end>=1000?'+':'')}})});});
}else{$$('.reveal').forEach(e=>{e.style.opacity=1;e.style.transform='none'})}

/* ---------- Three.js hero: orbiting feast ---------- */
(function(){if(!window.THREE)return;const canvas=$('#webgl');
 const renderer=new THREE.WebGLRenderer({canvas,alpha:true,antialias:true});
 const scene=new THREE.Scene();const camera=new THREE.PerspectiveCamera(55,1,.1,100);camera.position.z=11;
 const group=new THREE.Group();scene.add(group);
 const plate=new THREE.Mesh(new THREE.TorusGeometry(2.6,.16,24,120),new THREE.MeshStandardMaterial({color:0xf2c14e,roughness:.25,metalness:.75}));
 plate.rotation.x=Math.PI/2.4;group.add(plate);
 const inner=new THREE.Mesh(new THREE.CircleGeometry(2.45,64),new THREE.MeshStandardMaterial({color:0xf6ead8,roughness:.6,side:THREE.DoubleSide}));
 inner.rotation.x=-Math.PI/2.4+Math.PI;inner.position.y=.02;group.add(inner);
 const cols=[0xe88ca0,0xa34a32,0x1f5c55,0xf2c14e,0xd96c3f,0x7fb069];
 const orbs=[];for(let i=0;i<26;i++){const s=new THREE.Mesh(new THREE.SphereGeometry(.09+Math.random()*.2,24,24),new THREE.MeshStandardMaterial({color:cols[i%cols.length],roughness:.3,metalness:.2}));
  const a=i/26*Math.PI*2;s.userData={a,r:3.1+Math.random()*1.7,sp:.25+Math.random()*.5,y:(Math.random()-.5)*2.4};group.add(s);orbs.push(s);}
 const pGeo=new THREE.BufferGeometry(),N=700,pos=new Float32Array(N*3);
 for(let i=0;i<N;i++){pos[i*3]=(Math.random()-.5)*22;pos[i*3+1]=(Math.random()-.5)*13;pos[i*3+2]=(Math.random()-.5)*8}
 pGeo.setAttribute('position',new THREE.BufferAttribute(pos,3));
 const steam=new THREE.Points(pGeo,new THREE.PointsMaterial({color:0xf2c14e,size:.045,transparent:true,opacity:.75}));scene.add(steam);
 scene.add(new THREE.AmbientLight(0xffffff,.75));
 const key=new THREE.PointLight(0xf2c14e,2.2,40);key.position.set(6,6,6);scene.add(key);
 const pink=new THREE.PointLight(0xe88ca0,1.6,40);pink.position.set(-7,-3,5);scene.add(pink);
 group.position.x=3.4;let mx=0,my=0;addEventListener('mousemove',e=>{mx=e.clientX/innerWidth-.5;my=e.clientY/innerHeight-.5});
 function resize(){const w=canvas.clientWidth,h=canvas.clientHeight;renderer.setSize(w,h,false);renderer.setPixelRatio(Math.min(devicePixelRatio,2));camera.aspect=w/h;camera.updateProjectionMatrix();
  group.position.x=innerWidth<1000?0:3.4;group.position.y=innerWidth<1000?-2.6:0;}
 addEventListener('resize',resize);resize();
 const clock=new THREE.Clock();
 (function tick(){requestAnimationFrame(tick);const t=clock.getElapsedTime();
  plate.rotation.z=t*.25;group.rotation.y=mx*.7+Math.sin(t*.3)*.12;group.rotation.x=my*.45;
  orbs.forEach(o=>{const u=o.userData,a=u.a+t*u.sp;o.position.set(Math.cos(a)*u.r,u.y+Math.sin(t*1.4+u.a)*.35,Math.sin(a)*u.r*.55)});
  steam.rotation.y=t*.03;steam.position.y=Math.sin(t*.4)*.25;renderer.render(scene,camera);})();
})();

/* Favourites ranked */
const favs=[['Margherita Thin Crust','₹709','assets/margherita.jpg'],['Uncover Mac N Cheese','₹647','assets/pizza-pasta.jpg'],['Brownie Shake','₹349','assets/food-spread.jpg'],['Uncover Butter Chicken','₹869','assets/thali.jpg'],['Crispy Corn','₹666','assets/table.jpg'],['Cold Coffee','₹329','assets/banner.jpg']];
$('#favList').innerHTML=favs.map((f,i)=>`<li data-i="${i}" class="${i===0?'active':''}">${f[0]}<small>${f[1]}</small></li>`).join('');
$$('#favList li').forEach(li=>{const show=()=>{const f=favs[li.dataset.i];$$('#favList li').forEach(x=>x.classList.toggle('active',x===li));$('#favImg').src=f[2];$('#favCap').textContent=f[0]};li.addEventListener('mouseenter',show);li.addEventListener('click',show)});

/* ===== V2: cinematic walk-in journey ===== */
(function(){
 const scenes=$$('.scene'); if(!scenes.length) return;
 if(window.gsap && window.ScrollTrigger){
  gsap.registerPlugin(ScrollTrigger);
  const tl=gsap.timeline({scrollTrigger:{trigger:'.journey',start:'top top',end:'+=420%',scrub:1,pin:true,anticipatePin:1,
   onUpdate:self=>{ $('#journeyBar').style.width=(self.progress*100)+'%';
    const idx=Math.min(4,Math.floor(self.progress*5));
    $$('.journey-dots i').forEach((d,i)=>d.classList.toggle('on',i===idx)); }}});
  // gate opens
  tl.to('.gate-door.left',{xPercent:-105,duration:1,ease:'power2.inOut'},0)
    .to('.gate-door.right',{xPercent:105,duration:1,ease:'power2.inOut'},0)
    .to('.s-gate>img',{scale:1.02,duration:1.2},0)
    .to('.s-gate .scene-copy',{y:-90,opacity:0,duration:.6},.75);
  const step=(from,to,at)=>{
    tl.set(to,{visibility:'visible'},at)
      .fromTo(to,{clipPath:'circle(0% at 50% 55%)'},{clipPath:'circle(115% at 50% 55%)',duration:1,ease:'power2.inOut'},at)
      .fromTo(to+'>img',{scale:1.35},{scale:1.03,duration:1.6,ease:'none'},at)
      .fromTo(to+' .scene-copy > *',{y:70,opacity:0},{y:0,opacity:1,stagger:.12,duration:.6},at+.45)
      .fromTo(to+' .float-chip',{y:60,opacity:0,scale:.7},{y:0,opacity:1,scale:1,stagger:.15,duration:.5,ease:'back.out(2)'},at+.7)
      .to(from+' .scene-copy',{y:-80,opacity:0,duration:.5},at+.15)
      .set(from,{visibility:'hidden'},at+1.05);
  };
  step('.s-gate','.s-court',1.1);
  step('.s-court','.s-bistro',2.7);
  step('.s-bistro','.s-table',4.3);
  // plates land on the table one by one
  tl.fromTo('.plate',{y:-260,opacity:0,scale:.55,rotate:-14},{y:0,opacity:1,scale:1,rotate:0,stagger:.32,duration:.65,ease:'bounce.out'},5.15);
  step('.s-table','.s-arrive',6.6);
  tl.to('.s-arrive>img',{scale:1.0,duration:1},7.6);
 } else {
  // no-GSAP fallback: stack scenes
  scenes.forEach(s=>{s.style.position='relative';s.style.visibility='visible';s.style.height='100svh'});
  $('.journey-stage').style.height='auto';
 }
 // mouse parallax inside journey (VR-ish depth)
 const stage=$('.journey-stage');
 stage.addEventListener('mousemove',e=>{
   const x=e.clientX/innerWidth-.5,y=e.clientY/innerHeight-.5;
   $$('.scene-copy').forEach(c=>c.style.translate=`${x*-14}px ${y*-10}px`);
   $$('.float-chip,.plate').forEach((c,i)=>c.style.translate=`${x*(18+i*6)}px ${y*(14+i*4)}px`);
 });
})();

/* ===== V2: cart — your table ===== */
const cart=new Map(JSON.parse(localStorage.getItem('uncover-cart')||'[]'));
const inr=n=>'₹'+n.toLocaleString('en-IN');
function cartRender(){
 const box=$('#cartItems'); let total=0,count=0;
 if(!cart.size){box.innerHTML='<p class="cart-empty">Your table is empty.<br>Add a Margherita to begin 🍕</p>';}
 else box.innerHTML=[...cart.entries()].map(([name,it])=>{total+=it.price*it.qty;count+=it.qty;
  return `<div class="cart-item"><div><b>${name}</b><small>${inr(it.price)} each</small></div>
  <div class="qty"><button data-dec="${name}">−</button><b>${it.qty}</b><button data-inc="${name}">+</button></div>
  <b>${inr(it.price*it.qty)}</b></div>`}).join('');
 $('#cartTotal').textContent=inr(total); $('#cartCount').textContent=count; localStorage.setItem('uncover-cart',JSON.stringify([...cart.entries()]));
}
function toast(msg){const t=$('#toast');t.textContent=msg;t.classList.add('show');clearTimeout(t._h);t._h=setTimeout(()=>t.classList.remove('show'),2600);}
function flyToCart(fromEl){
 const btn=$('#cartBtn'); if(!btn||!fromEl) return;
 const a=fromEl.getBoundingClientRect(),b=btn.getBoundingClientRect();
 const dot=document.createElement('div');dot.className='fly-dot';dot.textContent='🍽️';
 dot.style.left=(a.left+a.width/2-27)+'px';dot.style.top=(a.top-10)+'px';document.body.appendChild(dot);
 dot.animate([{transform:'translate(0,0) scale(1) rotate(0deg)',opacity:1},
  {transform:`translate(${(b.left-a.left)*.55}px,${(b.top-a.top)-160}px) scale(.75) rotate(160deg)`,opacity:1,offset:.55},
  {transform:`translate(${b.left-a.left}px,${b.top-a.top}px) scale(.25) rotate(320deg)`,opacity:.4}],
  {duration:850,easing:'cubic-bezier(.3,.7,.3,1)'}).onfinish=()=>{dot.remove();
   btn.animate([{transform:'scale(1)'},{transform:'scale(1.22) rotate(-3deg)'},{transform:'scale(1)'}],{duration:380});};
}
document.addEventListener('click',e=>{
 const add=e.target.closest('[data-add]');
 if(add){const [name,price]=add.dataset.add.split('|');
  const it=cart.get(name)||{price:+price,qty:0}; it.qty++; cart.set(name,it); cartRender();
  flyToCart(add); toast(`🍽️ ${name} landed on your table · ${$('#cartCount').textContent} item(s)`); return;}
 const inc=e.target.closest('[data-inc]'),dec=e.target.closest('[data-dec]');
 if(inc){cart.get(inc.dataset.inc).qty++;cartRender();}
 if(dec){const it=cart.get(dec.dataset.dec);it.qty--;if(it.qty<1)cart.delete(dec.dataset.dec);cartRender();}
});
function openCart(o){$('#cartDrawer').classList.toggle('open',o);$('#cartOverlay').classList.toggle('open',o);}
$('#cartBtn').onclick=()=>openCart(true);
$('#cartClose').onclick=()=>openCart(false);
$('#cartOverlay').onclick=()=>openCart(false);
$('#cartReserve').onclick=()=>{openCart(false);location.hash='#reserve';};
$('#cartOrder').onclick=()=>{
 if(!cart.size){toast('Your table is empty — add a dish first 🍕');return;}
 let total=0;const lines=[...cart.entries()].map(([n,it])=>{total+=it.price*it.qty;return `• ${n} × ${it.qty} — ${inr(it.price*it.qty)}`});
 const msg=`Hello Cafe Uncover! I'd like to order:%0A${encodeURIComponent(lines.join('\n'))}%0ATotal: ${inr(total)}%0A(Name / branch / pickup or table:)`;
 open(`https://wa.me/919310431335?text=${msg}`,'_blank');};
cartRender();

document.addEventListener('keydown',e=>{if(e.key==='Escape')openCart(false)});

/* ===== V3: reference-theme pages ===== */
(function(){
 // assign pages to existing sections
 const pageMap={journey:'home',branches:'home',spaces:'home',signatures:'home',favourites:'home favourites',menu:'menu',gallery:'home',reviews:'reviews',reserve:'home'};
 Object.entries(pageMap).forEach(([id,p])=>{const el=document.getElementById(id);if(el)el.dataset.page=p;});
 $$('.story,.occasions,.marquee').forEach(el=>el.dataset.page='home');
 const routes=['home','about','menu','new','favourites','reviews','account','find-us'];
 function route(){
   let r=(location.hash||'#home').slice(1); if(!routes.includes(r)) r='home';
   $$('[data-page]').forEach(el=>{el.classList.toggle('page-hidden',!el.dataset.page.split(' ').includes(r));});
   $$('.nav-links a').forEach(a=>a.classList.toggle('active',a.dataset.route===r));
   if(window.ScrollTrigger) ScrollTrigger.refresh();
 }
 let first=true;
 addEventListener('hashchange',()=>{
   if(first){route();return;}
   const wipe=$('#pageWipe');
   if(window.gsap){gsap.timeline().to(wipe,{y:0,duration:.45,ease:'power3.in',onComplete:()=>{route();scrollTo(0,0);}})
     .to(wipe,{y:'-100%',duration:.5,ease:'power3.out',delay:.15}).set(wipe,{y:'100%'});}
   else{route();scrollTo(0,0);}
 });
 route(); first=false;
 // skip intro
 const skip=$('#skipIntro'); if(skip) skip.onclick=()=>$('#loader').classList.add('done');
 // carousels: Beverages / Food / Bakehouse
 const groups=[
  ['BEVERAGES',[['Cold Coffee & Shakes','Drinks & Dessert','assets/food-spread.jpg','#f2a7bb'],['Bubble Tea','Drinks & Dessert','assets/banner.jpg','#1f8a7a'],['Smoothies','Drinks & Dessert','assets/table.jpg','#e9a13b']]],
  ['FOOD',[['Small Plates','Small Plates','assets/table.jpg','#e23b2e'],['Dimsum & Asian','Dimsum & Asian','assets/thali.jpg','#1f8a7a'],['Pizza & Pasta','Pizza & Pasta','assets/margherita.jpg','#e9a13b'],['Indian Mains','Indian Mains','assets/thali.jpg','#7a3b8f'],['Continental','Continental','assets/pizza-pasta.jpg','#1d4ed8'],['Platters & Brunch','Platters & Brunch','assets/food-spread.jpg','#e23b2e']]],
  ['BAKEHOUSE',[['Croissant Sandwich','Continental','assets/chef.jpg','#f2a7bb'],['Desserts','Drinks & Dessert','assets/food-spread.jpg','#e9a13b'],['Winter Specials','Winter Specials','assets/thali.jpg','#14265c']]]];
 $('#carousels').innerHTML=groups.map(([title,cards])=>`<div class="cat-block">
   <div class="cat-marquee"><div>${(title+' ✳ ').repeat(8)}</div><div>${(title+' ✳ ').repeat(8)}</div></div>
   <div class="cat-rail">${cards.map(c=>`<button class="cat-card" data-cat-open="${c[1]}" style="background:${c[3]}"><img src="${c[2]}" alt="${c[0]}"><div><h3>${c[0]}</h3><p>Tap to open the list →</p></div></button>`).join('')}</div></div>`).join('');
 document.addEventListener('click',e=>{
   const card=e.target.closest('[data-cat-open]'); if(!card) return;
   activeCat=card.dataset.catOpen;
   $$('#menuCats button').forEach(x=>x.classList.toggle('active',x.dataset.cat===activeCat));
   renderMenu(); location.hash='#menu';
 });
 // menu item detail modal
 document.addEventListener('click',e=>{
   const item=e.target.closest('.menu-item'); if(!item||e.target.closest('[data-add]')) return;
   const name=item.querySelector('h4').textContent.trim();
   const m=M.find(x=>x[1]===name); if(!m) return;
   $('#itemName').textContent=m[1]; $('#itemDesc').textContent=m[4]+' · '+m[0];
   $('#itemPrice').textContent='₹'+m[2]; $('#itemAdd').dataset.add=m[1]+'|'+m[2];
   $('#itemModal').classList.add('open');
 });
 $('#itemClose').onclick=()=>$('#itemModal').classList.remove('open');
 $('#itemModal').addEventListener('click',e=>{if(e.target.id==='itemModal')e.target.classList.remove('open');});
 // draggable sleigh
 const sleigh=$('#sleigh'); let drag=null;
 sleigh.addEventListener('pointerdown',e=>{drag={x:e.clientX,left:sleigh.offsetLeft};sleigh.setPointerCapture(e.pointerId);});
 sleigh.addEventListener('pointermove',e=>{if(!drag)return;const dx=e.clientX-drag.x;sleigh.style.transform=`translateX(${dx}px) rotate(${dx/40}deg)`;});
 sleigh.addEventListener('pointerup',()=>drag=null);
 // club form -> WhatsApp
 $('#clubForm').onsubmit=e=>{e.preventDefault();const f=new FormData(e.target);
   open(`https://wa.me/919310431335?text=${encodeURIComponent('Hello Cafe Uncover! I want to join the Uncover Club. Name: '+f.get('name')+', WhatsApp: '+f.get('phone'))}`,'_blank');};
})();

/* ===== V4 snow, table cart, AI concierge ===== */
(function(){
 // Christmas snow everywhere
 const c=$('#snow'),x=c.getContext('2d');let W,H,flakes=[];
 function size(){W=c.width=innerWidth;H=c.height=innerHeight;
  flakes=Array.from({length:Math.min(170,W/7)},()=>({x:Math.random()*W,y:Math.random()*H,r:1+Math.random()*3.2,s:.5+Math.random()*1.6,ph:Math.random()*6.28}));}
 size();addEventListener('resize',size);
 (function snow(t){requestAnimationFrame(snow);x.clearRect(0,0,W,H);x.fillStyle='rgba(255,255,255,.9)';
  flakes.forEach(f=>{f.y+=f.s;f.x+=Math.sin(t/900+f.ph)*.6;if(f.y>H+6){f.y=-6;f.x=Math.random()*W;}
   x.beginPath();x.arc(f.x,f.y,f.r,0,6.29);x.fill();});})(0);
 // auto-allotted table number
 let tno=localStorage.getItem('uncover-table');
 if(!tno){tno='T-'+String(3+Math.floor(Math.random()*18)).padStart(2,'0');localStorage.setItem('uncover-table',tno);}
 $('#tableNo').textContent='Table '+tno;
 const imgFor=name=>{const n=name.toLowerCase();
  if(n.includes('pizza')||n.includes('margherita'))return'assets/margherita.jpg';
  if(n.includes('pasta')||n.includes('mac'))return'assets/pizza-pasta.jpg';
  if(n.includes('chicken')||n.includes('mutton')||n.includes('biryani')||n.includes('dal')||n.includes('saag'))return'assets/thali.jpg';
  if(n.includes('shake')||n.includes('coffee')||n.includes('tea')||n.includes('smoothie')||n.includes('brownie'))return'assets/food-spread.jpg';
  if(n.includes('croissant')||n.includes('toast'))return'assets/chef.jpg';
  return'assets/table.jpg';};
 window.renderTablePlates=function(){
  const box=$('#tablePlates'); if(!box)return;
  if(!cart.size){box.innerHTML='<p class="table-empty">Empty table — add a dish and watch it land here</p>';return;}
  box.innerHTML=[...cart.entries()].map(([name,it])=>`<div class="table-plate"><img src="${imgFor(name)}" alt="${name}"><small>${name}${it.qty>1?' ×'+it.qty:''}</small></div>`).join('');
 };
 const origRender=cartRender;
 cartRender=function(){origRender();renderTablePlates();};
 renderTablePlates();
 // order message includes table number
 const orderBtn=$('#cartOrder');
 orderBtn.onclick=()=>{
  if(!cart.size){toast('Your table is empty — add a dish first 🍕');return;}
  let total=0;const lines=[...cart.entries()].map(([n,it])=>{total+=it.price*it.qty;return `• ${n} × ${it.qty} — ${inr(it.price*it.qty)}`});
  const msg=`Hello Cafe Uncover! Order for Table ${tno}:%0A${encodeURIComponent(lines.join('\n'))}%0ATotal: ${inr(total)}%0A(Name / branch:)`;
  open(`https://wa.me/919310431335?text=${msg}`,'_blank');};
 // branch pins jump to chooser
 document.addEventListener('click',e=>{const pin=e.target.closest('[data-branch-jump]');if(!pin)return;
  const tabs=$$('#branchTabs button, .branch-tabs button'); if(tabs[+pin.dataset.branchJump])tabs[+pin.dataset.branchJump].click();
  document.getElementById('branches').scrollIntoView({behavior:'smooth'});});
 // AI concierge (on-device recommendations from the real menu)
 const panel=$('#aiPanel');
 $('#aiBtn').onclick=()=>panel.classList.toggle('open');
 $('#aiClose').onclick=()=>panel.classList.remove('open');
 $('#aiForm').onsubmit=e=>{e.preventDefault();const q=$('#aiInput').value.toLowerCase();if(!q)return;
  let pool=M.slice();
  if(/veg|paneer|no meat/.test(q)&&!/non/.test(q))pool=pool.filter(m=>m[3]);
  if(/spicy|chilli|hot/.test(q))pool=pool.filter(m=>/chilli|spicy|peri|kadai|chettinad|gochujang|dragon/i.test(m[1]+m[4]));
  if(/date|romantic|two/.test(q))pool=pool.filter(m=>/pasta|pizza|shake|dimsum|momo/i.test(m[1]));
  if(/kid|family|pizza/.test(q))pool=pool.filter(m=>/pizza|mac|shake|nachos|slider/i.test(m[1]));
  if(/coffee|work|cafe/.test(q))pool=pool.filter(m=>/coffee|shake|tea|croissant|toast/i.test(m[1]));
  if(/budget|cheap|under/.test(q)){const b=+(q.match(/\d+/)||[1200])[0];pool=pool.filter(m=>m[2]<=b);}
  if(pool.length<3)pool=M.filter(m=>/signature|favourite|known/i.test(m[4])||m[2]<750);
  const picks=pool.sort(()=>Math.random()-.5).slice(0,3);
  $('#aiLog').innerHTML=`<p>For “${q}”, I'd put this on Table ${tno}:</p>`+picks.map(m=>
   `<div class="ai-rec"><span><b>${m[1]}</b><br><small>${m[4]} · ₹${m[2]}</small></span><button class="add-btn" data-add="${m[1]}|${m[2]}">Add +</button></div>`).join('')
   +`<p>Total if you add all three: <b>${inr(picks.reduce((s,m)=>s+m[2],0))}</b></p>`;
  $('#aiInput').value='';};
})();

/* V4.1 QA fixes: table sync, AI + cart close delegation */
(function(){
 setInterval(()=>{if(window.renderTablePlates)renderTablePlates();},700);
 document.addEventListener('click',e=>{
  if(e.target.closest('#aiBtn')){$('#aiPanel').classList.toggle('open');}
  if(e.target.closest('#aiClose')){$('#aiPanel').classList.remove('open');}
  if(e.target.closest('#cartClose')||e.target.id==='cartOverlay'){openCart(false);}
  if(e.target.closest('[data-add]')){setTimeout(()=>window.renderTablePlates&&renderTablePlates(),60);}
 });
 document.addEventListener('keydown',e=>{if(e.key==='Escape'){openCart(false);$('#aiPanel').classList.remove('open');}});
})();
