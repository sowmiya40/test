import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import api from '../api/axios';
import toast from 'react-hot-toast';
import { MessageSquare, Send, CheckCircle2, X, AlertTriangle } from 'lucide-react';

const Feedback = () => {
  const [subject, setSubject] = useState('');
  const [content, setContent] = useState('');
  const [showConfirm, setShowConfirm] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const mutation = useMutation({
    mutationFn: () => api.post('/student/feedback', { subject, content }),
    onSuccess: () => {
      setSubmitted(true);
      setShowConfirm(false);
      setSubject('');
      setContent('');
      toast.success('Feedback submitted successfully!');
    },
    onError: (e) => {
      setShowConfirm(false);
      toast.error(e.response?.data?.message || 'Failed to submit feedback');
    }
  });

  const handleSubmitClick = (e) => {
    e.preventDefault();
    if (!subject.trim() || !content.trim()) {
      toast.error('Please fill in both subject and feedback fields.');
      return;
    }
    setShowConfirm(true);
  };

  const handleConfirm = () => {
    mutation.mutate();
  };

  return (
    <div className="animate-fade" style={{ maxWidth: 700, margin: '0 auto' }}>
      <div className="page-header">
        <div>
          <h1 className="page-title">Submit Feedback</h1>
          <p className="page-subtitle">Share your thoughts, suggestions, or issues with the platform.</p>
        </div>
      </div>

      {/* Success Banner */}
      {submitted && (
        <div className="card mb-4" style={{
          background: 'rgba(40,199,111,0.08)',
          border: '1px solid var(--success)',
          padding: '24px',
          display: 'flex', alignItems: 'center', gap: 16
        }}>
          <CheckCircle2 size={32} color="var(--success)" />
          <div>
            <div style={{ fontWeight: 700, fontSize: 16, color: 'var(--success)' }}>Feedback Submitted!</div>
            <div style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 4 }}>
              Thank you. Your feedback has been sent to the staff for review.
            </div>
          </div>
          <button onClick={() => setSubmitted(false)} style={{ marginLeft: 'auto', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', display: 'flex' }}>
            <X size={18} />
          </button>
        </div>
      )}

      {/* Feedback Form */}
      <div className="card">
        <div className="card-header" style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <MessageSquare size={18} color="var(--primary)" />
          <span style={{ fontWeight: 700 }}>Feedback Form</span>
        </div>
        <div className="card-body">
          <form onSubmit={handleSubmitClick} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            <div className="form-group">
              <label>Subject <span style={{ color: 'var(--danger)' }}>*</span></label>
              <input
                id="feedback-subject"
                className="form-control"
                placeholder="e.g., Suggestion for exam interface"
                value={subject}
                onChange={e => setSubject(e.target.value)}
                required
              />
            </div>
            <div className="form-group">
              <label>Your Feedback <span style={{ color: 'var(--danger)' }}>*</span></label>
              <textarea
                id="feedback-content"
                className="form-control"
                placeholder="Describe your feedback, issue, or suggestion in detail..."
                value={content}
                onChange={e => setContent(e.target.value)}
                rows={6}
                required
                style={{ resize: 'vertical' }}
              />
              <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 6 }}>
                {content.length} / 1000 characters
              </div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button type="submit" id="submit-feedback-btn" className="btn btn-primary" disabled={mutation.isPending}>
                <Send size={15} />
                Review & Submit
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Confirmation Modal */}
      {showConfirm && (
        <div style={{
          position: 'fixed', inset: 0,
          background: 'rgba(0,0,0,0.6)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          zIndex: 1000, backdropFilter: 'blur(4px)'
        }}>
          <div className="card animate-fade" style={{
            width: '460px', padding: '32px',
            border: '1px solid rgba(99,102,241,0.3)',
            boxShadow: '0 20px 60px rgba(0,0,0,0.4)'
          }}>
            {/* Icon */}
            <div style={{ textAlign: 'center', marginBottom: 20 }}>
              <div style={{
                width: 56, height: 56, borderRadius: '50%',
                background: 'rgba(99,102,241,0.1)',
                display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                border: '1px solid rgba(99,102,241,0.3)'
              }}>
                <AlertTriangle size={26} color="var(--primary)" />
              </div>
            </div>

            <h3 style={{ textAlign: 'center', fontWeight: 800, fontSize: 18, marginBottom: 8 }}>
              Confirm Submission
            </h3>
            <p style={{ textAlign: 'center', color: 'var(--text-muted)', fontSize: 13.5, marginBottom: 24 }}>
              Are you sure you want to submit this feedback? Once submitted, it will be sent to the staff for review.
            </p>

            {/* Preview */}
            <div style={{
              background: 'var(--input-bg)', borderRadius: 10,
              padding: '14px 16px', marginBottom: 24,
              border: '1px solid var(--border)'
            }}>
              <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 4 }}>SUBJECT</div>
              <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 10 }}>{subject}</div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 4 }}>FEEDBACK</div>
              <div style={{ fontSize: 13, color: 'var(--text)', lineHeight: 1.6,
                overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical'
              }}>{content}</div>
            </div>

            <div style={{ display: 'flex', gap: 12 }}>
              <button
                id="cancel-feedback-confirm"
                className="btn btn-outline flex-1"
                onClick={() => setShowConfirm(false)}
                disabled={mutation.isPending}
              >
                <X size={15} /> Cancel
              </button>
              <button
                id="confirm-feedback-submit"
                className="btn btn-primary flex-1"
                onClick={handleConfirm}
                disabled={mutation.isPending}
              >
                {mutation.isPending ? 'Submitting...' : <><Send size={15} /> Yes, Submit</>}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Feedback;
