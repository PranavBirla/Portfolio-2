import { useId, useState } from 'react';
import { Button, Icon } from '@/components/ui';
import { contactConfig } from '@/config/contact';
import { siteConfig } from '@/config/site';
import { cn } from '@/lib/cn';
import {
  hasValidationErrors,
  validateContactForm,
  type ContactFormErrors,
  type ContactFormValues,
} from '@/lib/validation';

type FormStatus = 'idle' | 'submitting' | 'success' | 'error' | 'unconfigured';

const initialValues: ContactFormValues = {
  name: '',
  email: '',
  message: '',
};

const fieldBaseClass =
  'w-full rounded-md border border-white/12 bg-white/[0.07] px-4 py-3.5 font-body text-base text-white placeholder:text-white/45 transition-[border-color,background-color,box-shadow] duration-200 focus:border-white/35 focus:bg-white/[0.09] focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ef675b] disabled:opacity-60';

/**
 * Accessible Formspree contact form with client-side validation,
 * honeypot spam protection (_gotcha), and explicit states:
 * idle | submitting | success | error | unconfigured.
 */
export function ContactForm() {
  const nameId = useId();
  const emailId = useId();
  const messageId = useId();
  const honeypotId = useId();
  const nameErrorId = useId();
  const emailErrorId = useId();
  const messageErrorId = useId();

  const [values, setValues] = useState<ContactFormValues>(initialValues);
  const [honeypot, setHoneypot] = useState('');
  const [errors, setErrors] = useState<ContactFormErrors>({});
  const [status, setStatus] = useState<FormStatus>('idle');
  const [serverFeedback, setServerFeedback] = useState<string | null>(null);

  const isSubmitting = status === 'submitting';
  const endpoint = contactConfig.formspreeEndpoint;

  const updateField = <K extends keyof ContactFormValues>(
    field: K,
    value: ContactFormValues[K],
  ) => {
    setValues((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
    if (status === 'error' || status === 'unconfigured') {
      setStatus('idle');
      setServerFeedback(null);
    }
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    // Silently short-circuit automated honeypot submissions
    if (honeypot.trim().length > 0) {
      setStatus('success');
      setValues(initialValues);
      return;
    }

    const validationErrors = validateContactForm(values);
    if (hasValidationErrors(validationErrors)) {
      setErrors(validationErrors);
      setStatus('idle');
      setServerFeedback(null);
      return;
    }

    setErrors({});

    if (!endpoint) {
      setStatus('unconfigured');
      setServerFeedback(contactConfig.messages.unconfigured);
      return;
    }

    setStatus('submitting');
    setServerFeedback(null);

    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          name: values.name.trim(),
          email: values.email.trim(),
          message: values.message.trim(),
          _gotcha: honeypot,
        }),
      });

      if (!response.ok) {
        let message = contactConfig.messages.error;
        try {
          const payload = (await response.json()) as {
            errors?: Array<{ message?: string }>;
          };
          const firstMessage = payload.errors?.[0]?.message;
          if (firstMessage && firstMessage.trim().length > 0) {
            message = firstMessage;
          }
        } catch {
          // Retain default error copy when response body is non-JSON
        }
        setStatus('error');
        setServerFeedback(message);
        return;
      }

      setStatus('success');
      setValues(initialValues);
      setHoneypot('');
    } catch {
      setStatus('error');
      setServerFeedback(contactConfig.messages.error);
    }
  };

  const handleResetSuccess = () => {
    setStatus('idle');
    setServerFeedback(null);
    setErrors({});
  };

  if (status === 'success') {
    return (
      <div
        role="status"
        aria-live="polite"
        className="flex flex-col gap-5 rounded-[1.25rem] border border-white/12 bg-[#101010]/80 p-6 shadow-[0_24px_80px_rgba(0,0,0,0.28)] backdrop-blur-xl sm:p-8"
      >
        <div className="flex items-center gap-3">
          <span
            aria-hidden="true"
            className="h-2.5 w-2.5 shrink-0 rounded-full bg-accent"
          />
          <span className="font-mono text-xs font-semibold uppercase tracking-[0.12em] text-white/55">
            Message Sent
          </span>
        </div>

        <p className="font-body text-2xl font-bold tracking-[-0.025em] text-white">
          {contactConfig.messages.success}
        </p>

        <p className="font-body text-sm text-white/60">
          You can also reach me directly at{' '}
          <a
            href={`mailto:${siteConfig.email}`}
            data-cursor="interactive"
            className="font-semibold text-white underline underline-offset-4 hover:text-[#ef675b]"
          >
            {siteConfig.email}
          </a>
          .
        </p>

        <div className="pt-1">
          <Button
            variant="secondary"
            size="sm"
            onClick={handleResetSuccess}
            className="border-white/20 text-white hover:bg-white/10"
          >
            Send another message
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-[1.25rem] border border-white/12 bg-[#101010]/80 px-5 py-7 shadow-[0_24px_80px_rgba(0,0,0,0.28)] backdrop-blur-xl sm:px-8 sm:py-9 lg:px-10">
      <header className="mb-7 text-center sm:mb-8">
        <h3 className="font-display text-[clamp(2.25rem,6vw,4.25rem)] font-bold uppercase leading-none tracking-[-0.025em] text-white">
          Contact Me
        </h3>
        <p className="mx-auto mt-4 max-w-xl font-body text-sm leading-relaxed text-white/60 sm:text-base">
          Have a project, startup or crazy idea? Let's build it together.
        </p>
      </header>

      <form
        onSubmit={handleSubmit}
        noValidate
        className="flex flex-col gap-5"
        aria-busy={isSubmitting}
      >
      {/* Honeypot spam trap — hidden from real users & assistive tech */}
      <div className="absolute -left-[9999px] top-auto h-px w-px overflow-hidden" aria-hidden="true">
        <label htmlFor={honeypotId}>Leave this field empty</label>
        <input
          id={honeypotId}
          type="text"
          name="_gotcha"
          tabIndex={-1}
          autoComplete="off"
          value={honeypot}
          onChange={(event) => setHoneypot(event.target.value)}
        />
      </div>

      {/* Name + Email Row */}
      <div className="grid gap-5 sm:grid-cols-2">
        <div className="flex flex-col gap-2">
          <label
            htmlFor={nameId}
            className="font-mono text-xs font-semibold uppercase tracking-[0.1em] text-white/70"
          >
            {contactConfig.fields.name.label}
            <span aria-hidden="true" className="ml-1 text-accent">
              *
            </span>
          </label>
          <input
            id={nameId}
            name="name"
            type="text"
            autoComplete="name"
            required
            disabled={isSubmitting}
            placeholder={contactConfig.fields.name.placeholder}
            value={values.name}
            onChange={(event) => updateField('name', event.target.value)}
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? nameErrorId : undefined}
            className={cn(
              fieldBaseClass,
              errors.name ? 'border-[#A62626]' : 'border-border-hairline',
            )}
          />
          {errors.name ? (
            <p id={nameErrorId} role="alert" className="font-body text-xs font-medium text-[#8E1F1F]">
              {errors.name}
            </p>
          ) : null}
        </div>

        <div className="flex flex-col gap-2">
          <label
            htmlFor={emailId}
            className="font-mono text-xs font-semibold uppercase tracking-[0.1em] text-white/70"
          >
            {contactConfig.fields.email.label}
            <span aria-hidden="true" className="ml-1 text-accent">
              *
            </span>
          </label>
          <input
            id={emailId}
            name="email"
            type="email"
            autoComplete="email"
            required
            disabled={isSubmitting}
            placeholder={contactConfig.fields.email.placeholder}
            value={values.email}
            onChange={(event) => updateField('email', event.target.value)}
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? emailErrorId : undefined}
            className={cn(
              fieldBaseClass,
              errors.email ? 'border-[#A62626]' : 'border-border-hairline',
            )}
          />
          {errors.email ? (
            <p
              id={emailErrorId}
              role="alert"
              className="font-body text-xs font-medium text-[#8E1F1F]"
            >
              {errors.email}
            </p>
          ) : null}
        </div>
      </div>

      {/* Message */}
      <div className="flex flex-col gap-2">
        <label
          htmlFor={messageId}
          className="font-mono text-xs font-semibold uppercase tracking-[0.1em] text-white/70"
        >
          {contactConfig.fields.message.label}
          <span aria-hidden="true" className="ml-1 text-accent">
            *
          </span>
        </label>
        <textarea
          id={messageId}
          name="message"
          rows={5}
          required
          disabled={isSubmitting}
          placeholder={contactConfig.fields.message.placeholder}
          value={values.message}
          onChange={(event) => updateField('message', event.target.value)}
          aria-invalid={Boolean(errors.message)}
          aria-describedby={errors.message ? messageErrorId : undefined}
          className={cn(
            fieldBaseClass,
            'resize-y min-h-[140px]',
            errors.message ? 'border-[#A62626]' : 'border-border-hairline',
          )}
        />
        {errors.message ? (
          <p
            id={messageErrorId}
            role="alert"
            className="font-body text-xs font-medium text-[#8E1F1F]"
          >
            {errors.message}
          </p>
        ) : null}
      </div>

      {/* Explicit Unconfigured Notice when VITE_FORMSPREE_ENDPOINT is absent */}
      {!endpoint && status === 'idle' ? (
        <p
          role="status"
          aria-live="polite"
          className="rounded-md border border-border-hairline bg-bg-primary px-4 py-3 font-body text-xs leading-relaxed text-text-muted"
        >
          {contactConfig.messages.unconfigured}
        </p>
      ) : null}

      {/* Error / Unconfigured Submit Feedback */}
      {(status === 'error' || status === 'unconfigured') && serverFeedback ? (
        <div
          role="alert"
          aria-live="assertive"
          className={cn(
            'rounded-md border px-4 py-3 font-body text-sm leading-relaxed',
            status === 'error'
              ? 'border-[#A62626]/40 bg-[#FDF2F2] text-[#7A1B1B]'
              : 'border-border-strong bg-bg-primary text-text-primary',
          )}
        >
          {serverFeedback}{' '}
          <a
            href={`mailto:${siteConfig.email}`}
            data-cursor="interactive"
            className="font-semibold underline underline-offset-4"
          >
            {siteConfig.email}
          </a>
        </div>
      ) : null}

      {/* Submitting Live Status */}
      {isSubmitting ? (
        <p role="status" aria-live="polite" className="sr-only">
          {contactConfig.messages.submittingLabel}
        </p>
      ) : null}

      {/* Actions */}
      <div className="pt-1">
        <button
          type="submit"
          disabled={isSubmitting}
          data-cursor="button"
          className="group flex min-h-14 w-full items-center justify-center gap-3 rounded-md border border-transparent bg-[#b93631] px-6 font-body text-sm font-bold uppercase tracking-[0.12em] text-white transition-[background-color,transform,opacity] duration-200 hover:bg-[#cf453f] disabled:pointer-events-none disabled:opacity-45"
        >
          <span>
            {isSubmitting
              ? contactConfig.messages.submittingLabel
              : 'Send Message'}
          </span>
          {!isSubmitting ? <Icon name="arrow-right" size={18} className="transition-transform duration-200 group-hover:translate-x-1" /> : null}
        </button>
      </div>
      </form>
    </div>
  );
}
