import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import ContactSupportModal from '@/Components/ContactSupportModal.jsx';
import { Head, Link, usePage } from '@inertiajs/react';
import { useI18n } from '@/i18n/Translator.jsx';
import { useEffect, useMemo, useState, useEffect as ReactUseEffect, useRef } from 'react';

export default function Dashboard() {
    const { props } = usePage();
    const { t } = useI18n();
    const profile = props.profile || props.candidateProfile || props.user?.candidate_profile || {};
    const [unreadCount, setUnreadCount] = useState(0);
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(false);
    const [proj, setProj] = useState({ counts: { total: 0, approved: 0, pending: 0, rejected: 0 }, recent: [] });
    const [projLoading, setProjLoading] = useState(false);
    const [modal, setModal] = useState({ open: false, src: '', title: '' });
    const [supportOpen, setSupportOpen] = useState(false);
    const [supportPrefill, setSupportPrefill] = useState({ subject: '', message: '' });
    const withEmbed = (url) => {
        try {
            const u = new URL(url, window.location.origin);
            u.searchParams.set('embed', '1');
            return u.toString();
        } catch { return url + (url.includes('?') ? '&' : '?') + 'embed=1'; }
    };
    const openModal = (src, title = '') => setModal({ open: true, src: withEmbed(src), title });
    const closeModal = () => setModal({ open: false, src: '', title: '' });

    // Lightweight reveal component
    const Reveal = ({ children, delay = 0, className = '' }) => {
        const ref = useRef(null);
        const [vis, setVis] = useState(false);
        useEffect(() => {
            const el = ref.current; if (!el) return;
            const io = new IntersectionObserver((ents) => {
                ents.forEach(e => { if (e.isIntersecting) { setVis(true); io.disconnect(); } });
            }, { threshold: 0.12 });
            io.observe(el);
            return () => io.disconnect();
        }, []);
        return (
            <div ref={ref} style={{ transitionDelay: `${delay}ms` }} className={`transform-gpu transition-all duration-700 ease-out ${vis ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-3'} ${className}`}>
                {children}
            </div>
        );
    };

    useEffect(() => {
        let stopped = false;
        const fetchCount = async () => {
            try { const r = await fetch(route('notifications.unread_count')); const j = await r.json(); if (!stopped) setUnreadCount(j.count || 0); } catch {}
        };
        const fetchList = async () => {
            try { setLoading(true); const r = await fetch(route('notifications.list') + '?limit=5'); const j = await r.json(); if (!stopped) setItems(Array.isArray(j.items) ? j.items : []); } catch {} finally { setLoading(false); }
        };
        const fetchProjects = async () => {
            try { setProjLoading(true); const r = await fetch(route('dashboard.api.my_projects')); const j = await r.json(); if (!stopped) setProj({ counts: j.counts || {}, recent: Array.isArray(j.recent) ? j.recent : [] }); } catch {} finally { setProjLoading(false); }
        };
        fetchCount();
        fetchList();
        fetchProjects();
        const id = setInterval(() => { fetchCount(); }, 15000);
        return () => { stopped = true; clearInterval(id); };
    }, []);

    // Intercept clicks to open profile and project forms inside modal
    const containerRef = useRef(null);
    useEffect(() => {
        const el = containerRef.current;
        if (!el) return;
        const onClick = (e) => {
            const a = e.target.closest ? e.target.closest('a[href]') : null;
            if (!a) return;
            const raw = a.getAttribute('href');
            if (!raw) return;
            let url;
            try { url = new URL(raw, window.location.origin); } catch { return; }
            if (url.origin !== window.location.origin) return;
            const path = url.pathname || '';
            // Target patterns to open in modal
            const match = (
                path.startsWith('/profile') ||
                /^\/projects\/(?:\d+\/edit|create)$/.test(path)
            );
            if (match) {
                e.preventDefault();
                const title = a.textContent?.trim() || 'Form';
                openModal(url.toString(), title);
            }
        };
        el.addEventListener('click', onClick);
        return () => el.removeEventListener('click', onClick);
    }, []);

    const completion = useMemo(() => {
        const checks = [
            !!profile.first_name,
            !!profile.last_name,
            !!profile.phone,
            !!profile.date_of_birth,
            !!profile.gender,
            !!profile.short_bio,
            !!profile.education_level,
            Array.isArray(profile.languages) ? profile.languages.length > 0 : !!profile.languages,
            !!profile.province_id,
            !!profile.district_id,
            !!profile.sector_id,
            !!(profile.cv || profile.cv_path || profile.cv_url),
            !!(profile.degree || profile.degree_path || profile.degree_url),
        ];
        const total = checks.length;
        const done = checks.filter(Boolean).length;
        const pct = Math.round((done / total) * 100);
        return { pct, done, total };
    }, [profile]);

    // Build robust hrefs even if Ziggy route() is not available in window scope
    const toComplete = (typeof route === 'function' ? route('profile.complete.show') : '/profile/complete');
    const toView = (typeof route === 'function' ? route('candidate.profile.show') : '/profile/view');

    return (
        <AuthenticatedLayout
            noSidebar={true}
            noFooter={true}
        >
            <Head title="Dashboard" />

            <div className="py-4 text-slate-100 bg-gradient-to-b from-neutral-950 via-slate-900 to-neutral-950">
                <div ref={containerRef} className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    {/* Quick actions */}
                    <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                        <div className="hidden text-lg font-semibold tracking-tight md:block">Welcome back{props?.user?.first_name ? `, ${props.user.first_name}` : ''} 👋</div>
                        <div className="flex flex-wrap gap-2">
                            <button type="button" onClick={()=>openModal(route('projects.create'), 'New Project')} className="transform-gpu will-change-transform rounded-full px-4 py-2 text-sm font-semibold text-white shadow-lg ring-1 transition duration-200 ease-out hover:-translate-y-0.5 hover:shadow-xl hover:shadow-blue-500/25" style={{ backgroundColor: '#1E3A8A', borderColor: '#3B82F6' }}>+ New Project</button>
                            <Link href={route('projects.index')} onClick={(e)=>{e.preventDefault(); openModal(route('projects.index'), 'My Projects');}} className="transform-gpu will-change-transform rounded-full bg-slate-800 px-4 py-2 text-sm font-semibold text-slate-200 ring-1 transition duration-200 ease-out hover:-translate-y-0.5 hover:bg-slate-700 hover:shadow-lg hover:shadow-black/20" style={{ borderColor: '#1E3A8A' }}>My Projects</Link>
                            <Link href={route('profile.complete.show')} onClick={(e)=>{e.preventDefault(); openModal(route('profile.complete.show'), 'Complete Profile');}} className="transform-gpu will-change-transform rounded-full px-4 py-2 text-sm font-semibold text-white ring-1 transition duration-200 ease-out hover:-translate-y-0.5 hover:shadow-xl hover:opacity-95" style={{ backgroundColor: '#3B82F6', borderColor: '#3B82F6' }}>Complete Profile</Link>
                            <button type="button" onClick={()=>{ setSupportPrefill({ subject: 'General Inquiry', message: 'Hello, I need assistance with my dashboard.' }); setSupportOpen(true); }} className="transform-gpu will-change-transform rounded-full px-4 py-2 text-sm font-semibold text-white shadow-lg ring-1 transition duration-200 ease-out hover:-translate-y-0.5 hover:shadow-xl hover:shadow-blue-500/25" style={{ backgroundColor: '#1E3A8A', borderColor: '#3B82F6' }}>Contact</button>
                        </div>
                    </div>

                    {/* Profile completion - compact top card */}
                    <div className="mb-4 rounded-2xl bg-slate-900/60 p-4 ring-1 ring-slate-800">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                            <div className="min-w-0 flex-1">
                                <div className="flex items-center gap-2 text-sm text-slate-300">
                                    <span>{t('dashboard.completion_title')}</span>
                                    <span className="rounded-full bg-white/5 px-2 py-0.5 text-xs text-blue-200 ring-1 ring-white/10">{completion.pct}%</span>
                                </div>
                                <div className="mt-2 h-2 w-full overflow-hidden rounded bg-slate-800">
                                    <div className="h-2" style={{ width: `${completion.pct}%`, background: 'linear-gradient(90deg,#1E3A8A,#3B82F6)' }} />
                                </div>
                                <div className="mt-2 text-xs text-slate-400 truncate">{completion.pct>=100 ? t('dashboard.completion_done') || 'Profile complete' : (t('dashboard.completion_next') || 'Next step')}</div>
                            </div>
                            <div className="shrink-0">
                                {completion.pct === 0 && (
                                    <a href={toComplete} onClick={(e)=>{e.preventDefault(); openModal(toComplete, t('dashboard.completion_button_register'));}} className="rounded-full px-4 py-2 text-sm font-semibold text-white" style={{ backgroundColor: '#1E3A8A' }}>{t('dashboard.completion_button_register')}</a>
                                )}
                                {completion.pct > 0 && completion.pct < 100 && (
                                    <a href={toComplete} onClick={(e)=>{e.preventDefault(); openModal(toComplete, t('dashboard.completion_button_continue'));}} className="rounded-full px-4 py-2 text-sm font-semibold text-white" style={{ backgroundColor: '#1E3A8A' }}>{t('dashboard.completion_button_continue')}</a>
                                )}
                                {completion.pct >= 100 && (
                                    <a href={toView} onClick={(e)=>{e.preventDefault(); openModal(toView, t('dashboard.completion_button_view'));}} className="rounded-full px-4 py-2 text-sm font-semibold text-white" style={{ backgroundColor: '#1E3A8A' }}>{t('dashboard.completion_button_view')}</a>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* My Projects summary cards */}
                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-2 md:grid-cols-4">
                        {[{label:'Total Projects', value: proj.counts.total, color:'from-[#1E3A8A] to-[#3B82F6]', ico:'M3 10l9-7 9 7v10a2 2 0 0 1-2 2h-4v-6H9v6H5a2 2 0 0 1-2-2V10z'},{label:'Approved', value: proj.counts.approved, color:'from-[#3B82F6] to-[#60A5FA]', ico:'M9 12l2 2 4-4 2 2-6 6-4-4 2-2z'},{label:'Pending', value: proj.counts.pending, color:'from-[#F59E0B] to-[#EAB308]', ico:'M12 22a10 10 0 1 1 10-10A10.011 10.011 0 0 1 12 22zm1-10V7h-2v7h6v-2z'},{label:'Rejected', value: proj.counts.rejected, color:'from-red-500 to-red-400', ico:'M6 18L18 6M6 6l12 12'}].map((c,i)=> (
                            <Reveal key={i} delay={i*70}>
                                <div className="transform-gpu will-change-transform rounded-2xl bg-gradient-to-r p-[1px] ring-1 ring-slate-800/60 transition duration-200 ease-out hover:-translate-y-0.5 hover:scale-[1.01] hover:shadow-lg hover:shadow-blue-500/20" style={{ backgroundImage: 'linear-gradient(to right, rgba(255,255,255,.08), rgba(255,255,255,.02))' }}>
                                    <div className="rounded-2xl bg-slate-900/60 p-5 h-28 flex flex-col justify-between">
                                        <div className="flex items-center justify-between">
                                            <div className="text-xs text-slate-400">{c.label}</div>
                                            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4 text-slate-400/80"><path d={c.ico} /></svg>
                                        </div>
                                        <div className="flex items-end justify-between">
                                            <div className="text-3xl font-bold tracking-tight">{projLoading ? '…' : (c.value ?? 0)}</div>
                                            <div className={`h-2 w-20 rounded-full bg-gradient-to-r ${c.color}`} />
                                        </div>
                                    </div>
                                </div>
                            </Reveal>
                        ))}
                    </div>

                    {/* Main content: Recent Projects + Notifications + Profile Completion */}
                    <div className="mb-6 grid gap-4 lg:grid-cols-3">
                        {/* Left column */}
                        <div className="space-y-4 lg:col-span-2">
                            {/* Recent Projects */}
                            <div className="rounded-2xl bg-slate-900/60 p-5 ring-1 ring-slate-800">
                                <div className="mb-3 flex items-center justify-between">
                                    <div className="text-sm text-slate-300">Recent Projects</div>
                                    <Link href={route('projects.index')} onClick={(e)=>{e.preventDefault(); openModal(route('projects.index'), 'My Projects');}} className="text-xs text-blue-400 hover:underline">View all</Link>
                                </div>
                                <div className="divide-y divide-slate-800">
                                    {projLoading && <div className="py-3 text-sm text-slate-400">Loading…</div>}
                                    {!projLoading && proj.recent.length === 0 && (
                                        <div className="py-3 text-sm text-slate-400">No projects yet. Start by creating your first project.</div>
                                    )}
                                    {proj.recent.map((p, i)=> (
                                        <Reveal key={p.id} delay={i*60}>
                                        <div className="flex items-start justify-between gap-3 py-3">
                                            <div>
                                                <div className="text-sm font-semibold text-slate-100">{p.name}</div>
                                                <div className="mt-1 text-xs text-slate-400">{[p.province, p.district, p.sector].filter(Boolean).join(', ') || 'Location not set'}</div>
                                                <div className="mt-1 text-xs text-slate-500">Created {new Date(p.created_at).toLocaleDateString()}</div>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <span className={`rounded-full px-2 py-0.5 text-xs ${p.status==='finished'?'bg-emerald-500/20 text-emerald-300':(p.status==='ongoing'?'bg-amber-500/20 text-amber-300':'bg-slate-500/20 text-slate-300')}`}>{p.status}</span>
                                                <span className={`rounded-full px-2 py-0.5 text-[10px] ${p.is_approved? 'bg-emerald-600/30 text-emerald-200':'bg-slate-600/30 text-slate-200'}`}>{p.is_approved? 'Approved' : (p.approved_at ? 'Rejected' : 'Pending')}</span>
                                                <Link href={route('projects.edit', p.id)} onClick={(e)=>{e.preventDefault(); openModal(route('projects.edit', p.id), 'Edit Project');}} className="rounded-md bg-slate-800 px-2 py-1 text-xs text-slate-200 ring-1 ring-slate-700 hover:bg-slate-700">Edit</Link>
                                                <button type="button" onClick={()=>{ setSupportPrefill({ subject: `Project Inquiry: ${p.name}`, message: `Hello, I'd like to discuss my project \"${p.name}\" (ID ${p.id}).\n\nDetails:` }); setSupportOpen(true); }} className="rounded-md bg-blue-700 px-2 py-1 text-xs font-medium text-white hover:bg-blue-600">Contact</button>
                                            </div>
                                        </div>
                                        </Reveal>
                                    ))}
                                </div>
                            </div>

                            {/* Quick Links */}
                            <div className="rounded-2xl bg-slate-900/60 p-5 ring-1 ring-slate-800">
                                <div className="mb-3 flex items-center justify-between">
                                    <div className="text-sm text-slate-300">Quick Links</div>
                                </div>
                                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                                    <Reveal delay={50}>
                                        <div className="group rounded-2xl bg-gradient-to-r from-blue-500/25 via-blue-400/15 to-transparent p-[1px] transition duration-200 ease-out hover:-translate-y-0.5 hover:shadow-xl hover:shadow-blue-500/20">
                                            <Link href={route('projects.create')} onClick={(e)=>{ e.preventDefault(); openModal(route('projects.create'), 'New Project'); }} className="block h-full rounded-2xl bg-white/5 p-4 ring-1 ring-white/10 backdrop-blur-sm">
                                                <div className="flex items-center justify-between">
                                                    <div className="flex items-center gap-2">
                                                        <div className="grid h-9 w-9 place-items-center rounded-xl bg-blue-600/20 text-blue-300 ring-1 ring-blue-500/30">
                                                            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5"><path d="M12 2a10 10 0 1010 10A10.011 10.011 0 0012 2zm1 11h4v-2h-4V7h-2v4H7v2h4v4h2z"/></svg>
                                                        </div>
                                                        <div className="text-sm font-semibold text-white">New Project</div>
                                                    </div>
                                                    <span className="rounded-full bg-blue-500/15 px-2 py-0.5 text-xs text-blue-300 ring-1 ring-blue-500/30">Start</span>
                                                </div>
                                                <div className="mt-2 text-xs text-slate-400">Create a new engineering project</div>
                                            </Link>
                                        </div>
                                    </Reveal>
                                    <Reveal delay={120}>
                                        <div className="group rounded-2xl bg-gradient-to-r from-blue-500/25 via-blue-400/15 to-transparent p-[1px] transition duration-200 ease-out hover:-translate-y-0.5 hover:shadow-xl hover:shadow-blue-500/20">
                                            <Link href={route('projects.index')} onClick={(e)=>{ e.preventDefault(); openModal(route('projects.index'), 'My Projects'); }} className="block h-full rounded-2xl bg-white/5 p-4 ring-1 ring-white/10 backdrop-blur-sm">
                                                <div className="flex items-center justify-between">
                                                    <div className="flex items-center gap-2">
                                                        <div className="grid h-9 w-9 place-items-center rounded-xl bg-blue-600/20 text-blue-300 ring-1 ring-blue-500/30">
                                                            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5"><path d="M3 5h18v14H3zM5 7v10h14V7z"/></svg>
                                                        </div>
                                                        <div className="text-sm font-semibold text-white">My Projects</div>
                                                    </div>
                                                    <span className="rounded-full bg-blue-500/15 px-2 py-0.5 text-xs text-blue-300 ring-1 ring-blue-500/30">Open</span>
                                                </div>
                                                <div className="mt-2 text-xs text-slate-400">Browse and manage your projects</div>
                                            </Link>
                                        </div>
                                    </Reveal>
                                    <Reveal delay={190}>
                                        <div className="group rounded-2xl bg-gradient-to-r from-blue-500/25 via-blue-400/15 to-transparent p-[1px] transition duration-200 ease-out hover:-translate-y-0.5 hover:shadow-xl hover:shadow-blue-500/20">
                                            <Link href={route('candidate.profile.show')} onClick={(e)=>{ e.preventDefault(); openModal(route('candidate.profile.show'), 'Profile'); }} className="block h-full rounded-2xl bg-white/5 p-4 ring-1 ring-white/10 backdrop-blur-sm">
                                                <div className="flex items-center justify-between">
                                                    <div className="flex items-center gap-2">
                                                        <div className="grid h-9 w-9 place-items-center rounded-xl bg-blue-600/20 text-blue-300 ring-1 ring-blue-500/30">
                                                            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5"><path d="M12 12a5 5 0 10-5-5 5 5 0 005 5zm0 2c-4 0-7 2-7 4v2h14v-2c0-2-3-4-7-4z"/></svg>
                                                        </div>
                                                        <div className="text-sm font-semibold text-white">Profile</div>
                                                    </div>
                                                    <span className="rounded-full bg-blue-500/15 px-2 py-0.5 text-xs text-blue-300 ring-1 ring-blue-500/30">Edit</span>
                                                </div>
                                                <div className="mt-2 text-xs text-slate-400">View and update your details</div>
                                            </Link>
                                        </div>
                                    </Reveal>
                                    <Reveal delay={260}>
                                        <div className="group rounded-2xl bg-gradient-to-r from-blue-500/25 via-blue-400/15 to-transparent p-[1px] transition duration-200 ease-out hover:-translate-y-0.5 hover:shadow-xl hover:shadow-blue-500/20">
                                            <Link href={route('jobs.index')} className="block h-full rounded-2xl bg-white/5 p-4 ring-1 ring-white/10 backdrop-blur-sm">
                                                <div className="flex items-center justify-between">
                                                    <div className="flex items-center gap-2">
                                                        <div className="grid h-9 w-9 place-items-center rounded-xl bg-blue-600/20 text-blue-300 ring-1 ring-blue-500/30">
                                                            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5"><path d="M20 6h-3V4a2 2 0 00-2-2H9a2 2 0 00-2 2v2H4a2 2 0 00-2 2v10h20V8a2 2 0 00-2-2zM9 4h6v2H9z"/></svg>
                                                        </div>
                                                        <div className="text-sm font-semibold text-white">Jobs</div>
                                                    </div>
                                                    <span className="rounded-full bg-blue-500/15 px-2 py-0.5 text-xs text-blue-300 ring-1 ring-blue-500/30">Browse</span>
                                                </div>
                                                <div className="mt-2 text-xs text-slate-400">Find available opportunities</div>
                                            </Link>
                                        </div>
                                    </Reveal>
                                    <Reveal delay={320}>
                                        <div className="group rounded-2xl bg-gradient-to-r from-blue-500/25 via-blue-400/15 to-transparent p-[1px] transition duration-200 ease-out hover:-translate-y-0.5 hover:shadow-xl hover:shadow-blue-500/20">
                                            <Link href={route('properties.create')} onClick={(e)=>{ e.preventDefault(); openModal(route('properties.create'), 'New Property'); }} className="block h-full rounded-2xl bg-white/5 p-4 ring-1 ring-white/10 backdrop-blur-sm">
                                                <div className="flex items-center justify-between">
                                                    <div className="flex items-center gap-2">
                                                        <div className="grid h-9 w-9 place-items-center rounded-xl bg-blue-600/20 text-blue-300 ring-1 ring-blue-500/30">
                                                            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5"><path d="M3 11l9-7 9 7v10H3V11zm9-3l-6 4v7h12v-7l-6-4zm-1 5h2v5h-2v-5zm-3 2h2v3H8v-3zm8 0h-2v3h2v-3z"/></svg>
                                                        </div>
                                                        <div className="text-sm font-semibold text-white">New Property</div>
                                                    </div>
                                                    <span className="rounded-full bg-blue-500/15 px-2 py-0.5 text-xs text-blue-300 ring-1 ring-blue-500/30">List</span>
                                                </div>
                                                <div className="mt-2 text-xs text-slate-400">Post house, plot, apartment, furniture or materials</div>
                                            </Link>
                                        </div>
                                    </Reveal>
                                    <Reveal delay={380}>
                                        <div className="group rounded-2xl bg-gradient-to-r from-blue-500/25 via-blue-400/15 to-transparent p-[1px] transition duration-200 ease-out hover:-translate-y-0.5 hover:shadow-xl hover:shadow-blue-500/20">
                                            <Link href={route('properties.index')} onClick={(e)=>{ e.preventDefault(); openModal(route('properties.index'), 'My Properties'); }} className="block h-full rounded-2xl bg-white/5 p-4 ring-1 ring-white/10 backdrop-blur-sm">
                                                <div className="flex items-center justify-between">
                                                    <div className="flex items-center gap-2">
                                                        <div className="grid h-9 w-9 place-items-center rounded-xl bg-blue-600/20 text-blue-300 ring-1 ring-blue-500/30">
                                                            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5"><path d="M4 6h16v12H4zM6 8v8h12V8z"/></svg>
                                                        </div>
                                                        <div className="text-sm font-semibold text-white">My Properties</div>
                                                    </div>
                                                    <span className="rounded-full bg-blue-500/15 px-2 py-0.5 text-xs text-blue-300 ring-1 ring-blue-500/30">Manage</span>
                                                </div>
                                                <div className="mt-2 text-xs text-slate-400">View and manage your listings</div>
                                            </Link>
                                        </div>
                                    </Reveal>
                                </div>
                            </div>

                            
                        </div>

                        {/* Right column: Notifications */}
                        <div className="rounded-2xl bg-slate-900/60 p-5 ring-1 ring-slate-800">
                            <div className="flex items-center justify-between">
                                <div className="text-sm text-slate-300">Notifications</div>
                                <button onClick={async()=>{ try { await fetch(route('notifications.mark_all'), { method: 'POST', headers: { 'X-Requested-With': 'XMLHttpRequest', 'X-CSRF-TOKEN': document.querySelector('meta[name=\"csrf-token\"]').getAttribute('content') } }); setUnreadCount(0); } catch {} }} className="text-xs text-slate-400 hover:text-slate-200">Mark all</button>
                            </div>
                            <div className="mt-2 text-xs text-slate-400">Unread: {unreadCount}</div>
                            <div className="mt-3 divide-y divide-slate-800">
                                {loading && (<div className="py-2 text-sm text-slate-400">Loading…</div>)}
                                {!loading && items.length === 0 && (<div className="py-2 text-sm text-slate-400">No notifications</div>)}
                                {!loading && items.map((n,i) => (
                                    <Reveal key={n.id} delay={i*70}>
                                        <div className="py-2 text-sm">
                                            <div className="font-medium text-slate-100">{n.data?.title || n.type}</div>
                                            <div className="text-slate-400">{n.data?.message}</div>
                                        </div>
                                    </Reveal>
                                ))}
                            </div>
                            <div className="mt-3 text-right">
                                <button onClick={async()=>{ try { const r = await fetch(route('notifications.list') + '?limit=5'); const j = await r.json(); setItems(Array.isArray(j.items) ? j.items : []); } catch {} }} className="text-xs text-blue-400 hover:underline">Refresh</button>
                            </div>
                        </div>
                    </div>

                    {/* End main content */}
                </div>
            </div>

            {modal.open && (
                <div className="fixed inset-0 z-50" role="dialog" aria-modal="true">
                    <div className="absolute inset-0 bg-black/60" onClick={closeModal} />
                    <div className="absolute inset-0 flex items-center justify-center p-4">
                        <div className="relative w-full max-w-6xl overflow-hidden rounded-2xl bg-neutral-950 ring-1 ring-white/10 shadow-2xl">
                            <div className="flex items-center justify-between border-b border-white/10 bg-gradient-to-r from-[#1E3A8A] to-[#3B82F6] px-4 py-2 text-white">
                                <div className="text-sm font-semibold truncate pr-2">{modal.title || 'Loading'}</div>
                                <button onClick={closeModal} className="rounded-md bg-white/10 px-2 py-1 text-xs hover:bg-white/20">Close</button>
                            </div>
                            <iframe title={modal.title || 'Modal'} src={modal.src} className="h-[80vh] w-full bg-white" />
                        </div>
                    </div>
                </div>
            )}
            <ContactSupportModal open={supportOpen} onClose={()=>setSupportOpen(false)} initialSubject={supportPrefill.subject} initialMessage={supportPrefill.message} />
        </AuthenticatedLayout>
    );
}

