'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { Check, ExternalLink, Mail, MapPin, Clock, RotateCcw } from 'lucide-react';
import { DEFAULT_SITE_SETTINGS, type SiteSettingsData } from '@/lib/site-settings';
import { useAdminToast } from './AdminToastProvider';

interface SocialFieldConfig {
  key: keyof Pick<
    SiteSettingsData,
    'instagramUrl' | 'linkedinUrl' | 'facebookUrl' | 'twitterUrl' | 'pinterestUrl'
  >;
  id: string;
  label: string;
  placeholder: string;
}

const SOCIAL_FIELDS: SocialFieldConfig[] = [
  {
    key: 'instagramUrl',
    id: 'settings-instagram',
    label: 'Instagram Profile URL',
    placeholder: 'https://instagram.com/phoennixai',
  },
  {
    key: 'linkedinUrl',
    id: 'settings-linkedin',
    label: 'LinkedIn Company URL',
    placeholder: 'https://linkedin.com/company/phoennixai',
  },
  {
    key: 'facebookUrl',
    id: 'settings-facebook',
    label: 'Facebook Page URL',
    placeholder: 'https://facebook.com/phoennixai',
  },
  {
    key: 'twitterUrl',
    id: 'settings-twitter',
    label: 'X (Twitter) Profile URL',
    placeholder: 'https://x.com/phoennixai',
  },
  {
    key: 'pinterestUrl',
    id: 'settings-pinterest',
    label: 'Pinterest Profile URL',
    placeholder: 'https://pinterest.com/phoennixai',
  },
];

export default function SiteSettingsTab({
  onChanged,
  userRole,
}: {
  onChanged: () => void;
  userRole: string;
}) {
  const canEdit = userRole === 'SUPER_ADMIN' || userRole === 'ADMIN' || userRole === 'EDITOR';
  const toast = useAdminToast();
  const [form, setForm] = useState<SiteSettingsData>(DEFAULT_SITE_SETTINGS);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const loadSettings = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/site-settings');
      if (res.ok) {
        const data = await res.json();
        if (data?.settings) {
          setForm({
            instagramUrl: data.settings.instagramUrl ?? '',
            linkedinUrl: data.settings.linkedinUrl ?? '',
            facebookUrl: data.settings.facebookUrl ?? '',
            twitterUrl: data.settings.twitterUrl ?? '',
            pinterestUrl: data.settings.pinterestUrl ?? '',
            contactEmail: data.settings.contactEmail ?? DEFAULT_SITE_SETTINGS.contactEmail,
            officeAddress: data.settings.officeAddress ?? DEFAULT_SITE_SETTINGS.officeAddress,
            registeredAddress:
              data.settings.registeredAddress ?? DEFAULT_SITE_SETTINGS.registeredAddress,
            operationalHours:
              data.settings.operationalHours ?? DEFAULT_SITE_SETTINGS.operationalHours,
            responseProtocol:
              data.settings.responseProtocol ?? DEFAULT_SITE_SETTINGS.responseProtocol,
          });
        }
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSettings();
  }, [loadSettings]);

  const updateField = <K extends keyof SiteSettingsData>(key: K, value: SiteSettingsData[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canEdit) return;
    setSaving(true);
    try {
      const res = await fetch('/api/admin/site-settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || 'Could not update site settings.');
        return;
      }
      toast.success('Footer social links, contact details, and operational hours saved to MySQL.');
      onChanged();
    } catch {
      toast.error('Network error while saving settings.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="admin-card">
        <p style={{ color: 'var(--text-muted)' }}>Loading footer &amp; site configuration...</p>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <form onSubmit={handleSave} className="admin-split-grid">
        {/* Left Column: Social Media Channels */}
        <section className="admin-card" aria-labelledby="settings-socials-heading">
          <div className="admin-card-header">
            <h2 id="settings-socials-heading" className="admin-card-title">
              FOOTER SOCIAL LINKS
            </h2>
            <span className="admin-badge badge-olive">5 CHANNELS</span>
          </div>

          <p style={{ fontSize: '0.92rem', color: 'var(--text-muted)' }}>
            Configure live URLs for the social buttons in the website footer. Leave blank to display
            the icon as an unlinked placeholder.
          </p>

          <div className="admin-form">
            {SOCIAL_FIELDS.map((field) => {
              const val = form[field.key];
              return (
                <div key={field.key} className="admin-field">
                  <div className="admin-label-row">
                    <label htmlFor={field.id} className="admin-label">
                      {field.label}
                    </label>
                    {val.trim() && (
                      <a
                        href={val.trim()}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="admin-inline-link"
                        style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}
                      >
                        Test Link <ExternalLink size={11} />
                      </a>
                    )}
                  </div>
                  <input
                    id={field.id}
                    name={field.key}
                    type="url"
                    spellCheck={false}
                    disabled={!canEdit}
                    value={val}
                    onChange={(e) => updateField(field.key, e.target.value)}
                    placeholder={field.placeholder}
                    className="admin-input"
                  />
                </div>
              );
            })}
          </div>
        </section>

        {/* Right Column: Email, Address & Operational Time */}
        <section className="admin-card" aria-labelledby="settings-contact-heading">
          <div className="admin-card-header">
            <h2 id="settings-contact-heading" className="admin-card-title">
              CONTACT &amp; OPERATIONAL HOURS
            </h2>
            {canEdit && (
              <button
                type="button"
                className="admin-btn-secondary"
                style={{ padding: '6px 10px' }}
                onClick={() => {
                  setForm(DEFAULT_SITE_SETTINGS);
                  toast.info('Loaded default footer and contact values. Click Save Site Settings to apply.');
                }}
                title="Reset form fields to default values"
              >
                <RotateCcw size={13} /> Defaults
              </button>
            )}
          </div>

          <div className="admin-form">
            <div className="admin-field">
              <label htmlFor="settings-email" className="admin-label">
                TECHNICAL &amp; PRESS INQUIRIES EMAIL
              </label>
              <input
                id="settings-email"
                name="contactEmail"
                type="email"
                spellCheck={false}
                required
                disabled={!canEdit}
                value={form.contactEmail}
                onChange={(e) => updateField('contactEmail', e.target.value)}
                placeholder="info@phoennixai.com"
                className="admin-input"
              />
            </div>

            <div className="admin-field">
              <label htmlFor="settings-office-addr" className="admin-label">
                OFFICE ADDRESS (FOOTER COLUMN)
              </label>
              <input
                id="settings-office-addr"
                name="officeAddress"
                type="text"
                required
                disabled={!canEdit}
                value={form.officeAddress}
                onChange={(e) => updateField('officeAddress', e.target.value)}
                placeholder="58 Peregrine Road, Essex, IG6 3SZ"
                className="admin-input"
              />
            </div>

            <div className="admin-field">
              <label htmlFor="settings-reg-addr" className="admin-label">
                REGISTERED ADDRESS (BOTTOM BAR)
              </label>
              <input
                id="settings-reg-addr"
                name="registeredAddress"
                type="text"
                required
                disabled={!canEdit}
                value={form.registeredAddress}
                onChange={(e) => updateField('registeredAddress', e.target.value)}
                placeholder="58 Peregrine Road, Ilford, England, IG6 3SZ"
                className="admin-input"
              />
            </div>

            <div className="admin-field">
              <label htmlFor="settings-hours" className="admin-label">
                OPERATIONAL HOURS
              </label>
              <input
                id="settings-hours"
                name="operationalHours"
                type="text"
                required
                disabled={!canEdit}
                value={form.operationalHours}
                onChange={(e) => updateField('operationalHours', e.target.value)}
                placeholder="08:00 – 18:00 UK Time"
                className="admin-input"
              />
            </div>

            <div className="admin-field">
              <label htmlFor="settings-protocol" className="admin-label">
                RESPONSE PROTOCOL NOTE
              </label>
              <input
                id="settings-protocol"
                name="responseProtocol"
                type="text"
                required
                disabled={!canEdit}
                value={form.responseProtocol}
                onChange={(e) => updateField('responseProtocol', e.target.value)}
                placeholder="Within 48 standard hours."
                className="admin-input"
              />
            </div>

            {canEdit && (
              <div style={{ paddingTop: '8px', display: 'flex', justifyContent: 'flex-end' }}>
                <button type="submit" disabled={saving} className="admin-btn-primary">
                  <Check size={15} />
                  {saving ? 'SAVING SETTINGS...' : 'Save Site Settings'}
                </button>
              </div>
            )}
          </div>
        </section>
      </form>

      {/* Live Footer Preview Card */}
      <section className="admin-card" aria-labelledby="settings-preview-heading">
        <div className="admin-card-header">
          <h2 id="settings-preview-heading" className="admin-card-title">
            LIVE FOOTER PREVIEW
          </h2>
          <span className="admin-badge badge-neutral">REAL-TIME SYNC</span>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
            gap: '20px',
            padding: '18px',
            background: 'var(--bg-sand)',
            border: '1px solid var(--border-subtle)',
            borderRadius: '4px',
          }}
        >
          <div>
            <div className="admin-label" style={{ marginBottom: '10px' }}>
              SOCIAL PROFILES
            </div>
            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
              {[
                { name: 'Instagram', url: form.instagramUrl },
                { name: 'LinkedIn', url: form.linkedinUrl },
                { name: 'Facebook', url: form.facebookUrl },
                { name: 'X', url: form.twitterUrl },
                { name: 'Pinterest', url: form.pinterestUrl },
              ].map((s) => (
                <span
                  key={s.name}
                  className={`admin-badge ${s.url.trim() ? 'badge-olive' : 'badge-neutral'}`}
                >
                  {s.name}: {s.url.trim() ? 'LINKED' : 'UNSET'}
                </span>
              ))}
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '0.9rem' }}>
            <div className="admin-label">TECHNICAL INQUIRIES</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Mail size={14} color="var(--dark-slate)" />
              <span>{form.contactEmail}</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <MapPin size={14} color="var(--dark-slate)" />
              <span>{form.officeAddress}</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '8px' }}>
              <Clock size={14} color="var(--dark-slate)" style={{ marginTop: '3px' }} />
              <div>
                <div>Operational Hours: {form.operationalHours}</div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                  Response Protocol: {form.responseProtocol}
                </div>
              </div>
            </div>
            <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', paddingTop: '4px' }}>
              Registered address: {form.registeredAddress}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

