import { useEffect, useMemo, useState } from 'react'
import { ChartBar, Gear, Globe, House, List, MagnifyingGlass, Package, Plus, ShoppingCart, Trash, Users, X } from '@phosphor-icons/react'
import { dicts, getText, loadLang, saveLang, type Lang } from './i18n'

type View = 'dashboard' | 'users' | 'orders' | 'products' | 'settings'
type User = { id: number; name: string; email: string; role: string; status: 'active' | 'invited' | 'suspended'; joined: string }
type Order = { id: string; customer: string; date: string; total: number; status: 'pending' | 'completed' | 'cancelled' | 'refunded' }
type Product = { id: number; nameEn: string; nameAr: string; categoryEn: string; categoryAr: string; price: number; stock: number }

const SEED_USERS: User[] = [
  { id: 1, name: 'Layla Hassan', email: 'layla@example.com', role: 'Admin', status: 'active', joined: '2026-09-03' },
  { id: 2, name: 'Omar Farouk', email: 'omar@example.com', role: 'Editor', status: 'active', joined: '2026-08-21' },
  { id: 3, name: 'Sara Nasser', email: 'sara@example.com', role: 'Editor', status: 'active', joined: '2026-10-11' },
  { id: 4, name: 'Karim Adel', email: 'karim@example.com', role: 'Support', status: 'active', joined: '2026-07-14' },
  { id: 5, name: 'Mona Said', email: 'mona@example.com', role: 'Viewer', status: 'invited', joined: '2026-11-02' },
  { id: 6, name: 'Youssef Ali', email: 'youssef@example.com', role: 'Viewer', status: 'suspended', joined: '2026-06-27' },
  { id: 7, name: 'Nour Khaled', email: 'nour@example.com', role: 'Editor', status: 'active', joined: '2026-10-28' },
  { id: 8, name: 'Hana Mahmoud', email: 'hana@example.com', role: 'Support', status: 'invited', joined: '2026-11-19' },
]
const ORDERS: Order[] = [
  { id: 'ORD-1042', customer: 'Layla Hassan', date: '2026-11-24', total: 84.37, status: 'completed' },
  { id: 'ORD-1041', customer: 'Omar Farouk', date: '2026-11-24', total: 129.91, status: 'pending' },
  { id: 'ORD-1040', customer: 'Sara Nasser', date: '2026-11-23', total: 47.63, status: 'completed' },
  { id: 'ORD-1039', customer: 'Karim Adel', date: '2026-11-22', total: 212.48, status: 'refunded' },
  { id: 'ORD-1038', customer: 'Mona Said', date: '2026-11-22', total: 63.29, status: 'completed' },
  { id: 'ORD-1037', customer: 'Youssef Ali', date: '2026-11-21', total: 98.14, status: 'cancelled' },
  { id: 'ORD-1036', customer: 'Nour Khaled', date: '2026-11-21', total: 151.72, status: 'pending' },
  { id: 'ORD-1035', customer: 'Hana Mahmoud', date: '2026-11-20', total: 39.86, status: 'completed' },
]
const PRODUCTS: Product[] = [
  { id: 1, nameEn: 'Ceramic pour over set', nameAr: 'طقم تقطير سيراميك', categoryEn: 'Kitchen', categoryAr: 'مطبخ', price: 42.73, stock: 18 },
  { id: 2, nameEn: 'Linen throw blanket', nameAr: 'بطانية كتان', categoryEn: 'Home', categoryAr: 'منزل', price: 67.49, stock: 7 },
  { id: 3, nameEn: 'Leather desk mat', nameAr: 'حصيرة مكتب جلد', categoryEn: 'Office', categoryAr: 'مكتب', price: 38.91, stock: 24 },
  { id: 4, nameEn: 'Brass desk lamp', nameAr: 'مصباح مكتب نحاسي', categoryEn: 'Home', categoryAr: 'منزل', price: 89.17, stock: 5 },
  { id: 5, nameEn: 'Wool scarf', nameAr: 'وشاح صوف', categoryEn: 'Apparel', categoryAr: 'ملابس', price: 29.63, stock: 31 },
  { id: 6, nameEn: 'Glass water carafe', nameAr: 'إبريق ماء زجاجي', categoryEn: 'Kitchen', categoryAr: 'مطبخ', price: 24.58, stock: 12 },
]
const WEEK = [42, 57, 49, 71, 66, 88, 79]
const WEEK_DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
const WEEK_DAYS_AR = ['اثنين', 'ثلاثاء', 'أربعاء', 'خميس', 'جمعة', 'سبت', 'أحد']

export default function App() {
  const [lang, setLang] = useState<Lang>(() => loadLang('071-lang'))
  const dict = dicts[lang]
  const t = (k: string) => getText(dict, k)
  const [view, setView] = useState<View>('dashboard')
  const [menuOpen, setMenuOpen] = useState(false)
  const [users, setUsers] = useState<User[]>(() => {
    try { const s = localStorage.getItem('071-users'); return s ? JSON.parse(s) as User[] : SEED_USERS } catch { return SEED_USERS }
  })
  const [q, setQ] = useState('')
  const [role, setRole] = useState('all')
  const [sortAsc, setSortAsc] = useState(true)
  const [addOpen, setAddOpen] = useState(false)
  const [newName, setNewName] = useState('')
  const [newEmail, setNewEmail] = useState('')
  const [newRole, setNewRole] = useState('Viewer')
  const [addErrors, setAddErrors] = useState<string[]>([])
  const [addMsg, setAddMsg] = useState('')
  const [orderStatus, setOrderStatus] = useState('all')
  const [orderQ, setOrderQ] = useState('')
  const [prodCat, setProdCat] = useState('all')
  const [prodQ, setProdQ] = useState('')
  const [siteName, setSiteName] = useState(() => { try { return localStorage.getItem('071-site-name') ?? 'Northwind' } catch { return 'Northwind' } })
  const [emailReports, setEmailReports] = useState(() => { try { return localStorage.getItem('071-email-reports') === '1' } catch { return false } })
  const [maintenance, setMaintenance] = useState(false)
  const [settingsMsg, setSettingsMsg] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => { saveLang('071-lang', lang); document.documentElement.lang = lang; document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr' }, [lang])
  useEffect(() => { try { localStorage.setItem('071-users', JSON.stringify(users)) } catch { /* ignore */ } }, [users])
  useEffect(() => { const id = setTimeout(() => setLoading(false), 500); return () => clearTimeout(id) }, [])

  const filteredUsers = useMemo(() => {
    const list = users.filter(u => (role === 'all' || u.role === role) && (!q.trim() || u.name.toLowerCase().includes(q.toLowerCase()) || u.email.toLowerCase().includes(q.toLowerCase())))
    return [...list].sort((a, b) => sortAsc ? a.name.localeCompare(b.name) : b.name.localeCompare(a.name))
  }, [users, q, role, sortAsc])
  const filteredOrders = ORDERS.filter(o => (orderStatus === 'all' || o.status === orderStatus) && (!orderQ.trim() || o.id.toLowerCase().includes(orderQ.toLowerCase()) || o.customer.toLowerCase().includes(orderQ.toLowerCase())))
  const filteredProducts = PRODUCTS.filter(p => (prodCat === 'all' || p.categoryEn === prodCat) && (!prodQ.trim() || p.nameEn.toLowerCase().includes(prodQ.toLowerCase())))
  const categories = [...new Set(PRODUCTS.map(p => p.categoryEn))]
  const maxWeek = Math.max(...WEEK)

  const submitUser = (e: React.FormEvent) => {
    e.preventDefault()
    const errs: string[] = []
    if (!newName.trim()) errs.push(t('users.nameRequired'))
    if (!/^\S+@\S+\.\S+$/.test(newEmail)) errs.push(t('users.emailInvalid'))
    setAddErrors(errs)
    if (errs.length) return
    setUsers(u => [...u, { id: Date.now(), name: newName.trim(), email: newEmail.trim(), role: newRole, status: 'invited', joined: new Date().toISOString().slice(0, 10) }])
    setAddMsg(t('users.added')); setNewName(''); setNewEmail(''); setAddOpen(false)
  }
  const saveSettings = () => {
    try { localStorage.setItem('071-site-name', siteName); localStorage.setItem('071-email-reports', emailReports ? '1' : '0') } catch { /* ignore */ }
    setSettingsMsg(t('settings.saved'))
  }

  const navItems: { id: View; icon: React.ReactNode; label: string }[] = [
    { id: 'dashboard', icon: <House size={18} />, label: t('nav.dashboard') },
    { id: 'users', icon: <Users size={18} />, label: t('nav.users') },
    { id: 'orders', icon: <ShoppingCart size={18} />, label: t('nav.orders') },
    { id: 'products', icon: <Package size={18} />, label: t('nav.products') },
    { id: 'settings', icon: <Gear size={18} />, label: t('nav.settings') },
  ]
  const kpis = [
    { label: t('kpi.revenue'), value: '$12,483.71', delta: '+8.3%' },
    { label: t('kpi.orders'), value: '1,284', delta: '+4.1%' },
    { label: t('kpi.activeUsers'), value: '3,917', delta: '+2.7%' },
    { label: t('kpi.support'), value: '23', delta: '-6.2%' },
  ]

  return (
    <div className="flex min-h-screen bg-[#f5f5f5]">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:start-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-white focus:px-4 focus:py-2">Skip to content</a>
      <aside className={`fixed inset-y-0 start-0 z-40 w-64 shrink-0 bg-[#181818] text-white transition-transform duration-500 motion-base lg:static lg:translate-x-0 ${menuOpen ? 'translate-x-0' : '-translate-x-full rtl:translate-x-full lg:translate-x-0'}`}>
        <div className="flex items-center justify-between px-4 py-4">
          <p className="title-2 flex items-center gap-2"><ChartBar size={20} className="text-[#93c5fd]" /> {t('brand')}</p>
          <button onClick={() => setMenuOpen(false)} className="lg:hidden" aria-label="Close menu"><X size={20} /></button>
        </div>
        <nav className="space-y-2 px-4" aria-label="Admin">
          {navItems.map(item => (
            <button key={item.id} onClick={() => { setView(item.id); setMenuOpen(false) }} aria-current={view === item.id ? 'page' : undefined} className={`button-sm motion-hover flex w-full items-center gap-2 rounded-lg px-3 py-2 text-start active:scale-[0.98] ${view === item.id ? 'bg-white text-[#181818]' : 'hover:bg-[#272727]'}`}>
              {item.icon} {item.label}
            </button>
          ))}
        </nav>
        <p className="caption-5 px-4 py-8 text-[#9b9b9b]">{t('demo')}</p>
      </aside>
      {menuOpen && <button className="fixed inset-0 z-30 bg-black/40 lg:hidden" onClick={() => setMenuOpen(false)} aria-label="Close menu" />}

      <div className="min-w-0 flex-1">
        <header className="sticky top-4 z-20 mx-4 mt-4 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#e3e3e3] bg-white/90 px-4 py-2 shadow-sm backdrop-blur">
          <div className="flex items-center gap-2">
            <button onClick={() => setMenuOpen(true)} className="lg:hidden" aria-label="Open menu"><List size={20} /></button>
            <h1 className="heading-6">{navItems.find(n => n.id === view)?.label}</h1>
          </div>
          <button onClick={() => setLang(lang === 'en' ? 'ar' : 'en')} className="button-sm motion-hover flex items-center gap-2 rounded-lg border border-[#e3e3e3] px-3 py-2 hover:bg-[#f5f5f5] active:scale-[0.98]"><Globe size={16} /> {t('lang')}</button>
        </header>

        <main id="main" className="p-4 sm:p-8">
          {loading ? (
            <div className="space-y-4" aria-label="Loading">
              <div className="h-24 animate-pulse rounded-2xl bg-white" />
              <div className="h-64 animate-pulse rounded-2xl bg-white" />
              <div className="h-48 animate-pulse rounded-2xl bg-white" />
            </div>
          ) : view === 'dashboard' ? (
            <div className="space-y-8">
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {kpis.map(k => (
                  <div key={k.label} className="rounded-2xl border border-[#e3e3e3] bg-white p-4">
                    <p className="caption-2 text-[#6b6b6b]">{k.label}</p>
                    <p className="heading-5 mt-2">{k.value}</p>
                    <p className="caption-4 mt-2 text-green-700">{k.delta} <span className="text-[#6b6b6b]">{lang === 'ar' ? 'مقارنة بالأسبوع الماضي' : 'vs last week'}</span></p>
                  </div>
                ))}
              </div>
              <section className="rounded-2xl border border-[#e3e3e3] bg-white p-4">
                <h2 className="title-2">{t('chart.title')}</h2>
                <div className="mt-8 flex items-end gap-2 sm:gap-4" role="img" aria-label={t('chart.title')}>
                  {WEEK.map((v, i) => (
                    <div key={i} className="flex flex-1 flex-col items-center gap-2">
                      <span className="caption-5">{v}</span>
                      <div className="w-full max-w-12 rounded-t-lg bg-[#1e40af] motion-base transition-all duration-500" style={{ height: `${(v / maxWeek) * 160}px` }} />
                      <span className="caption-5 text-[#6b6b6b]">{lang === 'ar' ? WEEK_DAYS_AR[i] : WEEK_DAYS[i]}</span>
                    </div>
                  ))}
                </div>
              </section>
              <section className="rounded-2xl border border-[#e3e3e3] bg-white p-4">
                <h2 className="title-2">{t('activity.title')}</h2>
                <ul className="mt-4 space-y-4">
                  {[1, 2, 3, 4, 5].map(n => (
                    <li key={n} className="flex items-center gap-4 border-b border-[#f0f0f0] pb-4 last:border-0 last:pb-0">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#dbeafe] text-sm font-semibold text-[#1e40af]">{n}</span>
                      <p className="body-5">{t(`activity.${n}`)}</p>
                    </li>
                  ))}
                </ul>
              </section>
            </div>
          ) : view === 'users' ? (
            <div className="space-y-8">
              <div className="flex flex-wrap gap-4">
                <label className="flex flex-1 items-center gap-2 rounded-lg border border-[#e3e3e3] bg-white px-3 py-2">
                  <MagnifyingGlass size={18} /><span className="sr-only">{t('users.search')}</span>
                  <input value={q} onChange={e => setQ(e.target.value)} placeholder={t('users.search')} className="w-full bg-transparent outline-none body-3" />
                </label>
                <select value={role} onChange={e => setRole(e.target.value)} className="rounded-lg border border-[#e3e3e3] bg-white px-3 py-2 body-3" aria-label={t('users.role')}>
                  <option value="all">{t('users.all')}</option>
                  {['Admin', 'Editor', 'Support', 'Viewer'].map(r => <option key={r} value={r}>{r}</option>)}
                </select>
                <button onClick={() => setSortAsc(!sortAsc)} className="button-sm motion-hover rounded-lg border border-[#e3e3e3] bg-white px-3 py-2 active:scale-[0.98]">{sortAsc ? 'A → Z' : 'Z → A'}</button>
                <button onClick={() => { setAddOpen(true); setAddErrors([]); setAddMsg('') }} className="button-sm motion-hover flex items-center gap-2 rounded-lg bg-[#1e40af] px-3 py-2 text-white hover:bg-[#1e3a8a] active:scale-[0.98]"><Plus size={16} /> {t('users.add')}</button>
              </div>
              {addMsg && <p className="body-6 rounded-lg bg-green-50 p-4 text-green-800" role="status">{addMsg}</p>}
              {filteredUsers.length === 0 ? (
                <div className="rounded-2xl border border-[#e3e3e3] bg-white p-8 text-center"><Users size={32} className="mx-auto text-[#1e40af]" /><p className="title-2 mt-4">{t('users.empty')}</p><p className="body-6 mt-2 text-[#6b6b6b]">{t('users.emptyHint')}</p></div>
              ) : (
                <div className="overflow-x-auto rounded-2xl border border-[#e3e3e3] bg-white">
                  <table className="w-full min-w-[640px] text-start">
                    <thead><tr className="border-b border-[#e3e3e3]">
                      <th className="px-4 py-4 text-start title-4">{t('users.name')}</th><th className="px-4 py-4 text-start title-4">{t('users.email')}</th><th className="px-4 py-4 text-start title-4">{t('users.role')}</th><th className="px-4 py-4 text-start title-4">{t('users.status')}</th><th className="px-4 py-4 text-start title-4">{''}</th>
                    </tr></thead>
                    <tbody>
                      {filteredUsers.map(u => (
                        <tr key={u.id} className="border-b border-[#f0f0f0] last:border-0">
                          <td className="px-4 py-4 body-5">{u.name}</td>
                          <td className="px-4 py-4 body-6 text-[#555]">{u.email}</td>
                          <td className="px-4 py-4 body-6">{u.role}</td>
                          <td className="px-4 py-4"><button onClick={() => setUsers(us => us.map(x => x.id === u.id ? { ...x, status: x.status === 'active' ? 'suspended' : 'active' } : x))} className={`caption-4 rounded-full px-3 py-2 ${u.status === 'active' ? 'bg-green-100 text-green-800' : u.status === 'invited' ? 'bg-amber-100 text-amber-800' : 'bg-red-100 text-red-800'}`} title={lang === 'ar' ? 'اضغط لتغيير الحالة' : 'Tap to change status'}>{u.status}</button></td>
                          <td className="px-4 py-4"><button onClick={() => setUsers(us => us.filter(x => x.id !== u.id))} aria-label={`${t('users.delete')} ${u.name}`} className="text-red-700 hover:underline"><Trash size={18} /></button></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          ) : view === 'orders' ? (
            <div className="space-y-8">
              <div className="flex flex-wrap gap-4">
                <label className="flex flex-1 items-center gap-2 rounded-lg border border-[#e3e3e3] bg-white px-3 py-2">
                  <MagnifyingGlass size={18} /><span className="sr-only">{t('orders.title')}</span>
                  <input value={orderQ} onChange={e => setOrderQ(e.target.value)} placeholder={t('orders.id')} className="w-full bg-transparent outline-none body-3" />
                </label>
                <select value={orderStatus} onChange={e => setOrderStatus(e.target.value)} className="rounded-lg border border-[#e3e3e3] bg-white px-3 py-2 body-3" aria-label={t('orders.status')}>
                  <option value="all">{t('orders.all')}</option>
                  {(['pending', 'completed', 'cancelled', 'refunded'] as const).map(s => <option key={s} value={s}>{t(`orders.${s}`)}</option>)}
                </select>
              </div>
              <div className="overflow-x-auto rounded-2xl border border-[#e3e3e3] bg-white">
                <table className="w-full min-w-[640px] text-start">
                  <thead><tr className="border-b border-[#e3e3e3]">
                    <th className="px-4 py-4 text-start title-4">{t('orders.id')}</th><th className="px-4 py-4 text-start title-4">{t('orders.customer')}</th><th className="px-4 py-4 text-start title-4">{t('orders.date')}</th><th className="px-4 py-4 text-start title-4">{t('orders.total')}</th><th className="px-4 py-4 text-start title-4">{t('orders.status')}</th>
                  </tr></thead>
                  <tbody>
                    {filteredOrders.map(o => (
                      <tr key={o.id} className="border-b border-[#f0f0f0] last:border-0">
                        <td className="px-4 py-4 body-5">{o.id}</td><td className="px-4 py-4 body-6">{o.customer}</td><td className="px-4 py-4 body-6">{o.date}</td><td className="px-4 py-4 body-5">${o.total.toFixed(2)}</td>
                        <td className="px-4 py-4"><span className={`caption-4 rounded-full px-3 py-2 ${o.status === 'completed' ? 'bg-green-100 text-green-800' : o.status === 'pending' ? 'bg-amber-100 text-amber-800' : 'bg-red-100 text-red-800'}`}>{t(`orders.${o.status}`)}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {filteredOrders.length === 0 && <p className="body-6 p-8 text-center text-[#6b6b6b]">{t('users.empty')}</p>}
              </div>
            </div>
          ) : view === 'products' ? (
            <div className="space-y-8">
              <div className="flex flex-wrap gap-4">
                <label className="flex flex-1 items-center gap-2 rounded-lg border border-[#e3e3e3] bg-white px-3 py-2">
                  <MagnifyingGlass size={18} /><span className="sr-only">{t('products.title')}</span>
                  <input value={prodQ} onChange={e => setProdQ(e.target.value)} placeholder={t('products.name')} className="w-full bg-transparent outline-none body-3" />
                </label>
                <select value={prodCat} onChange={e => setProdCat(e.target.value)} className="rounded-lg border border-[#e3e3e3] bg-white px-3 py-2 body-3" aria-label={t('products.category')}>
                  <option value="all">{t('products.all')}</option>
                  {categories.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {filteredProducts.map(p => (
                  <article key={p.id} className="rounded-2xl border border-[#e3e3e3] bg-white p-4">
                    <p className="title-2">{lang === 'ar' ? p.nameAr : p.nameEn}</p>
                    <p className="caption-2 mt-2 text-[#6b6b6b]">{lang === 'ar' ? p.categoryAr : p.categoryEn}</p>
                    <p className="title-3 mt-4">${p.price.toFixed(2)}</p>
                    <p className={`caption-4 mt-2 ${p.stock < 8 ? 'text-red-700' : 'text-green-700'}`}>{t('products.stock')}: {p.stock}</p>
                  </article>
                ))}
              </div>
              {filteredProducts.length === 0 && <p className="body-6 rounded-2xl border border-[#e3e3e3] bg-white p-8 text-center text-[#6b6b6b]">{t('users.empty')}</p>}
            </div>
          ) : (
            <div className="max-w-xl space-y-8 rounded-2xl border border-[#e3e3e3] bg-white p-4">
              <label className="block"><span className="title-4">{t('settings.siteName')}</span>
                <input value={siteName} onChange={e => setSiteName(e.target.value)} className="mt-2 w-full rounded-lg border border-[#e3e3e3] px-3 py-2 body-3" /></label>
              <label className="flex items-center justify-between gap-4"><span><span className="title-4 block">{t('settings.emailReports')}</span><span className="caption-2 text-[#6b6b6b]">{t('settings.emailReportsHint')}</span></span>
                <input type="checkbox" checked={emailReports} onChange={e => setEmailReports(e.target.checked)} className="h-4 w-4 accent-[#1e40af]" aria-label={t('settings.emailReports')} /></label>
              <label className="flex items-center justify-between gap-4"><span><span className="title-4 block">{t('settings.maintenance')}</span><span className="caption-2 text-[#6b6b6b]">{t('settings.maintenanceHint')}</span></span>
                <input type="checkbox" checked={maintenance} onChange={e => setMaintenance(e.target.checked)} className="h-4 w-4 accent-[#1e40af]" aria-label={t('settings.maintenance')} /></label>
              <button onClick={saveSettings} className="button-md motion-hover rounded-lg bg-[#1e40af] px-3 py-2 text-white hover:bg-[#1e3a8a] active:scale-[0.98]">{t('settings.save')}</button>
              {settingsMsg && <p className="body-6 rounded-lg bg-green-50 p-4 text-green-800" role="status">{settingsMsg}</p>}
            </div>
          )}
        </main>
        <footer className="px-8 py-8">
          <p className="caption-2 text-[#6b6b6b]">{t('brand')} · {t('demo')} · <a href="#" className="hover:underline">{t('footer.privacy')}</a> · <a href="#" className="hover:underline">{t('footer.terms')}</a></p>
        </footer>
      </div>

      {addOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" role="dialog" aria-modal="true" aria-label={t('users.add')}>
          <div className="w-full max-w-md rounded-2xl bg-white p-4">
            <div className="flex items-center justify-between"><h2 className="heading-6">{t('users.add')}</h2><button onClick={() => setAddOpen(false)} aria-label="Close"><X size={20} /></button></div>
            <form onSubmit={submitUser} className="mt-8 space-y-4" noValidate>
              {addErrors.length > 0 && <ul className="rounded-lg bg-red-50 p-4 text-red-700 body-6" role="alert">{addErrors.map(e => <li key={e}>{e}</li>)}</ul>}
              <input value={newName} onChange={e => setNewName(e.target.value)} placeholder={t('users.name')} className="w-full rounded-lg border border-[#e3e3e3] px-3 py-2 body-3" />
              <input type="email" value={newEmail} onChange={e => setNewEmail(e.target.value)} placeholder={t('users.email')} className="w-full rounded-lg border border-[#e3e3e3] px-3 py-2 body-3" />
              <select value={newRole} onChange={e => setNewRole(e.target.value)} className="w-full rounded-lg border border-[#e3e3e3] bg-white px-3 py-2 body-3" aria-label={t('users.role')}>
                {['Admin', 'Editor', 'Support', 'Viewer'].map(r => <option key={r} value={r}>{r}</option>)}
              </select>
              <button type="submit" className="button-md motion-hover w-full rounded-lg bg-[#1e40af] px-3 py-2 text-white active:scale-[0.98]">{t('users.add')}</button>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
