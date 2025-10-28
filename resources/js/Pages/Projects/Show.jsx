import { Head, Link, usePage } from '@inertiajs/react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import ContactSupportModal from '@/Components/ContactSupportModal.jsx';
import { useMemo, useState, useCallback, useEffect, useRef } from 'react';

function Reveal({ children, delay = 0, className = '' }) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          setVisible(true);
          obs.disconnect();
        }
      });
    }, { threshold: 0.12 });
    obs.observe(el);
    return () => obs.disconnect();
  }, []);
  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${delay}ms` }}
      className={`transform-gpu transition-all duration-700 ease-out ${visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'} ${className}`}
    >
      {children}
    </div>
  );
}

export default function Show() {
  const { props } = usePage();
  const project = props.project || {};
  const related = Array.isArray(props.related) ? props.related : [];
  const images = Array.isArray(project.images) ? project.images : [];
  const diagram = images.find(i => (i.caption || '').toLowerCase() === 'diagram');
  const gallery = useMemo(() => images.filter(i => (i.caption || '').toLowerCase() !== 'diagram'), [images]);
  const initialIndex = useMemo(() => {
    const idx = gallery.findIndex(i => i.is_cover);
    return idx >= 0 ? idx : 0;
  }, [gallery]);
  const [current, setCurrent] = useState(initialIndex);
  const cover = gallery[current];
  const others = useMemo(() => gallery.filter((_, idx) => idx !== current), [gallery, current]);
  const [lightbox, setLightbox] = useState({ open: false, index: 0 });
  const openLightbox = useCallback((idx) => setLightbox({ open: true, index: idx }), []);
  const closeLightbox = useCallback(() => setLightbox({ open: false, index: 0 }), []);
  const prev = useCallback(() => setLightbox(v => ({ open: true, index: (v.index - 1 + gallery.length) % gallery.length })), [gallery.length]);
  const next = useCallback(() => setLightbox(v => ({ open: true, index: (v.index + 1) % gallery.length })), [gallery.length]);
  const loc = project.location || {};
  const [heroLoaded, setHeroLoaded] = useState(false);
  const [lbLoaded, setLbLoaded] = useState(false);
  const [supportOpen, setSupportOpen] = useState(false);
  const share = async () => {
    const url = typeof window !== 'undefined' ? window.location.href : '';
    try {
      if (navigator.share) {
        await navigator.share({ title: project.name || 'Project', url });
      } else if (navigator.clipboard) {
        await navigator.clipboard.writeText(url);
        alert('Link copied to clipboard');
      } else {
        prompt('Copy this link:', url);
      }
    } catch {}
  };

  return (
    <AuthenticatedLayout noSidebar={true}>
      <Head title={project.name ? `${project.name} • Project` : 'Project'} />

      {/* Hero */}
      <section className="bg-neutral-950 text-white">
        <div className="mx-auto max-w-6xl px-4 py-8">
          <div className="grid gap-6 md:grid-cols-5">
            <div className="md:col-span-3">
              <div className="relative overflow-hidden rounded-2xl ring-1 ring-white/10 bg-neutral-900 group">
                {cover ? (
                  <>
                    <img
                      onClick={() => openLightbox(current)}
                      src={cover.path}
                      alt={cover.caption || project.name}
                      onLoad={() => setHeroLoaded(true)}
                      className="h-72 w-full cursor-zoom-in object-cover md:h-[26rem] transition duration-300 group-hover:scale-[1.01]"
                    />
                    {!heroLoaded && (
                      <div className="absolute inset-0 animate-pulse rounded-2xl bg-white/5" />
                    )}
                    <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent p-4">
                      <h1 className="text-xl font-semibold md:text-2xl">{project.name}</h1>
                      <div className="mt-1 text-xs text-white/80">
                        {[loc.province, loc.district, loc.sector].filter(Boolean).join(' • ')}
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="grid h-72 place-items-center text-white/50">No image</div>
                )}
              </div>
              {others.length > 0 && (
                <div className="mt-3 grid grid-cols-3 gap-3">
                  {others.slice(0,6).map((img) => (
                    <button
                      key={img.id}
                      type="button"
                      onClick={() => setCurrent(gallery.findIndex((g) => g.id === img.id))}
                      className="overflow-hidden rounded-xl ring-1 ring-white/10 focus:outline-none"
                      title="View image"
                    >
                      <img src={img.path} alt={img.caption || ''} className="h-24 w-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </div>
            <aside className="md:col-span-2">
              <div className="rounded-2xl bg-neutral-900 p-5 ring-1 ring-white/10">
                <h1 className="text-2xl font-semibold">{project.name}</h1>
                <div className="mt-2 text-sm text-white/70">{project.description || 'No description provided.'}</div>
                <div className="mt-4 space-y-2 text-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-white/60">Status</span>
                    <span className="rounded-full bg-white/10 px-2 py-0.5 text-white/90">{project.status}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-white/60">Year</span>
                    <span className="text-white/90">{project.created_at ? new Date(project.created_at).getFullYear() : '-'}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-white/60">Province</span>
                    <span className="text-white/90">{loc.province || '-'}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-white/60">District</span>
                    <span className="text-white/90">{loc.district || '-'}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-white/60">Sector</span>
                    <span className="text-white/90">{loc.sector || '-'}</span>
                  </div>
                </div>
                <div className="mt-5 flex flex-wrap gap-2">
                  <Link href={route('dashboard')} className="rounded-full bg-slate-800 px-4 py-2 text-sm text-white ring-1 ring-white/10 hover:bg-slate-700">Back</Link>
                  {gallery.length > 0 && (
                    <button type="button" onClick={() => openLightbox(current)} className="rounded-full bg-blue-700 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-600">View Photos</button>
                  )}
                  <button type="button" onClick={() => setSupportOpen(true)} className="rounded-full bg-blue-700 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-600">Contact Owner</button>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </section>

      {/* Details */}
      <section className="bg-white">
        <div className="mx-auto max-w-5xl px-4 py-6">
          <Reveal delay={100}>
            <h2 className="text-xl font-semibold text-slate-900">Project Details</h2>
            <div className="mt-3 prose max-w-none text-slate-700" dangerouslySetInnerHTML={{ __html: project.description || '' }} />
            {Array.isArray(project.tags) && project.tags.length > 0 && (
              <div className="mt-4 flex flex-wrap gap-2">
                {project.tags.map((t, i) => (
                  <span key={i} className="rounded-full bg-blue-50 px-3 py-1 text-xs font-medium text-blue-700 ring-1 ring-blue-100">{t}</span>
                ))}
              </div>
            )}
          </Reveal>
            <div className="flex items-center gap-2 rounded-xl bg-slate-50 px-3 py-2 ring-1 ring-slate-200">
              <span>📍</span>
              <div className="truncate">
                <div className="text-xs text-slate-500">Province</div>
                <div className="font-medium">{loc.province || '-'}</div>
              </div>
            </div>
            <div className="flex items-center gap-2 rounded-xl bg-slate-50 px-3 py-2 ring-1 ring-slate-200">
              <span>🧭</span>
              <div className="truncate">
                <div className="text-xs text-slate-500">District • Sector</div>
                <div className="font-medium">{[loc.district, loc.sector].filter(Boolean).join(' • ') || '-'}</div>
              </div>
            </div>
          </div>

          {/* About */}
          <div className="max-w-3xl">
            <h2 className="text-lg font-semibold text-slate-900">About this project</h2>
            <p className="mt-2 whitespace-pre-line text-slate-700">{project.description || '—'}</p>
          </div>
        </div>
      </section>

      {/* Diagram */}
      {diagram && (
        <section className="bg-white">
          <div className="mx-auto max-w-5xl px-4 pb-12">
            <Reveal>
              <h3 className="text-lg font-semibold text-slate-900">Diagram</h3>
              <div className="mt-3 overflow-hidden rounded-2xl ring-1 ring-slate-200">
                <img src={diagram.path} alt={diagram.caption || 'Diagram'} className="w-full object-contain bg-white" />
              </div>
            </Reveal>
          </div>
        </section>
      )}

      {/* Related projects */}
      {related.length > 0 && (
        <section className="bg-white">
          <div className="mx-auto max-w-6xl px-4 pb-14">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-lg font-semibold text-slate-900">Related projects</h3>
              <Link href={route('dashboard')} className="text-sm text-blue-700 hover:underline">Back to Dashboard</Link>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3">
              {related.map((r, i) => (
                <Reveal key={r.id} delay={i * 70}>
                  <a href={`/projects/${r.slug}`} className="group overflow-hidden rounded-2xl ring-1 ring-slate-200 hover:shadow-md">
                    <div className="aspect-video w-full bg-slate-100">
                      {r.cover ? (
                        <img src={r.cover} alt={r.name} className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.02]" />
                      ) : (
                        <div className="grid h-full place-items-center text-slate-400">No image</div>
                      )}
                    </div>
                    <div className="p-3">
                      <div className="truncate text-sm font-medium text-slate-900">{r.name}</div>
                      <div className="mt-1 text-xs capitalize text-slate-500">{r.status}</div>
                    </div>
                  </a>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Lightbox modal */}
      {lightbox.open && gallery.length > 0 && (
        <div className="fixed inset-0 z-50" role="dialog" aria-modal="true">
          <div className="absolute inset-0 bg-black/80" onClick={closeLightbox} />
          <div className="absolute inset-0 flex items-center justify-center p-4">
            <div className="relative w-full max-w-5xl">
              <img onLoad={() => setLbLoaded(true)} src={gallery[lightbox.index].path} alt={gallery[lightbox.index].caption || ''} className="max-h-[80vh] w-full rounded-xl object-contain" />
              {!lbLoaded && (
                <div className="absolute inset-0 animate-pulse rounded-xl bg-white/5" />
              )}
              <button onClick={closeLightbox} className="absolute right-3 top-3 rounded bg-white/10 px-2 py-1 text-xs text-white hover:bg-white/20">Close</button>
              {gallery.length > 1 && (
                <>
                  <button onClick={prev} className="absolute left-2 top-1/2 -translate-y-1/2 rounded bg-white/10 px-3 py-2 text-white hover:bg-white/20">‹</button>
                  <button onClick={next} className="absolute right-2 top-1/2 -translate-y-1/2 rounded bg-white/10 px-3 py-2 text-white hover:bg-white/20">›</button>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Floating Share button */}
      <button onClick={share} className="fixed bottom-5 right-5 z-40 rounded-full bg-blue-700 px-4 py-2 text-sm font-semibold text-white shadow-lg hover:bg-blue-600">Share</button>

      {/* Contact Support (prefilled) */}
      <ContactSupportModal
        open={supportOpen}
        onClose={() => setSupportOpen(false)}
        initialSubject={`Project Inquiry: ${project.name || ''}`}
        initialMessage={`Hello, I'm interested in the project "${project.name || ''}".\n\nCould you please provide more details?`}
      />
    </AuthenticatedLayout>
  );
}
