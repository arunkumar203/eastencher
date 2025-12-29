'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import DynamicForm from '@/components/DynamicForm';

export default function RegistrationPage() {
  const [config, setConfig] = useState(null);
  const [formData, setFormData] = useState({});
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState(null);

  const router = useRouter();

  useEffect(() => {
    fetch('/api/config')
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          setConfig(data.data);
          // Initialize defaults
          const initialData = {};
          data.data.fields.forEach(field => {
            initialData[field.id] = field.defaultValue || '';
          });
          setFormData(initialData);
        }
        setLoading(false);
      })
      .catch(err => {
        console.error('Failed to load config', err);
        setLoading(false);
      });
  }, []);

  const validate = () => {
    if (!config) return true;
    const newErrors = {};
    let isValid = true;

    config.fields.forEach(field => {
      const val = formData[field.id];

      // Required check
      if (field.required && !val) {
        newErrors[field.id] = `${field.label} is required`;
        isValid = false;
      }

      // Pattern check
      if (val && field.validationPattern) {
        try {
          const regex = new RegExp(field.validationPattern);
          if (!regex.test(val)) {
            newErrors[field.id] = `${field.label} is invalid`;
            isValid = false;
          }
        } catch (e) {
         console.log(e);
        }
      }

      // Length checks (String types)
      if (val && ['text', 'password', 'email', 'textarea'].includes(field.type)) {
        if (field.minLength && val.length < field.minLength) {
          newErrors[field.id] = `Min length is ${field.minLength}`;
          isValid = false;
        }
        if (field.maxLength && val.length > field.maxLength) {
          newErrors[field.id] = `Max length is ${field.maxLength}`;
          isValid = false;
        }
      }

      // Numeric checks (Number type)
      if (val && field.type === 'number') {
        const numVal = parseFloat(val);
        if (!isNaN(numVal)) {
          if (field.min !== undefined && field.min !== null && numVal < field.min) {
            newErrors[field.id] = `Min value is ${field.min}`;
            isValid = false;
          }
          if (field.max !== undefined && field.max !== null && numVal > field.max) {
            newErrors[field.id] = `Max value is ${field.max}`;
            isValid = false;
          }
        }
      }
    });

    setErrors(newErrors);
    return isValid;
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setSaving(true);
    try {
      const res = await fetch('/api/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      if (data.success) {
        setMsg({ type: 'success', text: 'Registration successful!' });
        setFormData({}); // Reset or redirect
        setTimeout(() => setMsg(null), 3000);
      } else {
        setMsg({ type: 'error', text: data.error || 'Failed to save' });
      }
    } catch (err) {
      setMsg({ type: 'error', text: 'Network error' });
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    if (confirm('Discard changes?')) {
      // Reset form to defaults or navigate away
      const initialData = {};
      config?.fields.forEach(field => {
        initialData[field.id] = field.defaultValue || '';
      });
      setFormData(initialData);
      setErrors({});
      setMsg({ type: 'info', text: 'Changes discarded' });
    }
  };

  const handleChange = (id, value) => {
    setFormData(prev => ({ ...prev, [id]: value }));
    // Clear error for this field
    if (errors[id]) {
      setErrors(prev => {
        const next = { ...prev };
        delete next[id];
        return next;
      });
    }
  };

  if (loading) return <div className="container center">Loading form...</div>;
  if (!config) return <div className="container center">Configuration not found.</div>;

  return (
    <div className="container fade-in">
      <div className="card">
        <h1 className="title">{config.title}</h1>

        {msg && (
          <div style={{
            padding: '1rem',
            marginBottom: '1rem',
            borderRadius: 'var(--radius)',
            background: msg.type === 'error' ? '#fee2e2' : '#dcfce7',
            color: msg.type === 'error' ? '#ef4444' : '#16a34a'
          }}>
            {msg.text}
          </div>
        )}

        <DynamicForm
          config={config}
          formData={formData}
          errors={errors}
          onChange={handleChange}
          onSave={handleSave}
          onCancel={handleCancel}
          saving={saving}
        />
      </div>

    </div>
  );
}
