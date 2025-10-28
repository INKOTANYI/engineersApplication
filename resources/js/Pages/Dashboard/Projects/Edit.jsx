import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import ContactSupportModal from '@/Components/ContactSupportModal.jsx';
import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { useEffect, useState } from 'react';

export default function Edit() {
  const { props } = usePage();
  const project = props.project || {};
  const provinces = props.provinces || [];
  const { data, setData, put, processing, errors, progress } = useForm({
    name: project.name || '',
    status: project.status || 'idea',
    description: project.description || '',
    province_id: project.province_id || '',
    district_id: project.district_id || '',
    sector_id: project.sector_id || '',
    images: [],
    diagram: null,
  });
  const [previews, setPreviews] = useState([]);
  const [diagramPreview, setDiagramPreview] = useState('');
  const [supportOpen, setSupportOpen] = useState(false);
  const [districts, setDistricts] = useState([]);
  const [sectors, setSectors] = useState([]);

  useEffect(() => () => { previews.forEach(u=>URL.revokeObjectURL(u)); }, [previews]);

  const onFiles = (files) => {
    const list = Array.from(files || []);
    setData('images', list);
    setPreviews(list.map(f => URL.createObjectURL(f)));
  };
  const onDiagram = (file) => {
    const f = file && file[0];
    setData('diagram', f || null);
    setDiagramPreview(f ? URL.createObjectURL(f) : '');
  };

  useEffect(() => {
    if (!data.province_id) { setDistricts([]); setData('district_id',''); setSectors([]); setData('sector_id',''); return; }
    const url = route('locations.districts', { province_id: data.province_id });
    fetch(url).then(r=>r.json()).then((d)=>{ setDistricts(d||[]); }).catch(()=>setDistricts([]));
  }, [data.province_id]);
  useEffect(() => {
    if (!data.district_id) { setSectors([]); setData('sector_id',''); return; }
    const url = route('locations.sectors', { district_id: data.district_id });
    fetch(url).then(r=>r.json()).then((d)=>{ setSectors(d||[]); }).catch(()=>setSectors([]));
  }, [data.district_id]);

  const submit = (e) => {
    e.preventDefault();
    put(route('projects.update', project.id), { forceFormData: true, replace: true });
  };

  return (
    <AuthenticatedLayout header={<h2 className="text-xl font-semibold text-gray-800">Edit Project</h2>}>
      <Head title={`Edit: ${project.name || ''}`} />
      <div className="py-8">
        <div className="mx-auto max-w-3xl px-4">
          <form onSubmit={submit} className="card space-y-4 p-6" encType="multipart/form-data">
            <div>
              <label className="block text-sm font-medium text-gray-700">Project name</label>
              <input type="text" value={data.name} onChange={e=>setData('name', e.target.value)} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-600 focus:ring-blue-600" required />
              {errors.name && <div className="mt-1 text-sm text-red-600">{errors.name}</div>}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Status</label>
              <select value={data.status} onChange={e=>setData('status', e.target.value)} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-600 focus:ring-blue-600">
                <option value="idea">Idea</option>
                <option value="ongoing">Ongoing</option>
                <option value="finished">Finished</option>
              </select>
              {errors.status && <div className="mt-1 text-sm text-red-600">{errors.status}</div>}
            </div>
            <div className="grid gap-4 md:grid-cols-3">
              <div>
                <label className="block text-sm font-medium text-gray-700">Province</label>
                <select value={data.province_id} onChange={e=>setData('province_id', e.target.value)} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-600 focus:ring-blue-600">
                  <option value="">Select province</option>
                  {provinces.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                </select>
                {errors.province_id && <div className="mt-1 text-sm text-red-600">{errors.province_id}</div>}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">District</label>
                <select value={data.district_id} onChange={e=>setData('district_id', e.target.value)} disabled={!data.province_id} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm disabled:bg-gray-50 disabled:text-gray-400 focus:border-blue-600 focus:ring-blue-600">
                  <option value="">{data.province_id ? 'Select district' : 'Select province first'}</option>
                  {districts.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
                </select>
                {errors.district_id && <div className="mt-1 text-sm text-red-600">{errors.district_id}</div>}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Sector</label>
                <select value={data.sector_id} onChange={e=>setData('sector_id', e.target.value)} disabled={!data.district_id} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm disabled:bg-gray-50 disabled:text-gray-400 focus:border-blue-600 focus:ring-blue-600">
                  <option value="">{data.district_id ? 'Select sector' : 'Select district first'}</option>
                  {sectors.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
                {errors.sector_id && <div className="mt-1 text-sm text-red-600">{errors.sector_id}</div>}
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Description</label>
              <textarea value={data.description} onChange={e=>setData('description', e.target.value)} rows={5} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-600 focus:ring-blue-600" />
              {errors.description && <div className="mt-1 text-sm text-red-600">{errors.description}</div>}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Add more images</label>
              <input type="file" multiple accept="image/*" onChange={e=>onFiles(e.target.files)} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-600 focus:ring-blue-600" />
              {previews.length > 0 && (
                <div className="mt-3 grid grid-cols-3 gap-2">
                  {previews.map((src, idx) => (
                    <img key={idx} src={src} className="aspect-video w-full rounded-md object-cover" />
                  ))}
                </div>
              )}
              {progress && (
                <div className="mt-2 h-2 w-full overflow-hidden rounded bg-gray-100">
                  <div className="h-2 bg-blue-600" style={{ width: progress.percentage + '%' }} />
                </div>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Diagram (optional)</label>
              <input type="file" accept="image/*" onChange={e=>onDiagram(e.target.files)} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-600 focus:ring-blue-600" />
              {errors.diagram && <div className="mt-1 text-sm text-red-600">{errors.diagram}</div>}
              {diagramPreview && (
                <div className="mt-3">
                  <img src={diagramPreview} className="aspect-video w-full max-w-sm rounded-md object-cover" />
                </div>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">Current images</label>
              <div className="mt-2 grid grid-cols-3 gap-2">
                {(project.images || []).map(img => (
                  <img key={img.id} src={img.path} className="aspect-video w-full rounded-md object-cover" />
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between">
              <Link href={route('projects.index')} className="rounded-md border border-gray-200 bg-white px-4 py-2 text-sm text-gray-700 hover:bg-gray-50">Back</Link>
              <div className="flex items-center gap-2">
                <button type="button" onClick={()=>setSupportOpen(true)} className="rounded-full bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-600">Contact</button>
                <button type="submit" disabled={processing} className="rounded-full bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white shadow hover:bg-blue-600 disabled:opacity-50">Save Changes</button>
              </div>
            </div>
          </form>
        </div>
      </div>
      <ContactSupportModal
        open={supportOpen}
        onClose={()=>setSupportOpen(false)}
        initialSubject={`Project Inquiry: ${project.name || ''}`}
        initialMessage={`Hello, I have a question about my project "${project.name || ''}" (ID ${project.id}).\n\nDetails:`}
      />
    </AuthenticatedLayout>
  );
}
