"use client";

import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";

type Mode = "login" | "register";
type SignedInUser = { id: string; fullName: string; phone: string | null; roles: string[] };

export default function AuthPage() {
  const router = useRouter();
  const [mode, setMode] = useState<Mode>("login");
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [currentUser, setCurrentUser] = useState<SignedInUser | null>(null);
  const [checkingSession, setCheckingSession] = useState(true);

  useEffect(() => {
    if (new URLSearchParams(window.location.search).get("google_error") === "1") {
      setError("تعذر تسجيل الدخول باستخدام Google. لو عندك حساب بنفس البريد، سجّل دخول بالطريقة الأصلية أولًا.");
    }
    fetch("/api/auth/me")
      .then(response => response.ok ? response.json() : Promise.reject())
      .then(data => setCurrentUser(data.user ?? null))
      .catch(() => setCurrentUser(null))
      .finally(() => setCheckingSession(false));
  }, []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      const response = await fetch(`/api/auth/${mode === "login" ? "login" : "register"}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fullName, phone, email, password }),
      });
      const data = await response.json() as { error?: string; user?: SignedInUser };
      if (!response.ok) {
        setError(data.error || "حصلت مشكلة. حاول مرة تانية.");
        return;
      }
      if (data.user) setCurrentUser(data.user);
      router.replace("/");
      router.refresh();
    } catch {
      setError("تعذر الاتصال بالخادم. تأكد إن الإنترنت شغال وحاول تاني.");
    } finally {
      setBusy(false);
    }
  }

  async function logout() {
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/auth/logout", { method: "POST" });
      if (!response.ok) throw new Error("logout failed");
      setCurrentUser(null);
      setPassword("");
      setMode("login");
    } catch {
      setError("تعذر تسجيل الخروج. حاول مرة تانية.");
    } finally {
      setBusy(false);
    }
  }

  const page: React.CSSProperties = {
    minHeight: "100vh", display: "grid", placeItems: "center", padding: 20,
    background: "linear-gradient(135deg, #fff8f1, #fff 55%, #fff0e4)",
    fontFamily: "Cairo, Arial, sans-serif", direction: "rtl",
  };
  const card: React.CSSProperties = {
    width: "min(100%, 440px)", background: "#fff", border: "1px solid #f0e8e0",
    borderRadius: 22, padding: "30px 25px", boxShadow: "0 18px 55px #7b431015",
  };
  const field: React.CSSProperties = {
    width: "100%", padding: "13px 14px", border: "1px solid #e9e3dd",
    borderRadius: 10, outlineColor: "#f47721", background: "#fff",
  };
  const label: React.CSSProperties = { display: "grid", gap: 7, color: "#555", fontSize: 13, fontWeight: 700, marginBottom: 14 };

  return (
    <main style={page}>
      <section style={card}>
        <a href="/" style={{ color: "#f47721", fontSize: 25, fontWeight: 900, textDecoration: "none" }}>🍊 Sanad</a>
        <p style={{ color: "#888", fontSize: 13, marginTop: 7 }}>أكلك المفضل.. لحد باب بيتك.</p>
        {checkingSession ? (
          <p style={{ color: "#888", textAlign: "center", padding: 30 }}>جاري التحقق من الحساب...</p>
        ) : currentUser ? (
          <div style={{ marginTop: 25 }}>
            <h1 style={{ fontSize: 22, color: "#252525" }}>أهلاً {currentUser.fullName} 👋</h1>
            <p style={{ color: "#777", fontSize: 13 }}>رقم الموبايل: {currentUser.phone || "لم تضف رقم موبايل بعد"}</p>
            <p style={{ color: "#777", fontSize: 12 }}>نوع الحساب: {currentUser.roles.join("، ")}</p>
            <button disabled={busy} onClick={logout} style={{ width: "100%", marginTop: 15, padding: 14, border: 0, borderRadius: 10, background: "#f47721", color: "#fff", fontWeight: 900 }}>
              {busy ? "جاري التنفيذ..." : "تسجيل الخروج"}
            </button>
          </div>
        ) : (
          <>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, margin: "24px 0" }}>
              <button type="button" onClick={() => { setMode("login"); setError(""); }} style={{ padding: 11, border: 0, borderRadius: 9, background: mode === "login" ? "#f47721" : "#fff3e8", color: mode === "login" ? "#fff" : "#a65319", fontWeight: 800 }}>تسجيل الدخول</button>
              <button type="button" onClick={() => { setMode("register"); setError(""); }} style={{ padding: 11, border: 0, borderRadius: 9, background: mode === "register" ? "#f47721" : "#fff3e8", color: mode === "register" ? "#fff" : "#a65319", fontWeight: 800 }}>حساب جديد</button>
            </div>
            <h1 style={{ fontSize: 22, margin: "0 0 18px", color: "#252525" }}>{mode === "login" ? "أهلاً بعودتك 👋" : "انضم لعيلة Sanad 🍊"}</h1>
            <form onSubmit={submit}>
              {mode === "register" && (
                <label style={label}>الاسم بالكامل
                  <input required minLength={2} maxLength={160} autoComplete="name" value={fullName} onChange={event => setFullName(event.target.value)} placeholder="اكتب اسمك" style={field} />
                </label>
              )}
              <label style={label}>رقم الموبايل المصري
                <input required inputMode="tel" autoComplete="tel" value={phone} onChange={event => setPhone(event.target.value)} placeholder="01xxxxxxxxx" style={field} />
              </label>
              {mode === "register" && (
                <label style={label}>البريد الإلكتروني (اختياري)
                  <input type="email" maxLength={255} autoComplete="email" value={email} onChange={event => setEmail(event.target.value)} placeholder="name@example.com" style={field} />
                </label>
              )}
              <label style={label}>كلمة المرور
                <input required minLength={mode === "register" ? 8 : 1} maxLength={128} type="password" autoComplete={mode === "login" ? "current-password" : "new-password"} value={password} onChange={event => setPassword(event.target.value)} placeholder={mode === "register" ? "8 أحرف على الأقل" : "اكتب كلمة المرور"} style={field} />
              </label>
              {error && <p role="alert" style={{ color: "#b42318", background: "#fff0ef", borderRadius: 9, padding: 11, fontSize: 12 }}>{error}</p>}
              <button disabled={busy} type="submit" style={{ width: "100%", marginTop: 7, padding: 14, border: 0, borderRadius: 10, background: busy ? "#e5a77b" : "#f47721", color: "#fff", fontWeight: 900, cursor: busy ? "wait" : "pointer" }}>
                {busy ? "جاري التنفيذ..." : mode === "login" ? "دخول" : "إنشاء الحساب"}
              </button>
            </form>
            <div style={{ display: "flex", alignItems: "center", gap: 12, margin: "20px 0", color: "#aaa", fontSize: 12 }}>
              <span style={{ flex: 1, height: 1, background: "#eee" }} />
              أو
              <span style={{ flex: 1, height: 1, background: "#eee" }} />
            </div>
            <a href="/api/auth/google" style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 10, width: "100%", padding: 13, border: "1px solid #e9e3dd", borderRadius: 10, background: "#fff", color: "#333", fontWeight: 800, textDecoration: "none", boxSizing: "border-box" }}>
              <span style={{ fontSize: 18, fontWeight: 900, color: "#4285F4" }}>G</span>
              المتابعة باستخدام Google
            </a>
            <p style={{ color: "#999", fontSize: 11, lineHeight: 1.8, margin: "17px 0 0" }}>
              بالتسجيل، سيتم إنشاء حساب عميل. التحقق برمز SMS واستعادة كلمة المرور سيتم تفعيلهما في مرحلة لاحقة.
            </p>
          </>
        )}
        <a href="/" style={{ display: "block", textAlign: "center", marginTop: 18, color: "#a65319", fontSize: 12, fontWeight: 700 }}>العودة للمتجر</a>
      </section>
    </main>
  );
}
