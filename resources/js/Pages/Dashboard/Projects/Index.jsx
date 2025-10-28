import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, usePage } from '@inertiajs/react';
import { useEffect, useState } from 'react';

export default function Index() {
  const { props } = usePage();
  const paginator = props.projects || {};
  const projects = paginator.data || [];
  const links = paginator.links || [];
  const flash = props.flash || {};
  const [showToast, setShowToast] = useState(Boolean(flash.success || flash.status));

  useEffect(() => {
    if (flash.success || flash.status) {
      setShowToast(true);
      const t = setTimeout(() => setShowToast(false), 3000);
      return () => clearTimeout(t);
    }
  }, [flash.success, flash.status]);

  return (
    <AuthenticatedLayout header={<h2 className="text-xl font-semibold text-gray-800">My Projects</h2>}>
      <Head title="My Projects" />
      <div className="py-8">
        <div className="mx-auto max-w-6xl px-4">
          {showToast && (
            <div className="mb-4 rounded-md border border-emerald-300 bg-emerald-50 p-3 text-sm text-emerald-800 shadow">
              {flash.success || flash.status}
            </div>
          )}
          <div className="mb-4 flex items-center justify-between">
            <div className="text-sm text-gray-600">You have {paginator.total ?? projects.length} project(s)</div>
            <Link href={route('projects.create')} className="inline-flex items-center rounded-md bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700">New Project</Link>
          </div>

          {projects.length === 0 ? (
            <div className="card p-6 text-center text-gray-600">No projects yet. Click "New Project" to add your first one.</div>
          ) : (
            <div className="overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-2 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Project</th>
                    <th className="px-4 py-2 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Status</th>
                    <th className="px-4 py-2 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Approval</th>
                    <th className="px-4 py-2 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Location</th>
                    <th className="px-4 py-2 text-right text-xs font-medium uppercase tracking-wider text-gray-500">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 bg-white">
                  {projects.map((p) => (
                    <tr key={p.id}>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div className="h-12 w-20 overflow-hidden rounded bg-gray-100">
                            {p.images && p.images.length > 0 ? (
                              <img src={(p.images.find(i=>i.is_cover)?.path) || p.images[0].path} alt={p.name} className="h-full w-full object-cover" />
                            ) : (
                              <div className="grid h-full w-full place-items-center text-xs text-gray-400">No image</div>
                            )}
                          </div>
                          <div>
                            <div className="text-sm font-semibold text-gray-900">{p.name}</div>
                            <div className="text-xs text-gray-500">Created {new Date(p.created_at).toLocaleDateString()}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`rounded-full px-2 py-0.5 text-xs ${p.status==='finished'?'bg-emerald-100 text-emerald-700':(p.status==='ongoing'?'bg-amber-100 text-amber-700':'bg-slate-100 text-slate-700')}`}>{p.status}</span>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`rounded-full px-2 py-0.5 text-[10px] ${p.is_approved? 'bg-emerald-100 text-emerald-700':(p.approved_at?'bg-rose-100 text-rose-700':'bg-slate-100 text-slate-700')}`}>{p.is_approved? 'Approved' : (p.approved_at ? 'Rejected' : 'Pending')}</span>
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-600">{[p.province?.name, p.district?.name, p.sector?.name].filter(Boolean).join(', ') || '—'}</td>
                      <td className="px-4 py-3 text-right">
                        <Link href={route('projects.edit', p.id)} className="rounded-md border border-gray-200 bg-white px-3 py-1.5 text-sm text-gray-700 hover:bg-gray-50">Edit</Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {/* Pagination */}
              <div className="flex items-center justify-between border-t border-gray-200 bg-gray-50 px-4 py-3">
                <div className="text-xs text-gray-500">Page {paginator.current_page} of {paginator.last_page}</div>
                <div className="flex flex-wrap gap-1">
                  {links.map((l, i) => (
                    <Link key={i} href={l.url || '#'} preserveScroll className={`rounded px-2 py-1 text-xs ${l.active?'bg-emerald-600 text-white':'bg-white text-gray-700 ring-1 ring-gray-200 hover:bg-gray-50'} ${!l.url?'pointer-events-none opacity-50':''}`} dangerouslySetInnerHTML={{ __html: l.label }} />
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </AuthenticatedLayout>
  );
}
