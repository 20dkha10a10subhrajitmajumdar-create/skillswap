import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Mail, ArrowLeft, CheckCircle } from 'lucide-react';
import toast from 'react-hot-toast';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email) return;
    setLoading(true);
    await new Promise(r => setTimeout(r, 1000));
    setSent(true);
    setLoading(false);
    toast.success('Reset link sent!');
  };

  return (
    <div style={{ minHeight: '100vh', background: '#F3ECDB', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} style={{ width: '100%', maxWidth: 420 }}>

        <div style={{ textAlign: 'center', marginBottom: 28 }}>
          <Link to="/" style={{ fontFamily: 'Fraunces, serif', fontSize: 26, fontWeight: 600, color: '#1B2A4E', textDecoration: 'none', letterSpacing: '-0.04em' }}>
            skillswap<span style={{ color: '#FF5E3A' }}>.</span>
          </Link>
        </div>

        <div style={{ background: 'white', border: '1.5px solid #1B2A4E', boxShadow: '0 5px 0 #1B2A4E', borderRadius: 20, padding: '32px 28px' }}>
          {!sent ? (
            <>
              <div style={{ width: 52, height: 52, borderRadius: 16, background: 'rgba(255,94,58,0.1)', border: '1.5px solid rgba(255,94,58,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 20 }}>
                <Mail size={24} color="#FF5E3A" />
              </div>
              <h1 style={{ fontFamily: 'Fraunces, serif', fontSize: 28, fontWeight: 500, color: '#1B2A4E', marginBottom: 6, letterSpacing: '-0.03em' }}>
                Forgot password?
              </h1>
              <p style={{ color: 'rgba(27,42,78,0.6)', fontSize: 14, marginBottom: 24 }}>
                No worries! Enter your email and we'll send you a reset link.
              </p>

              <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                <div>
                  <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: '#1B2A4E', marginBottom: 6 }}>Email address</label>
                  <div style={{ position: 'relative' }}>
                    <Mail size={14} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'rgba(27,42,78,0.4)' }} />
                    <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com"
                      style={{ width: '100%', padding: '11px 16px 11px 38px', borderRadius: 12, border: '1.5px solid #1B2A4E', background: 'white', fontFamily: 'DM Sans, sans-serif', fontSize: 14, color: '#1B2A4E', outline: 'none', boxSizing: 'border-box' }}
                      onFocus={e => e.target.style.borderColor = '#FF5E3A'}
                      onBlur={e => e.target.style.borderColor = '#1B2A4E'}
                    />
                  </div>
                </div>

                <button type="submit" disabled={loading || !email} style={{
                  width: '100%', padding: '13px 24px', borderRadius: 999,
                  background: '#FF5E3A', color: '#fff', fontFamily: 'DM Sans, sans-serif',
                  fontWeight: 700, fontSize: 15, border: '1.5px solid #1B2A4E',
                  boxShadow: '0 3px 0 #1B2A4E', cursor: (loading || !email) ? 'not-allowed' : 'pointer',
                  opacity: (loading || !email) ? 0.7 : 1, transition: 'transform 0.15s, box-shadow 0.15s',
                }}
                  onMouseEnter={e => { if (!loading && email) { e.currentTarget.style.transform = 'translateY(-1px)'; e.currentTarget.style.boxShadow = '0 5px 0 #1B2A4E'; }}}
                  onMouseLeave={e => { e.currentTarget.style.transform = ''; e.currentTarget.style.boxShadow = '0 3px 0 #1B2A4E'; }}
                >
                  {loading ? 'Sending…' : 'Send reset link'}
                </button>
              </form>
            </>
          ) : (
            <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} style={{ textAlign: 'center' }}>
              <motion.div
                initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', duration: 0.5 }}
                style={{ width: 72, height: 72, borderRadius: '50%', background: '#C4EE4F', border: '1.5px solid #1B2A4E', boxShadow: '0 4px 0 #1B2A4E', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px' }}
              >
                <CheckCircle size={32} color="#1B2A4E" />
              </motion.div>
              <h2 style={{ fontFamily: 'Fraunces, serif', fontSize: 26, fontWeight: 500, color: '#1B2A4E', marginBottom: 8, letterSpacing: '-0.03em' }}>
                Check your email
              </h2>
              <p style={{ color: 'rgba(27,42,78,0.6)', fontSize: 14, marginBottom: 16 }}>
                We sent a reset link to <strong style={{ color: '#1B2A4E' }}>{email}</strong>
              </p>
              <p style={{ fontSize: 13, color: 'rgba(27,42,78,0.5)' }}>
                Didn't get it?{' '}
                <button onClick={() => setSent(false)} style={{ color: '#FF5E3A', fontWeight: 700, background: 'none', border: 'none', cursor: 'pointer', fontFamily: 'DM Sans, sans-serif', fontSize: 13 }}>
                  Try again
                </button>
              </p>
            </motion.div>
          )}

          <Link to="/login" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, fontSize: 13, color: 'rgba(27,42,78,0.55)', marginTop: 24, textDecoration: 'none', transition: 'color 0.15s' }}
            onMouseEnter={e => e.currentTarget.style.color = '#1B2A4E'}
            onMouseLeave={e => e.currentTarget.style.color = 'rgba(27,42,78,0.55)'}
          >
            <ArrowLeft size={14} /> Back to sign in
          </Link>
        </div>
      </motion.div>
    </div>
  );
}
