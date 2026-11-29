import { useEffect, useId, useState } from 'react'
import { Clock, DollarSign, Loader2, Pencil, Plus, X } from 'lucide-react'
import { supabase } from '../../../lib/supabase'
import type { Service } from '../../../lib/types'
import { formatDuration, formatMoney } from '../../../lib/availability'
import PageHeader from '../PageHeader'

type FormState = {
  id: string | null
  name: string
  description: string
  duration_minutes: number
  price: number
  is_active: boolean
}

const EMPTY_FORM: FormState = {
  id: null,
  name: '',
  description: '',
  duration_minutes: 60,
  price: 60,
  is_active: true
}

export default function AdminServices() {
  const [services, setServices] = useState<Service[]>([])
  const [loading, setLoading] = useState(true)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [form, setForm] = useState<FormState>(EMPTY_FORM)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function load() {
    setLoading(true)
    try {
      const { data, error } = await supabase
        .from('services')
        .select('*')
        .order('created_at', { ascending: true })
      if (error) throw error
      setServices((data as Service[]) || [])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [])

  function openCreate() {
    setForm(EMPTY_FORM)
    setError(null)
    setDrawerOpen(true)
  }

  function openEdit(s: Service) {
    setForm({
      id: s.id,
      name: s.name,
      description: s.description || '',
      duration_minutes: s.duration_minutes,
      price: s.price,
      is_active: s.is_active
    })
    setError(null)
    setDrawerOpen(true)
  }

  async function save(e: React.FormEvent) {
    e.preventDefault()
    if (!form.name.trim()) {
      setError('Please enter a service name.')
      return
    }
    if (form.duration_minutes <= 0) {
      setError('Duration must be greater than zero.')
      return
    }
    setSaving(true)
    setError(null)
    try {
      const payload = {
        name: form.name.trim(),
        description: form.description.trim() || null,
        duration_minutes: form.duration_minutes,
        price: form.price,
        is_active: form.is_active
      }
      if (form.id) {
        const { error } = await supabase
          .from('services')
          .update(payload)
          .eq('id', form.id)
        if (error) throw error
      } else {
        const { error } = await supabase.from('services').insert(payload)
        if (error) throw error
      }
      setDrawerOpen(false)
      await load()
    } catch (err: any) {
      setError(err?.message || 'Unable to save service.')
    } finally {
      setSaving(false)
    }
  }

  async function toggleActive(s: Service) {
    const prev = services
    setServices((list) =>
      list.map((x) => (x.id === s.id ? { ...x, is_active: !x.is_active } : x))
    )
    const { error } = await supabase
      .from('services')
      .update({ is_active: !s.is_active })
      .eq('id', s.id)
    if (error) {
      setServices(prev)
      alert('Failed to update service.')
    }
  }

  return (
    <div>
      <PageHeader
        eyebrow="Service Menu"
        title="Grooming services"
        description="Add, edit and curate the services your studio offers. Inactive services stay here but won't appear on the booking page."
        actions={
          <button onClick={openCreate} className="btn-primary">
            <Plus className="h-4 w-4" />
            New service
          </button>
        }
      />

      {loading ? (
        <div className="flex items-center gap-2 text-ink-500 text-sm">
          <Loader2 className="h-4 w-4 animate-spin" /> Loading services…
        </div>
      ) : services.length === 0 ? (
        <div className="card p-14 text-center">
          <p className="text-ink-600 mb-5">
            You haven't added any services yet. Create your first grooming
            service to start accepting bookings.
          </p>
          <button onClick={openCreate} className="btn-primary">
            <Plus className="h-4 w-4" />
            Add a service
          </button>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {services.map((s) => (
            <div
              key={s.id}
              className={`card p-5 flex flex-col gap-3 ${
                !s.is_active ? 'opacity-70' : ''
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="font-display text-xl text-ink-900">
                    {s.name}
                  </div>
                  <div className="mt-1 text-xs text-ink-500 flex items-center gap-3">
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {formatDuration(s.duration_minutes)}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <DollarSign className="h-3 w-3" />
                      {formatMoney(s.price)}
                    </span>
                  </div>
                </div>
                <span
                  className={`badge border ${
                    s.is_active
                      ? 'bg-teal-50 border-teal-200 text-teal-700'
                      : 'bg-cream-100 border-cream-200 text-ink-500'
                  }`}
                >
                  {s.is_active ? 'Active' : 'Inactive'}
                </span>
              </div>

              {s.description && (
                <p className="text-sm text-ink-600 leading-relaxed line-clamp-3">
                  {s.description}
                </p>
              )}

              <div className="mt-auto pt-3 flex items-center gap-2">
                <button
                  onClick={() => openEdit(s)}
                  className="btn-secondary flex-1"
                >
                  <Pencil className="h-3.5 w-3.5" /> Edit
                </button>
                <button
                  onClick={() => toggleActive(s)}
                  className={`flex-1 rounded-full px-4 py-3 text-sm font-medium border transition
                    ${s.is_active
                      ? 'border-coral-200 text-coral-500 hover:bg-coral-50'
                      : 'border-teal-200 text-teal-700 hover:bg-teal-50'
                    }`}
                >
                  {s.is_active ? 'Deactivate' : 'Activate'}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {drawerOpen && (
        <ServiceDrawer
          form={form}
          setForm={setForm}
          onClose={() => setDrawerOpen(false)}
          onSave={save}
          saving={saving}
          error={error}
        />
      )}
    </div>
  )
}

function ServiceDrawer({
  form,
  setForm,
  onClose,
  onSave,
  saving,
  error
}: {
  form: FormState
  setForm: (f: FormState) => void
  onClose: () => void
  onSave: (e: React.FormEvent) => void
  saving: boolean
  error: string | null
}) {
  const uid = useId()
  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div className="absolute inset-0 bg-ink-900/40 backdrop-blur-sm" onClick={onClose} />
      <form
        onSubmit={onSave}
        className="relative w-full max-w-md bg-white shadow-card h-full overflow-y-auto flex flex-col"
      >
        <div className="p-6 border-b border-cream-200 flex items-start justify-between">
          <div>
            <div className="label mb-1">{form.id ? 'Edit service' : 'New service'}</div>
            <div className="font-display text-2xl">
              {form.id ? form.name || 'Untitled service' : 'Add a grooming service'}
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="h-9 w-9 rounded-full border border-ink-300/40 grid place-items-center"
            aria-label="Close"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-6 space-y-4 flex-1">
          <div>
            <label htmlFor={`${uid}-name`} className="label mb-1.5 inline-block">Service name</label>
            <input
              id={`${uid}-name`}
              className="input"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Full Grooming Session"
              required
            />
          </div>
          <div>
            <label htmlFor={`${uid}-description`} className="label mb-1.5 inline-block">Description</label>
            <textarea
              id={`${uid}-description`}
              className="textarea min-h-[110px]"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="What's included in this session?"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor={`${uid}-duration`} className="label mb-1.5 inline-block">Duration (min)</label>
              <input
                id={`${uid}-duration`}
                type="number"
                className="input"
                value={form.duration_minutes}
                min={5}
                step={5}
                onChange={(e) =>
                  setForm({ ...form, duration_minutes: parseInt(e.target.value || '0', 10) })
                }
                required
              />
            </div>
            <div>
              <label htmlFor={`${uid}-price`} className="label mb-1.5 inline-block">Price (USD)</label>
              <input
                id={`${uid}-price`}
                type="number"
                className="input"
                value={form.price}
                min={0}
                step={1}
                onChange={(e) =>
                  setForm({ ...form, price: parseFloat(e.target.value || '0') })
                }
                required
              />
            </div>
          </div>

          <label className="flex items-center gap-3 rounded-xl border border-cream-200 p-3 cursor-pointer">
            <input
              type="checkbox"
              checked={form.is_active}
              onChange={(e) => setForm({ ...form, is_active: e.target.checked })}
              className="h-4 w-4 rounded text-teal-700"
            />
            <div>
              <div className="text-sm text-ink-900 font-medium">Active</div>
              <div className="text-xs text-ink-500">
                Visible on the public booking page
              </div>
            </div>
          </label>

          {error && (
            <div className="rounded-xl bg-coral-50 border border-coral-200 text-coral-600 text-sm px-4 py-3">
              {error}
            </div>
          )}
        </div>

        <div className="p-6 border-t border-cream-200 bg-cream-50/60 flex items-center justify-end gap-2">
          <button type="button" onClick={onClose} className="btn-ghost">
            Cancel
          </button>
          <button type="submit" disabled={saving} className="btn-primary">
            {saving ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" /> Saving…
              </>
            ) : form.id ? (
              'Save changes'
            ) : (
              'Create service'
            )}
          </button>
        </div>
      </form>
    </div>
  )
}
