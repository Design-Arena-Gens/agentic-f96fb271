"use client";
import { useState } from 'react';
import { useRouter } from 'next/navigation';

type SurveyPayload = {
  name: string;
  email?: string;
  ageRange: string;
  city?: string;
  usesBankingApp: string; // yes/no
  bankName?: string;
  satisfaction: number; // 1..5
  features: string[];
  frequency: string;
  painPoints?: string;
  importance: { security: number; speed: number; ease: number; features: number; reliability: number; design: number; };
  nps: number; // 0..10
  consent: boolean;
};

const FEATURE_OPTIONS = [
  'Balance Check',
  'Fund Transfer',
  'Bill Payments',
  'UPI/Instant Pay',
  'Cheque Services',
  'Card Management',
  'Investments',
  'Customer Support',
  'Other'
];

export default function HomePage() {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [data, setData] = useState<SurveyPayload>({
    name: '',
    email: '',
    ageRange: '',
    city: '',
    usesBankingApp: '',
    bankName: '',
    satisfaction: 3,
    features: [],
    frequency: '',
    painPoints: '',
    importance: { security: 5, speed: 5, ease: 5, features: 5, reliability: 5, design: 5 },
    nps: 7,
    consent: false,
  });

  function toggleFeature(f: string) {
    setData(prev => ({
      ...prev,
      features: prev.features.includes(f) ? prev.features.filter(x => x !== f) : [...prev.features, f]
    }));
  }

  function validate(): boolean {
    const e: Record<string, string> = {};
    if (!data.name.trim()) e.name = 'Naam zaroori hai';
    if (!data.ageRange) e.ageRange = 'Age range required';
    if (!data.usesBankingApp) e.usesBankingApp = 'Select yes/no';
    if (!data.frequency) e.frequency = 'Select frequency';
    if (!data.consent) e.consent = 'Consent is required';
    if (data.email && !/^\S+@\S+\.\S+$/.test(data.email)) e.email = 'Invalid email';
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    try {
      const res = await fetch('/api/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error('Failed');
      router.push('/thanks');
    } catch (err) {
      alert('Submit me masla aa gaya. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="card">
      <p className="helper">Mobile banking app par survey. Time: 3-5 minutes.</p>
      <hr />
      <form onSubmit={onSubmit}>
        <div className="row">
          <div>
            <label className="label">Naam</label>
            <input className="input" value={data.name} onChange={e=>setData({...data, name:e.target.value})} placeholder="Aapka naam" />
            {errors.name && <div className="error">{errors.name}</div>}
          </div>
          <div>
            <label className="label">Email (optional)</label>
            <input className="input" type="email" value={data.email} onChange={e=>setData({...data, email:e.target.value})} placeholder="aap@example.com" />
            {errors.email && <div className="error">{errors.email}</div>}
          </div>
        </div>

        <div className="row">
          <div>
            <label className="label">Age Range</label>
            <select className="select" value={data.ageRange} onChange={e=>setData({...data, ageRange:e.target.value})}>
              <option value="">Select</option>
              <option value="18-24">18-24</option>
              <option value="25-34">25-34</option>
              <option value="35-44">35-44</option>
              <option value="45-54">45-54</option>
              <option value="55+">55+</option>
            </select>
            {errors.ageRange && <div className="error">{errors.ageRange}</div>}
          </div>
          <div>
            <label className="label">City (optional)</label>
            <input className="input" value={data.city} onChange={e=>setData({...data, city:e.target.value})} placeholder="Shehar" />
          </div>
        </div>

        <label className="label">Kya aap mobile banking app use karte hain?</label>
        <div className="radio-group">
          {['yes','no'].map(v => (
            <label key={v} className="badge">
              <input type="radio" name="uses" value={v} checked={data.usesBankingApp===v} onChange={e=>setData({...data, usesBankingApp:e.target.value})} />{' '}
              {v.toUpperCase()}
            </label>
          ))}
        </div>
        {errors.usesBankingApp && <div className="error">{errors.usesBankingApp}</div>}

        <div className="row">
          <div>
            <label className="label">Bank App Name (optional)</label>
            <input className="input" value={data.bankName} onChange={e=>setData({...data, bankName:e.target.value})} placeholder="Bank app ka naam" />
          </div>
          <div>
            <label className="label">App use frequency</label>
            <select className="select" value={data.frequency} onChange={e=>setData({...data, frequency:e.target.value})}>
              <option value="">Select</option>
              <option value="Daily">Daily</option>
              <option value="Weekly">Weekly</option>
              <option value="Monthly">Monthly</option>
              <option value="Rarely">Rarely</option>
            </select>
            {errors.frequency && <div className="error">{errors.frequency}</div>}
          </div>
        </div>

        <label className="label">Kaun se features zyada use karte hain?</label>
        <div className="checkbox-group">
          {FEATURE_OPTIONS.map(opt => (
            <label key={opt} className="badge">
              <input type="checkbox" checked={data.features.includes(opt)} onChange={()=>toggleFeature(opt)} />{' '}{opt}
            </label>
          ))}
        </div>

        <label className="label">Overall satisfaction (1-5)</label>
        <div className="radio-group">
          {[1,2,3,4,5].map(n => (
            <label key={n} className="badge">
              <input type="radio" name="satisfaction" checked={data.satisfaction===n} onChange={()=>setData({...data, satisfaction:n})} /> {n}
            </label>
          ))}
        </div>

        <h3 className="section-title">Importance Ratings (1 Low - 5 High)</h3>
        <div className="row">
          {([
            ['Security','security'],
            ['Speed','speed'],
            ['Ease of Use','ease'],
            ['Features','features'],
            ['Reliability','reliability'],
            ['Design/UX','design'],
          ] as const).map(([label, key]) => (
            <div key={key}>
              <label className="label">{label}</label>
              <div className="radio-group">
                {[1,2,3,4,5].map(n => (
                  <label key={n} className="badge">
                    <input type="radio" name={`imp-${key}`} checked={data.importance[key]===n} onChange={()=>setData({...data, importance:{...data.importance, [key]: n}})} /> {n}
                  </label>
                ))}
              </div>
            </div>
          ))}
        </div>

        <label className="label">Pain points / suggestions</label>
        <textarea className="textarea" rows={4} value={data.painPoints} onChange={e=>setData({...data, painPoints:e.target.value})} placeholder="Kya behtar ho sakta hai?" />

        <label className="label">Recommend to a friend? NPS (0-10)</label>
        <div className="radio-group">
          {Array.from({length:11}, (_,i)=>i).map(n => (
            <label key={n} className="badge">
              <input type="radio" name="nps" checked={data.nps===n} onChange={()=>setData({...data, nps:n})} /> {n}
            </label>
          ))}
        </div>

        <div className="actions" style={{marginTop:12}}>
          <label className="badge" style={{padding:8}}>
            <input type="checkbox" checked={data.consent} onChange={e=>setData({...data, consent:e.target.checked})} /> I consent to data processing
          </label>
          {errors.consent && <div className="error">{errors.consent}</div>}
        </div>

        <div className="actions" style={{marginTop:16}}>
          <button className="button" disabled={submitting} type="submit">{submitting ? 'Submitting...' : 'Submit Survey'}</button>
          <a className="link" href="/admin">Admin Dashboard</a>
        </div>
      </form>
    </div>
  );
}
