import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useDispatch, useSelector } from 'react-redux';
import { Eye, EyeOff, Mail, Lock, ArrowRight } from 'lucide-react';
import { loginAsync } from '../../store/slices/authSlice';
import toast from 'react-hot-toast';

const inputStyle = (err) => ({
  width: '100%', padding: '12px 16px', borderRadius: 12,
  border: `1.5px solid ${err ? '#FF5E3A' : '#1B2A4E'}`,
  background: 'white', fontFamily: 'DM Sans, sans-serif', fontSize: 14,
  color: '#1B2A4E', outline: 'none', transition: 'border-color 0.2s',
});

export default function Login() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { isLoading } = useSelector(s => s.auth);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});

  const validate = () => {
    const e = {};
    if (!email) e.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(email)) e.email = 'Invalid email';
    if (!password) e.password = 'Password is required';
    else if (password.length < 6) e.password = 'Min 6 characters';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    const result = await dispatch(loginAsync({ email, password }));
    if (loginAsync.fulfilled.match(result)) {
      toast.success('Welcome back!');
      navigate('/dashboard');
    } else {
      toast.error(result.payload || 'Login failed. Check your credentials.');
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex' }}>
      {/* Left panel */}
      <div style={{ display: 'none', width: '50%', background: '#1B2A4E', flexDirection: 'column', justifyContent: 'space-between', padding: '48px', position: 'relative', overflow: 'hidden' }} className="lg:flex">
        <div style={{ position: 'absolute', top: 0, right: 0, width: 260, height: 260, background: 'radial-gradient(circle, rgba(196,238,79,0.15) 0%, transparent 70%)', borderRadius: '50%', transform: 'translate(30%, -30%)' }} />
        <div style={{ position: 'absolute', bottom: 0, left: 0, width: 320, height: 320, background: 'radial-gradient(circle, rgba(255,94,58,0.08) 0%, transparent 70%)', borderRadius: '50%', transform: 'translate(-30%, 30%)' }} />

        <Link to="/" style={{ fontFamily: 'Fraunces, serif', fontSize: 24, fontWeight: 600, color: '#F3ECDB', letterSpacing: '-0.04em', position: 'relative', zIndex: 1, textDecoration: 'none' }}>
          skillswap<span style={{ color: '#FF5E3A' }}>.</span>
        </Link>

        <div style={{ position: 'relative', zIndex: 1 }}>
          <h2 style={{ fontFamily: 'Fraunces, serif', fontSize: 40, fontWeight: 400, color: '#F3ECDB', lineHeight: 1.05, marginBottom: 16, letterSpacing: '-0.03em' }}>
            Your skills are more<br/><em style={{ fontFamily: 'Instrument Serif, serif', color: '#C4EE4F' }}>valuable</em> than you think.
          </h2>
          <p style={{ color: 'rgba(243,236,219,0.65)', fontSize: 16, lineHeight: 1.6 }}>
            Every person has something to teach. Join thousands of users exchanging skills every day.
          </p>
          <div style={{ marginTop: 32, display: 'flex', flexDirection: 'column', gap: 10 }}>
            {[
              { from: 'Python', to: 'Guitar', user: 'Rahul V.', color: '#FF5E3A' },
              { from: 'UI Design', to: 'Spanish', user: 'Meena P.', color: '#C4EE4F', textColor: '#1B2A4E' },
              { from: 'Yoga', to: 'React', user: 'Siddharth R.', color: '#BFD4E2', textColor: '#1B2A4E' },
            ].map((swap, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12, background: 'rgba(243,236,219,0.07)', border: '1px solid rgba(243,236,219,0.12)', borderRadius: 12, padding: '10px 14px' }}>
                <div style={{ width: 32, height: 32, borderRadius: '50%', background: swap.color, border: '1px solid rgba(243,236,219,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: swap.textColor || '#fff', fontWeight: 700, fontSize: 13 }}>{swap.user[0]}</div>
                <span style={{ color: '#F3ECDB', fontSize: 13, fontWeight: 500, flex: 1 }}>{swap.user}</span>
                <span style={{ color: 'rgba(243,236,219,0.5)', fontSize: 12 }}>{swap.from} ↔ {swap.to}</span>
              </div>
            ))}
          </div>
        </div>
        <div style={{ position: 'relative', zIndex: 1, display: 'flex', gap: 6 }}>
          {[...Array(5)].map((_, i) => (
            <div key={i} style={{ width: 8, height: 8, borderRadius: '50%', background: i === 0 ? '#FF5E3A' : 'rgba(243,236,219,0.2)' }} />
          ))}
        </div>
      </div>

      {/* Right panel */}
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} style={{ width: '100%', maxWidth: 440 }}>
          <div className="lg:hidden" style={{ textAlign: 'center', marginBottom: 32 }}>
            <Link to="/" style={{ fontFamily: 'Fraunces, serif', fontSize: 24, fontWeight: 600, color: '#1B2A4E', textDecoration: 'none' }}>
              skillswap<span style={{ color: '#FF5E3A' }}>.</span>
            </Link>
          </div>

          <h1 style={{ fontFamily: 'Fraunces, serif', fontSize: 36, fontWeight: 500, color: '#1B2A4E', marginBottom: 6, letterSpacing: '-0.03em' }}>Welcome back</h1>
          <p style={{ color: 'rgba(27,42,78,0.6)', marginBottom: 32, fontSize: 15 }}>Sign in to continue your skill journey</p>

          <form onSubmit={onSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            <div>
              <label style={{ display: 'block', fontSize: 13.5, fontWeight: 600, color: '#1B2A4E', marginBottom: 6 }}>Email address</label>
              <div style={{ position: 'relative' }}>
                <Mail size={15} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'rgba(27,42,78,0.4)' }} />
                <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com"
                  style={{ ...inputStyle(errors.email), paddingLeft: 40 }}
                  onFocus={e => e.target.style.borderColor = '#FF5E3A'}
                  onBlur={e => e.target.style.borderColor = errors.email ? '#FF5E3A' : '#1B2A4E'}
                />
              </div>
              {errors.email && <p style={{ color: '#FF5E3A', fontSize: 12, marginTop: 4 }}>{errors.email}</p>}
            </div>

            <div>
              <label style={{ display: 'block', fontSize: 13.5, fontWeight: 600, color: '#1B2A4E', marginBottom: 6 }}>Password</label>
              <div style={{ position: 'relative' }}>
                <Lock size={15} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'rgba(27,42,78,0.4)' }} />
                <input type={showPassword ? 'text' : 'password'} value={password} onChange={e => setPassword(e.target.value)} placeholder="Your password"
                  style={{ ...inputStyle(errors.password), paddingLeft: 40, paddingRight: 40 }}
                  onFocus={e => e.target.style.borderColor = '#FF5E3A'}
                  onBlur={e => e.target.style.borderColor = errors.password ? '#FF5E3A' : '#1B2A4E'}
                />
                <button type="button" onClick={() => setShowPassword(v => !v)} style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', color: 'rgba(27,42,78,0.4)', background: 'none', border: 'none', cursor: 'pointer' }}>
                  {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
              {errors.password && <p style={{ color: '#FF5E3A', fontSize: 12, marginTop: 4 }}>{errors.password}</p>}
            </div>

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, color: 'rgba(27,42,78,0.65)', cursor: 'pointer' }}>
                <input type="checkbox" style={{ accentColor: '#FF5E3A' }} /> Remember me
              </label>
              <Link to="/forgot-password" style={{ fontSize: 13, color: '#FF5E3A', fontWeight: 600, textDecoration: 'none' }}>Forgot password?</Link>
            </div>

            <button type="submit" disabled={isLoading} style={{
              width: '100%', padding: '14px 24px', borderRadius: 999,
              background: '#FF5E3A', color: '#fff', fontFamily: 'DM Sans, sans-serif',
              fontWeight: 700, fontSize: 15, border: '1.5px solid #1B2A4E',
              boxShadow: '0 3px 0 #1B2A4E', cursor: isLoading ? 'not-allowed' : 'pointer',
              opacity: isLoading ? 0.7 : 1, display: 'flex', alignItems: 'center',
              justifyContent: 'center', gap: 8, transition: 'transform 0.15s, box-shadow 0.15s',
            }}
              onMouseEnter={e => { if (!isLoading) { e.currentTarget.style.transform = 'translateY(-1px)'; e.currentTarget.style.boxShadow = '0 5px 0 #1B2A4E'; }}}
              onMouseLeave={e => { e.currentTarget.style.transform = ''; e.currentTarget.style.boxShadow = '0 3px 0 #1B2A4E'; }}
            >
              {isLoading ? 'Signing in…' : <><span>Sign in</span><ArrowRight size={16} /></>}
            </button>
          </form>

          <p style={{ textAlign: 'center', fontSize: 13.5, color: 'rgba(27,42,78,0.6)', marginTop: 24 }}>
            Don't have an account?{' '}
            <Link to="/register" style={{ color: '#FF5E3A', fontWeight: 700, textDecoration: 'none' }}>Create one free</Link>
          </p>
        </motion.div>
      </div>
    </div>
  );
}
