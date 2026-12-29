import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';

// ضع بيانات مشروعك من Supabase هنا. لا تضع service_role key أبداً في هذا الملف.
const SUPABASE_URL = 'https://ufxicskjcthuazdymjdy.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InVmeGljc2tqY3RodWF6ZHltamR5Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTg0Nzk1NDgsImV4cCI6MjExNDA1NTU0OH0.8MrEylypf4kCsvxIVliB8O5xmKGyyRmZgw9nKLmYlMY';
const configured = SUPABASE_URL.startsWith('https://') && !SUPABASE_URL.includes('ضع-');
const db = configured ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY) : null;
let products=[], cart=[], user=null, editingId=null;
const $=id=>document.getElementById(id);
window.closeModal=id=>$(id).classList.remove('show');
window.openCart=()=>{$('cartModal').classList.add('show');renderCart()};
window.openAdmin=()=>{$('adminModal').classList.add('show');refreshSession()};
window.showAdminTab=tab=>{$('adminProducts').classList.toggle('hidden',tab!=='products');$('adminOrders').classList.toggle('hidden',tab!=='orders');if(tab==='orders')loadOrders()};
function money(n){return Number(n||0).toLocaleString('fr-DZ')+' دج'}
function fallback(){products=[{id:'demo1',name:'شاحن سريع USB-C',price:2500,category:'شواحن',image:'https://images.unsplash.com/photo-1583394838336-acd977736f90?w=700',description:'شاحن عملي للاستخدام اليومي',active:true},{id:'demo2',name:'حافظة هاتف أنيقة',price:1200,category:'حافظات',image:'https://images.unsplash.com/photo-1601593346740-925612772716?w=700',description:'حماية وأناقة',active:true},{id:'demo3',name:'سماعات لاسلكية',price:3900,category:'سماعات',image:'https://images.unsplash.com/photo-1606220945770-b5b6c2c55bf1?w=700',description:'صوت واضح وتصميم مريح',active:true}];renderProducts()}
async function loadProducts(){if(!db){fallback();$('adminMsg').textContent='وضع معاينة: اربط Supabase لتفعيل الحفظ والطلبات.';return}const {data,error}=await db.from('products').select('*').eq('active',true).order('created_at',{ascending:false});if(error){$('products').textContent='تعذر تحميل المنتجات. تحقق من إعداد قاعدة البيانات.';return}products=data||[];renderProducts()}
window.renderProducts=()=>{const q=($('search').value||'').toLowerCase(),cat=$('category').value;const shown=products.filter(p=>(p.name||'').toLowerCase().includes(q)&&(!cat||p.category===cat));$('products').innerHTML=shown.length?shown.map(p=>`<article class="product"><img src="${safe(p.image||'')}" alt="${safe(p.name)}" onerror="this.src='https://placehold.co/600x400?text=Tuffaha'"><div class="pbody"><b>${safe(p.name)}</b><p class="muted">${safe(p.description||'')}</p><div class="row"><span class="price">${money(p.price)}</span><button onclick="addCart('${String(p.id)}')">أضف للسلة</button></div></div></article>`).join(''):'<div class="panel">لا توجد منتجات مطابقة حالياً.</div>'};
function safe(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
window.addCart=id=>{const p=products.find(x=>String(x.id)===String(id));if(!p)return;const item=cart.find(x=>String(x.id)===String(id));item?item.qty++:cart.push({...p,qty:1});$('cartCount').textContent=cart.reduce((a,x)=>a+x.qty,0)};
function renderCart(){$('cartItems').innerHTML=cart.length?cart.map(x=>`<div class="row" style="padding:8px 0;border-bottom:1px solid #eee"><span>${safe(x.name)} × ${x.qty}</span><b>${money(x.price*x.qty)}</b></div>`).join('')+`<p><b>المجموع: ${money(cart.reduce((a,x)=>a+x.price*x.qty,0))}</b></p>`:'السلة فارغة'}
window.checkout=()=>{if(!cart.length){alert('السلة فارغة');return}closeModal('cartModal');$('orderSummary').textContent=cart.map(x=>`${x.name} × ${x.qty}`).join('، ')+' — المجموع '+money(cart.reduce((a,x)=>a+x.price*x.qty,0));$('orderModal').classList.add('show')};
$('orderForm').addEventListener('submit',async e=>{e.preventDefault();if(!db){$('orderMsg').textContent='هذه معاينة فقط. اربط قاعدة البيانات أولاً لتسجيل الطلبات.';return}const f=new FormData(e.target);const payload={customer_name:f.get('customer_name'),phone:f.get('phone'),address:f.get('address'),delivery_method:f.get('delivery_method'),note:f.get('note'),items:cart.map(x=>({product_id:x.id,name:x.name,price:x.price,quantity:x.qty})),total:cart.reduce((a,x)=>a+x.price*x.qty,0),status:'new'};const {error}=await db.from('orders').insert(payload);$('orderMsg').textContent=error?'لم يرسل الطلب. حاول لاحقاً.':'تم استلام طلبك! سنتواصل معك للتأكيد.';if(!error){cart=[];$('cartCount').textContent='0';e.target.reset()}});
$('loginForm').addEventListener('submit',async e=>{e.preventDefault();if(!db){$('adminMsg').textContent='اربط Supabase أولاً لتفعيل تسجيل الدخول.';return}const f=new FormData(e.target);const {data,error}=await db.auth.signInWithPassword({email:f.get('email'),password:f.get('password')});if(error){$('adminMsg').textContent='تعذر تسجيل الدخول. تحقق من البيانات.';return}user=data.user;await refreshSession()});
async function refreshSession(){if(!db)return;const {data}=await db.auth.getSession();user=data.session?.user||null;$('loginBox').classList.toggle('hidden',!!user);$('adminPanel').classList.toggle('hidden',!user);if(user)loadAdminProducts()}
window.logout=async()=>{await db.auth.signOut();user=null;$('loginBox').classList.remove('hidden');$('adminPanel').classList.add('hidden')};
$('productForm').addEventListener('submit',async e=>{e.preventDefault();if(!db||!user)return;const f=new FormData(e.target),payload={name:f.get('name'),price:Number(f.get('price')),category:f.get('category'),image:f.get('image'),description:f.get('description'),active:f.get('active')==='on'};const id=f.get('id');const result=id?await db.from('products').update(payload).eq('id',id):await db.from('products').insert(payload);$('adminMsg').textContent=result.error?'تعذر حفظ المنتج. تحقق من صلاحيات حساب المالك.':'تم حفظ المنتج.';e.target.reset();await loadAdminProducts();await loadProducts()});
async function loadAdminProducts(){if(!db)return;const {data}=await db.from('products').select('*').order('created_at',{ascending:false});$('adminProductList').innerHTML=(data||[]).map(p=>`<div class="row" style="padding:8px;border-bottom:1px solid #eee"><span>${safe(p.name)} — ${money(p.price)}</span><span><button class="ghost" onclick="editProduct('${p.id}')">تعديل</button> <button onclick="deleteProduct('${p.id}')">حذف</button></span></div>`).join('')}
window.editProduct=async id=>{const {data}=await db.from('products').select('*').eq('id',id).single();if(!data)return;const f=$('productForm');for(const k of ['id','name','price','category','image','description'])f.elements[k].value=data[k]??'';f.elements.active.checked=data.active};
window.deleteProduct=async id=>{if(!confirm('هل تريد حذف المنتج؟'))return;await db.from('products').delete().eq('id',id);loadAdminProducts();loadProducts()};
async function loadOrders(){if(!db)return;const {data,error}=await db.from('orders').select('*').order('created_at',{ascending:false});if(error){$('ordersList').textContent='تعذر جلب الطلبات.';return}$('ordersList').innerHTML=`<table><tr><th>الزبون</th><th>الهاتف</th><th>العنوان</th><th>الطلب</th><th>الحالة</th></tr>${(data||[]).map(o=>`<tr><td>${safe(o.customer_name)}</td><td><a href="tel:${safe(o.phone)}">${safe(o.phone)}</a></td><td>${safe(o.address)}</td><td>${money(o.total)}</td><td><select onchange="updateStatus('${o.id}',this.value)"><option value="new" ${o.status==='new'?'selected':''}>جديد</option><option value="contacted" ${o.status==='contacted'?'selected':''}>تم الاتصال</option><option value="shipping" ${o.status==='shipping'?'selected':''}>قيد التوصيل</option><option value="done" ${o.status==='done'?'selected':''}>مكتمل</option><option value="cancelled" ${o.status==='cancelled'?'selected':''}>ملغى</option></select></td></tr>`).join('')}</table>`}
window.updateStatus=async(id,status)=>{await db.from('orders').update({status}).eq('id',id)};
loadProducts();

// رفع صورة المنتج من الهاتف
const pForm = $('productForm');
const picker = document.createElement('input');
picker.type = 'file';
picker.accept = 'image/*';
pForm.elements.image.before(picker);
picker.addEventListener('change', async () => {
  const file = picker.files[0];
  if (!file || !db) return;
  const btn = pForm.querySelector('button:not([type="button"])');
  if (btn) btn.disabled = true;
  pForm.elements.image.value = '';
  $('adminMsg').textContent = 'جارٍ رفع الصورة...';
  const name = Date.now() + '.' + file.name.split('.').pop().toLowerCase();
  const { error } = await db.storage.from('products').upload(name, file);
  if (error) {
    $('adminMsg').textContent = 'تعذر رفع الصورة: ' + error.message;
  } else {
    pForm.elements.image.value = db.storage.from('products').getPublicUrl(name).data.publicUrl;
    $('adminMsg').textContent = 'تم رفع الصورة، اضغط حفظ المنتج.';
  }
  if (btn) btn.disabled = false;
});
