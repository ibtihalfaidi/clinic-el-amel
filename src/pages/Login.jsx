import React, { useState } from 'react';
import { auth } from '../config/firebase';
import { signInWithEmailAndPassword, sendPasswordResetEmail } from 'firebase/auth';

function Login({ onLogin }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const [showResetPassword, setShowResetPassword] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      
      // 🔐 التحقق من تأكيد البريد (اختياري - يمكن إلغاؤه للدكتورة)
      // if (!userCredential.user.emailVerified) {
      //   setError('يرجى تأكيد البريد الإلكتروني أولاً. تفقدي صندوق الوارد.');
      //   setLoading(false);
      //   return;
      // }
      
      setSuccess('تم تسجيل الدخول بنجاح!');
      if (onLogin) onLogin();
      setTimeout(() => {
        window.location.href = '/admin';
      }, 1000);
    } catch (error) {
      if (error.code === 'auth/wrong-password') {
        setError('كلمة المرور غير صحيحة');
      } else if (error.code === 'auth/user-not-found') {
        setError('لا يوجد حساب بهذا البريد');
      } else if (error.code === 'auth/too-many-requests') {
        setError('محاولات كثيرة. حاولي لاحقاً');
      } else {
        setError('حدث خطأ: ' + error.message);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    if (!email) {
      setError('يرجى إدخال البريد الإلكتروني');
      setLoading(false);
      return;
    }

    try {
      await sendPasswordResetEmail(auth, email);
      setSuccess('✅ تم إرسال رابط إعادة تعيين كلمة المرور إلى بريدك الإلكتروني!\n\nتحققي من صندوق الوارد ومجلد Spam');
      setTimeout(() => {
        setShowResetPassword(false);
        setSuccess('');
        setEmail('');
      }, 3000);
    } catch (error) {
      if (error.code === 'auth/user-not-found') {
        setError('لا يوجد حساب بهذا البريد الإلكتروني');
      } else if (error.code === 'auth/invalid-email') {
        setError('البريد الإلكتروني غير صالح');
      } else {
        setError('حدث خطأ: ' + error.message);
      }
    } finally {
      setLoading(false);
    }
  };

  const weekDays = [
    { name: 'السبت', active: true, icon: '📅' },
    { name: 'الأحد', active: true, icon: '📅' },
    { name: 'الاثنين', active: true, icon: '📅' },
    { name: 'الثلاثاء', active: true, icon: '📅' },
    { name: 'الأربعاء', active: true, icon: '📅' },
    { name: 'الخميس', active: true, icon: '📅' },
    { name: 'الجمعة', active: false, icon: '🕌' }
  ];

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden" 
         style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 50%, #f093fb 100%)', minHeight: '100vh' }}>
      
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] right-[-5%] w-[600px] h-[600px] rounded-full opacity-20" 
             style={{ background: 'linear-gradient(135deg, #fbbf24 0%, #f59e0b 100%)', filter: 'blur(100px)' }}></div>
        <div className="absolute bottom-[-10%] left-[-5%] w-[500px] h-[500px] rounded-full opacity-20" 
             style={{ background: 'linear-gradient(135deg, #34d399 0%, #10b981 100%)', filter: 'blur(100px)' }}></div>
        <div className="absolute top-[40%] left-[30%] w-[400px] h-[400px] rounded-full opacity-15" 
             style={{ background: 'linear-gradient(135deg, #60a5fa 0%, #3b82f6 100%)', filter: 'blur(80px)' }}></div>
        {[...Array(20)].map((_, i) => (
          <div key={i} className="absolute w-1 h-1 bg-white rounded-full animate-pulse"
               style={{ top: Math.random() * 100 + '%', left: Math.random() * 100 + '%', animationDelay: Math.random() * 3 + 's', opacity: 0.6 }}></div>
        ))}
      </div>

      <div className="w-full max-w-6xl relative z-10">
        <div className="grid lg:grid-cols-2 gap-8 items-center">
          
          <div className="hidden lg:block">
            <div className="text-right text-white">
              <div className="mb-8">
                <div className="w-24 h-24 mb-6 rounded-3xl flex items-center justify-center shadow-2xl mx-auto lg:mx-0 overflow-hidden" 
                     style={{ background: 'linear-gradient(135deg, #ffffff 0%, #f0f9ff 100%)', boxShadow: '0 20px 60px rgba(0, 0, 0, 0.3)' }}>
                  <img src="/logo.png" alt="شعار عيادة الأمل" className="w-20 h-20 object-contain" />
                </div>
                <h1 className="text-5xl font-black mb-3" style={{ textShadow: '0 4px 20px rgba(0,0,0,0.3)' }}>عيادة الأمل</h1>
                <p className="text-xl opacity-90 font-light">نظام إدارة العيادة المتكامل</p>
              </div>

              <div className="bg-white/10 backdrop-blur-xl rounded-3xl p-6 mb-6 border border-white/20 shadow-2xl">
                <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
                  <span className="text-2xl">📅</span> أيام العمل
                </h3>
                <div className="grid grid-cols-7 gap-2">
                  {weekDays.map((day, index) => (
                    <div key={index} 
                         className={`text-center p-3 rounded-2xl transition-all duration-300 ${day.active ? 'bg-gradient-to-br from-emerald-400 to-emerald-600 text-white shadow-lg' : 'bg-white/10 text-white/50'}`}>
                      <div className="text-2xl mb-1">{day.icon}</div>
                      <div className="text-xs font-semibold">{day.name}</div>
                      {day.active && <div className="text-[10px] mt-1 opacity-80">✓</div>}
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-white/10 backdrop-blur-xl rounded-3xl p-6 border border-white/20 shadow-2xl">
                <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
                  <span className="text-2xl">🕐</span> ساعات العمل
                </h3>
                <div className="space-y-3">
                  <div className="flex items-center justify-between p-3 bg-white/10 rounded-xl">
                    <span className="text-sm opacity-90">📍 أيام العمل</span>
                    <span className="text-sm font-bold">السبت - الخميس</span>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-white/10 rounded-xl">
                    <span className="text-sm opacity-90">🕗 ساعة البدء</span>
                    <span className="text-sm font-bold">08:00</span>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-white/10 rounded-xl">
                    <span className="text-sm opacity-90">🕔 ساعة الانتهاء</span>
                    <span className="text-sm font-bold">17:00</span>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-white/10 rounded-xl">
                    <span className="text-sm opacity-90">🕌 يوم العطلة</span>
                    <span className="text-sm font-bold">الجمعة</span>
                  </div>
                </div>
                <div className="mt-4 p-4 rounded-2xl text-center bg-gradient-to-r from-emerald-500 to-emerald-600">
                  <p className="text-sm font-bold">🟢 العيادة مفتوحة الآن</p>
                </div>
              </div>

              <div className="mt-6 bg-white/10 backdrop-blur-xl rounded-3xl p-6 border border-white/20 shadow-2xl">
                <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
                  <span className="text-2xl">📞</span> معلومات الاتصال
                </h3>
                <div className="space-y-3 text-sm">
                  <div className="flex items-center gap-3">
                    <span className="text-xl">📍</span>
                    <span className="opacity-90">برج بوعريريج، الجزائر</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-xl">📱</span>
                    <span className="opacity-90" dir="ltr">0658 87 64 35</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-xl">📧</span>
                    <span className="opacity-90" dir="ltr">pedi93@gmail.com</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="w-full max-w-md mx-auto">
            <div className="bg-white/95 backdrop-blur-2xl rounded-[40px] p-8 shadow-2xl border border-white/30"
                 style={{ boxShadow: '0 25px 80px rgba(0, 0, 0, 0.25)' }}>
              
              <div className="lg:hidden text-center mb-6">
                <div className="w-20 h-20 mx-auto mb-4 rounded-2xl flex items-center justify-center shadow-xl overflow-hidden" 
                     style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}>
                  <img src="/logo.png" alt="شعار عيادة الأمل" className="w-16 h-16 object-contain" />
                </div>
                <h1 className="text-3xl font-black mb-1" style={{ color: '#1e293b' }}>عيادة الأمل</h1>
                <p className="text-base" style={{ color: '#64748b' }}>نظام إدارة العيادة</p>
              </div>

              <div className="text-center mb-8">
                <h2 className="text-2xl font-black mb-2" style={{ color: '#1e293b' }}>
                  {showResetPassword ? 'استعادة كلمة المرور' : '🔐 تسجيل الدخول'}
                </h2>
                <p className="text-sm" style={{ color: '#64748b' }}>
                  {showResetPassword ? 'أدخلي بريدك الإلكتروني لاستعادة كلمة المرور' : 'مرحباً بكِ الدكتورة نوره في نظام إدارة العيادة'}
                </p>
              </div>

              {error && (
                <div className="p-4 rounded-2xl text-sm flex items-center gap-2 mb-4" 
                     style={{ background: 'linear-gradient(135deg, #fef2f2 0%, #fee2e2 100%)', color: '#991b1b', border: '1px solid #fecaca' }}>
                  <span className="text-lg">⚠️</span> {error}
                </div>
              )}

              {success && (
                <div className="p-4 rounded-2xl text-sm flex items-center gap-2 mb-4" 
                     style={{ background: 'linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%)', color: '#166534', border: '1px solid #bbf7d0' }}>
                  <span className="text-lg">✅</span> {success}
                </div>
              )}

              {showResetPassword ? (
                <form onSubmit={handleResetPassword} className="space-y-5">
                  <div>
                    <label className="block text-sm font-bold mb-3" style={{ color: '#475569' }}>📧 البريد الإلكتروني</label>
                    <input type="email" value={email} onChange={(e) => setEmail(e.target.value)}
                           className="w-full px-5 py-4 rounded-2xl text-slate-800 font-semibold transition-all duration-300 border-2 focus:outline-none"
                           placeholder="pedi93@gmail.com" dir="ltr"
                           style={{ background: 'linear-gradient(135deg, #f8fafc 0%, #ffffff 100%)', borderColor: '#e2e8f0', boxShadow: '0 4px 12px rgba(0, 0, 0, 0.05)' }}
                           onFocus={(e) => { e.target.style.borderColor = '#667eea'; e.target.style.boxShadow = '0 4px 20px rgba(102, 126, 234, 0.25)'; }}
                           onBlur={(e) => { e.target.style.borderColor = '#e2e8f0'; e.target.style.boxShadow = '0 4px 12px rgba(0, 0, 0, 0.05)'; }} />
                  </div>

                  <button type="submit" disabled={loading}
                          className="w-full py-5 rounded-2xl font-black text-lg transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed mt-6"
                          style={{ background: loading ? 'linear-gradient(135deg, #94a3b8 0%, #64748b 100%)' : 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)', color: 'white', boxShadow: loading ? 'none' : '0 8px 30px rgba(245, 158, 11, 0.4)' }}>
                    {loading ? 'جاري الإرسال...' : '📧 إرسال رابط الاستعادة'}
                  </button>

                  <div className="mt-6 text-center">
                    <button
                      type="button"
                      onClick={() => { setShowResetPassword(false); setError(''); setSuccess(''); }}
                      className="text-indigo-600 hover:text-indigo-800 font-bold text-sm transition"
                    >
                      ← العودة لتسجيل الدخول
                    </button>
                  </div>
                </form>
              ) : (
                <form onSubmit={handleLogin} className="space-y-5">
                  <div>
                    <label className="block text-sm font-bold mb-3" style={{ color: '#475569' }}>📧 البريد الإلكتروني</label>
                    <input type="email" value={email} onChange={(e) => setEmail(e.target.value)}
                           className="w-full px-5 py-4 rounded-2xl text-slate-800 font-semibold transition-all duration-300 border-2 focus:outline-none"
                           placeholder="pedi93@gmail.com" dir="ltr"
                           style={{ background: 'linear-gradient(135deg, #f8fafc 0%, #ffffff 100%)', borderColor: '#e2e8f0', boxShadow: '0 4px 12px rgba(0, 0, 0, 0.05)' }}
                           onFocus={(e) => { e.target.style.borderColor = '#667eea'; e.target.style.boxShadow = '0 4px 20px rgba(102, 126, 234, 0.25)'; }}
                           onBlur={(e) => { e.target.style.borderColor = '#e2e8f0'; e.target.style.boxShadow = '0 4px 12px rgba(0, 0, 0, 0.05)'; }} />
                  </div>

                  <div>
                    <label className="block text-sm font-bold mb-3" style={{ color: '#475569' }}>🔑 كلمة المرور</label>
                    <input type="password" value={password} onChange={(e) => setPassword(e.target.value)}
                           className="w-full px-5 py-4 rounded-2xl text-slate-800 font-semibold transition-all duration-300 border-2 focus:outline-none"
                           placeholder="••••••••" dir="ltr"
                           style={{ background: 'linear-gradient(135deg, #f8fafc 0%, #ffffff 100%)', borderColor: '#e2e8f0', boxShadow: '0 4px 12px rgba(0, 0, 0, 0.05)' }}
                           onFocus={(e) => { e.target.style.borderColor = '#667eea'; e.target.style.boxShadow = '0 4px 20px rgba(102, 126, 234, 0.25)'; }}
                           onBlur={(e) => { e.target.style.borderColor = '#e2e8f0'; e.target.style.boxShadow = '0 4px 12px rgba(0, 0, 0, 0.05)'; }} />
                  </div>

                  <div className="text-left">
                    <button
                      type="button"
                      onClick={() => { setShowResetPassword(true); setError(''); setSuccess(''); }}
                      className="text-xs text-indigo-600 hover:text-indigo-800 font-semibold transition"
                    >
                      🔑 نسيت كلمة المرور؟
                    </button>
                  </div>

                  <button type="submit" disabled={loading}
                          className="w-full py-5 rounded-2xl font-black text-lg transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed mt-6"
                          style={{ background: loading ? 'linear-gradient(135deg, #94a3b8 0%, #64748b 100%)' : 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', color: 'white', boxShadow: loading ? 'none' : '0 8px 30px rgba(102, 126, 234, 0.4)' }}>
                    {loading ? 'جاري تسجيل الدخول...' : '🔐 تسجيل الدخول'}
                  </button>
                </form>
              )}

              {!showResetPassword && (
                <div className="mt-6 text-center">
                  <p className="text-xs" style={{ color: '#94a3b8' }}>
                    🛡️ الدخول مخصص للأدمن فقط
                  </p>
                </div>
              )}

              <div className="mt-8 pt-6 border-t-2" style={{ borderColor: '#e2e8f0' }}>
                <p className="text-xs text-center mb-4 font-bold" style={{ color: '#94a3b8' }}>🔐 معلومات الأمان</p>
                <div className="bg-gradient-to-br from-indigo-50 to-purple-50 rounded-2xl p-5 border-2" style={{ borderColor: '#e0e7ff' }}>
                  <div className="space-y-2 text-xs" style={{ color: '#475569' }}>
                    <p>🔒 كلمات المرور مشفرة ومحمية</p>
                    <p>✉️ البريد المسجل: pedi93@gmail.com</p>
                    <p>🛡️ حماية من المحاولات المتكررة</p>
                    <p>⚡ جلسة آمنة مع تسجيل خروج تلقائي</p>
                  </div>
                </div>
              </div>

              <div className="text-center mt-6 pt-6 border-t-2" style={{ borderColor: '#e2e8f0' }}>
                <p className="text-xs" style={{ color: '#94a3b8' }}>© 2024 عيادة الأمل - جميع الحقوق محفوظة</p>
                <p className="text-[10px] mt-2" style={{ color: '#cbd5e1' }}>✨ تم التطوير بواسطة ابتهال فايدي ✨</p>
              </div>
            </div>

            <div className="lg:hidden mt-6 bg-white/20 backdrop-blur-xl rounded-3xl p-6 border border-white/30">
              <h3 className="text-sm font-bold mb-4 text-white flex items-center gap-2">
                <span>📅</span> أيام العمل
              </h3>
              <div className="grid grid-cols-7 gap-1">
                {weekDays.map((day, index) => (
                  <div key={index} className={`text-center p-2 rounded-xl text-xs ${day.active ? 'bg-emerald-500 text-white' : 'bg-white/20 text-white/50'}`}>
                    <div className="text-sm mb-0.5">{day.icon}</div>
                    <div className="font-semibold">{day.name.substring(0, 2)}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes pulse { 0%, 100% { opacity: 0.2; transform: scale(1); } 50% { opacity: 0.3; transform: scale(1.05); } }
        .animate-pulse { animation: pulse 2s ease-in-out infinite; }
      `}</style>
    </div>
  );
}

export default Login;