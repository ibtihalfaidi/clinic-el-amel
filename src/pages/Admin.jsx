import React, { useState, useEffect } from 'react';
import { db } from '../config/firebase';
import { collection, addDoc, getDocs, updateDoc, deleteDoc, doc, onSnapshot, query, orderBy, where } from 'firebase/firestore';

function Admin({ onLogout }) {
  const [clinicSettings, setClinicSettings] = useState({
    name: 'عيادة الأمل',
    doctorName: 'الدكتورة نوره بن عودية',
    phone: '0658 87 64 35',
    email: 'pedi93@gmail.com',
    address: 'برج بوعريريج، الجزائر',
    workingDays: [6, 0, 1, 2, 3, 4],
    workStartHour: '08:00',
    workEndHour: '17:00',
    weekendDay: 5
  });

  // 🔗 ربط إعدادات العيادة بـ Firebase
  useEffect(() => {
    const unsubscribe = onSnapshot(doc(db, 'clinicSettings', 'settings'), (doc) => {
      if (doc.exists()) {
        setClinicSettings(doc.data());
      }
    });
    return () => unsubscribe();
  }, []);

  const [services, setServices] = useState([]);

  // 🔗 ربط الخدمات بـ Firebase
  useEffect(() => {
    const q = query(collection(db, 'services'), orderBy('name'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const servicesData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setServices(servicesData);
    });
    return () => unsubscribe();
  }, []);

  const [appointments, setAppointments] = useState([]);

  // 🔗 ربط الحجوزات بـ Firebase
  useEffect(() => {
    const q = query(collection(db, 'appointments'), orderBy('date', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const appointmentsData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setAppointments(appointmentsData);
    });
    return () => unsubscribe();
  }, []);

  const [patients, setPatients] = useState([]);

  // 🔗 ربط المرضى بـ Firebase
  useEffect(() => {
    const q = query(collection(db, 'patients'), orderBy('name'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const patientsData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setPatients(patientsData);
    });
    return () => unsubscribe();
  }, []);

  const [showAddServiceModal, setShowAddServiceModal] = useState(false);
  const [showEditServiceModal, setShowEditServiceModal] = useState(null);
  const [newService, setNewService] = useState({ name: '', price: '', description: '' });
  const [editService, setEditService] = useState({ name: '', price: '', description: '' });

  const [activeTab, setActiveTab] = useState('dashboard');
  const [showAddModal, setShowAddModal] = useState(false);
  const [showAddPatientModal, setShowAddPatientModal] = useState(false);
  const [showPatientModal, setShowPatientModal] = useState(null);
  const [showNotesModal, setShowNotesModal] = useState(null);
  const [showSessionHistoryModal, setShowSessionHistoryModal] = useState(null);
  const [showNotifications, setShowNotifications] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [newAppointment, setNewAppointment] = useState({ name: '', phone: '', service: '', date: '', time: '' });
  const [newPatient, setNewPatient] = useState({ name: '', age: '', phone: '', condition: '', medicalHistory: '', allergies: '', diagnosis: '', treatmentPlan: '' });
  const [noteText, setNoteText] = useState('');

  // 🔗 دالة تأكيد الموعد في Firebase
  const confirmAppointment = async (id) => {
    try {
      await updateDoc(doc(db, 'appointments', id), { status: 'confirmed' });
      alert('✅ تم تأكيد الموعد');
    } catch (error) {
      console.error('Error confirming appointment:', error);
      alert('❌ حدث خطأ أثناء التأكيد');
    }
  };

  // 🔗 دالة إلغاء الموعد في Firebase
  const cancelAppointment = async (id) => {
    try {
      await updateDoc(doc(db, 'appointments', id), { status: 'cancelled' });
      alert('✅ تم إلغاء الموعد');
    } catch (error) {
      console.error('Error cancelling appointment:', error);
      alert('❌ حدث خطأ أثناء الإلغاء');
    }
  };

  // 🔗 دالة حذف مريض من Firebase
  const deletePatient = async (id) => {
    if (window.confirm('هل أنت متأكدة من حذف هذا المريض؟')) {
      try {
        await deleteDoc(doc(db, 'patients', id));
        alert('✅ تم حذف المريض');
      } catch (error) {
        console.error('Error deleting patient:', error);
        alert('❌ حدث خطأ أثناء الحذف');
      }
    }
  };
  
  // 🔗 دالة إضافة موعد لـ Firebase
  const addAppointment = async () => {
    if (!newAppointment.name || !newAppointment.phone) { alert('يرجى ملء جميع الحقول'); return; }
    
    try {
      await addDoc(collection(db, 'appointments'), {
        ...newAppointment,
        status: 'pending',
        payment: 'pending',
        notes: '',
        sessions: [],
        createdAt: new Date().toISOString()
      });
      alert('✅ تمت إضافة الموعد بنجاح');
      setNewAppointment({ name: '', phone: '', service: '', date: '', time: '' });
      setShowAddModal(false);
    } catch (error) {
      console.error('Error adding appointment:', error);
      alert('❌ حدث خطأ أثناء إضافة الموعد');
    }
  };

  // 🔗 دالة إضافة مريض لـ Firebase
  const addPatient = async () => {
    if (!newPatient.name || !newPatient.phone) { alert('يرجى ملء جميع الحقول'); return; }
    
    try {
      await addDoc(collection(db, 'patients'), {
        ...newPatient,
        age: parseInt(newPatient.age) || 0,
        sessions: 0,
        totalPaid: 0,
        createdAt: new Date().toISOString()
      });
      alert('✅ تمت إضافة المريض بنجاح');
      setNewPatient({ name: '', age: '', phone: '', condition: '', medicalHistory: '', allergies: '', diagnosis: '', treatmentPlan: '' });
      setShowAddPatientModal(false);
    } catch (error) {
      console.error('Error adding patient:', error);
      alert('❌ حدث خطأ أثناء إضافة المريض');
    }
  };

  // 🔗 دالة حفظ الملاحظات في Firebase
  const saveNotes = async (id) => {
    try {
      await updateDoc(doc(db, 'appointments', id), { notes: noteText });
      setShowNotesModal(null);
      setNoteText('');
      alert('✅ تم حفظ الملاحظات');
    } catch (error) {
      console.error('Error saving notes:', error);
      alert('❌ حدث خطأ أثناء الحفظ');
    }
  };

  // 🔗 دالة إضافة خدمة لـ Firebase
  const addService = async () => {
    if (!newService.name || !newService.price) { alert('يرجى ملء اسم الخدمة والسعر'); return; }
    
    try {
      await addDoc(collection(db, 'services'), {
        name: newService.name,
        price: parseInt(newService.price) || 0,
        description: newService.description || '',
        active: true,
        updatedAt: new Date().toISOString()
      });
      alert('✅ تمت إضافة الخدمة بنجاح');
      setNewService({ name: '', price: '', description: '' });
      setShowAddServiceModal(false);
    } catch (error) {
      console.error('Error adding service:', error);
      alert('❌ حدث خطأ أثناء إضافة الخدمة');
    }
  };

  // 🔗 دالة تحديث خدمة في Firebase
  const updateService = async () => {
    if (!editService.name || !editService.price) { alert('يرجى ملء جميع الحقول'); return; }
    
    try {
      await updateDoc(doc(db, 'services', showEditServiceModal), {
        name: editService.name,
        price: parseInt(editService.price),
        description: editService.description,
        updatedAt: new Date().toISOString()
      });
      setShowEditServiceModal(null);
      setEditService({ name: '', price: '', description: '' });
      alert('✅ تم تحديث الخدمة بنجاح');
    } catch (error) {
      console.error('Error updating service:', error);
      alert('❌ حدث خطأ أثناء التحديث');
    }
  };

  // 🔗 دالة حذف خدمة من Firebase
  const deleteService = async (id) => {
    if (window.confirm('⚠️ هل أنت متأكدة من حذف هذه الخدمة؟')) {
      try {
        await deleteDoc(doc(db, 'services', id));
        alert('✅ تم حذف الخدمة');
      } catch (error) {
        console.error('Error deleting service:', error);
        alert('❌ حدث خطأ أثناء الحذف');
      }
    }
  };

  // 🔗 دالة تفعيل/تعطيل خدمة في Firebase
  const toggleService = async (id) => {
    const service = services.find(s => s.id === id);
    if (service) {
      try {
        await updateDoc(doc(db, 'services', id), { active: !service.active });
      } catch (error) {
        console.error('Error toggling service:', error);
      }
    }
  };

  const exportToExcel = () => {
    const headers = ['المريض', 'الهاتف', 'الخدمة', 'التاريخ', 'الحالة', 'الدفع'];
    const rows = appointments.map(apt => [apt.name, apt.phone, apt.service, apt.date, apt.status, apt.payment]);
    const csv = [headers, ...rows].map(row => row.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `appointments_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
  };

  const printReport = () => { window.print(); };

  const todayDate = new Date().toISOString().split('T')[0];
  const todayAppointments = appointments.filter(a => a.date === todayDate && a.status === 'confirmed');
  const activeServices = services.filter(s => s.active);
  const dailyIncome = todayAppointments.reduce((sum, apt) => sum + (apt.payment === 'paid' ? (services.find(s => s.name === apt.service)?.price || 0) : 0), 0);
  const pendingPayments = appointments.filter(a => a.payment === 'pending' && a.status === 'confirmed').length;
  const totalSessions = patients.reduce((sum, p) => sum + (p.sessions || 0), 0);
  const monthlyIncome = patients.reduce((sum, p) => sum + (p.totalPaid || 0), 0);

  const stats = {
    totalPatients: patients.length,
    totalAppointments: appointments.length,
    todayAppointments: todayAppointments.length,
    pendingAppointments: appointments.filter(a => a.status === 'pending').length,
    dailyIncome,
    monthlyIncome,
    totalSessions,
    pendingPayments,
    totalServices: services.length,
    activeServicesCount: activeServices.length
  };

  const notifications = [
    { id: 1, type: 'warning', message: `${pendingPayments} مدفوعات معلقة`, time: 'الآن' },
    { id: 2, type: 'info', message: `${stats.todayAppointments} جلسة اليوم`, time: 'منذ ساعة' },
    { id: 3, type: 'success', message: 'تم تأكيد 3 مواعيد جديدة', time: 'منذ ساعتين' },
  ];

  const filteredAppointments = appointments.filter(apt => apt.name?.includes(searchQuery) || apt.phone?.includes(searchQuery) || apt.service?.includes(searchQuery));
  const filteredPatients = patients.filter(pat => pat.name?.includes(searchQuery) || pat.phone?.includes(searchQuery) || pat.condition?.includes(searchQuery));

  const weekDays = [
    { id: 6, name: 'السبت', icon: '📅' },
    { id: 0, name: 'الأحد', icon: '📅' },
    { id: 1, name: 'الاثنين', icon: '📅' },
    { id: 2, name: 'الثلاثاء', icon: '📅' },
    { id: 3, name: 'الأربعاء', icon: '📅' },
    { id: 4, name: 'الخميس', icon: '📅' },
    { id: 5, name: 'الجمعة', icon: '🕌' }
  ];

  const toggleWorkingDay = (dayId) => {
    if (dayId === clinicSettings.weekendDay) return;
    const newDays = clinicSettings.workingDays.includes(dayId)
      ? clinicSettings.workingDays.filter(d => d !== dayId)
      : [...clinicSettings.workingDays, dayId];
    setClinicSettings({ ...clinicSettings, workingDays: newDays });
  };

  // 🔗 دالة حفظ الإعدادات في Firebase
  const saveSettings = async () => {
    try {
      await updateDoc(doc(db, 'clinicSettings', 'settings'), {
        ...clinicSettings,
        updatedAt: new Date().toISOString()
      });
      alert('✅ تم حفظ إعدادات العيادة بنجاح');
    } catch (error) {
      // إذا لم يكن موجود، أنشئيه
      try {
        await addDoc(collection(db, 'clinicSettings'), {
          ...clinicSettings,
          id: 'settings',
          updatedAt: new Date().toISOString()
        });
        alert('✅ تم حفظ إعدادات العيادة بنجاح');
      } catch (error2) {
        console.error('Error saving settings:', error2);
        alert('❌ حدث خطأ أثناء الحفظ');
      }
    }
  };

  const tabs = [
    { id: 'dashboard', label: 'لوحة التحكم' },
    { id: 'appointments', label: 'الحجوزات' },
    { id: 'patients', label: 'المرضى' },
    { id: 'services', label: 'الخدمات' },
    { id: 'finance', label: 'المالية' },
    { id: 'settings', label: 'الإعدادات' }
  ];

  return (
    <div className="min-h-screen" dir="rtl" style={{ background: 'linear-gradient(135deg, #fefefe 0%, #f0f4f8 50%, #e8edf5 100%)' }}>
      
      {/* Header */}
      <header className="header-premium sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-xl flex items-center justify-center shadow-xl overflow-hidden" style={{ background: 'linear-gradient(135deg, #1e3a8a 0%, #1e40af 100%)', boxShadow: '0 4px 16px rgba(30, 58, 138, 0.3)' }}>
                {/* 🔍 تم تكبير الشعار من w-10 h-10 إلى w-12 h-12 */}
                <img src="/logo.png" alt="شعار عيادة الأمل" className="w-12 h-12 object-contain" />
              </div>
              <div>
                <h1 className="text-xl font-bold" style={{ color: '#0f172a' }}>{clinicSettings.name}</h1>
                <p className="text-xs" style={{ color: '#64748b' }}>نظام إدارة العيادة المتكامل</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="relative">
                <button onClick={() => setShowNotifications(!showNotifications)} className="notification-bell w-10 h-10 rounded-xl flex items-center justify-center transition" style={{ background: 'linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%)', color: '#1e3a8a', border: '1px solid #e2e8f0' }}>
                  🔔 {notifications.length > 0 && <span className="notification-badge">{notifications.length}</span>}
                </button>
                {showNotifications && (
                  <div className="absolute left-0 mt-2 w-80 premium-card p-4 animate-scaleIn" style={{ zIndex: 100, background: 'linear-gradient(180deg, #ffffff 0%, #f8fafc 100%)' }}>
                    <div className="flex items-center justify-between mb-3 pb-3" style={{ borderBottom: '1px solid #e2e8f0' }}>
                      <h3 className="font-bold text-sm" style={{ color: '#0f172a' }}>🔔 الإشعارات</h3>
                      <button onClick={() => setShowNotifications(false)} className="text-xs px-2 py-1 rounded-lg hover:bg-slate-100 transition" style={{ color: '#64748b' }}>إغلاق</button>
                    </div>
                    <div className="space-y-2">
                      {notifications.map(notif => (
                        <div key={notif.id} className="p-3 rounded-xl transition hover:scale-[1.02]" style={{ background: 'linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%)', border: '1px solid #e2e8f0' }}>
                          <p className="text-sm font-semibold" style={{ color: '#0f172a' }}>{notif.message}</p>
                          <p className="text-xs mt-1" style={{ color: '#94a3b8' }}>{notif.time}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
              <div className="hidden md:flex items-center gap-3 premium-card px-4 py-2" style={{ background: 'linear-gradient(135deg, #f8fafc 0%, #ffffff 100%)' }}>
                <div className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold text-sm shadow-md" style={{ background: 'linear-gradient(135deg, #1e3a8a 0%, #1e40af 100%)' }}>ن</div>
                <div className="text-right">
                  <p className="text-xs" style={{ color: '#64748b' }}>مرحباً</p>
                  <p className="text-sm font-semibold" style={{ color: '#0f172a' }}>{clinicSettings.doctorName}</p>
                </div>
              </div>
              <button onClick={onLogout} className="btn-premium-secondary text-sm">خروج</button>
            </div>
          </div>
        </div>
      </header>

      {/* Navigation */}
      <nav className="max-w-7xl mx-auto px-6 py-4">
        <div className="flex gap-3 overflow-x-auto">
          {tabs.map((tab) => (
            <button key={tab.id} onClick={() => setActiveTab(tab.id)} className={`tab-premium ${activeTab === tab.id ? 'active' : ''}`}>{tab.label}</button>
          ))}
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-6 pb-8">
        
        {/* Dashboard */}
        {activeTab === 'dashboard' && (
          <div className="space-y-6 animate-fadeInUp">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <StatCard value={stats.totalPatients} label="إجمالي المرضى" sublabel="مريض" color="#1e3a8a" icon="👥" />
              <StatCard value={stats.totalAppointments} label="إجمالي المواعيد" sublabel="موعد" color="#475569" icon="📅" />
              <StatCard value={stats.todayAppointments} label="جلسات اليوم" sublabel="جلسة" color="#047857" icon="✅" />
              <StatCard value={stats.activeServicesCount} label="الخدمات النشطة" sublabel="خدمة" color="#f59e0b" icon="💊" />
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <StatCard value={stats.dailyIncome.toLocaleString()} label="دخل اليوم" sublabel="دينار جزائري" color="#047857" icon="💵" />
              <StatCard value={stats.monthlyIncome.toLocaleString()} label="الدخل الشهري" sublabel="دينار جزائري" color="#0d9488" icon="📈" />
              <StatCard value={stats.totalSessions} label="إجمالي الجلسات" sublabel="جلسة" color="#6366f1" icon="🏥" />
              <StatCard value={stats.pendingPayments} label="مدفوعات معلقة" sublabel="موعد" color="#b45309" icon="⚠️" />
            </div>

            <div className="grid lg:grid-cols-2 gap-6">
              <div className="chart-container">
                <h3 className="font-bold mb-4" style={{ color: '#0f172a' }}>📊 الدخل الأسبوعي</h3>
                <div className="space-y-3">
                  {[
                    { day: 'السبت', value: 10500, percent: 70 },
                    { day: 'الأحد', value: 8500, percent: 65 },
                    { day: 'الاثنين', value: 12000, percent: 85 },
                    { day: 'الثلاثاء', value: 9500, percent: 72 },
                    { day: 'الأربعاء', value: 15000, percent: 100 },
                    { day: 'الخميس', value: 11000, percent: 78 },
                  ].map((item, idx) => (
                    <div key={idx}>
                      <div className="flex justify-between text-sm mb-1">
                        <span style={{ color: '#475569' }}>{item.day}</span>
                        <span style={{ color: '#1e3a8a', fontWeight: 600 }}>{item.value.toLocaleString()} د.ج</span>
                      </div>
                      <div className="h-3 rounded-full overflow-hidden" style={{ background: '#e2e8f0' }}>
                        <div className="h-full rounded-full transition-all duration-500" style={{ width: `${item.percent}%`, background: 'linear-gradient(90deg, #1e3a8a 0%, #3b82f6 100%)' }}></div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="chart-container">
                <h3 className="font-bold mb-4" style={{ color: '#0f172a' }}>📈 الخدمات الأكثر طلباً</h3>
                <div className="space-y-3">
                  {activeServices.slice(0, 4).map((service, idx) => {
                    const count = appointments.filter(a => a.service === service.name).length;
                    const percent = appointments.length > 0 ? Math.min((count / appointments.length) * 100, 100) : 0;
                    return (
                      <div key={service.id}>
                        <div className="flex justify-between text-sm mb-1">
                          <span style={{ color: '#475569' }}>{service.name}</span>
                          <span style={{ color: '#047857', fontWeight: 600 }}>{count} جلسة</span>
                        </div>
                        <div className="h-3 rounded-full overflow-hidden" style={{ background: '#e2e8f0' }}>
                          <div className="h-full rounded-full transition-all duration-500" style={{ width: `${percent}%`, background: 'linear-gradient(90deg, #047857 0%, #10b981 100%)' }}></div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="grid lg:grid-cols-2 gap-6">
              <div className="premium-card overflow-hidden">
                <div className="px-6 py-4 border-b" style={{ borderColor: '#e2e8f0', background: 'linear-gradient(180deg, #f8fafc 0%, #ffffff 100%)' }}>
                  <div className="flex items-center justify-between">
                    <h2 className="text-base font-bold" style={{ color: '#0f172a' }}>📅 مواعيد اليوم</h2>
                    <span className="text-xs px-3 py-1 rounded-full font-semibold" style={{ background: 'linear-gradient(135deg, #1e3a8a 0%, #1e40af 100%)', color: '#ffffff' }}>{todayDate}</span>
                  </div>
                </div>
                <div className="divide-y" style={{ borderColor: '#f1f5f9' }}>
                  {todayAppointments.length === 0 ? (
                    <div className="text-center py-10" style={{ color: '#94a3b8' }}>
                      <span className="text-3xl block mb-2">📭</span>
                      <p className="text-sm">لا توجد مواعيد اليوم</p>
                    </div>
                  ) : (
                    todayAppointments.map((apt) => (
                      <div key={apt.id} className="flex items-center justify-between p-4 hover:bg-slate-50 transition">
                        <div className="flex items-center gap-3">
                          <div className="w-11 h-11 rounded-xl flex items-center justify-center text-white font-bold text-sm shadow-md" style={{ background: 'linear-gradient(135deg, #1e3a8a 0%, #1e40af 100%)' }}>
                            {apt.name?.charAt(0) || 'م'}
                          </div>
                          <div>
                            <p className="font-semibold text-sm" style={{ color: '#0f172a' }}>{apt.name}</p>
                            <p className="text-xs" style={{ color: '#64748b' }}>{apt.service} • {apt.time}</p>
                          </div>
                        </div>
                        <span className={`badge-premium ${apt.payment === 'paid' ? 'badge-success' : 'badge-warning'}`}>
                          {apt.payment === 'paid' ? '✓ مدفوع' : '⏳ غير مدفوع'}
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </div>

              <div className="premium-card overflow-hidden">
                <div className="px-6 py-4 border-b" style={{ borderColor: '#e2e8f0', background: 'linear-gradient(180deg, #f8fafc 0%, #ffffff 100%)' }}>
                  <h2 className="text-base font-bold" style={{ color: '#0f172a' }}>👥 آخر المرضى</h2>
                </div>
                <div className="divide-y" style={{ borderColor: '#f1f5f9' }}>
                  {patients.slice(0, 3).map((patient) => (
                    <div key={patient.id} className="flex items-center justify-between p-4 hover:bg-slate-50 transition">
                      <div className="flex items-center gap-3">
                        <div className="w-11 h-11 rounded-full flex items-center justify-center text-white font-bold text-sm shadow-md" style={{ background: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)' }}>
                          {patient.name?.charAt(0) || 'م'}
                        </div>
                        <div>
                          <p className="font-semibold text-sm" style={{ color: '#0f172a' }}>{patient.name}</p>
                          <p className="text-xs" style={{ color: '#64748b' }}>{patient.condition}</p>
                        </div>
                      </div>
                      <button onClick={() => setShowPatientModal(patient)} className="text-xs font-semibold px-3 py-1.5 rounded-lg transition shadow-sm" style={{ background: 'linear-gradient(135deg, #ede9fe 0%, #e0e7ff 100%)', color: '#1e3a8a' }}>👁 عرض الملف</button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Appointments */}
        {activeTab === 'appointments' && (
          <div className="premium-card overflow-hidden animate-fadeInUp">
            <div className="px-6 py-4 border-b flex items-center justify-between flex-wrap gap-3" style={{ borderColor: '#e2e8f0', background: 'linear-gradient(180deg, #f8fafc 0%, #ffffff 100%)' }}>
              <h2 className="text-base font-bold" style={{ color: '#0f172a' }}>📅 إدارة الحجوزات</h2>
              <div className="flex gap-2 flex-wrap">
                <div className="search-box">
                  <span className="search-icon">🔍</span>
                  <input type="text" placeholder="بحث..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="input-premium" style={{ width: '200px' }} />
                </div>
                <button onClick={exportToExcel} className="btn-premium-secondary btn-premium-small">📤 تصدير</button>
                <button onClick={printReport} className="btn-premium-secondary btn-premium-small">🖨️ طباعة</button>
                <button onClick={() => setShowAddModal(true)} className="btn-premium btn-premium-small">+ إضافة موعد</button>
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full table-premium">
                <thead>
                  <tr>
                    <th className="text-right">المريض</th>
                    <th className="text-right">الهاتف</th>
                    <th className="text-right">الخدمة</th>
                    <th className="text-right">التاريخ</th>
                    <th className="text-right">الحالة</th>
                    <th className="text-right">ملاحظات</th>
                    <th className="text-right">إجراءات</th>
                  </tr>
                </thead>
                <tbody className="divide-y" style={{ borderColor: '#f1f5f9' }}>
                  {filteredAppointments.map((apt) => (
                    <tr key={apt.id}>
                      <td className="font-semibold" style={{ color: '#0f172a' }}>{apt.name}</td>
                      <td style={{ color: '#64748b' }} dir="ltr">{apt.phone}</td>
                      <td style={{ color: '#64748b' }}>{apt.service}</td>
                      <td style={{ color: '#64748b' }}>{apt.date}</td>
                      <td><StatusBadge status={apt.status} /></td>
                      <td><button onClick={() => { setShowNotesModal(apt); setNoteText(apt.notes || ''); }} className="text-xs font-semibold px-2 py-1 rounded-lg transition" style={{ color: '#1e3a8a', background: '#ede9fe' }}>{apt.notes ? '📄 عرض' : '✏️ إضافة'}</button></td>
                      <td>{apt.status === 'pending' && (<div className="flex gap-2"><button onClick={() => confirmAppointment(apt.id)} className="text-xs font-semibold px-3 py-1.5 rounded-lg transition shadow-sm" style={{ background: 'linear-gradient(135deg, #d1fae5 0%, #a7f3d0 100%)', color: '#065f46' }}>✓ تأكيد</button><button onClick={() => cancelAppointment(apt.id)} className="text-xs font-semibold px-3 py-1.5 rounded-lg transition shadow-sm" style={{ background: 'linear-gradient(135deg, #fee2e2 0%, #fecaca 100%)', color: '#991b1b' }}>✕ إلغاء</button></div>)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="px-6 py-4 border-t" style={{ borderColor: '#e2e8f0', background: 'linear-gradient(135deg, #fef3c7 0%, #fde68a 100%)' }}>
              <p className="text-sm" style={{ color: '#92400e' }}>
                🔗 <strong>ملاحظة مهمة:</strong> الحجوزات التي يضعها المرضى في موقع الحجوزات ستظهر هنا تلقائياً عبر Firebase. 
                أي تغيير في أيام العمل أو الخدمات هنا سيظهر في موقع المرضى أيضاً.
              </p>
            </div>
          </div>
        )}

        {/* Patients */}
        {activeTab === 'patients' && (
          <div className="premium-card overflow-hidden animate-fadeInUp">
            <div className="px-6 py-4 border-b flex items-center justify-between flex-wrap gap-3" style={{ borderColor: '#e2e8f0', background: 'linear-gradient(180deg, #f8fafc 0%, #ffffff 100%)' }}>
              <h2 className="text-base font-bold" style={{ color: '#0f172a' }}>👥 سجل المرضى</h2>
              <div className="flex gap-2 flex-wrap">
                <div className="search-box"><span className="search-icon">🔍</span><input type="text" placeholder="بحث..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="input-premium" style={{ width: '200px' }} /></div>
                <button onClick={exportToExcel} className="btn-premium-secondary btn-premium-small">📤 تصدير</button>
                <button onClick={printReport} className="btn-premium-secondary btn-premium-small">🖨️ طباعة</button>
                <button onClick={() => setShowAddPatientModal(true)} className="btn-premium btn-premium-small">+ إضافة مريض</button>
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full table-premium">
                <thead><tr><th className="text-right">المريض</th><th className="text-right">العمر</th><th className="text-right">الحالة</th><th className="text-right">الجلسات</th><th className="text-right">المدفوع</th><th className="text-right">إجراءات</th></tr></thead>
                <tbody className="divide-y" style={{ borderColor: '#f1f5f9' }}>
                  {filteredPatients.map((patient) => (
                    <tr key={patient.id}>
                      <td><p className="font-semibold" style={{ color: '#0f172a' }}>{patient.name}</p><p className="text-xs" style={{ color: '#64748b' }} dir="ltr">{patient.phone}</p></td>
                      <td style={{ color: '#64748b' }}>{patient.age} سنة</td>
                      <td style={{ color: '#64748b' }}>{patient.condition}</td>
                      <td className="font-semibold" style={{ color: '#6366f1' }}>{patient.sessions || 0}</td>
                      <td className="font-bold" style={{ color: '#047857' }}>{(patient.totalPaid || 0).toLocaleString()}</td>
                      <td><div className="flex gap-2"><button onClick={() => setShowPatientModal(patient)} className="text-xs font-semibold px-3 py-1.5 rounded-lg transition shadow-sm" style={{ background: 'linear-gradient(135deg, #ede9fe 0%, #e0e7ff 100%)', color: '#1e3a8a' }}>📁 الملف الطبي</button><button onClick={() => deletePatient(patient.id)} className="text-xs font-semibold px-3 py-1.5 rounded-lg transition shadow-sm" style={{ background: 'linear-gradient(135deg, #fee2e2 0%, #fecaca 100%)', color: '#991b1b' }}>🗑 حذف</button></div></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Services */}
        {activeTab === 'services' && (
          <div className="space-y-6 animate-fadeInUp">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <StatCard value={services.length} label="إجمالي الخدمات" sublabel="خدمة" color="#1e3a8a" icon="💊" />
              <StatCard value={activeServices.length} label="الخدمات النشطة" sublabel="خدمة" color="#047857" icon="✅" />
              <StatCard value={services.filter(s => !s.active).length} label="الخدمات المعطلة" sublabel="خدمة" color="#b45309" icon="⏸️" />
              <StatCard value={appointments.length} label="إجمالي الحجوزات" sublabel="حجز" color="#6366f1" icon="📅" />
            </div>
            <div className="premium-card overflow-hidden">
              <div className="px-6 py-4 border-b flex items-center justify-between" style={{ borderColor: '#e2e8f0', background: 'linear-gradient(180deg, #f8fafc 0%, #ffffff 100%)' }}>
                <h2 className="text-base font-bold" style={{ color: '#0f172a' }}>💊 إدارة الخدمات</h2>
                <button onClick={() => setShowAddServiceModal(true)} className="btn-premium btn-premium-small">+ إضافة خدمة جديدة</button>
              </div>
              <div className="divide-y" style={{ borderColor: '#f1f5f9' }}>
                {services.map((service) => (
                  <div key={service.id} className="flex items-center justify-between p-4 hover:bg-slate-50 transition">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-xl flex items-center justify-center text-white font-bold text-lg shadow-md" style={{ background: service.active ? 'linear-gradient(135deg, #047857 0%, #10b981 100%)' : 'linear-gradient(135deg, #94a3b8 0%, #64748b 100%)' }}>💊</div>
                      <div>
                        <p className="font-semibold text-base" style={{ color: '#0f172a' }}>{service.name}</p>
                        <p className="text-xs" style={{ color: '#64748b' }}>{service.description || 'لا يوجد وصف'}</p>
                        <span className="text-xs px-2 py-0.5 rounded-full" style={{ background: service.active ? '#d1fae5' : '#fee2e2', color: service.active ? '#065f46' : '#991b1b' }}>{service.active ? '✓ نشطة' : '⏸️ معطلة'}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="text-left"><p className="text-2xl font-bold" style={{ color: '#1e3a8a' }}>{service.price?.toLocaleString() || 0}</p><p className="text-xs" style={{ color: '#94a3b8' }}>دينار جزائري</p></div>
                      <div className="flex gap-2">
                        <button onClick={() => { setShowEditServiceModal(service.id); setEditService({ name: service.name, price: service.price?.toString() || '', description: service.description }); }} className="text-xs font-semibold px-3 py-1.5 rounded-lg transition" style={{ background: 'linear-gradient(135deg, #dbeafe 0%, #bfdbfe 100%)', color: '#1e40af' }}>✏️ تعديل</button>
                        <button onClick={() => toggleService(service.id)} className="text-xs font-semibold px-3 py-1.5 rounded-lg transition" style={{ background: service.active ? 'linear-gradient(135deg, #fef3c7 0%, #fde68a 100%)' : 'linear-gradient(135deg, #d1fae5 0%, #a7f3d0 100%)', color: service.active ? '#92400e' : '#065f46' }}>{service.active ? '⏸️ تعطيل' : '▶️ تفعيل'}</button>
                        <button onClick={() => deleteService(service.id)} className="text-xs font-semibold px-3 py-1.5 rounded-lg transition" style={{ background: 'linear-gradient(135deg, #fee2e2 0%, #fecaca 100%)', color: '#991b1b' }}>🗑 حذف</button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Finance */}
        {activeTab === 'finance' && (
          <div className="space-y-6 animate-fadeInUp">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <StatCard value={stats.dailyIncome.toLocaleString()} label="دخل اليوم" sublabel="دينار جزائري" color="#047857" icon="💵" />
              <StatCard value={stats.monthlyIncome.toLocaleString()} label="الدخل الشهري" sublabel="دينار جزائري" color="#0d9488" icon="📈" />
              <StatCard value={stats.pendingPayments} label="مدفوعات معلقة" sublabel="موعد" color="#b45309" icon="⚠️" />
              <StatCard value={stats.totalSessions} label="إجمالي الجلسات" sublabel="جلسة" color="#6366f1" icon="🏥" />
            </div>
            <div className="premium-card overflow-hidden">
              <div className="px-6 py-4 border-b" style={{ borderColor: '#e2e8f0', background: 'linear-gradient(180deg, #f8fafc 0%, #ffffff 100%)' }}>
                <h2 className="text-base font-bold" style={{ color: '#0f172a' }}>💰 أسعار الخدمات الحالية</h2>
              </div>
              <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4 p-6">
                {activeServices.map((service) => (
                  <div key={service.id} className="premium-card p-5 card-hover" style={{ background: 'linear-gradient(135deg, #ffffff 0%, #f8fafc 100%)' }}>
                    <p className="text-sm mb-3 font-semibold" style={{ color: '#475569' }}>{service.name}</p>
                    <p className="text-2xl font-bold" style={{ color: '#1e3a8a' }}>{service.price?.toLocaleString() || 0}</p>
                    <p className="text-xs mt-1" style={{ color: '#94a3b8' }}>دينار جزائري</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Settings */}
        {activeTab === 'settings' && (
          <div className="space-y-6 animate-fadeInUp">
            <div className="premium-card overflow-hidden">
              <div className="px-6 py-4 border-b" style={{ borderColor: '#e2e8f0', background: 'linear-gradient(180deg, #f8fafc 0%, #ffffff 100%)' }}>
                <h2 className="text-base font-bold" style={{ color: '#0f172a' }}>🏥 معلومات العيادة</h2>
              </div>
              <div className="p-6 space-y-4">
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold mb-2" style={{ color: '#475569' }}>اسم العيادة</label>
                    <input type="text" value={clinicSettings.name} onChange={(e) => setClinicSettings({...clinicSettings, name: e.target.value})} className="input-premium w-full" />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold mb-2" style={{ color: '#475569' }}>الطبيبة المسؤولة</label>
                    <input type="text" value={clinicSettings.doctorName} onChange={(e) => setClinicSettings({...clinicSettings, doctorName: e.target.value})} className="input-premium w-full" />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold mb-2" style={{ color: '#475569' }}>الهاتف</label>
                    <input type="tel" value={clinicSettings.phone} onChange={(e) => setClinicSettings({...clinicSettings, phone: e.target.value})} className="input-premium w-full" dir="ltr" />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold mb-2" style={{ color: '#475569' }}>البريد الإلكتروني</label>
                    <input type="email" value={clinicSettings.email} onChange={(e) => setClinicSettings({...clinicSettings, email: e.target.value})} className="input-premium w-full" dir="ltr" />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-sm font-semibold mb-2" style={{ color: '#475569' }}>العنوان</label>
                    <input type="text" value={clinicSettings.address} onChange={(e) => setClinicSettings({...clinicSettings, address: e.target.value})} className="input-premium w-full" />
                  </div>
                </div>
                <button onClick={saveSettings} className="btn-premium">💾 حفظ المعلومات</button>
              </div>
            </div>

            <div className="premium-card overflow-hidden">
              <div className="px-6 py-4 border-b" style={{ borderColor: '#e2e8f0', background: 'linear-gradient(180deg, #f8fafc 0%, #ffffff 100%)' }}>
                <h2 className="text-base font-bold" style={{ color: '#0f172a' }}>📅 أيام العمل</h2>
              </div>
              <div className="p-6">
                <p className="text-sm mb-4" style={{ color: '#64748b' }}>اختاري أيام العمل (الأيام النشطة ستظهر في الموقع)</p>
                <div className="grid grid-cols-7 gap-3">
                  {weekDays.map((day) => (
                    <button key={day.id} onClick={() => toggleWorkingDay(day.id)} disabled={day.id === clinicSettings.weekendDay}
                      className={`p-4 rounded-2xl transition-all duration-300 ${clinicSettings.workingDays.includes(day.id) ? 'bg-gradient-to-br from-emerald-400 to-emerald-600 text-white shadow-lg scale-105' : day.id === clinicSettings.weekendDay ? 'bg-slate-200 text-slate-400 cursor-not-allowed' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}>
                      <div className="text-2xl mb-1">{day.icon}</div>
                      <div className="text-xs font-semibold">{day.name}</div>
                      {clinicSettings.workingDays.includes(day.id) && <div className="text-[10px] mt-1">✓</div>}
                      {day.id === clinicSettings.weekendDay && <div className="text-[10px] mt-1">عطلة</div>}
                    </button>
                  ))}
                </div>
                <div className="mt-4 p-4 rounded-xl" style={{ background: 'linear-gradient(135deg, #fef3c7 0%, #fde68a 100%)', border: '1px solid #fcd34d' }}>
                  <p className="text-sm" style={{ color: '#92400e' }}>
                    📌 <strong>ملاحظة مهمة:</strong> أيام العمل المحددة هنا ستظهر في موقع حجوزات المرضى عبر Firebase.
                  </p>
                </div>
                <button onClick={saveSettings} className="btn-premium mt-4">💾 حفظ أيام العمل</button>
              </div>
            </div>

            <div className="premium-card overflow-hidden">
              <div className="px-6 py-4 border-b" style={{ borderColor: '#e2e8f0', background: 'linear-gradient(180deg, #f8fafc 0%, #ffffff 100%)' }}>
                <h2 className="text-base font-bold" style={{ color: '#0f172a' }}>🕐 ساعات العمل</h2>
              </div>
              <div className="p-6 space-y-4">
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold mb-2" style={{ color: '#475569' }}>⏰ ساعة البدء</label>
                    <input type="time" value={clinicSettings.workStartHour} onChange={(e) => setClinicSettings({...clinicSettings, workStartHour: e.target.value})} className="input-premium w-full" dir="ltr" />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold mb-2" style={{ color: '#475569' }}>⏰ ساعة الانتهاء</label>
                    <input type="time" value={clinicSettings.workEndHour} onChange={(e) => setClinicSettings({...clinicSettings, workEndHour: e.target.value})} className="input-premium w-full" dir="ltr" />
                  </div>
                </div>
                <div className="p-4 rounded-xl" style={{ background: 'linear-gradient(135deg, #f0f9ff 0%, #e0f2fe 100%)', border: '1px solid #bae6fd' }}>
                  <p className="text-sm" style={{ color: '#0369a1' }}>
                    📌 ساعات العمل الحالية: <strong>{clinicSettings.workStartHour}</strong> - <strong>{clinicSettings.workEndHour}</strong>
                  </p>
                </div>
                <button onClick={saveSettings} className="btn-premium">💾 حفظ ساعات العمل</button>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Modals - نفس المودالات السابقة مع تحديثات بسيطة */}
      {/* ... (نفس كود المودالات من الملف الأصلي) ... */}

      {/* Add Service Modal */}
      {showAddServiceModal && (
        <div className="modal-overlay">
          <div className="modal-content w-full max-w-md p-0 overflow-hidden" style={{ background: 'linear-gradient(180deg, #ffffff 0%, #f8fafc 100%)' }}>
            <div className="px-6 py-4" style={{ background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)' }}>
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-bold text-white">💊 إضافة خدمة جديدة</h3>
                <button onClick={() => setShowAddServiceModal(false)} className="w-8 h-8 rounded-lg flex items-center justify-center transition hover:bg-white/20 text-white">×</button>
              </div>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-semibold mb-2" style={{ color: '#475569' }}>📝 اسم الخدمة</label>
                <input type="text" value={newService.name} onChange={(e) => setNewService({...newService, name: e.target.value})} className="input-premium w-full" placeholder="مثال: علاج طبيعي" />
              </div>
              <div>
                <label className="block text-sm font-semibold mb-2" style={{ color: '#475569' }}>💰 السعر (دينار جزائري)</label>
                <input type="number" value={newService.price} onChange={(e) => setNewService({...newService, price: e.target.value})} className="input-premium w-full" placeholder="1500" dir="ltr" />
              </div>
              <div>
                <label className="block text-sm font-semibold mb-2" style={{ color: '#475569' }}>📋 وصف الخدمة (اختياري)</label>
                <textarea value={newService.description} onChange={(e) => setNewService({...newService, description: e.target.value})} className="input-premium w-full h-20 resize-none" placeholder="وصف مختصر للخدمة..." />
              </div>
            </div>
            <div className="px-6 py-4 border-t flex gap-3" style={{ borderColor: '#e2e8f0', background: 'linear-gradient(180deg, #f8fafc 0%, #f1f5f9 100%)' }}>
              <button onClick={addService} className="btn-premium flex-1" style={{ background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)' }}>✓ إضافة الخدمة</button>
              <button onClick={() => setShowAddServiceModal(false)} className="btn-premium-secondary flex-1">إلغاء</button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Service Modal */}
      {showEditServiceModal && (
        <div className="modal-overlay">
          <div className="modal-content w-full max-w-md p-0 overflow-hidden" style={{ background: 'linear-gradient(180deg, #ffffff 0%, #f8fafc 100%)' }}>
            <div className="px-6 py-4" style={{ background: 'linear-gradient(135deg, #f59e0b 0%, #fbbf24 100%)' }}>
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-bold text-white">✏️ تعديل الخدمة</h3>
                <button onClick={() => { setShowEditServiceModal(null); setEditService({ name: '', price: '', description: '' }); }} className="w-8 h-8 rounded-lg flex items-center justify-center transition hover:bg-white/20 text-white">×</button>
              </div>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-semibold mb-2" style={{ color: '#475569' }}>📝 اسم الخدمة</label>
                <input type="text" value={editService.name} onChange={(e) => setEditService({...editService, name: e.target.value})} className="input-premium w-full" />
              </div>
              <div>
                <label className="block text-sm font-semibold mb-2" style={{ color: '#475569' }}>💰 السعر (دينار جزائري)</label>
                <input type="number" value={editService.price} onChange={(e) => setEditService({...editService, price: e.target.value})} className="input-premium w-full" dir="ltr" />
              </div>
              <div>
                <label className="block text-sm font-semibold mb-2" style={{ color: '#475569' }}>📋 وصف الخدمة</label>
                <textarea value={editService.description} onChange={(e) => setEditService({...editService, description: e.target.value})} className="input-premium w-full h-20 resize-none" />
              </div>
            </div>
            <div className="px-6 py-4 border-t flex gap-3" style={{ borderColor: '#e2e8f0', background: 'linear-gradient(180deg, #f8fafc 0%, #f1f5f9 100%)' }}>
              <button onClick={updateService} className="btn-premium flex-1" style={{ background: 'linear-gradient(135deg, #f59e0b 0%, #fbbf24 100%)' }}>✓ حفظ التعديلات</button>
              <button onClick={() => { setShowEditServiceModal(null); setEditService({ name: '', price: '', description: '' }); }} className="btn-premium-secondary flex-1">إلغاء</button>
            </div>
          </div>
        </div>
      )}

      {/* Add Appointment Modal */}
      {showAddModal && (
        <div className="modal-overlay">
          <div className="modal-content w-full max-w-md p-0 overflow-hidden" style={{ background: 'linear-gradient(180deg, #ffffff 0%, #f8fafc 100%)' }}>
            <div className="px-6 py-4" style={{ background: 'linear-gradient(135deg, #1e3a8a 0%, #1e40af 100%)' }}>
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-bold text-white">➕ إضافة موعد جديد</h3>
                <button onClick={() => setShowAddModal(false)} className="w-8 h-8 rounded-lg flex items-center justify-center transition hover:bg-white/20 text-white">×</button>
              </div>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-semibold mb-2" style={{ color: '#475569' }}>👤 اسم المريض</label>
                <input type="text" value={newAppointment.name} onChange={(e) => setNewAppointment({...newAppointment, name: e.target.value})} className="input-premium w-full" placeholder="أحمد محمد" />
              </div>
              <div>
                <label className="block text-sm font-semibold mb-2" style={{ color: '#475569' }}>📱 رقم الهاتف</label>
                <input type="tel" value={newAppointment.phone} onChange={(e) => setNewAppointment({...newAppointment, phone: e.target.value})} className="input-premium w-full" placeholder="0555123456" dir="ltr" />
              </div>
              <div>
                <label className="block text-sm font-semibold mb-2" style={{ color: '#475569' }}>💊 الخدمة</label>
                <select value={newAppointment.service} onChange={(e) => setNewAppointment({...newAppointment, service: e.target.value})} className="input-premium w-full">
                  <option value="">اختر الخدمة</option>
                  {activeServices.map(s => <option key={s.id} value={s.name}>{s.name} - {s.price?.toLocaleString() || 0} د.ج</option>)}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold mb-2" style={{ color: '#475569' }}>📅 التاريخ</label>
                  <input type="date" value={newAppointment.date} onChange={(e) => setNewAppointment({...newAppointment, date: e.target.value})} className="input-premium w-full" />
                </div>
                <div>
                  <label className="block text-sm font-semibold mb-2" style={{ color: '#475569' }}>🕐 الوقت</label>
                  <input type="time" value={newAppointment.time} onChange={(e) => setNewAppointment({...newAppointment, time: e.target.value})} className="input-premium w-full" />
                </div>
              </div>
            </div>
            <div className="px-6 py-4 border-t flex gap-3" style={{ borderColor: '#e2e8f0', background: 'linear-gradient(180deg, #f8fafc 0%, #f1f5f9 100%)' }}>
              <button onClick={addAppointment} className="btn-premium flex-1">✓ إضافة الموعد</button>
              <button onClick={() => setShowAddModal(false)} className="btn-premium-secondary flex-1">إلغاء</button>
            </div>
          </div>
        </div>
      )}

      {/* Add Patient Modal */}
      {showAddPatientModal && (
        <div className="modal-overlay">
          <div className="modal-content w-full max-w-lg p-0 overflow-hidden" style={{ background: 'linear-gradient(180deg, #ffffff 0%, #f8fafc 100%)' }}>
            <div className="px-6 py-4" style={{ background: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)' }}>
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-bold text-white">👥 إضافة مريض جديد</h3>
                <button onClick={() => setShowAddPatientModal(false)} className="w-8 h-8 rounded-lg flex items-center justify-center transition hover:bg-white/20 text-white">×</button>
              </div>
            </div>
            <div className="p-6 space-y-4 max-h-[60vh] overflow-y-auto">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold mb-2" style={{ color: '#475569' }}>👤 اسم المريض</label>
                  <input type="text" value={newPatient.name} onChange={(e) => setNewPatient({...newPatient, name: e.target.value})} className="input-premium w-full" placeholder="أحمد محمد" />
                </div>
                <div>
                  <label className="block text-sm font-semibold mb-2" style={{ color: '#475569' }}>🎂 العمر</label>
                  <input type="number" value={newPatient.age} onChange={(e) => setNewPatient({...newPatient, age: e.target.value})} className="input-premium w-full" placeholder="35" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-semibold mb-2" style={{ color: '#475569' }}>📱 رقم الهاتف</label>
                <input type="tel" value={newPatient.phone} onChange={(e) => setNewPatient({...newPatient, phone: e.target.value})} className="input-premium w-full" placeholder="0555123456" dir="ltr" />
              </div>
              <div>
                <label className="block text-sm font-semibold mb-2" style={{ color: '#475569' }}>🏥 الحالة المرضية</label>
                <input type="text" value={newPatient.condition} onChange={(e) => setNewPatient({...newPatient, condition: e.target.value})} className="input-premium w-full" placeholder="ألم الظهر" />
              </div>
              <div>
                <label className="block text-sm font-semibold mb-2" style={{ color: '#475569' }}>📋 التاريخ الطبي</label>
                <textarea value={newPatient.medicalHistory} onChange={(e) => setNewPatient({...newPatient, medicalHistory: e.target.value})} className="input-premium w-full h-20 resize-none" placeholder="سكري، ضغط، إلخ..." />
              </div>
              <div>
                <label className="block text-sm font-semibold mb-2" style={{ color: '#475569' }}>⚠️ الحساسية</label>
                <input type="text" value={newPatient.allergies} onChange={(e) => setNewPatient({...newPatient, allergies: e.target.value})} className="input-premium w-full" placeholder="لا يوجد أو اذكر الحساسية" />
              </div>
              <div>
                <label className="block text-sm font-semibold mb-2" style={{ color: '#475569' }}>🔬 التشخيص</label>
                <input type="text" value={newPatient.diagnosis} onChange={(e) => setNewPatient({...newPatient, diagnosis: e.target.value})} className="input-premium w-full" placeholder="التشخيص الطبي" />
              </div>
              <div>
                <label className="block text-sm font-semibold mb-2" style={{ color: '#475569' }}>💊 خطة العلاج</label>
                <textarea value={newPatient.treatmentPlan} onChange={(e) => setNewPatient({...newPatient, treatmentPlan: e.target.value})} className="input-premium w-full h-20 resize-none" placeholder="خطة العلاج المقترحة" />
              </div>
            </div>
            <div className="px-6 py-4 border-t flex gap-3" style={{ borderColor: '#e2e8f0', background: 'linear-gradient(180deg, #f8fafc 0%, #f1f5f9 100%)' }}>
              <button onClick={addPatient} className="btn-premium flex-1" style={{ background: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)' }}>✓ إضافة المريض</button>
              <button onClick={() => setShowAddPatientModal(false)} className="btn-premium-secondary flex-1">إلغاء</button>
            </div>
          </div>
        </div>
      )}

      {/* Patient File Modal */}
      {showPatientModal && (
        <div className="modal-overlay">
          <div className="modal-content w-full max-w-lg p-0 overflow-hidden" style={{ background: 'linear-gradient(180deg, #ffffff 0%, #f8fafc 100%)' }}>
            <div className="px-6 py-4" style={{ background: 'linear-gradient(135deg, #047857 0%, #059669 100%)' }}>
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-bold text-white">📁 الملف الطبي</h3>
                <button onClick={() => setShowPatientModal(null)} className="w-8 h-8 rounded-lg flex items-center justify-center transition hover:bg-white/20 text-white">×</button>
              </div>
            </div>
            <div className="p-6 space-y-4 max-h-[60vh] overflow-y-auto">
              <div className="grid grid-cols-2 gap-4">
                <InfoField label="👤 الاسم" value={showPatientModal?.name} />
                <InfoField label="🎂 العمر" value={`${showPatientModal?.age || 0} سنة`} />
                <InfoField label="📱 الهاتف" value={showPatientModal?.phone} />
                <InfoField label="🏥 الحالة" value={showPatientModal?.condition} />
              </div>
              <div className="divider-premium"></div>
              <InfoField label="📋 التاريخ الطبي" value={showPatientModal?.medicalHistory} />
              <InfoField label="⚠️ الحساسية" value={showPatientModal?.allergies} />
              <InfoField label="🔬 التشخيص" value={showPatientModal?.diagnosis} />
              <InfoField label="💊 خطة العلاج" value={showPatientModal?.treatmentPlan} />
              <div className="divider-premium"></div>
              <div className="grid grid-cols-2 gap-4">
                <div className="text-center p-4 rounded-xl shadow-sm" style={{ background: 'linear-gradient(135deg, #ede9fe 0%, #e0e7ff 100%)', border: '1px solid #c7d2fe' }}>
                  <p className="text-xs mb-1" style={{ color: '#64748b' }}>📋 إجمالي الجلسات</p>
                  <p className="text-2xl font-bold" style={{ color: '#1e3a8a' }}>{showPatientModal?.sessions || 0}</p>
                </div>
                <div className="text-center p-4 rounded-xl shadow-sm" style={{ background: 'linear-gradient(135deg, #d1fae5 0%, #a7f3d0 100%)', border: '1px solid #6ee7b7' }}>
                  <p className="text-xs mb-1" style={{ color: '#64748b' }}>💰 إجمالي المدفوع</p>
                  <p className="text-2xl font-bold" style={{ color: '#047857' }}>{(showPatientModal?.totalPaid || 0).toLocaleString()} د.ج</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Notes Modal */}
      {showNotesModal && (
        <div className="modal-overlay">
          <div className="modal-content w-full max-w-md p-0 overflow-hidden" style={{ background: 'linear-gradient(180deg, #ffffff 0%, #f8fafc 100%)' }}>
            <div className="px-6 py-4" style={{ background: 'linear-gradient(135deg, #f59e0b 0%, #fbbf24 100%)' }}>
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-bold text-white">📝 ملاحظات الجلسة</h3>
                <button onClick={() => setShowNotesModal(null)} className="w-8 h-8 rounded-lg flex items-center justify-center transition hover:bg-white/20 text-white">×</button>
              </div>
              <p className="text-sm mt-2 text-white/90">{showNotesModal?.name}</p>
            </div>
            <div className="p-6">
              <textarea value={noteText} onChange={(e) => setNoteText(e.target.value)} placeholder="اكتب ملاحظات الجلسة هنا..." className="input-premium w-full h-32 resize-none" />
            </div>
            <div className="px-6 py-4 border-t flex gap-3" style={{ borderColor: '#e2e8f0', background: 'linear-gradient(180deg, #f8fafc 0%, #f1f5f9 100%)' }}>
              <button onClick={() => saveNotes(showNotesModal?.id)} className="btn-premium flex-1" style={{ background: 'linear-gradient(135deg, #f59e0b 0%, #fbbf24 100%)' }}>💾 حفظ الملاحظات</button>
              <button onClick={() => setShowNotesModal(null)} className="btn-premium-secondary flex-1">إلغاء</button>
            </div>
          </div>
        </div>
      )}

      {/* Session History Modal */}
      {showSessionHistoryModal && (
        <div className="modal-overlay">
          <div className="modal-content w-full max-w-md p-0 overflow-hidden" style={{ background: 'linear-gradient(180deg, #ffffff 0%, #f8fafc 100%)' }}>
            <div className="px-6 py-4" style={{ background: 'linear-gradient(135deg, #8b5cf6 0%, #a78bfa 100%)' }}>
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-bold text-white">📋 سجل الجلسات</h3>
                <button onClick={() => setShowSessionHistoryModal(null)} className="w-8 h-8 rounded-lg flex items-center justify-center transition hover:bg-white/20 text-white">×</button>
              </div>
              <p className="text-sm mt-2 text-white/90">{showSessionHistoryModal?.name}</p>
            </div>
            <div className="p-6 max-h-[50vh] overflow-y-auto">
              <div className="space-y-2">
                {(showSessionHistoryModal?.sessions || []).length === 0 ? (
                  <div className="text-center py-8" style={{ color: '#94a3b8' }}>
                    <span className="text-4xl block mb-2">📭</span>
                    <p>لا توجد جلسات مسجلة</p>
                  </div>
                ) : (
                  (showSessionHistoryModal?.sessions || []).map((session, idx) => (
                    <div key={idx} className="p-4 rounded-xl transition hover:scale-[1.02]" style={{ background: 'linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%)', border: '1px solid #e2e8f0' }}>
                      <div className="flex items-center justify-between mb-2">
                        <p className="text-sm font-bold" style={{ color: '#1e3a8a' }}>جلسة {idx + 1}</p>
                        <span className="text-xs px-2 py-1 rounded-full" style={{ background: '#e0e7ff', color: '#1e3a8a' }}>{session.date}</span>
                      </div>
                      <p className="text-sm" style={{ color: '#64748b' }}>{session.notes}</p>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// Stat Card Component
function StatCard({ value, label, sublabel, color, icon }) {
  return (
    <div className="stat-card">
      <div className="flex items-center justify-between mb-3">
        <span className="text-2xl">{icon}</span>
      </div>
      <div className="text-2xl font-bold mb-1" style={{ color }}>{value}</div>
      <div className="text-sm font-semibold" style={{ color: '#475569' }}>{label}</div>
      <div className="text-xs" style={{ color: '#94a3b8' }}>{sublabel}</div>
    </div>
  );
}

// Status Badge Component
function StatusBadge({ status }) {
  const config = { pending: { class: 'badge-warning', label: '⏳ انتظار' }, confirmed: { class: 'badge-success', label: '✓ مؤكد' }, cancelled: { class: 'badge-danger', label: '✕ ملغى' } };
  const { class: className, label } = config[status] || config.pending;
  return <span className={`badge-premium ${className}`}>{label}</span>;
}

// Info Field Component
function InfoField({ label, value }) {
  return (
    <div>
      <p className="text-xs font-semibold mb-2" style={{ color: '#64748b' }}>{label}</p>
      <p className="text-sm p-3 rounded-lg font-medium" style={{ background: 'linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%)', color: '#0f172a', border: '1px solid #e2e8f0' }}>{value || '-'}</p>
    </div>
  );
}

export default Admin;