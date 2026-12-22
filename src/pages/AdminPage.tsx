import { useCallback, useEffect, useMemo, useState } from 'react'
import type { ChangeEvent, FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  ArrowDown,
  ArrowUp,
  Check,
  ChevronRight,
  Cloud,
  Download,
  FileImage,
  LayoutDashboard,
  LogOut,
  Plus,
  Save,
  Settings,
  Trash2,
  Upload,
  UserRound,
} from 'lucide-react'
import { collectionLabels, defaultPortfolio } from '../data/defaultPortfolio'
import { isPortfolioData } from '../lib/portfolioValidation'
import { isSupabaseConfigured, supabase } from '../lib/supabase'
import type { CollectionKey, ContentValue, EditableRecord, PortfolioData } from '../types'

const collectionKeys = Object.keys(collectionLabels) as CollectionKey[]
const editorFields: Record<CollectionKey, EditableRecord> = {
  skills: { name: '', category: '', technologies: [] },
  projects: { title: '', description: '', category: '', status: 'In progress', technologies: [], image: '', images: [], video: '', githubUrl: '', demoUrl: '', date: '', featured: false, details: '' },
  experience: { organisation: '', role: '', startDate: '', endDate: '', description: '', responsibilities: [], technologies: [] },
  education: { institution: '', course: '', qualification: '', startYear: '', endYear: '', description: '' },
  certificates: { name: '', issuer: '', date: '', description: '', image: '', document: '', verificationUrl: '' },
  gallery: { caption: '', category: '', date: '', image: '', video: '', featured: false },
  services: { title: '', description: '' },
  testimonials: { name: '', role: '', testimonial: '', profileImage: '', visible: false },
  blog: { title: '', excerpt: '', body: '', category: '', date: '', coverImage: '', published: false },
  socialLinks: { platform: '', url: '' },
}

const navigationItems = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'profile', label: 'Profile', icon: UserRound },
  { id: 'about', label: 'About', icon: ChevronRight },
  ...collectionKeys.map((key) => ({ id: key, label: collectionLabels[key], icon: ChevronRight })),
  { id: 'appearance', label: 'Appearance', icon: Settings },
  { id: 'media', label: 'Media library', icon: FileImage },
  { id: 'settings', label: 'Settings & data', icon: Cloud },
]

function makeId(): string {
  return crypto.randomUUID()
}

function fieldLabel(key: string): string {
  return key.replace(/([a-z])([A-Z])/g, '$1 $2').replace(/Url$/, ' URL').replace(/^./, (letter) => letter.toUpperCase())
}

function mediaAccept(field: string): string | undefined {
  const normalized = field.toLowerCase()
  if (['image', 'images', 'photo', 'coverimage', 'profileimage'].includes(normalized)) {
    return 'image/jpeg,image/png,image/webp,image/gif,image/avif'
  }
  if (normalized === 'video') return 'video/mp4,video/webm'
  if (normalized === 'document') return 'application/pdf'
  return undefined
}

async function uploadPortfolioMedia(file: File): Promise<string> {
  if (!supabase) throw new Error('Supabase is not configured.')

  const allowedTypes = [
    'image/jpeg',
    'image/png',
    'image/webp',
    'image/gif',
    'image/avif',
    'video/mp4',
    'video/webm',
    'application/pdf',
  ]
  if (!allowedTypes.includes(file.type)) {
    throw new Error('Choose a JPG, PNG, WebP, GIF, AVIF, MP4, WebM, or PDF file.')
  }
  if (file.size > 50 * 1024 * 1024) {
    throw new Error('Files must be 50 MB or smaller.')
  }

  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '-')
  const path = `${crypto.randomUUID()}-${safeName}`
  const { data, error } = await supabase.storage
    .from('portfolio-media')
    .upload(path, file, { upsert: false })
  if (error) throw new Error(error.message)

  return supabase.storage.from('portfolio-media').getPublicUrl(data.path).data.publicUrl
}

function isLongText(key: string): boolean {
  return /description|details|body|intro|goal|testimonial|excerpt|caption|responsibilities/i.test(key)
}

export function AdminPage({
  content,
  loading,
  saving,
  error,
  onSave,
}: {
  content: PortfolioData
  loading: boolean
  saving: boolean
  error: string | null
  onSave: (content: PortfolioData) => Promise<void>
}) {
  const navigate = useNavigate()
  const [activeSection, setActiveSection] = useState('overview')
  const [localContent, setLocalContent] = useState<PortfolioData | null>(null)
  const draft = localContent ?? content
  const setDraft = useCallback((next: PortfolioData | ((current: PortfolioData) => PortfolioData)) => {
    setLocalContent((current) => typeof next === 'function' ? next(current ?? content) : next)
  }, [content])
  const [userEmail, setUserEmail] = useState('')
  const [isAdmin, setIsAdmin] = useState(false)
  const [accessChecking, setAccessChecking] = useState(true)
  const [notice, setNotice] = useState('')
  const [uploading, setUploading] = useState(false)
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [localDraftAvailable, setLocalDraftAvailable] = useState(() => {
    try {
      return Boolean(localStorage.getItem('faskeytech-content-draft'))
    } catch {
      return false
    }
  })

  useEffect(() => {
    let active = true
    async function checkAccess() {
      if (!supabase) {
        setAccessChecking(false)
        return
      }
      const { data: sessionData, error: sessionError } = await supabase.auth.getSession()
      if (sessionError) {
        setNotice(`Could not check the current session: ${sessionError.message}`)
        setAccessChecking(false)
        return
      }
      if (!sessionData.session) {
        navigate('/admin/login', { replace: true })
        return
      }
      setUserEmail(sessionData.session.user.email ?? '')
      const { data: adminResult, error: adminError } = await supabase.rpc('is_portfolio_admin')
      if (!active) return
      setIsAdmin(!adminError && adminResult === true)
      if (adminError) setNotice(`Could not verify admin access: ${adminError.message}`)
      setAccessChecking(false)
    }
    void checkAccess()
    const { data: listener } = supabase?.auth.onAuthStateChange((_event, session) => {
      if (!session) navigate('/admin/login', { replace: true })
      else setUserEmail(session.user.email ?? '')
    }) ?? { data: { subscription: { unsubscribe: () => undefined } } }
    return () => {
      active = false
      listener.subscription.unsubscribe()
    }
  }, [navigate])

  const setObjectValue = useCallback((key: 'profile' | 'about' | 'appearance', field: string, value: ContentValue) => {
    setDraft((current) => ({ ...current, [key]: { ...current[key], [field]: value } }))
  }, [setDraft])

  const collection = useMemo(() => {
    if (!collectionKeys.includes(activeSection as CollectionKey)) return []
    return draft[activeSection as CollectionKey]
  }, [activeSection, draft])

  function updateCollection(nextItems: EditableRecord[]) {
    if (collectionKeys.includes(activeSection as CollectionKey)) {
      setDraft((current) => ({ ...current, [activeSection]: nextItems }))
    }
  }

  function addEntry() {
    const key = activeSection as CollectionKey
    updateCollection([...collection, { id: makeId(), ...editorFields[key] }])
    setNotice('New item added. Fill in its details, then save to Supabase.')
  }

  function updateEntry(index: number, field: string, value: ContentValue) {
    updateCollection(collection.map((item, currentIndex) => currentIndex === index ? { ...item, [field]: value } : item))
  }

  function removeEntry(index: number) {
    const itemName = String(collection[index]?.title ?? collection[index]?.name ?? collection[index]?.role ?? 'this item')
    if (!window.confirm(`Delete "${itemName}"? This will take effect after saving.`)) return
    updateCollection(collection.filter((_, currentIndex) => currentIndex !== index))
    setNotice('Item removed from this draft. Save to apply the change online.')
  }

  function moveEntry(index: number, direction: -1 | 1) {
    const nextIndex = index + direction
    if (nextIndex < 0 || nextIndex >= collection.length) return
    const reordered = [...collection]
    ;[reordered[index], reordered[nextIndex]] = [reordered[nextIndex], reordered[index]]
    updateCollection(reordered)
  }

  async function saveToSupabase() {
    setNotice('')
    try {
      await onSave(draft)
      setNotice('Portfolio saved to Supabase and published to the public site.')
      setLocalDraftAvailable(false)
      try {
        localStorage.removeItem('faskeytech-content-draft')
      } catch {
        setNotice('Portfolio saved to Supabase and published. The browser-only draft could not be removed.')
      }
    } catch {
      setNotice('The save failed. Check the Supabase setup, database policies, and the error message above.')
    }
  }

  function saveLocalDraft() {
    try {
      localStorage.setItem('faskeytech-content-draft', JSON.stringify(draft))
      setLocalDraftAvailable(true)
      setNotice('Draft saved in this browser only. It is not published to your live site.')
    } catch (draftError) {
      setNotice(`Could not save this browser draft: ${draftError instanceof Error ? draftError.message : String(draftError)}`)
    }
  }

  function restoreLocalDraft() {
    const serialized = localStorage.getItem('faskeytech-content-draft')
    if (!serialized || !window.confirm('Replace the current editor content with the saved browser draft?')) return
    try {
      const parsed: unknown = JSON.parse(serialized)
      if (!isPortfolioData(parsed)) throw new Error('The saved draft has an unexpected structure.')
      setDraft(parsed)
      setNotice('Browser draft restored. Save to Supabase when you are ready to publish.')
    } catch (draftError) {
      setNotice(`Could not restore the browser draft: ${draftError instanceof Error ? draftError.message : String(draftError)}`)
    }
  }

  function exportJson() {
    const blob = new Blob([JSON.stringify(draft, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = 'faskeytech-portfolio.json'
    anchor.click()
    window.setTimeout(() => URL.revokeObjectURL(url), 1000)
    setNotice('Portfolio data exported as JSON.')
  }

  async function importJson(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    if (!file) return
    try {
      const parsed: unknown = JSON.parse(await file.text())
      if (!isPortfolioData(parsed)) throw new Error('The JSON does not contain the expected portfolio sections.')
      if (!window.confirm('Replace the current editor content with this imported portfolio file?')) return
      setDraft(parsed)
      setNotice('JSON imported as an unsaved draft. Save to Supabase to publish it.')
    } catch (importError) {
      setNotice(`Import failed: ${importError instanceof Error ? importError.message : String(importError)}`)
    } finally {
      event.target.value = ''
    }
  }

  async function uploadMedia(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    setUploading(true)
    setNotice('')
    try {
      const publicUrl = await uploadPortfolioMedia(file)
      try {
        await navigator.clipboard.writeText(publicUrl)
        setNotice(`Uploaded successfully. Public URL copied: ${publicUrl}`)
      } catch {
        setNotice(`Uploaded successfully. Use this public URL in a content item's media field: ${publicUrl}`)
      }
    } catch (uploadError) {
      setNotice(`Upload failed: ${uploadError instanceof Error ? uploadError.message : String(uploadError)}`)
    } finally {
      setUploading(false)
    }
  }

  async function uploadEditorMedia(file: File): Promise<string> {
    setUploading(true)
    setNotice('')
    try {
      const publicUrl = await uploadPortfolioMedia(file)
      setNotice('File uploaded. The media URL has been added to this draft; save changes to publish it.')
      return publicUrl
    } catch (uploadError) {
      setNotice(`Upload failed: ${uploadError instanceof Error ? uploadError.message : String(uploadError)}`)
      throw uploadError
    } finally {
      setUploading(false)
    }
  }

  async function logout() {
    if (!supabase) return
    const { error: logoutError } = await supabase.auth.signOut()
    if (logoutError) {
      setNotice(`Could not sign out: ${logoutError.message}`)
      return
    }
    navigate('/admin/login', { replace: true })
  }

  async function changePassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!supabase) return
    if (newPassword.length < 8) {
      setNotice('Choose a password with at least 8 characters.')
      return
    }
    if (newPassword !== confirmPassword) {
      setNotice('The password confirmation does not match.')
      return
    }
    const { error: passwordError } = await supabase.auth.updateUser({ password: newPassword })
    if (passwordError) {
      setNotice(`Password update failed: ${passwordError.message}`)
      return
    }
    setNewPassword('')
    setConfirmPassword('')
    setNotice('Your Supabase password has been updated.')
  }

  if (accessChecking || loading) {
    return <main className="admin-loading"><span className="loading-spinner" /> Checking your admin access…</main>
  }

  if (!isAdmin) {
    return (
      <main className="auth-page">
        <section className="auth-card">
          <div className="auth-icon"><UserRound size={20} /></div>
          <span className="eyebrow">Admin access required</span>
          <h1>Not authorized.</h1>
          <p>{userEmail ? `${userEmail} is signed in, but is not on the portfolio admin allow-list.` : 'Sign in to your Supabase admin account to continue.'}</p>
          {notice && <div className="notice notice-error">{notice}</div>}
          <div className="hero-actions">
            <Link to="/admin/login" className="button button-primary">Sign in</Link>
            <Link to="/" className="button button-quiet">Back to portfolio</Link>
          </div>
        </section>
      </main>
    )
  }

  const itemCount = collectionKeys.reduce((total, key) => total + draft[key].length, 0)
  const activeLabel = navigationItems.find((item) => item.id === activeSection)?.label ?? 'Overview'

  return (
    <div className="admin-layout">
      <aside className="admin-sidebar">
        <Link className="wordmark" to="/"><span className="wordmark-mark">F</span><span>FaskeyTech</span></Link>
        <div className="sidebar-label">WORKSPACE</div>
        <nav className="admin-nav" aria-label="Admin sections">
          {navigationItems.map(({ id, label, icon: Icon }) => (
            <button type="button" className={activeSection === id ? 'active' : ''} key={id} onClick={() => setActiveSection(id)}>
              <Icon size={16} /> <span>{label}</span>{activeSection === id && <ChevronRight className="nav-chevron" size={14} />}
            </button>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="admin-user"><span className="avatar-small">{userEmail.slice(0, 1).toUpperCase() || 'A'}</span><span><strong>Admin</strong><small>{userEmail}</small></span></div>
          <button className="sidebar-logout" onClick={() => void logout()}><LogOut size={15} /> Sign out</button>
        </div>
      </aside>

      <main className="admin-main">
        <header className="admin-topbar">
          <div><span className="micro-label">FASKEYTECH / ADMIN</span><h1>{activeLabel}</h1></div>
          <div className="admin-top-actions">
            <Link className="button button-small button-quiet" to="/" target="_blank"><ArrowUp size={14} /> View site</Link>
            <button className="button button-small button-primary" onClick={() => void saveToSupabase()} disabled={saving || !isSupabaseConfigured}><Save size={14} /> {saving ? 'Saving…' : 'Save changes'}</button>
          </div>
        </header>
        {(error || notice) && <div className={`notice ${error ? 'notice-error' : 'notice-success'}`} role="status">{error || notice}</div>}

        {activeSection === 'overview' && (
          <section className="admin-content">
            <div className="welcome-panel">
              <span className="eyebrow">Your creative workspace</span>
              <h2>Good to see you, Obiora.</h2>
              <p>Manage your portfolio content here. Saved changes are stored in Supabase and appear on the public site.</p>
              <Link to="/" target="_blank" className="button button-primary">Preview portfolio <ArrowUp size={15} /></Link>
            </div>
            <div className="dashboard-stats">
              <article><span>Content items</span><strong>{itemCount}</strong><small>Across editable sections</small></article>
              <article><span>Project drafts</span><strong>{draft.projects.length}</strong><small>Portfolio projects</small></article>
              <article><span>Connection</span><strong className="online-label"><span className="status-dot" /> Supabase</strong><small>Cloud content storage</small></article>
            </div>
            <div className="admin-panel">
              <div className="panel-title"><div><span className="micro-label">QUICK ACCESS</span><h2>Manage your content</h2></div></div>
              <div className="quick-links">
                {['projects', 'skills', 'education', 'blog', 'socialLinks'].map((key) => <button key={key} onClick={() => setActiveSection(key)}><span>{collectionLabels[key]}</span><ArrowUp size={15} /></button>)}
              </div>
            </div>
            <div className="notice notice-info">Changes are published when you save them. Browser drafts are only stored on this device and are not online backups.</div>
          </section>
        )}

        {(activeSection === 'profile' || activeSection === 'about' || activeSection === 'appearance') && (
          <ObjectEditor
            title={activeLabel}
            values={draft[activeSection]}
            onChange={(field, value) => setObjectValue(activeSection, field, value)}
            onUpload={uploadEditorMedia}
          />
        )}

        {collectionKeys.includes(activeSection as CollectionKey) && (
          <section className="admin-content">
            <div className="collection-toolbar">
              <div><h2>{collection.length} {collection.length === 1 ? 'entry' : 'entries'}</h2><p>Changes remain a draft until you save them to Supabase.</p></div>
              <button className="button button-primary" onClick={addEntry}><Plus size={16} /> Add {activeLabel.toLowerCase().replace(/s$/, '')}</button>
            </div>
            {collection.length === 0 && <div className="empty-admin"><span className="admin-empty-icon"><FileImage size={20} /></span><h3>No {activeLabel.toLowerCase()} yet</h3><p>Add your first item. It will be visible on your website after saving.</p><button className="button button-quiet" onClick={addEntry}><Plus size={15} /> Add entry</button></div>}
            <div className="admin-entry-list">
              {collection.map((item, index) => (
                <article className="admin-entry" key={String(item.id ?? index)}>
                  <div className="entry-heading">
                    <div className="entry-title"><span className="card-index">{String(index + 1).padStart(2, '0')}</span><h3>{String(item.title ?? item.name ?? item.role ?? item.platform ?? item.institution ?? `Entry ${index + 1}`) || `Entry ${index + 1}`}</h3></div>
                    <div className="entry-controls">
                      <button className="icon-button" disabled={index === 0} onClick={() => moveEntry(index, -1)} aria-label="Move up"><ArrowUp size={15} /></button>
                      <button className="icon-button" disabled={index === collection.length - 1} onClick={() => moveEntry(index, 1)} aria-label="Move down"><ArrowDown size={15} /></button>
                      <button className="icon-button danger-icon" onClick={() => removeEntry(index)} aria-label="Delete entry"><Trash2 size={15} /></button>
                    </div>
                  </div>
                  <div className="entry-fields">
                    {Object.entries({ ...editorFields[activeSection as CollectionKey], ...item })
                      .filter(([key]) => key !== 'id')
                      .map(([field, value]) => (
                        <FieldEditor
                          key={field}
                          field={field}
                          value={value}
                          onChange={(next) => updateEntry(index, field, next)}
                          onUpload={uploadEditorMedia}
                        />
                      ))}
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}

        {activeSection === 'media' && (
          <section className="admin-content">
            <div className="admin-panel media-panel">
              <span className="eyebrow">Supabase Storage</span>
              <h2>Upload portfolio media</h2>
              <p>Upload an image, video, or PDF to the public portfolio-media bucket. The uploaded file gets a public URL that you can paste into a project's image, gallery, or certificate field.</p>
              <label className="upload-drop">
                <input type="file" accept="image/jpeg,image/png,image/webp,image/gif,image/avif,video/mp4,video/webm,application/pdf" onChange={(event) => void uploadMedia(event)} disabled={uploading} />
                <Upload size={23} />
                <strong>{uploading ? 'Uploading…' : 'Choose a file to upload'}</strong>
                <small>Images, MP4/WebM video, or PDF · maximum 50 MB</small>
              </label>
            </div>
            <div className="notice notice-info">After upload, use the copied URL in the relevant content field. Storage is public for visitors to view; only authenticated, allow-listed admins can upload or delete files.</div>
          </section>
        )}

        {activeSection === 'settings' && (
          <section className="admin-content settings-stack">
            <div className="admin-panel">
              <span className="eyebrow">Content safety</span>
              <h2>Save and restore</h2>
              <p>Supabase is the live source of truth. A local draft is only a browser copy on this device.</p>
              <div className="settings-actions">
                <button className="button button-quiet" onClick={saveLocalDraft}><Save size={15} /> Save local draft</button>
                <button className="button button-quiet" onClick={restoreLocalDraft} disabled={!localDraftAvailable}><Check size={15} /> Restore local draft</button>
                <button className="button button-quiet" onClick={exportJson}><Download size={15} /> Export JSON</button>
                <label className="button button-quiet file-import"><Upload size={15} /> Import JSON<input type="file" accept="application/json,.json" onChange={(event) => void importJson(event)} /></label>
                <button className="button button-quiet" onClick={() => {
                  if (window.confirm('Replace your current editor with the original starter content? Save afterward to publish the reset.')) setDraft(defaultPortfolio)
                }}>Restore starter content</button>
              </div>
            </div>
            <div className="admin-panel">
              <span className="eyebrow">Publishing workflow</span>
              <h2>Changes go live when saved</h2>
              <ol className="publishing-steps">
                <li>Edit content in this dashboard.</li><li>Save changes to Supabase.</li><li>Refresh the portfolio to verify the published result.</li>
              </ol>
              <p>Export JSON is useful as a backup. Never put a Supabase service-role key in the browser or a Vite environment variable prefixed with VITE_.</p>
            </div>
            <div className="admin-panel">
              <span className="eyebrow">Account</span>
              <h2>Signed in as {userEmail || 'Admin'}</h2>
              <p>Change your password below. Use Supabase's dashboard for account recovery and authentication settings.</p>
              <form className="password-change-form" onSubmit={(event) => void changePassword(event)}>
                <label className="field-control">New password<input type="password" autoComplete="new-password" value={newPassword} onChange={(event) => setNewPassword(event.target.value)} minLength={8} required /></label>
                <label className="field-control">Confirm new password<input type="password" autoComplete="new-password" value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} minLength={8} required /></label>
                <button className="button button-quiet" type="submit">Change password</button>
              </form>
              <button className="button button-quiet" onClick={() => void logout()}><LogOut size={15} /> Sign out</button>
            </div>
          </section>
        )}
      </main>
    </div>
  )
}

function ObjectEditor({
  title,
  values,
  onChange,
  onUpload,
}: {
  title: string
  values: EditableRecord
  onChange: (field: string, value: ContentValue) => void
  onUpload: (file: File) => Promise<string>
}) {
  const [newField, setNewField] = useState('')

  function addField(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const key = newField.trim().replace(/\s+/g, '')
    if (!key || Object.prototype.hasOwnProperty.call(values, key)) return
    onChange(key, '')
    setNewField('')
  }

  return (
    <section className="admin-content">
      <div className="admin-panel object-editor">
        <div className="panel-title"><div><span className="micro-label">SINGLETON CONTENT</span><h2>Edit {title.toLowerCase()}</h2></div></div>
        <div className="entry-fields">
          {Object.entries(values).map(([field, value]) => <FieldEditor key={field} field={field} value={value} onChange={(next) => onChange(field, next)} onUpload={onUpload} />)}
        </div>
        <form className="add-field-form" onSubmit={addField}>
          <input value={newField} onChange={(event) => setNewField(event.target.value)} placeholder="New field key (e.g. phone)" aria-label="New field key" />
          <button className="button button-quiet" type="submit"><Plus size={15} /> Add field</button>
        </form>
      </div>
    </section>
  )
}

function FieldEditor({
  field,
  value,
  onChange,
  onUpload,
}: {
  field: string
  value: ContentValue
  onChange: (value: ContentValue) => void
  onUpload?: (file: File) => Promise<string>
}) {
  const label = fieldLabel(field)
  const accept = mediaAccept(field)
  const imageUrls = Array.isArray(value)
    ? value.filter((item): item is string => typeof item === 'string' && item.startsWith('http'))
    : accept?.startsWith('image/') && typeof value === 'string' && value.startsWith('http')
      ? [value]
      : []

  if (typeof value === 'boolean') {
    return <label className="field-toggle"><span>{label}</span><input type="checkbox" checked={value} onChange={(event) => onChange(event.target.checked)} /></label>
  }
  if (Array.isArray(value)) {
    return (
      <div className="field-control field-wide">
        <label>{label}<textarea aria-label={label} value={value.join(', ')} rows={2} onChange={(event) => onChange(event.target.value.split(/[,\n]/).map((part) => part.trim()).filter(Boolean))} /></label>
        <span className="field-hint">Separate items with commas or new lines.</span>
        {accept && onUpload && (
          <MediaUploadControl
            accept={accept}
            label={`Add ${label.toLowerCase()}`}
            onUpload={onUpload}
            onUploaded={(url) => onChange([...value.filter((item): item is string => typeof item === 'string'), url])}
          />
        )}
        {imageUrls.length > 0 && <div className="field-image-previews">{imageUrls.map((url) => <img src={url} alt={`${label} preview`} key={url} loading="lazy" />)}</div>}
      </div>
    )
  }
  if (field === 'theme') {
    return <label className="field-control">{label}<select value={String(value ?? 'dark')} onChange={(event) => onChange(event.target.value)}><option value="dark">Dark</option><option value="light">Light</option></select></label>
  }
  if (/color$/i.test(field)) {
    return <label className="field-control">{label}<span className="color-field"><input type="color" value={String(value || '#76e4c2')} onChange={(event) => onChange(event.target.value)} /><input value={String(value ?? '')} onChange={(event) => onChange(event.target.value)} /></span></label>
  }
  const longText = isLongText(field)
  return (
    <div className={`field-control ${longText ? 'field-wide' : ''}`}>
      <label>{label}
        {longText
          ? <textarea aria-label={label} value={String(value ?? '')} rows={3} onChange={(event) => onChange(event.target.value)} />
          : <input aria-label={label} value={String(value ?? '')} onChange={(event) => onChange(event.target.value)} />}
      </label>
      {accept && onUpload && (
        <MediaUploadControl
          accept={accept}
          label={`Upload ${label.toLowerCase()}`}
          onUpload={onUpload}
          onUploaded={onChange}
        />
      )}
      {imageUrls.length > 0 && <div className="field-image-previews">{imageUrls.map((url) => <img src={url} alt={`${label} preview`} key={url} loading="lazy" />)}</div>}
    </div>
  )
}

function MediaUploadControl({
  accept,
  label,
  onUpload,
  onUploaded,
}: {
  accept: string
  label: string
  onUpload: (file: File) => Promise<string>
  onUploaded: (url: string) => void
}) {
  const [uploading, setUploading] = useState(false)

  async function handleUpload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    setUploading(true)
    try {
      const url = await onUpload(file)
      onUploaded(url)
    } catch {
      // The parent displays the upload error in the admin notice.
    } finally {
      setUploading(false)
    }
  }

  return (
    <label className="media-upload-control">
      <Upload size={14} />
      {uploading ? 'Uploading…' : label}
      <input type="file" accept={accept} onChange={(event) => void handleUpload(event)} disabled={uploading} />
    </label>
  )
}
