import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm } from '@inertiajs/react';

export default function Edit({ item }) {
  const { data, setData, put, processing, errors } = useForm({
    type: item?.type || 'house',
    purpose: item?.purpose || 'sale',
    title: item?.title || '',
    description: item?.description || '',
    price: item?.price || '',
    currency: item?.currency || 'RWF',
    negotiable: !!item?.negotiable,
    rent_period: item?.rent_period || null,
    province_id: item?.province_id || '',
    district_id: item?.district_id || '',
    sector_id: item?.sector_id || '',
    address_text: item?.address_text || '',
    bedrooms: item?.bedrooms || '',
    bathrooms: item?.bathrooms || '',
    parking_spaces: item?.parking_spaces || '',
    area_m2: item?.area_m2 || '',
    year_built: item?.year_built || '',
    condition: item?.condition || '',
    amenities: item?.amenities || [],
    brand: item?.brand || '',
    model: item?.model || '',
    unit: item?.unit || '',
    quantity_available: item?.quantity_available || '',
    contact_phone: item?.contact_phone || '',
    contact_whatsapp: item?.contact_whatsapp || '',
  });

  const submit = (e) => {
    e.preventDefault();
    put(route('properties.update', item.id));
  };

  const isHouseLike = ['house','villa','apartment'].includes(data.type);
  const isPlot = data.type === 'plot';
  const isMaterialLike = ['furniture','material'].includes(data.type);
  const isRent = data.purpose === 'rent';
  const rentOptions = (data.type === 'apartment') ? ['daily','weekly','monthly','yearly'] : ['monthly'];

  return (
    <AuthenticatedLayout noSidebar={true} noFooter={true}>
      <Head title={`Edit: ${item?.title || ''}`} />
      <div className="min-h-screen bg-gradient-to-b from-neutral-950 via-slate-900 to-neutral-950 text-slate-100">
        <div className="mx-auto max-w-3xl px-4 py-6 sm:px-6 lg:px-8">
          <h1 className="mb-4 text-lg font-semibold tracking-tight">Edit Property</h1>
          <form onSubmit={submit} className="space-y-4 rounded-2xl bg-slate-900/60 p-5 ring-1 ring-slate-800">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs text-slate-300">Type</label>
                <select value={data.type} onChange={e=>setData('type', e.target.value)} className="w-full rounded-xl bg-white/5 px-3 py-2 text-sm ring-1 ring-white/10">
                  {['house','plot','villa','apartment','furniture','material'].map(t=> <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs text-slate-300">Purpose</label>
                <select value={data.purpose || ''} onChange={e=>setData('purpose', e.target.value || null)} className="w-full rounded-xl bg-white/5 px-3 py-2 text-sm ring-1 ring-white/10">
                  <option value="">(none)</option>
                  <option value="sale">sale</option>
                  <option value="rent">rent</option>
                </select>
              </div>
            </div>

            {isRent && (
              <div className="transition-all duration-200">
                <label className="mb-1 block text-xs text-slate-300">Rent period</label>
                <select value={data.rent_period || ''} onChange={e=>setData('rent_period', e.target.value || null)} className="w-full rounded-xl bg-white/5 px-3 py-2 text-sm ring-1 ring-white/10">
                  <option value="">Select period</option>
                  {rentOptions.map(p => <option key={p} value={p}>{p}</option>)}
                </select>
                {errors.rent_period && <div className="mt-1 text-xs text-rose-400">{errors.rent_period}</div>}
              </div>
            )}

            <div>
              <label className="mb-1 block text-xs text-slate-300">Title</label>
              <input value={data.title} onChange={e=>setData('title', e.target.value)} className="w-full rounded-xl bg-white/5 px-3 py-2 text-sm ring-1 ring-white/10" />
              {errors.title && <div className="mt-1 text-xs text-rose-400">{errors.title}</div>}
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label className="mb-1 block text-xs text-slate-300">Price</label>
                <input value={data.price} onChange={e=>setData('price', e.target.value)} type="number" step="0.01" className="w-full rounded-xl bg-white/5 px-3 py-2 text-sm ring-1 ring-white/10" />
              </div>
              <div>
                <label className="mb-1 block text-xs text-slate-300">Currency</label>
                <input value={data.currency} onChange={e=>setData('currency', e.target.value)} className="w-full rounded-xl bg-white/5 px-3 py-2 text-sm ring-1 ring-white/10" />
              </div>
              <div className="flex items-center gap-2 pt-6">
                <input id="neg" type="checkbox" checked={!!data.negotiable} onChange={e=>setData('negotiable', e.target.checked)} className="h-4 w-4 rounded border-white/20 bg-white/5" />
                <label htmlFor="neg" className="text-sm">Negotiable</label>
              </div>
            </div>

            {(isHouseLike || isPlot) && (
              <div className="grid gap-4 sm:grid-cols-3">
                {isHouseLike && (
                  <>
                    <div>
                      <label className="mb-1 block text-xs text-slate-300">Bedrooms</label>
                      <input value={data.bedrooms} onChange={e=>setData('bedrooms', e.target.value)} type="number" className="w-full rounded-xl bg-white/5 px-3 py-2 text-sm ring-1 ring-white/10" />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs text-slate-300">Bathrooms</label>
                      <input value={data.bathrooms} onChange={e=>setData('bathrooms', e.target.value)} type="number" className="w-full rounded-xl bg-white/5 px-3 py-2 text-sm ring-1 ring-white/10" />
                    </div>
                  </>
                )}
                <div>
                  <label className="mb-1 block text-xs text-slate-300">Area (m²)</label>
                  <input value={data.area_m2} onChange={e=>setData('area_m2', e.target.value)} type="number" step="0.01" className="w-full rounded-xl bg-white/5 px-3 py-2 text-sm ring-1 ring-white/10" />
                </div>
              </div>
            )}

            <div>
              <label className="mb-1 block text-xs text-slate-300">Address</label>
              <input value={data.address_text} onChange={e=>setData('address_text', e.target.value)} className="w-full rounded-xl bg-white/5 px-3 py-2 text-sm ring-1 ring-white/10" />
            </div>

            {isHouseLike && (
              <div className="transition-all duration-200">
                <label className="mb-1 block text-xs text-slate-300">Neighborhood</label>
                <input value={data.neighborhood || ''} onChange={e=>setData('neighborhood', e.target.value)} className="w-full rounded-xl bg-white/5 px-3 py-2 text-sm ring-1 ring-white/10" />
              </div>
            )}

            <div>
              <label className="mb-1 block text-xs text-slate-300">Description</label>
              <textarea value={data.description} onChange={e=>setData('description', e.target.value)} rows={5} className="w-full rounded-xl bg-white/5 px-3 py-2 text-sm ring-1 ring-white/10" />
            </div>

            {!isMaterialLike && (
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs text-slate-300">Contact phone</label>
                  <input value={data.contact_phone} onChange={e=>setData('contact_phone', e.target.value)} className="w-full rounded-xl bg-white/5 px-3 py-2 text-sm ring-1 ring-white/10" />
                </div>
                <div>
                  <label className="mb-1 block text-xs text-slate-300">WhatsApp</label>
                  <input value={data.contact_whatsapp} onChange={e=>setData('contact_whatsapp', e.target.value)} className="w-full rounded-xl bg-white/5 px-3 py-2 text-sm ring-1 ring-white/10" />
                </div>
              </div>
            )}

            <div className="pt-2">
              <button disabled={processing} className="rounded-full bg-blue-700 px-5 py-2 text-sm font-semibold text-white ring-1 ring-blue-500/40 transition hover:bg-blue-600 disabled:opacity-50">Save</button>
            </div>
          </form>
        </div>
      </div>
    </AuthenticatedLayout>
  );
}
