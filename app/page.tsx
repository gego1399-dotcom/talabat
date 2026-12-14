"use client";

import { useEffect, useMemo, useState } from "react";
import { Search, ShoppingBag, MapPin, ChevronDown, Plus, Clock3, Star, X, Bike, ShieldCheck } from "lucide-react";

type Restaurant = { id:number; name:string; cuisine:string; rating:string; time:string; fee:string; image:string; offer?:string; category:string };
const categories = [
  { id:"all", label:"الكل", emoji:"🍽️" }, { id:"burger", label:"برجر", emoji:"🍔" },
  { id:"pizza", label:"بيتزا", emoji:"🍕" }, { id:"chicken", label:"فراخ", emoji:"🍗" },
  { id:"healthy", label:"صحي", emoji:"🥗" }, { id:"dessert", label:"حلويات", emoji:"🍰" },
  { id:"coffee", label:"قهوة", emoji:"☕" }, { id:"sandwich", label:"سندوتشات", emoji:"🥪" }
];
const restaurants: Restaurant[] = [
  {id:1,name:"برجر هاوس",cuisine:"برجر • أمريكي",rating:"4.8",time:"25-35 دقيقة",fee:"15 ج.م",image:"https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=900",offer:"خصم 30%",category:"burger"},
  {id:2,name:"بيتزا كورنر",cuisine:"بيتزا • إيطالي",rating:"4.7",time:"30-40 دقيقة",fee:"12 ج.م",image:"https://images.unsplash.com/photo-1513104890138-7c749659a591?w=900",offer:"عرض كومبو",category:"pizza"},
  {id:3,name:"فرايد تشيكن",cuisine:"دجاج • وجبات",rating:"4.6",time:"20-30 دقيقة",fee:"10 ج.م",image:"https://images.unsplash.com/photo-1626082927389-6cd097cdc6ec?w=900",category:"chicken"},
  {id:4,name:"جرين باول",cuisine:"سلطات • صحي",rating:"4.9",time:"20-30 دقيقة",fee:"18 ج.م",image:"https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=900",category:"healthy"},
  {id:5,name:"سويت تايم",cuisine:"حلويات • مخبوزات",rating:"4.5",time:"25-35 دقيقة",fee:"12 ج.م",image:"https://images.unsplash.com/photo-1551024506-0bc4f8c8b8f0?w=900",category:"dessert"},
  {id:6,name:"كافيه بلِند",cuisine:"قهوة • مشروبات",rating:"4.7",time:"15-25 دقيقة",fee:"10 ج.م",image:"https://images.unsplash.com/photo-1509440159596-0249088772ff?w=900",category:"coffee"}
];

type SignedInUser = { id: string; fullName: string; phone: string | null; roles: string[] };

export default function Home() {
  const [category,setCategory] = useState("all");
  const [query,setQuery] = useState("");
  const [cart,setCart] = useState<Record<number,number>>({});
  const [cartOpen,setCartOpen] = useState(false);
  const [address,setAddress] = useState("حدد عنوان التوصيل");
  const visible = useMemo(()=>restaurants.filter(r=>(category==="all"||r.category===category)&& (r.name.includes(query)||r.cuisine.includes(query))),[category,query]);
  const count = Object.values(cart).reduce((a,b)=>a+b,0);
  const add = (id:number)=>setCart(c=>({...c,[id]:(c[id]||0)+1}));
  const total = Object.entries(cart).reduce((sum,[id,n])=>sum+(Number(id)*55+95)*n,0);
  const [signedInUser, setSignedInUser] = useState<SignedInUser | null>(null);
const [checkingSession, setCheckingSession] = useState(true);
const [sessionCheckFailed, setSessionCheckFailed] = useState(false);
useEffect(() => {
  let cancelled = false;
  async function checkSession() {
    try {
      const response = await fetch("/api/auth/me", { cache: "no-store" });
      if (!response.ok) throw new Error("Session check failed");
      const data = await response.json();
      if (!data || typeof data !== "object" || !("user" in data)) throw new Error("Invalid session response");
      if (!cancelled) setSignedInUser(data.user ?? null);
    } catch {
      if (!cancelled) setSessionCheckFailed(true);
    } finally {
      if (!cancelled) setCheckingSession(false);
    }
  }
  checkSession();
  return () => { cancelled = true; };
}, []);
return <main>
    <div className="top-strip"><span>🍊 توصيل أسرع.. وأكل أحلى</span><span>خدمة العملاء يوميًا من 9 صباحًا حتى 12 مساءً</span></div>
    <header className="header wrap">
      <a className="brand" href="#"><span className="brand-mark">ط</span><span>Sanad</span></a>
      <button className="address" onClick={()=>setAddress(address==="حدد عنوان التوصيل"?"شارع الجمهورية، بني سويف":"حدد عنوان التوصيل")}><MapPin size={18}/><span><small>التوصيل إلى</small><b>{address}</b></span><ChevronDown size={16}/></button>
      <label className="search"><Search size={19}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="بتدور على إيه النهارده؟"/></label>
      {checkingSession ? (
  <span className="admin-link">جاري التحقق...</span>
) : sessionCheckFailed ? (
  <span className="admin-link">تعذر التحقق من الحساب</span>
) : signedInUser ? (
  <a className="admin-link" href="/auth">{signedInUser.fullName}{signedInUser.roles[0] ? "  " + signedInUser.roles[0] : ""}</a>
) : (
  <a className="admin-link" href="/auth">دخول / حساب جديد</a>
)}
      <a className="admin-link" href="/admin">لوحة الإدارة</a>
      <button className="cart-button" onClick={()=>setCartOpen(true)}><ShoppingBag size={19}/> السلة <b>{count}</b></button>
    </header>
    <section className="hero wrap">
      <div className="hero-copy"><span className="eyebrow">كل اللي بتحبه.. في مكان واحد</span><h1>جعان؟<br/><em>طلباتك علينا!</em></h1><p>اختار من أحلى المطاعم حواليك، وإحنا هنوصل لحد باب البيت.</p><button className="primary" onClick={()=>document.getElementById("restaurants")?.scrollIntoView({behavior:"smooth"})}>اطلب دلوقتي <span>←</span></button><div className="hero-trust"><span><Bike size={17}/> توصيل سريع</span><span><ShieldCheck size={17}/> طلب آمن</span></div></div>
      <div className="hero-art"><div className="hero-orbit orbit-one"/><div className="hero-orbit orbit-two"/><img src="https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=1000" alt="بيتزا طازجة"/><div className="floating-tag"><b>🍕</b><span>طازة وسخنة<br/><strong>لحد عندك</strong></span></div><div className="discount-tag">خصومات<br/><strong>لحد 30%</strong></div></div>
    </section>
    <section className="benefits wrap"><div><span className="benefit-icon">🚀</span><span><b>توصيل سريع</b><small>طلبك يوصلك في أسرع وقت</small></span></div><div><span className="benefit-icon">🥇</span><span><b>مطاعم مميزة</b><small>اختيارات تناسب كل ذوق</small></span></div><div><span className="benefit-icon">🎁</span><span><b>عروض يومية</b><small>وفر مع كل أوردر</small></span></div></section>
    <section className="section wrap" id="restaurants"><div className="section-heading"><div><span className="eyebrow">اختار اللي على مزاجك</span><h2>بتشتهي إيه؟</h2></div><a href="#all-restaurants">كل المطاعم ←</a></div>
      <div className="categories">{categories.map(c=><button key={c.id} onClick={()=>setCategory(c.id)} className={category===c.id?"category active":"category"}><span>{c.emoji}</span><b>{c.label}</b></button>)}</div>
      <div className="section-heading restaurant-heading" id="all-restaurants"><div><span className="eyebrow">قريب منك</span><h2>مطاعم بنرشحهالك</h2></div><span className="muted">اختيارات مميزة ليك</span></div>
      <div className="restaurant-grid">{visible.map(r=><article className="restaurant-card" key={r.id}><div className="restaurant-photo"><img src={r.image} alt={r.name}/>{r.offer&&<span className="offer">{r.offer}</span>}<button className="heart" aria-label="أضف للمفضلة">♡</button></div><div className="restaurant-info"><div className="restaurant-title"><h3>{r.name}</h3><span className="rating"><Star size={14} fill="currentColor"/>{r.rating}</span></div><p>{r.cuisine}</p><div className="restaurant-meta"><span><Clock3 size={14}/>{r.time}</span><span>التوصيل {r.fee}</span></div><button className="add-order" onClick={()=>add(r.id)}><Plus size={16}/> أضف للسلة</button></div></article>)}</div>
      {visible.length===0&&<div className="empty">مفيش نتائج مطابقة.. جرب كلمة تانية.</div>}
    </section>
    <section className="app-banner wrap"><div><span className="eyebrow">تجربة أسهل وأسرع</span><h2>كل اللي نفسك فيه<br/>على بُعد ضغطة</h2><p>تابع طلبك واستمتع بعروضنا الحصرية.</p></div><div className="banner-emoji">🛵</div><div className="banner-sticker">أكلك<br/>في السكة!</div></section>
    <footer className="footer"><div className="wrap footer-inner"><div className="brand"><span className="brand-mark">ط</span><span>طلبات</span></div><p>أكلك المفضل.. لحد باب بيتك.</p><div className="footer-links"><a href="/admin">الإدارة</a><a href="#">عن طلبات</a><a href="#">تواصل معنا</a></div><small>© 2026 طلبات. جميع الحقوق محفوظة.</small></div></footer>
    {cartOpen&&<div className="drawer-backdrop" onClick={()=>setCartOpen(false)}><aside className="cart-drawer" onClick={e=>e.stopPropagation()}><div className="drawer-head"><h2>سلة مشترياتك</h2><button onClick={()=>setCartOpen(false)}><X/></button></div>{count===0?<div className="empty-cart"><span>🛍️</span><h3>السلة لسه فاضية</h3><p>اختار أكلك المفضل وابدأ الطلب.</p></div>:<><div className="cart-lines">{Object.entries(cart).filter(([,n])=>n>0).map(([id,n])=>{const r=restaurants.find(x=>x.id===Number(id))!;return <div className="cart-line" key={id}><span>{r.name}</span><div><button onClick={()=>setCart(c=>({...c,[Number(id)]:Math.max(0,(c[Number(id)]||0)-1)}))}>−</button><b>{n}</b><button onClick={()=>add(Number(id))}>+</button></div></div>})}</div><div className="cart-total"><span>الإجمالي التقديري</span><b>{total} ج.م</b></div><button className="primary checkout" onClick={()=>alert("سيتم تفعيل إتمام الطلب بعد ربط قاعدة البيانات والدفع.")}>متابعة إتمام الطلب</button></>}</aside></div>}
  </main>;
}