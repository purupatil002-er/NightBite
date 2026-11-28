// NightBite CAFE — frontend demo interactions
// Real orders, secure payments, authentication and live GPS require backend integration.
const PRODUCTS = [
 {id:"ZK001",name:"Smash Cheese Burger",category:"Burgers",price:159,tag:"BESTSELLER",rating:"4.9",desc:"Double smash patty, melted cheese & house sauce.",img:"https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=700&q=85"},
 {id:"ZK002",name:"Firecracker Pizza",category:"Pizza",price:249,tag:"HOT PICK",rating:"4.8",desc:"Loaded cheese, spicy peppers & a smoky finish.",img:"https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=700&q=85"},
 {id:"ZK003",name:"Peri Peri Fries",category:"Sides",price:99,tag:"CROWD FAVOURITE",rating:"4.7",desc:"Golden crispy fries tossed in peri peri dust.",img:"https://images.unsplash.com/photo-1573080496219-bb080dd4f877?auto=format&fit=crop&w=700&q=85"},
 {id:"ZK004",name:"Loaded Sandwich",category:"Sides",price:139,tag:"FRESHLY MADE",rating:"4.8",desc:"Toasted bread, fresh veggies & creamy filling.",img:"https://images.unsplash.com/photo-1528735602780-2552fd46c7af?auto=format&fit=crop&w=700&q=85"},
 {id:"ZK005",name:"Classic Chicken Burger",category:"Burgers",price:189,tag:"CHEF'S PICK",rating:"4.9",desc:"Crispy chicken, crunchy lettuce & spicy mayo.",img:"https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&w=700&q=85"},
 {id:"ZK006",name:"Garden Fresh Pizza",category:"Pizza",price:219,tag:"VEG FAVOURITE",rating:"4.6",desc:"Colourful veggies, herbs & mozzarella cheese.",img:"https://images.unsplash.com/photo-1579751626657-72bc17010498?auto=format&fit=crop&w=700&q=85"},
 {id:"ZK007",name:"Chilli Cheese Bites",category:"Sides",price:119,tag:"CRUNCHY",rating:"4.7",desc:"Crispy bites with a molten cheesy centre.",img:"https://images.unsplash.com/photo-1520201163981-8cc95007dd2a?auto=format&fit=crop&w=700&q=85"},
 {id:"ZK008",name:"Chilled Cola",category:"Drinks",price:49,tag:"ICE COLD",rating:"4.5",desc:"A chilled classic to go with your feast.",img:"https://images.unsplash.com/photo-1554866585-cd94860890b7?auto=format&fit=crop&w=700&q=85"}
];
const $ = s => document.querySelector(s);
const money = n => "₹" + Number(n).toLocaleString("en-IN");
let cart = JSON.parse(localStorage.getItem("NightBite_cart") || "[]");
let lastOrder = JSON.parse(localStorage.getItem("NightBite_last_order") || "null");
let selectedCategory = "All";
let currentLocation = null;
let toastTimer;

function showToast(message){const t=$("#toast");t.textContent=message;t.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.classList.remove("show"),2600)}
function saveCart(){localStorage.setItem("NightBite_cart",JSON.stringify(cart));renderCartCount()}
function renderProducts(){
 const term=$("#foodSearch").value.trim().toLowerCase();
 const filtered=PRODUCTS.filter(p=>(selectedCategory==="All"||p.category===selectedCategory)&&(p.name.toLowerCase().includes(term)||p.desc.toLowerCase().includes(term)));
 $("#foodGrid").innerHTML=filtered.length?filtered.map(p=>`<article class="food-card-ui">
  <div class="food-photo"><img src="${p.img}" alt="${p.name}" loading="lazy"><span class="food-tag">${p.tag}</span></div>
  <div class="food-info"><div class="food-meta"><span><i class="veg-dot"></i>Freshly made</span><span>★ ${p.rating}</span></div>
  <h3>${p.name}</h3><p>${p.desc}</p><div class="food-buy"><strong class="food-price">${money(p.price)}</strong><button class="add-btn" data-add="${p.id}">＋ Add</button></div></div></article>`).join(""):`<p class="empty-cart">No dishes found. Try another search.</p>`;
}
function renderCartCount(){const count=cart.reduce((s,i)=>s+i.qty,0);$("#cartCount").textContent=count;$("#mobileCartCount").textContent=count;$("#drawerCount").textContent=`(${count})`;$("#checkoutBtn").disabled=count===0}
function renderCart(){
 renderCartCount();
 const host=$("#cartItems");
 if(!cart.length){host.innerHTML='<div class="empty-cart"><span>🍔</span><h4>Your cart is hungry.</h4><p>Add something delicious to get started.</p></div>'}
 else host.innerHTML=cart.map(i=>{const p=PRODUCTS.find(x=>x.id===i.id);return `<div class="cart-row"><img src="${p.img}" alt=""><div><h4>${p.name}</h4><small>${money(p.price)}</small><div class="qty-controls"><button data-qty="${p.id}" data-change="-1">−</button><span>${i.qty}</span><button data-qty="${p.id}" data-change="1">+</button></div></div><strong>${money(p.price*i.qty)}</strong></div>`}).join("");
 const total=cart.reduce((s,i)=>s+PRODUCTS.find(p=>p.id===i.id).price*i.qty,0);
 $("#cartSubtotal").textContent=money(total);$("#checkoutTotal").textContent=money(total);
}
function openCart(){renderCart();$("#cartDrawer").classList.add("open");$("#cartOverlay").classList.add("show")}
function closeCart(){$("#cartDrawer").classList.remove("open");$("#cartOverlay").classList.remove("show")}
function openModal(id){$("#"+id).classList.add("show")}
function closeModal(id){$("#"+id).classList.remove("show")}
function orderSteps(status){const labels=["Order confirmed","Food preparing","Order ready","Out for delivery","Delivered"];const index=Math.max(0,labels.indexOf(status));return labels.map((label,i)=>`<div class="timeline-step ${i<=index?"active":""}"><span class="step-dot"></span><span><strong>${label}</strong><small>${i<index?"Completed":i===index?"Current status":"Waiting for update"}</small></span></div>`).join("")}
function openOrder(order){$("#newOrderId").textContent=order.id;$("#orderTimeline").innerHTML=orderSteps(order.status);openModal("orderModal")}
function updateOrderStatus(order,status){order.status=status;localStorage.setItem("NightBite_last_order",JSON.stringify(order));$("#orderTimeline").innerHTML=orderSteps(status)}
function makeWhatsAppMessage(order){const lines=order.items.map(i=>`${i.qty} x ${i.name} - ${money(i.price*i.qty)}`).join("\n");return `Hello NightBite Cafe! My order is ${order.id}.\n\n${lines}\n\nTotal: ${money(order.total)}\nName: ${order.name}\nPhone: ${order.phone}\nAddress: ${order.address}\nPayment: ${order.payment}\nStatus: ${order.status}`}

$("#foodGrid").addEventListener("click",e=>{const btn=e.target.closest("[data-add]");if(!btn)return;const id=btn.dataset.add;const found=cart.find(i=>i.id===id);if(found)found.qty++;else cart.push({id,qty:1});saveCart();renderCart();showToast("Added to your cart 🔥")});
$("#categoryTabs").addEventListener("click",e=>{const btn=e.target.closest("[data-category]");if(!btn)return;selectedCategory=btn.dataset.category;document.querySelectorAll(".category-tab").forEach(b=>b.classList.toggle("active",b===btn));renderProducts()});
$("#foodSearch").addEventListener("input",renderProducts);
$("#openCart").addEventListener("click",openCart);$("#mobileCart").addEventListener("click",openCart);$("#closeCart").addEventListener("click",closeCart);$("#cartOverlay").addEventListener("click",closeCart);
$("#cartItems").addEventListener("click",e=>{const b=e.target.closest("[data-qty]");if(!b)return;const item=cart.find(i=>i.id===b.dataset.qty);item.qty+=Number(b.dataset.change);if(item.qty<=0)cart=cart.filter(i=>i.id!==b.dataset.qty);saveCart();renderCart()});
$("#checkoutBtn").addEventListener("click",()=>{if(!cart.length)return;closeCart();$("#checkoutTotal").textContent=money(cart.reduce((s,i)=>s+PRODUCTS.find(p=>p.id===i.id).price*i.qty,0));openModal("checkoutModal")});
document.querySelectorAll("[data-close]").forEach(b=>b.addEventListener("click",()=>closeModal(b.dataset.close)));
document.querySelectorAll(".modal-backdrop").forEach(m=>m.addEventListener("click",e=>{if(e.target===m)closeModal(m.id)}));
$("#getLocation").addEventListener("click",()=>{const status=$("#locationStatus");if(!navigator.geolocation){status.textContent="Geolocation not supported";return}status.textContent="Getting location…";navigator.geolocation.getCurrentPosition(pos=>{currentLocation={lat:pos.coords.latitude,lng:pos.coords.longitude};$('input[name="latitude"]').value=currentLocation.lat;$('input[name="longitude"]').value=currentLocation.lng;status.textContent="✓ Location captured";showToast("Delivery location added")},()=>{status.textContent="Location permission denied or unavailable"},{enableHighAccuracy:true,timeout:10000})});
$("#checkoutForm").addEventListener("submit",e=>{
 e.preventDefault();const data=new FormData(e.currentTarget);const items=cart.map(i=>{const p=PRODUCTS.find(x=>x.id===i.id);return {id:p.id,name:p.name,price:p.price,qty:i.qty}});const total=items.reduce((s,i)=>s+i.price*i.qty,0);
 const order={id:"NB-"+Math.random().toString(36).slice(2,8).toUpperCase(),name:data.get("name"),phone:data.get("phone"),address:data.get("address"),payment:data.get("payment"),items,total,status:"Order confirmed",location:currentLocation,createdAt:new Date().toISOString()};
 // DEMO ONLY: this stores the order in this browser. Replace with a secure server-side order creation API.
 localStorage.setItem("NightBite_last_order",JSON.stringify(order));cart=[];saveCart();renderCart();closeModal("checkoutModal");e.currentTarget.reset();currentLocation=null;$("#locationStatus").textContent="Location not added";openOrder(order);
});
$("#whatsappOrder").addEventListener("click",()=>{const order=JSON.parse(localStorage.getItem("NightBite_last_order")||"null");if(!order)return;const phone=""; // Add your kitchen WhatsApp number with country code, digits only, e.g. 91XXXXXXXXXX
 const url=`https://wa.me/${phone}?text=${encodeURIComponent(makeWhatsAppMessage(order))}`;if(!phone){showToast("Add your kitchen WhatsApp number in app.js first");return}window.open(url,"_blank","noopener")});
$("#whatsappFooter").addEventListener("click",e=>{e.preventDefault();showToast("Add your WhatsApp number in app.js to enable this link")});
$("#accountBtn").addEventListener("click",()=>openModal("accountModal"));$("#mobileAccount").addEventListener("click",()=>openModal("accountModal"));
$("#accountForm").addEventListener("submit",e=>{e.preventDefault();const d=new FormData(e.currentTarget);localStorage.setItem("NightBite_demo_profile",JSON.stringify({name:d.get("name"),phone:d.get("phone")}));closeModal("accountModal");showToast("Demo profile saved on this device")});
$("#trackForm").addEventListener("submit",e=>{e.preventDefault();const id=$("#trackId").value.trim().toUpperCase();const order=JSON.parse(localStorage.getItem("NightBite_last_order")||"null");if(order&&order.id===id){openOrder(order)}else showToast("Demo can track the latest order created on this browser only")});
$("#copyOrderId").addEventListener("click",async()=>{try{await navigator.clipboard.writeText($("#newOrderId").textContent);showToast("Order ID copied")}catch{showToast("Select and copy your Order ID")}});
$("#year").textContent=new Date().getFullYear();
renderProducts();renderCart();
