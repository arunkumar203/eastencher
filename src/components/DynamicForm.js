'use client';

export default function DynamicForm({ config, formData, errors, onChange, onSave, onCancel, saving }) {
    if (!config) return null;

    return (
        <form onSubmit={onSave}>
            {config.fields.map(field => (
                <div key={field.id} className="form-group">
                    <label htmlFor={field.id} className="label">
                        {field.label} {field.required && <span style={{ color: 'var(--danger)' }}>*</span>}
                    </label>

                    {field.type === 'select' ? (
                        <select
                            id={field.id}
                            className="select"
                            value={formData[field.id] || ''}
                            onChange={e => onChange(field.id, e.target.value)}
                        >
                            <option value="">Select...</option>
                            {field.options?.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                        </select>
                    ) : field.type === 'textarea' ? (
                        <textarea
                            id={field.id}
                            className="textarea"
                            placeholder={field.placeholder}
                            value={formData[field.id] || ''}
                            onChange={e => onChange(field.id, e.target.value)}
                            minLength={field.minLength}
                            maxLength={field.maxLength}
                        />
                    ) : field.type === 'checkbox' ? (
                        <div className="checkbox-wrapper">
                            <input
                                type="checkbox"
                                id={field.id}
                                checked={!!formData[field.id]}
                                onChange={e => onChange(field.id, e.target.checked)}
                            />
                            <span>{field.placeholder || 'Yes'}</span>
                        </div>
                    ) : (
                        <input
                            type={field.type}
                            id={field.id}
                            className="input"
                            placeholder={field.placeholder}
                            value={formData[field.id] || ''}
                            onChange={e => onChange(field.id, e.target.value)}
                            // Validation attributes
                            minLength={field.minLength}
                            maxLength={field.maxLength}
                            pattern={field.validationPattern}
                            min={field.min}
                            max={field.max}
                        />
                    )}

                    {field.helpText && <div className="help-text">{field.helpText}</div>}
                    {errors && errors[field.id] && <div className="error-msg">{errors[field.id]}</div>}
                </div>
            ))}

            <div style={{ display: 'flex', marginTop: '2rem' }}>
                <button type="button" className="btn btn-secondary" onClick={onCancel}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={saving}>
                    {saving ? 'Saving...' : 'Save'}
                </button>
            </div>
        </form>
    );
}
