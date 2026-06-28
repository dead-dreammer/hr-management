import React, { useEffect, useState } from 'react';
import { Upload, Download, Trash2, AlertCircle } from 'lucide-react';
import api from '../../services/api';
import { Card, CardHeader, CardBody } from '../../components/common/Card';
import Button from '../../components/common/Button';
import toast from 'react-hot-toast';

export default function DocumentsPage() {
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);

  const load = () => {
    api.get('/documents')
      .then((r) => setDocuments(r.data.data || []))
      .catch(() => toast.error('Failed to load documents'))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const handleUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setUploading(true);
    try {
      // Get pre-signed upload URL
      const urlRes = await api.get('/documents/upload-url', {
        params: { filename: file.name, content_type: file.type },
      });
      const { upload_url, key } = urlRes.data.data;

      // Upload directly to S3
      await fetch(upload_url, { method: 'PUT', body: file, headers: { 'Content-Type': file.type } });

      // Register in DB
      const name = prompt('Document name:', file.name) || file.name;
      const type = prompt('Document type (id_copy, contract, certificate, policy):', 'certificate') || 'certificate';
      const expiryDate = prompt('Expiry date (YYYY-MM-DD), or leave blank:') || null;

      await api.post('/documents', { name, type, s3_key: key, file_size: file.size, mime_type: file.type, expiry_date: expiryDate });
      toast.success('Document uploaded');
      load();
    } catch (err) {
      toast.error('Upload failed');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const download = async (id) => {
    try {
      const r = await api.get(`/documents/${id}/download`);
      window.open(r.data.data.download_url, '_blank');
    } catch { toast.error('Failed to get download link'); }
  };

  const deleteDoc = async (id) => {
    if (!window.confirm('Delete this document?')) return;
    try {
      await api.delete(`/documents/${id}`);
      toast.success('Deleted');
      load();
    } catch { toast.error('Failed to delete'); }
  };

  const isExpiringSoon = (expiry) => {
    if (!expiry) return false;
    const days = (new Date(expiry) - new Date()) / (1000 * 60 * 60 * 24);
    return days <= 30;
  };

  return (
    <div style={{ padding: 24 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 700 }}>Documents</h1>
          <p style={{ color: 'var(--text-muted)' }}>Expiry alerts sent automatically 30, 14, and 7 days before</p>
        </div>
        <label style={{ display: 'flex', alignItems: 'center', gap: 6, background: 'var(--accent)', color: '#fff', padding: '7px 14px', borderRadius: 6, cursor: 'pointer', fontWeight: 500 }}>
          <Upload size={15} /> {uploading ? 'Uploading…' : 'Upload Document'}
          <input type="file" onChange={handleUpload} style={{ display: 'none' }} disabled={uploading} />
        </label>
      </div>

      <Card>
        <CardHeader title="Document Vault" />
        <CardBody style={{ padding: 0 }}>
          {loading ? <p style={{ padding: 20 }}>Loading…</p> : (
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Type</th>
                  <th>Employee</th>
                  <th>Expiry</th>
                  <th>Uploaded</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {documents.map((d) => (
                  <tr key={d.id}>
                    <td style={{ fontWeight: 500 }}>{d.name}</td>
                    <td><span className="badge badge-info">{d.type}</span></td>
                    <td>{d.employee_name || '—'}</td>
                    <td>
                      {d.expiry_date ? (
                        <span style={{ display: 'flex', alignItems: 'center', gap: 4, color: isExpiringSoon(d.expiry_date) ? 'var(--danger)' : 'var(--text)' }}>
                          {isExpiringSoon(d.expiry_date) && <AlertCircle size={13} />}
                          {new Date(d.expiry_date).toLocaleDateString('en-ZA')}
                        </span>
                      ) : '—'}
                    </td>
                    <td>{new Date(d.created_at).toLocaleDateString('en-ZA')}</td>
                    <td style={{ display: 'flex', gap: 6 }}>
                      <button onClick={() => download(d.id)} style={{ background: 'var(--accent)', color: '#fff', padding: '4px 8px', borderRadius: 4 }}><Download size={13} /></button>
                      <button onClick={() => deleteDoc(d.id)} style={{ background: 'var(--danger)', color: '#fff', padding: '4px 8px', borderRadius: 4 }}><Trash2 size={13} /></button>
                    </td>
                  </tr>
                ))}
                {documents.length === 0 && <tr><td colSpan={6} style={{ textAlign: 'center', color: 'var(--text-muted)', padding: 32 }}>No documents</td></tr>}
              </tbody>
            </table>
          )}
        </CardBody>
      </Card>
    </div>
  );
}
