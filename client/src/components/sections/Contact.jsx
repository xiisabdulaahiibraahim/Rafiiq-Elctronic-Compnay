import { useState } from 'react';
import { MessageCircle } from 'lucide-react';
import Button from '../ui/Button.jsx';
import Notice from '../ui/Notice.jsx';
import { api } from '../../lib/api.js';
import { formatPhone, whatsappLink } from '../../lib/site.js';

const EMPTY = { name: '', phone: '', message: '', website: '' };

export default function Contact({ content }) {
  const [form, setForm] = useState(EMPTY);
  const [state, setState] = useState({ step: 'idle' }); // idle | sending | sent | error

  const bind = (name) => ({
    name,
    value: form[name],
    onChange: (e) => setForm({ ...form, [name]: e.target.value }),
  });

  async function submit(e) {
    e.preventDefault();
    setState({ step: 'sending' });
    try {
      await api('/api/contact', { method: 'POST', body: form });
      setState({ step: 'sent', text: `Hello, my name is ${form.name.trim()}. ${form.message.trim()}` });
      setForm(EMPTY);
    } catch (err) {
      setState({ step: 'error', message: err.message });
    }
  }

  const detail = 'rounded-lg py-1 font-semibold text-ink underline-offset-4 [a&]:hover:underline';
  const social = [
    ['Facebook', content.facebook],
    ['TikTok', content.tiktok],
  ].filter(([, url]) => url);

  return (
    <section id="contact" className="bg-blush px-4 py-16">
      <div className="mx-auto max-w-[28.75rem] text-center">
        <h2 className="section-title">{content.title}</h2>
        <span aria-hidden="true" className="mx-auto mt-4 block h-1 w-[4.4rem] rounded-full bg-crimson" />
        {content.intro && <p className="mt-5 leading-relaxed">{content.intro}</p>}
        <address className="mt-6 flex flex-col items-center not-italic">
          <a className={detail} href={whatsappLink(content.whatsapp)} target="_blank" rel="noreferrer">
            <span className="sr-only">WhatsApp</span> {formatPhone(content.whatsapp)}
          </a>
          <a className={detail} href={`mailto:${content.email}`}>
            {content.email}
          </a>
          <span className={detail}>{content.location}</span>
          {social.map(([label, url]) => (
            <a key={label} className={detail} href={url} target="_blank" rel="noreferrer">
              {label}
            </a>
          ))}
        </address>
      </div>

      <div className="mx-auto mt-8 max-w-[28.75rem] rounded-[1.25rem] border-t-[5px] border-crimson bg-white p-7 shadow-soft">
        {state.step === 'sent' ? (
          <div className="grid gap-4">
            <Notice type="success">Your message was sent. We will contact you on the number you gave.</Notice>
            <Button href={whatsappLink(content.whatsapp, state.text)}>
              <MessageCircle size={19} aria-hidden="true" />
              Continue on WhatsApp
            </Button>
            <Button variant="ghost" onClick={() => setState({ step: 'idle' })}>
              Send another message
            </Button>
          </div>
        ) : (
          <form onSubmit={submit} className="grid gap-5">
            <input
              className="field"
              aria-label="Your name"
              placeholder="Your name"
              required
              maxLength={120}
              autoComplete="name"
              {...bind('name')}
            />
            <input
              className="field"
              type="tel"
              aria-label="Your phone number"
              placeholder="Your phone number"
              title="Numbers only, for example +252 61 000 0000"
              pattern="[+0-9][0-9 \(\)\-]{6,}"
              required
              maxLength={40}
              autoComplete="tel"
              {...bind('phone')}
            />
            <textarea
              className="field"
              aria-label="How can we help?"
              placeholder="How can we help?"
              rows={4}
              required
              minLength={5}
              maxLength={5000}
              {...bind('message')}
            />
            {/* Hidden trap for bots. */}
            <div className="hidden" aria-hidden="true">
              <input tabIndex={-1} autoComplete="off" aria-label="Website" {...bind('website')} />
            </div>
            {state.step === 'error' && <Notice>{state.message}</Notice>}
            <Button type="submit" disabled={state.step === 'sending'}>
              {state.step === 'sending' ? 'Sending…' : 'Send message'}
            </Button>
          </form>
        )}
      </div>
    </section>
  );
}
