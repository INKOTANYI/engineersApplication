import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, usePage, useForm } from '@inertiajs/react';

export default function PropertiesIndex({ items }) {
  const { props } = usePage();
  return (
    <AuthenticatedLayout noSidebar={true}>
      <Head title="My Properties" />
      <div className="min-h-screen bg-gradient-to-b from-neutral-950 via-slate-900 to-neutral-950 text-slate-100">
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
          <div className="mb-4 flex items-center justify-between">
            <h1 className="text-lg font-semibold tracking-tight">My Properties</h1>
            <Link href={route('properties.create')} className="rounded-full bg-blue-700 px-4 py-2 text-sm font-semibold text-white ring-1 ring-blue-500/40 transition hover:bg-blue-600">+ New Property</Link>
          </div>

          <div className="overflow-hidden rounded-2xl bg-slate-900/60 ring-1 ring-slate-800">
            <div className="overflow-x-auto">
              <table className="min-w-full text-sm">
                <thead className="bg-white/5 text-left text-slate-300">
                  <tr>
                    <th className="px-4 py-3">Title</th>
                    <th className="px-4 py-3">Type</th>
                    <th className="px-4 py-3">Purpose</th>
                    <th className="px-4 py-3">Price</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/80">
                  {items?.data?.length === 0 && (
                    <tr>
                      <td colSpan={6} className="px-4 py-6 text-center text-slate-400">No properties yet.</td>
                    </tr>
                  )}
                  {items?.data?.map((p) => (
                    <tr key={p.id} className="hover:bg-white/5">
                      <td className="px-4 py-3">{p.title}</td>
                      <td className="px-4 py-3 capitalize">{p.type}</td>
                      <td className="px-4 py-3 capitalize">{p.purpose || '-'}</td>
                      <td className="px-4 py-3">{p.price ? `${Number(p.price).toLocaleString()} ${p.currency}` : '-'}</td>
                      <td className="px-4 py-3">
                        <span className={`rounded-full px-2 py-0.5 text-xs ${p.status==='approved' ? 'bg-emerald-500/20 text-emerald-300' : p.status==='rejected' ? 'bg-rose-500/20 text-rose-300' : 'bg-amber-500/20 text-amber-300'}`}>{p.status}</span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <Link href={route('properties.edit', p.id)} className="rounded-md bg-slate-800 px-3 py-1 text-xs text-slate-200 ring-1 ring-slate-700 transition hover:bg-slate-700">Edit</Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {items?.links && (
              <div className="flex items-center justify-between px-4 py-3 text-xs text-slate-400">
                <div>Total: {items.total}</div>
                <div className="flex gap-2">
                  {items.links.map((l,i)=> (
                    <Link key={i} href={l.url || '#'} className={`rounded-md px-2 py-1 ring-1 ring-white/10 ${l.active ? 'bg-white/10 text-white' : 'text-slate-300 hover:bg-white/5'}`} dangerouslySetInnerHTML={{__html: l.label}} />
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </AuthenticatedLayout>
  );
}
