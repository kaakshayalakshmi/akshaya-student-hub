/*
  Akshaya's Student Hub — single-file React + TypeScript example

  Run: node akshaya-student-hub.mjs
  Open: http://localhost:5173

  Requires Node.js 18+ and an internet connection in the browser (React,
  React Router, and Babel are loaded from public CDNs). The server uses only
  built-in Node modules. The first save creates student-data.json beside this
  file; that file persists your changes across restarts.

  This is a teaching example with a local fake REST API, not a production
  database or a replacement for server-side authentication and validation.
*/
import http from 'node:http'
import { readFile, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import path from 'node:path'

const port = Number(process.env.PORT || 5173)
const dataFile = path.join(path.dirname(fileURLToPath(import.meta.url)), 'student-data.json')
const seed = [
  { id: 1, name: 'Akshaya', email: 'akshaya@example.com', course: 'TypeScript Fundamentals', status: 'active' },
  { id: 2, name: 'Meera Shah', email: 'meera@example.com', course: 'React Router', status: 'active' },
]

async function loadStudents() {
  try { return JSON.parse(await readFile(dataFile, 'utf8')) }
  catch (error) { if (error.code === 'ENOENT') return seed; throw error }
}

function sendJson(response, status, value) {
  response.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' })
  response.end(JSON.stringify(value))
}

const page = String.raw`<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Akshaya's Student Hub</title>
  <style>
    *{box-sizing:border-box}body{margin:0;background:#f5f7fb;color:#17213a;font:16px system-ui,sans-serif}header{background:#111c39;padding:18px max(24px,calc((100% - 960px)/2));display:flex;align-items:center;justify-content:space-between;gap:15px;flex-wrap:wrap}header a{color:#dce6ff;text-decoration:none;margin-right:16px}header .brand{font-weight:800;color:white}main{max-width:960px;margin:auto;padding:52px 24px}h1{font-size:clamp(2rem,5vw,3rem);margin:0 0 16px}h2{font-size:1.15rem}p{line-height:1.6}.eyebrow{color:#4f46e5;font-weight:700;font-size:.8rem;letter-spacing:.08em;text-transform:uppercase}.button,button{display:inline-block;background:#4f46e5;color:white;text-decoration:none;border:0;border-radius:6px;padding:11px 16px;cursor:pointer;font:inherit;font-weight:700}.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:16px;margin-top:32px}.card{background:white;border:1px solid #dce3f0;border-radius:10px;padding:20px;margin:12px 0}.card p{margin:5px 0;color:#56657a}.heading{display:flex;justify-content:space-between;align-items:center;gap:16px;flex-wrap:wrap}form{max-width:520px;display:grid;gap:16px}label{display:grid;gap:6px;font-weight:700}input,select{font:inherit;padding:10px;border:1px solid #acbbce;border-radius:5px}button{justify-self:start}.error{color:#b91c1c}a{color:#1d4ed8}code{background:#e6ebf5;padding:2px 5px;border-radius:4px}
  </style>
  <script type="importmap">{"imports":{"react":"https://esm.sh/react@18.3.1","react-dom/client":"https://esm.sh/react-dom@18.3.1/client?external=react","react-router-dom":"https://esm.sh/react-router-dom@6.30.1?external=react,react-dom","react-dom":"https://esm.sh/react-dom@18.3.1?external=react"}}</script>
  <script src="https://unpkg.com/@babel/standalone@7.26.10/babel.min.js"></script>
</head>
<body>
  <div id="root">Loading…</div>
  <script id="app-source" type="text/plain">
    import React, { useEffect, useState } from 'react'
    import { createRoot } from 'react-dom/client'
    import { BrowserRouter, Link, Outlet, Route, Routes, useNavigate, useParams } from 'react-router-dom'

    interface Student { id: number; name: string; email: string; course: string; status: 'active' | 'paused' }
    interface StudentInput { name: string; email: string; course: string; status: 'active' | 'paused' }
    interface StudentCardProps { student: Student; showLink?: boolean }

    async function api<T>(url: string, options?: RequestInit): Promise<T> {
      const response = await fetch(url, options)
      if (!response.ok) throw new Error('Request failed: ' + response.status)
      return response.json() as Promise<T>
    }

    function StudentCard({ student, showLink = true }: StudentCardProps) {
      return <article className="card"><h2>{student.name}</h2><p>{student.email}</p><p>{student.course} · {student.status}</p>{showLink && <Link to={'/students/' + student.id}>View profile →</Link>}</article>
    }
    function Layout() {
      return <><header><Link className="brand" to="/">Akshaya's Student Hub</Link><nav><Link to="/">Home</Link><Link to="/students">Students</Link><Link to="/about">About</Link></nav></header><main><Outlet /></main></>
    }
    function Home() {
      return <><p className="eyebrow">React + TypeScript practice</p><h1>Welcome, Akshaya!</h1><p>Explore typed components, real URLs, and a fake API in one example.</p><Link className="button" to="/students">Browse students</Link><div className="grid"><article className="card"><h2>TypeScript</h2><p>Interfaces describe the shape of data and component props.</p></article><article className="card"><h2>React Router</h2><p>Each view has its own URL that you can bookmark.</p></article><article className="card"><h2>Fake API</h2><p>The local server stores student records in a JSON file.</p></article></div></>
    }
    function Students() {
      const [students, setStudents] = useState<Student[]>([])
      const [loading, setLoading] = useState(true)
      const [error, setError] = useState('')
      useEffect(() => { api<Student[]>('/api/students').then(setStudents).catch(() => setError('Unable to load students.')).finally(() => setLoading(false)) }, [])
      return <><div className="heading"><div><p className="eyebrow">GET /api/students</p><h1>Students</h1></div><Link className="button" to="/students/new">Add student</Link></div>{loading && <p>Loading…</p>}{error && <p className="error">{error}</p>}{students.map(student => <StudentCard key={student.id} student={student} />)}</>
    }
    function Detail() {
      const { studentId } = useParams()
      const [student, setStudent] = useState<Student | null>(null)
      const [error, setError] = useState('')
      useEffect(() => { setStudent(null); setError(''); api<Student>('/api/students/' + encodeURIComponent(studentId || '')).then(setStudent).catch(() => setError('Student not found or API unavailable.')) }, [studentId])
      return <><p className="eyebrow">Student profile</p><h1>Student details</h1>{error ? <p className="error">{error}</p> : student ? <StudentCard student={student} showLink={false} /> : <p>Loading…</p>}<Link to="/students">← Back to students</Link></>
    }
    interface StudentFormProps { onSave: (student: StudentInput) => Promise<void> }
    function StudentForm({ onSave }: StudentFormProps) {
      const [form, setForm] = useState<StudentInput>({ name: '', email: '', course: '', status: 'active' })
      const [saving, setSaving] = useState(false)
      const [error, setError] = useState('')
      async function submit(event: React.FormEvent<HTMLFormElement>) { event.preventDefault(); setSaving(true); setError(''); try { await onSave(form) } catch { setError('Could not save the student. Please try again.') } finally { setSaving(false) } }
      return <form onSubmit={submit}><label>Name<input required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} /></label><label>Email<input required type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} /></label><label>Course<input required value={form.course} onChange={e => setForm({ ...form, course: e.target.value })} /></label><label>Status<select value={form.status} onChange={e => setForm({ ...form, status: e.target.value as StudentInput['status'] })}><option value="active">Active</option><option value="paused">Paused</option></select></label>{error && <p className="error">{error}</p>}<button disabled={saving}>{saving ? 'Saving…' : 'Create student'}</button></form>
    }
    function NewStudent() {
      const navigate = useNavigate()
      async function save(student: StudentInput) { const created = await api<Student>('/api/students', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(student) }); navigate('/students/' + created.id) }
      return <><p className="eyebrow">POST /api/students</p><h1>Add a student</h1><StudentForm onSave={save} /></>
    }
    function About() { return <><h1>How it works</h1><p>TSX components use interfaces to describe props and student data. React Router maps browser URLs to screens. The Node server provides a small fake REST API and saves new records to <code>student-data.json</code>.</p><p>Babel removes TypeScript types in the browser; it does not type-check them. Use a TypeScript project with <code>tsc</code> for full type checking.</p></> }
    function App() { return <Routes><Route element={<Layout />}><Route index element={<Home />} /><Route path="students" element={<Students />} /><Route path="students/new" element={<NewStudent />} /><Route path="students/:studentId" element={<Detail />} /><Route path="about" element={<About />} /><Route path="*" element={<><h1>Page not found</h1><Link to="/">Go home</Link></>} /></Route></Routes> }
    createRoot(document.getElementById('root')!).render(<BrowserRouter><App /></BrowserRouter>)
  </script>
  <script>
    try {
      const source = document.getElementById('app-source').textContent;
      const compiled = Babel.transform(source, { filename: 'app.tsx', presets: [['typescript', { allExtensions: true, isTSX: true }], ['react', { runtime: 'classic' }]] }).code;
      const script = document.createElement('script');
      script.type = 'module';
      script.src = URL.createObjectURL(new Blob([compiled], { type: 'text/javascript' }));
      script.onerror = () => { document.getElementById('root').textContent = 'Could not load the app. Check your internet connection and refresh.' };
      document.body.appendChild(script);
    } catch (error) { document.getElementById('root').textContent = 'Could not start the app: ' + error.message }
  </script>
</body>
</html>`

http.createServer(async (request, response) => {
  try {
    const url = new URL(request.url, 'http://localhost')
    const match = url.pathname.match(/^\/api\/students\/(\d+)$/)
    if (request.method === 'GET' && url.pathname === '/api/students') return sendJson(response, 200, await loadStudents())
    if (request.method === 'GET' && match) {
      const student = (await loadStudents()).find(item => item.id === Number(match[1]))
      return sendJson(response, student ? 200 : 404, student || { error: 'Student not found' })
    }
    if (request.method === 'POST' && url.pathname === '/api/students') {
      let body = ''
      for await (const chunk of request) { body += chunk; if (body.length > 10000) return sendJson(response, 413, { error: 'Request too large' }) }
      let input
      try { input = JSON.parse(body) } catch { return sendJson(response, 400, { error: 'Invalid JSON' }) }
      if (!input || ['name', 'email', 'course'].some(key => typeof input[key] !== 'string' || !input[key].trim()) || !['active', 'paused'].includes(input.status)) return sendJson(response, 400, { error: 'Invalid student' })
      const students = await loadStudents()
      const student = { id: Math.max(0, ...students.map(item => item.id)) + 1, name: input.name.trim(), email: input.email.trim(), course: input.course.trim(), status: input.status }
      students.push(student)
      await writeFile(dataFile, JSON.stringify(students, null, 2) + '\n')
      return sendJson(response, 201, student)
    }
    if (url.pathname.startsWith('/api/')) return sendJson(response, 404, { error: 'Not found' })
    if (request.method !== 'GET') { response.writeHead(405); return response.end() }
    response.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' })
    response.end(page)
  } catch (error) { console.error(error); sendJson(response, 500, { error: 'Server error' }) }
}).listen(port, '127.0.0.1', () => console.log('Student Hub running at http://localhost:' + port))

