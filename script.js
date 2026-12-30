/* ============ EDIT YOUR PRODUCTS HERE ============
   img: put your photo in the "images" folder next to this file and write its filename.
   If the image is missing, the emoji is shown instead. */
const PRODUCTS = [
  { id:1,  name:"Wireless Headphones", price:5279,  category:"Electronics", emoji:"🎧", img:"images/headphone-frount.webp", images:["images/headphone-frount.webp","images/headphone-left.jpg","images/headphone-right.jpg","images/headphone-back.avif"],  rating:5, tag:"Best seller" },
  { id:2,  name:"Smart Watch",         price:11349, category:"Electronics", emoji:"⌚", img:"images/smartwatch-front.webp", images:["images/smartwatch-front.webp","images/smartwatch-back.webp","images/smartwatch-specs.webp","images/smartwatch-use.webp"], rating:4, tag:"New" },
  { id:3,  name:"Running Shoes",       price:6559,  category:"Fashion",     emoji:"👟", img:"images/shoes.png", images:["images/shoes.png","images/shoes-left.png","images/shoes-right.png","images/shoes-back.png"],      rating:5 },
  { id:4,  name:"Backpack",            price:3509,  category:"Fashion",     emoji:"🎒", img:"images/backpack-front.webp", images:["images/backpack-front.webp","images/backpack-back.webp","images/backpack-specs.webp","images/backpack-use.webp"], rating:4 },
  { id:5,  name:"Coffee Mug",          price:1059,  category:"Home",        emoji:"☕", img:"images/mug-front.webp", images:["images/mug-front.webp","images/mug-back.webp","images/mug-specs.webp","images/mug-use.webp"], rating:5, tag:"Sale" },
  { id:6,  name:"Desk Lamp",           price:2529,  category:"Home",        emoji:"💡", img:"images/lamp-front.webp", images:["images/lamp-front.webp","images/lamp-back.webp","images/lamp-specs.webp","images/lamp-use.webp"], rating:4 },
  { id:7,  name:"Yoga Mat",            price:2109,  category:"Sports",      emoji:"🧘", img:"images/yogamat-front.webp", images:["images/yogamat-front.webp","images/yogamat-back.webp","images/yogamat-specs.webp","images/yogamat-use.webp"], rating:5 },
  { id:8,  name:"Water Bottle",        price:1359,  category:"Sports",      emoji:"🧴", img:"images/bottle-front.webp", images:["images/bottle-front.webp","images/bottle-back.webp","images/bottle-specs.webp","images/bottle-use.webp"], rating:4 },
  { id:9,  name:"Sunglasses",          price:2989,  category:"Fashion",     emoji:"🕶️", img:"images/sunglasses-front.webp", images:["images/sunglasses-front.webp","images/sunglasses-back.webp","images/sunglasses-specs.webp","images/sunglasses-use.webp"], rating:4, tag:"New" },
  { id:10, name:"Bluetooth Speaker",   price:4399,  category:"Electronics", emoji:"🔊", img:"images/speaker-front.webp", images:["images/speaker-front.webp","images/speaker-back.webp","images/speaker-specs.webp","images/speaker-use.webp"], rating:5, tag:"Best seller" },
  { id:11, name:"Digital Camera",      price:30709, category:"Electronics", emoji:"📷", img:"images/camera-front.webp", images:["images/camera-front.webp","images/camera-back.webp","images/camera-specs.webp","images/camera-use.webp"], rating:5 },
  { id:12, name:"Game Controller",     price:3949,  category:"Electronics", emoji:"🎮", img:"images/controller-front.webp", images:["images/controller-front.webp","images/controller-back.webp","images/controller-specs.webp","images/controller-use.webp"], rating:4, tag:"Sale" },
  { id:13, name:"Indoor Plant",        price:1759,  category:"Home",        emoji:"🪴", img:"images/plant-front.webp", images:["images/plant-front.webp","images/plant-back.webp","images/plant-specs.webp","images/plant-use.webp"], rating:5 },
  { id:14, name:"Dumbbell Set",        price:4749,  category:"Sports",      emoji:"🏋️", img:"images/dumbbell-front.webp", images:["images/dumbbell-front.webp","images/dumbbell-back.webp","images/dumbbell-specs.webp","images/dumbbell-use.webp"], rating:4 },
];

const $ = id => document.getElementById(id);
const money = n => "₹" + Math.round(n).toLocaleString("en-IN");
let cart = {};
try { cart = JSON.parse(localStorage.getItem("cart")) || {}; } catch {}
if (typeof cart !== "object" || Array.isArray(cart)) cart = {};
// drop unknown products and damaged quantities
for (const id in cart) if (!PRODUCTS.some(p => p.id == id) || !Number.isInteger(cart[id]) || cart[id] < 1) delete cart[id];
let activeCat = "";
let coupon = null; // { code, percent } once the server accepts a code

const thumb = p => `<img src="${p.img}" alt="${p.name}" loading="lazy" onerror="this.remove()">`;

/* category chips */
const cats = ["All", ...new Set(PRODUCTS.map(p => p.category))];
$("chips").innerHTML = cats.map((c,i) => `<button class="chip ${i?'':'on'}" data-c="${i?c:''}">${c}</button>`).join("");
$("chips").onclick = e => {
  if (!e.target.dataset.hasOwnProperty("c")) return;
  activeCat = e.target.dataset.c;
  document.querySelectorAll(".chip").forEach(b => b.classList.toggle("on", b === e.target));
  renderProducts();
};

/* scroll-reveal */
const io = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return;
  e.target.classList.add("show"); io.unobserve(e.target);
  setTimeout(() => e.target.style.transitionDelay = "0s", 1200); // the delay is only for the entrance, not for hover
}), { threshold:.12 });

const productCard = (p,i) => `
    <div class="card" style="transition-delay:${i*70}ms">
      <div class="imgbox">
        ${p.tag ? `<span class="badge">${p.tag}</span>` : ""}
        <span class="emoji">${p.emoji}</span>${thumb(p)}
      </div>
      <div class="body">
        <span class="cat">${p.category}</span>
        <div class="name">${p.name}</div>
        <div class="stars">${"★".repeat(p.rating)}${"☆".repeat(5-p.rating)}</div>
        <div class="row">
          <span class="price">${money(p.price)}</span>
          <button class="add" onclick="add(${p.id})">Add +</button>
        </div>
      </div>
    </div>`;

/* products are shown in one section per category */
function renderProducts() {
  const q = $("search").value.trim().toLowerCase();
  const list = PRODUCTS.filter(p => p.name.toLowerCase().includes(q) && (!activeCat || p.category === activeCat));
  const groups = cats.slice(1)                                  // skip "All"
    .map(c => ({ name:c, items:list.filter(p => p.category === c) }))
    .filter(g => g.items.length);                               // hide empty categories
  $("grid").innerHTML = groups.length ? groups.map(g => `
    <h3 class="catTitle">${g.name} <small>(${g.items.length})</small></h3>
    ${g.items.map(productCard).join("")}`).join("") : `<div class="none">No products found 😕</div>`;
  document.querySelectorAll(".card").forEach(c => io.observe(c));
}

function save() { localStorage.setItem("cart", JSON.stringify(cart)); renderCart(); }
function toast(msg) { const t=$("toast"); t.textContent=msg; t.classList.add("on"); clearTimeout(t._t); t._t=setTimeout(()=>t.classList.remove("on"),1800); }
function add(id) {
  cart[id] = (cart[id]||0) + 1; save();
  const b=$("cartBtn"); b.classList.remove("bump"); void b.offsetWidth; b.classList.add("bump");
  toast("Added to cart ✓");
}
function change(id,d) { cart[id]+=d; if (cart[id]<=0) delete cart[id]; save(); }

function renderCart() {
  const es = Object.entries(cart).map(([id,qty]) => ({ p:PRODUCTS.find(x=>x.id==id), qty }));
  $("items").innerHTML = es.length ? es.map(({p,qty}) => `
    <div class="ci">
      <div class="th">${p.emoji}${thumb(p)}</div>
      <div class="n">${p.name}<br><small>${money(p.price)}</small></div>
      <div class="qty"><button onclick="change(${p.id},-1)">−</button> ${qty} <button onclick="change(${p.id},1)">+</button></div>
    </div>`).join("") : `<div class="none">Your cart is empty 🛒</div>`;
  $("count").textContent = es.reduce((s,e)=>s+e.qty,0);
  const subtotal = es.reduce((s,e)=>s+e.p.price*e.qty,0);
  const discount = coupon ? Math.round(subtotal*coupon.percent/100) : 0;
  $("discountRow").hidden = !discount;
  if (discount) {
    $("discountLabel").textContent = `${coupon.code} (${coupon.percent}% off)`;
    $("discount").textContent = "−" + money(discount);
  }
  $("total").textContent = money(subtotal-discount);
}

/* discount code: checked by the serverless function in api/coupon.js */
$("couponForm").onsubmit = async e => {
  e.preventDefault();
  try {
    const res = await fetch("/api/coupon?code=" + encodeURIComponent($("couponInput").value));
    const data = await res.json();
    if (!res.ok) return toast(data.error);
    coupon = data; renderCart(); toast(data.code + " applied ✓");
  } catch {
    toast("Couldn't check the code. Please try again."); // e.g. index.html opened as a file, with no /api
  }
};

const openCart  = () => { $("drawer").classList.add("open");  $("shade").classList.add("on"); };
const closeCart = () => { $("drawer").classList.remove("open"); $("shade").classList.remove("on"); };
$("cartBtn").onclick = openCart;
$("closeCart").onclick = $("shade").onclick = closeCart;
$("search").oninput = renderProducts;
$("checkout").onclick = () => Object.keys(cart).length ? $("modal").classList.add("open") : toast("Your cart is empty");
$("cancelOrder").onclick = () => $("modal").classList.remove("open");
$("orderForm").onsubmit = e => {
  e.preventDefault();
  console.log("ORDER", { customer:Object.fromEntries(new FormData(e.target)), cart, coupon:coupon?.code, total:$("total").textContent }); // TODO: send to backend / payment provider
  cart = {}; coupon = null; save(); e.target.reset(); $("couponForm").reset();
  $("modal").classList.remove("open"); closeCart(); toast("Order placed! 🎉 (demo)");
};

/* ---- scroll effects ---- */
document.querySelectorAll(".perk,.head,.stat").forEach(el => el.classList.add("rv"));
const rvIO = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return;
  e.target.classList.add("show"); rvIO.unobserve(e.target);
  const b = e.target.querySelector("b[data-n]");
  if (b) { const n=+b.dataset.n, s=b.dataset.s, t0=performance.now();
    (function tick(t){ const k=Math.min(Math.max((t-t0)/1600,0),1), v=Math.round(n*(1-Math.pow(1-k,3)));
      b.textContent = (n>=1000 ? v.toLocaleString() : (s==="★" ? (v/10).toFixed(1) : v)) + s;
      if(k<1) requestAnimationFrame(tick); })(t0); }
}), { threshold:.2 });
document.querySelectorAll(".rv").forEach(el => rvIO.observe(el));

const prog=$("progress"), topBtn=$("top"), heroIn=document.querySelector(".hero-in");
const blobs=[...document.querySelectorAll(".blob")];
function onScroll(){
  const y=scrollY, h=document.documentElement.scrollHeight-innerHeight;
  prog.style.width=(h>0 ? y/h*100 : 0)+"%";
  topBtn.classList.toggle("on", y>600);
  if (y<innerHeight*1.2) {                       // parallax hero
    heroIn.style.transform=`translateY(${y*.25}px) scale(${1-y/4000})`;
    heroIn.style.opacity=Math.max(0,1-y/(innerHeight*.8));
    blobs.forEach((b,i)=> b.style.translate=`0 ${y*(.15+i*.1)}px`);
  }
}
addEventListener("scroll", onScroll, {passive:true}); onScroll();
topBtn.onclick=()=>scrollTo({top:0,behavior:"smooth"});

/* 3D tilt on product cards */
$("grid").addEventListener("mousemove", e => {
  const c=e.target.closest(".card"); if(!c||!c.classList.contains("show")) return;
  const r=c.getBoundingClientRect(), x=(e.clientX-r.left)/r.width-.5, y=(e.clientY-r.top)/r.height-.5;
  c.style.transform=`translateY(-8px) perspective(700px) rotateY(${x*10}deg) rotateX(${-y*10}deg)`;
});
$("grid").addEventListener("mouseout", e => { const c=e.target.closest(".card"); if(c && !c.contains(e.relatedTarget)) c.style.transform=""; });
renderProducts(); renderCart();

/* ---- photo viewer: click a product picture ---- */
const viewer=document.createElement("div");
viewer.style.cssText="position:fixed;inset:0;z-index:100;display:none;flex-direction:column;align-items:center;justify-content:center;gap:16px;background:#000d";
viewer.innerHTML='<img style="max-width:90vw;max-height:70vh;border-radius:16px"><span style="font-size:160px;display:none"></span><div style="display:flex;gap:10px;flex-wrap:wrap;justify-content:center"></div><button class="add" type="button">Close</button>';
document.body.appendChild(viewer);
const [big,bigEmoji,strip,closeBtn]=viewer.children;
// show the emoji instead when a photo is missing
big.onload=()=>{ big.style.display=""; bigEmoji.style.display="none"; };
big.onerror=()=>{ big.style.display="none"; bigEmoji.style.display=""; };
function openViewer(p){
  const list=p.images && p.images.length ? p.images : [p.img];
  bigEmoji.textContent=p.emoji; big.src=list[0]; big.alt=p.name; strip.innerHTML="";
  list.forEach(src=>{
    const t=document.createElement("img"); t.src=src; t.alt=p.name;
    t.style.cssText="width:80px;height:80px;object-fit:cover;border-radius:10px;cursor:pointer";
    t.onclick=()=>big.src=src; t.onerror=()=>t.remove(); strip.appendChild(t);
  });
  viewer.style.display="flex";
}
closeBtn.onclick=()=>viewer.style.display="none";
viewer.onclick=e=>{ if(e.target===viewer) closeBtn.onclick(); };
addEventListener("keydown",e=>{ if(e.key==="Escape") { closeBtn.onclick(); closeCart(); $("modal").classList.remove("open"); } });
$("grid").addEventListener("click",e=>{
  const box=e.target.closest(".imgbox"); if(!box) return;
  const name=box.closest(".card").querySelector(".name").textContent;
  openViewer(PRODUCTS.find(p=>p.name===name));
});
