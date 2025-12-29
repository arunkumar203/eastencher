'use client';

import DynamicForm from '@/components/DynamicForm';
import { useState, useEffect } from 'react';

export default function AdminPage() {
    const [config, setConfig] = useState(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [msg, setMsg] = useState(null);

    const [validationError, setValidationError] = useState(null);
    const [previewData, setPreviewData] = useState({});

    const handlePreviewChange = (id, value) => {
        setPreviewData(prev => ({ ...prev, [id]: value }));
    };

    const fetchConfig = async () => {
        try {
            const res = await fetch('/api/config');
            const text = await res.text();
            try {
                const data = JSON.parse(text);
                if (data.success) {
                    setConfig(data.data);
                } else {
                    setMsg({ type: 'error', text: data.error || 'Failed to load config' });
                }
            } catch (e) {
                console.error('Invalid JSON response:', text);
                setMsg({ type: 'error', text: 'Server returned invalid response. See console.' });
            }
            setLoading(false);
        } catch (err) {
            console.error('Fetch error:', err);
            setMsg({ type: 'error', text: 'Network error loading config' });
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchConfig();
    }, []);

    // Real-time Validation
    useEffect(() => {
        if (!config) return;

        // Reset error
        setValidationError(null);

        if (!config.title.trim()) {
            setValidationError('Form title is required');
            return;
        }

        const ids = new Set();
        for (const field of config.fields) {
            const id = field.id.trim();
            if (!id) {
                setValidationError('All fields must have an ID');
                return;
            }
            if (!/^[a-zA-Z0-9_-]+$/.test(id)) {
                setValidationError(`Field ID "${id}" contains invalid characters.`);
                return;
            }
            if (ids.has(id)) {
                setValidationError(`Duplicate Field ID detected: "${id}"`);
                return;
            }
            ids.add(id);

            if (!field.label.trim()) {
                setValidationError(`Label is missing for field "${id}"`);
                return;
            }
            if (field.type === 'select' && (!field.options || field.options.length === 0)) {
                setValidationError(`Dropdown field "${field.label}" requires options`);
                return;
            }
        }
    }, [config]);

    const handleSave = async () => {
        setMsg(null);
        if (validationError) return; // double check

        setSaving(true);
        try {
            const res = await fetch('/api/config', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(config),
            });

            const text = await res.text();
            try {
                const data = JSON.parse(text);
                if (data.success) {
                    setMsg({ type: 'success', text: 'Configuration saved!' });
                    setTimeout(() => setMsg(null), 3000);
                } else {
                    setMsg({ type: 'error', text: data.error });
                }
            } catch (e) {
                console.error('Invalid JSON response:', text);
                setMsg({ type: 'error', text: 'Server error during save. See console.' });
            }
        } catch (err) {
            setMsg({ type: 'error', text: 'Error saving config' });
        } finally {
            setSaving(false);
        }
    };

    // ... helper functions (addField, removeField, etc.) remain the same

    const addField = () => {
        const newField = {
            id: `field_${Date.now()}`,
            label: 'New Field',
            type: 'text',
            required: false,
            placeholder: '',
            helpText: '',
            options: []
        };
        setConfig(prev => ({
            ...prev,
            fields: [...prev.fields, newField]
        }));
    };

    const removeField = (index) => {
        const newFields = [...config.fields];
        newFields.splice(index, 1);
        setConfig(prev => ({ ...prev, fields: newFields }));
    };

    const updateField = (index, key, value) => {
        const newFields = [...config.fields];
        newFields[index][key] = value;
        setConfig(prev => ({ ...prev, fields: newFields }));
    };



    if (loading) return <div className="container">Loading...</div>;

    return (
        <div className="container fade-in" style={{ maxWidth: '1400px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
            {/* Left Column: Editor */}
            <div>
                <div className="card">
                    <h1 className="title">Form Configuration</h1>

                    {msg && (
                        <div style={{ padding: '1rem', marginBottom: '1rem', background: msg.type === 'success' ? '#dcfce7' : '#fee2e2', color: msg.type === 'success' ? '#16a34a' : '#ef4444', borderRadius: 'var(--radius)' }}>
                            {msg.text}
                        </div>
                    )}

                    {validationError && (
                        <div style={{ padding: '1rem', marginBottom: '1rem', background: '#fee2e2', color: '#ef4444', borderRadius: 'var(--radius)', border: '1px solid #fca5a5' }}>
                            <strong>Cannot Save:</strong> {validationError}
                        </div>
                    )}

                    <div className="form-group">
                        <label className="label">Form Title</label>
                        <input
                            className="input"
                            value={config?.title || ''}
                            onChange={e => setConfig({ ...config, title: e.target.value })}
                        />
                    </div>

                    <h2 style={{ margin: '2rem 0 1rem' }}>Fields</h2>

                    {config?.fields.map((field, index) => (
                        <div key={index} className="field-editor" style={{ borderColor: validationError && validationError.includes(field.id) ? 'var(--danger)' : 'var(--border)' }}>
                            <div className="row">
                                <div className="col">
                                    <label className="label">ID (Unique)</label>
                                    <input
                                        className="input"
                                        value={field.id}
                                        style={{ borderColor: validationError && validationError.includes(field.id) ? 'var(--danger)' : '' }}
                                        onChange={e => updateField(index, 'id', e.target.value)}
                                    />
                                </div>
                                <div className="col">
                                    <label className="label">Label</label>
                                    <input
                                        className="input"
                                        value={field.label}
                                        onChange={e => updateField(index, 'label', e.target.value)}
                                    />
                                </div>
                                <div className="col">
                                    <label className="label">Type</label>
                                    <select
                                        className="select"
                                        value={field.type}
                                        onChange={e => updateField(index, 'type', e.target.value)}
                                    >
                                        <option value="text">Text</option>
                                        <option value="password">Password</option>
                                        <option value="email">Email</option>
                                        <option value="number">Number</option>
                                        <option value="date">Date</option>
                                        <option value="checkbox">Checkbox</option>
                                        <option value="select">Dropdown</option>
                                        <option value="textarea">Textarea</option>
                                    </select>
                                </div>
                            </div>

                            <div className="row">
                                <div className="col">
                                    <label className="label">Placeholder</label>
                                    <input
                                        className="input"
                                        value={field.placeholder || ''}
                                        onChange={e => updateField(index, 'placeholder', e.target.value)}
                                    />
                                </div>
                                <div className="col">
                                    <label className="label">Help Text</label>
                                    <input
                                        className="input"
                                        value={field.helpText || ''}
                                        onChange={e => updateField(index, 'helpText', e.target.value)}
                                    />
                                </div>
                            </div>

                            {field.type === 'select' && (
                                <div className="form-group">
                                    <label className="label">Dropdown Options</label>
                                    {field.options && field.options.map((option, optIndex) => (
                                        <div key={optIndex} style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.5rem' }}>
                                            <input
                                                className="input"
                                                value={option}
                                                onChange={e => {
                                                    const newOptions = [...field.options];
                                                    newOptions[optIndex] = e.target.value;
                                                    updateField(index, 'options', newOptions);
                                                }}
                                                placeholder={`Option ${optIndex + 1}`}
                                            />
                                            <button
                                                className="btn btn-danger"
                                                style={{ padding: '0.5rem 1rem' }}
                                                onClick={() => {
                                                    const newOptions = field.options.filter((_, i) => i !== optIndex);
                                                    updateField(index, 'options', newOptions);
                                                }}
                                            >
                                                ×
                                            </button>
                                        </div>
                                    ))}
                                    <button
                                        className="btn btn-secondary"
                                        style={{ fontSize: '0.9rem', padding: '0.25rem 0.75rem' }}
                                        onClick={() => {
                                            const newOptions = [...(field.options || []), ''];
                                            updateField(index, 'options', newOptions);
                                        }}
                                    >
                                        + Add Option
                                    </button>
                                </div>
                            )}

                            {/* Validation Rules Section */}
                            {['text', 'password', 'number', 'email', 'textarea'].includes(field.type) && (
                                <div className="row">
                                    {/* Min/Max for Length (Text/Password) */}
                                    {['text', 'password', 'textarea'].includes(field.type) && (
                                        <>
                                            <div className="col">
                                                <label className="label">Min Length</label>
                                                <input
                                                    type="number"
                                                    className="input"
                                                    value={field.minLength || ''}
                                                    onChange={e => updateField(index, 'minLength', e.target.value ? parseInt(e.target.value) : '')}
                                                />
                                            </div>
                                            <div className="col">
                                                <label className="label">Max Length</label>
                                                <input
                                                    type="number"
                                                    className="input"
                                                    value={field.maxLength || ''}
                                                    onChange={e => updateField(index, 'maxLength', e.target.value ? parseInt(e.target.value) : '')}
                                                />
                                            </div>
                                        </>
                                    )}

                                    {/* Min/Max for Values (Number) */}
                                    {field.type === 'number' && (
                                        <>
                                            <div className="col">
                                                <label className="label">Min Value</label>
                                                <input
                                                    type="number"
                                                    className="input"
                                                    value={field.min || ''}
                                                    onChange={e => updateField(index, 'min', e.target.value ? parseFloat(e.target.value) : '')}
                                                />
                                            </div>
                                            <div className="col">
                                                <label className="label">Max Value</label>
                                                <input
                                                    type="number"
                                                    className="input"
                                                    value={field.max || ''}
                                                    onChange={e => updateField(index, 'max', e.target.value ? parseFloat(e.target.value) : '')}
                                                />
                                            </div>
                                        </>
                                    )}

                                    {/* Regex Pattern (Text, Password, Email) */}
                                    {['text', 'password', 'email', 'textarea'].includes(field.type) && (
                                        <div className="col">
                                            <label className="label">Regex Pattern</label>
                                            <input
                                                className="input"
                                                placeholder="e.g. ^[A-Z]+$"
                                                value={field.validationPattern || ''}
                                                onChange={e => updateField(index, 'validationPattern', e.target.value)}
                                            />
                                        </div>
                                    )}
                                </div>
                            )}

                            <div className="row" style={{ alignItems: 'center' }}>
                                <div className="col checkbox-wrapper">
                                    <input
                                        type="checkbox"
                                        checked={field.required}
                                        onChange={e => updateField(index, 'required', e.target.checked)}
                                    />
                                    <label>Required</label>
                                </div>

                                <div className="col" style={{ textAlign: 'right' }}>
                                    <button className="btn btn-danger" onClick={() => removeField(index)}>Remove Field</button>
                                </div>
                            </div>
                        </div>
                    ))}

                    <div style={{ marginBottom: '2rem' }}>
                        <button className="btn btn-secondary" onClick={addField}>+ Add Field</button>
                    </div>

                    <div style={{ borderTop: '1px solid var(--border)', paddingTop: '2rem', display: 'flex', justifyContent: 'flex-end', gap: '1rem' }}>
                        <button
                            className="btn btn-secondary"
                            onClick={() => {
                                if (confirm('Discard unsaved changes?')) {
                                    fetchConfig();
                                }
                            }}
                        >
                            Cancel
                        </button>
                        <button
                            className="btn btn-primary"
                            onClick={handleSave}
                            disabled={saving || !!validationError}
                            style={{ opacity: (saving || !!validationError) ? 0.5 : 1, cursor: (saving || !!validationError) ? 'not-allowed' : 'pointer' }}
                        >
                            {saving ? 'Saving...' : 'Save Configuration'}
                        </button>
                    </div>
                </div>
            </div>

            {/* Right Column: Live Preview */}
            <div>
                <div style={{ position: 'sticky', top: '2rem' }}>
                    <h2 style={{ marginBottom: '1rem', color: 'var(--text-secondary)' }}>Live Preview</h2>
                    <div className="card" style={{ border: '2px solid var(--primary)', position: 'relative' }}>
                        <div style={{ position: 'absolute', top: '-10px', right: '20px', background: 'var(--primary)', color: 'white', padding: '0 10px', borderRadius: '4px', fontSize: '0.8rem' }}>PREVIEW MODE</div>
                        <h1 className="title">{config.title || 'Untitled Form'}</h1>
                        <DynamicForm
                            config={config}
                            formData={previewData}
                            errors={{}}
                            onChange={handlePreviewChange}
                            onSave={(e) => { e.preventDefault(); alert('Preview mode: Form valid!'); }}
                            onCancel={() => setPreviewData({})}
                            saving={false}
                        />
                    </div>
                </div>
            </div>
        </div>
    );
}
