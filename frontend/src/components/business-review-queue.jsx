import { useEffect, useState } from 'react'
import { api } from '../services/api.js'

function Application({ applicant, refresh }) {
  const { business } = applicant
  const [expiry, setExpiry] = useState(business.verifiedUntil?.slice(0, 10) || '')
  const [note, setNote] = useState(business.note || '')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function decide(status) {
    setBusy(true)
    setError('')
    try {
      await api('/mobile/admin/verifications/' + applicant._id, {
        method: 'PATCH',
        body: { status, version: applicant.updatedAt, expires: expiry && expiry + 'T23:59:59.999Z', note },
      })
      refresh()
    } catch (issue) {
      setError(issue.message)
    } finally {
      setBusy(false)
    }
  }

  return <article className="dashboard-card">
    <h3>{business.company}</h3>
    <p>{business.kind.replaceAll('-', ' ')} · {business.status}</p>
    <p>{business.city}, {business.country} · {business.specialty}</p>
    {business.description && <p>{business.description}</p>}
    <p>Registration or license number <strong>{business.license}</strong></p>
    <p>{applicant.name} · {applicant.email} · {business.phone}</p>
    <p>{business.phoneVerifiedAt ? 'Phone confirmed by SMS' : 'Phone confirmation unavailable'}</p>
    <div className="dashboard-form">
      <label>Approval expiry <input type="date" value={expiry} onChange={event => setExpiry(event.target.value)} /></label>
      <label>Note to applicant <textarea value={note} maxLength={500} onChange={event => setNote(event.target.value)} /></label>
      {error && <p role="alert">{error}</p>}
      <div>
        <button type="button" disabled={busy || !expiry} onClick={() => decide('verified')}>Approve</button>{' '}
        <button type="button" disabled={busy} onClick={() => decide('pending')}>Keep in review</button>{' '}
        <button type="button" disabled={busy} onClick={() => decide('rejected')}>Request changes or reject</button>
      </div>
    </div>
  </article>
}

export default function BusinessReviewQueue() {
  const [queue, setQueue] = useState(null)
  const [reports, setReports] = useState(null)
  const [error, setError] = useState('')

  function refresh() {
    setError('')
    return Promise.allSettled([api('/mobile/admin/verifications'), api('/mobile/admin/reports')]).then(([applications, problems]) => {
      if (applications.status === 'fulfilled') setQueue(applications.value)
      if (problems.status === 'fulfilled') setReports(problems.value)
      const failed = [applications, problems].find(result => result.status === 'rejected')
      if (failed) setError(failed.reason.message)
    })
  }

  useEffect(() => { refresh() }, [])

  return <section className="dashboard-card wide-card">
    <h2>IndusLink business verification</h2>
    <p>Check the registration or trade license against the issuing authority and confirm the applicant represents the business before approving.</p>
    <p><a href="https://etrade.gov.et/business-license-checker" target="_blank" rel="noreferrer">Check an Ethiopian trade license</a></p>
    <button type="button" onClick={refresh}>Refresh applications</button>
    {error && <p role="alert">{error}</p>}
    {queue?.length === 0 && <p>No business applications yet.</p>}
    {queue?.map(applicant => <Application key={applicant._id + applicant.updatedAt} applicant={applicant} refresh={refresh} />)}
    <h3>Mobile problem reports</h3>
    {reports?.length === 0 && <p>No reports yet.</p>}
    {reports?.map(report => <article key={report._id} className="dashboard-card">
      <p>{report.text}</p>
      <small>{new Date(report.createdAt).toLocaleString()} · Account {report.owner}</small>
    </article>)}
  </section>
}
