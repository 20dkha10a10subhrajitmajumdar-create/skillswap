import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useDispatch } from 'react-redux';
import { Eye, EyeOff, CheckCircle, ArrowRight, User, AtSign, Mail, Lock, Plus } from 'lucide-react';
import { registerAsync } from '../../store/slices/authSlice';
import toast from 'react-hot-toast';

const steps = ['Account', 'Skills', 'Done'];
const suggestedOffered = ['Python', 'Guitar', 'UI/UX Design', 'Spanish', 'Photography'];
const suggestedWanted = ['Yoga', 'Cooking', 'React', 'Public Speaking', 'Drawing'];

const inputStyle = (err) => ({
  width: '100%', padding: '11px 16px', borderRadius: 12,
  border: `1.5px solid ${err ? '#FF5E3A' : '#1B2A4E'}`,
  background: 'white', fontFamily: 'DM Sans, sans-serif', fontSize: 14,
  color: '#1B2A4E', outline: 'none', transition: 'border-color 0.2s',
});

export default function Register() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [step, setStep] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const [errors, setErrors] = useState({});

  const [name, setName] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [offeredSkills, setOfferedSkills] = useState([]);
  const [wantedSkills, setWantedSkills] = useState([]);
  const [newOffered, setNewOffered] = useState('');
  const [newWanted, setNewWanted] = useState('');

  const validateStep0 = () => {
    const e = {};
    if (!name || name.length < 2) e.name = 'At least 2 characters';
    if (!username || username.length < 3) e.username = 'At least 3 characters';
    else if (!/^[a-z0-9_]+$/.test(username)) e.username = 'Lowercase, numbers, underscores only';
    if (!email || !/\S+@\S+\.\S+/.test(email)) e.email = 'Valid email required';
    if (!password || password.length < 8) e.password = 'Min 8 characters';
    if (password !== confirmPassword) e.confirmPassword = 'Passwords do not match';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleContinue = (e) => {
    e.preventDefault();
    if (validateStep0()) setStep(1);
  };

  const handleCreateAccount = async () => {
    setIsLoading(true);
    const result = await dispatch(registerAsync({
      name, username, email, password,
      skillsOffered: offeredSkills,
      skillsWanted: wantedSkills,
    }));
    setIsLoading(false);
    if (registerAsync.fulfilled.match(result)) {
      setStep(2);
      toast.success('Welcome to SkillSwap!');
      setTimeout(() => navigate('/dashboard'), 1500);
    } else {
      toast.error(result.payload || 'Registration failed. Please try again.');
    }
  };

  const addSkill = (skill, type) => {
    if (!skill.trim()) return;
    if (type === 'offered' && !offeredSkills.includes(skill)) setOfferedSkills(p => [...p, skill]);
    if (type === 'wanted' && !wantedSkills.includes(skill)) setWantedSkills(p => [...p, skill]);
  };

  const removeSkill = (skill, type) => {
    if (type === 'offered') setOfferedSkills(p => p.filter(s => s !== skill));
    if (type === 'wanted') setWantedSkills(p => p.filter(s => s !== skill));
  };

  return (
    <div style={{ minHeight: '100vh', background: '#F3ECDB', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} style={{ width: '100%', maxWidth: 480 }}>

        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: 28 }}>
          <Link to="/" style={{ fontFamily: 'Fraunces, serif', fontSize: 26, fontWeight: 600, color: '#1B2A4E', textDecoration: 'none', letterSpacing: '-0.04em' }}>
            skillswap<span style={{ color: '#FF5E3A' }}>.</span>
          </Link>
        </div>

        {/* Step indicators */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 0, marginBottom: 28 }}>
          {steps.map((s, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'center' }}>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 5 }}>
                <div style={{
                  width: 34, height: 34, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontWeight: 700, fontSize: 13, fontFamily: 'DM Sans, sans-serif',
                  background: i <= step ? '#FF5E3A' : 'white',
                  color: i <= step ? '#fff' : 'rgba(27,42,78,0.4)',
                  border: `1.5px solid ${i <= step ? '#1B2A4E' : 'rgba(27,42,78,0.25)'}`,
                  boxShadow: i <= step ? '0 2px 0 #1B2A4E' : 'none',
                  transition: 'all 0.2s',
                }}>
                  {i < step ? <CheckCircle size={15} /> : i + 1}
                </div>
                <span style={{ fontSize: 11, fontWeight: i === step ? 700 : 400, color: i === step ? '#1B2A4E' : 'rgba(27,42,78,0.45)', fontFamily: 'DM Sans, sans-serif' }}>{s}</span>
              </div>
              {i < steps.length - 1 && (
                <div style={{ width: 56, height: 1.5, background: i < step ? '#FF5E3A' : 'rgba(27,42,78,0.2)', margin: '0 6px', marginBottom: 18, transition: 'background 0.3s' }} />
              )}
            </div>
          ))}
        </div>

        {/* Card */}
        <div style={{ background: 'white', border: '1.5px solid #1B2A4E', boxShadow: '0 5px 0 #1B2A4E', borderRadius: 20, padding: '32px 28px' }}>

          {/* Step 0: Account Info */}
          {step === 0 && (
            <motion.div key="step0" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
              <h1 style={{ fontFamily: 'Fraunces, serif', fontSize: 30, fontWeight: 500, color: '#1B2A4E', marginBottom: 4, letterSpacing: '-0.03em' }}>
                Create account
              </h1>
              <p style={{ color: 'rgba(27,42,78,0.6)', fontSize: 14, marginBottom: 24 }}>Join the skill exchange community</p>

              <form onSubmit={handleContinue} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                {/* Name */}
                <div>
                  <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: '#1B2A4E', marginBottom: 6 }}>Full name</label>
                  <div style={{ position: 'relative' }}>
                    <User size={14} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'rgba(27,42,78,0.4)' }} />
                    <input type="text" value={name} onChange={e => setName(e.target.value)} placeholder="Your full name"
                      style={{ ...inputStyle(errors.name), paddingLeft: 38 }}
                      onFocus={e => e.target.style.borderColor = '#FF5E3A'}
                      onBlur={e => e.target.style.borderColor = errors.name ? '#FF5E3A' : '#1B2A4E'}
                    />
                  </div>
                  {errors.name && <p style={{ color: '#FF5E3A', fontSize: 11.5, marginTop: 4 }}>{errors.name}</p>}
                </div>

                {/* Username */}
                <div>
                  <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: '#1B2A4E', marginBottom: 6 }}>Username</label>
                  <div style={{ position: 'relative' }}>
                    <AtSign size={14} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'rgba(27,42,78,0.4)' }} />
                    <input type="text" value={username} onChange={e => setUsername(e.target.value.toLowerCase())} placeholder="john_doe"
                      style={{ ...inputStyle(errors.username), paddingLeft: 38 }}
                      onFocus={e => e.target.style.borderColor = '#FF5E3A'}
                      onBlur={e => e.target.style.borderColor = errors.username ? '#FF5E3A' : '#1B2A4E'}
                    />
                  </div>
                  {errors.username && <p style={{ color: '#FF5E3A', fontSize: 11.5, marginTop: 4 }}>{errors.username}</p>}
                </div>

                {/* Email */}
                <div>
                  <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: '#1B2A4E', marginBottom: 6 }}>Email address</label>
                  <div style={{ position: 'relative' }}>
                    <Mail size={14} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'rgba(27,42,78,0.4)' }} />
                    <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com"
                      style={{ ...inputStyle(errors.email), paddingLeft: 38 }}
                      onFocus={e => e.target.style.borderColor = '#FF5E3A'}
                      onBlur={e => e.target.style.borderColor = errors.email ? '#FF5E3A' : '#1B2A4E'}
                    />
                  </div>
                  {errors.email && <p style={{ color: '#FF5E3A', fontSize: 11.5, marginTop: 4 }}>{errors.email}</p>}
                </div>

                {/* Password */}
                <div>
                  <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: '#1B2A4E', marginBottom: 6 }}>Password</label>
                  <div style={{ position: 'relative' }}>
                    <Lock size={14} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'rgba(27,42,78,0.4)' }} />
                    <input type={showPass ? 'text' : 'password'} value={password} onChange={e => setPassword(e.target.value)} placeholder="Min 8 characters"
                      style={{ ...inputStyle(errors.password), paddingLeft: 38, paddingRight: 40 }}
                      onFocus={e => e.target.style.borderColor = '#FF5E3A'}
                      onBlur={e => e.target.style.borderColor = errors.password ? '#FF5E3A' : '#1B2A4E'}
                    />
                    <button type="button" onClick={() => setShowPass(v => !v)} style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', color: 'rgba(27,42,78,0.4)', background: 'none', border: 'none', cursor: 'pointer' }}>
                      {showPass ? <EyeOff size={14} /> : <Eye size={14} />}
                    </button>
                  </div>
                  {errors.password && <p style={{ color: '#FF5E3A', fontSize: 11.5, marginTop: 4 }}>{errors.password}</p>}
                </div>

                {/* Confirm Password */}
                <div>
                  <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: '#1B2A4E', marginBottom: 6 }}>Confirm password</label>
                  <div style={{ position: 'relative' }}>
                    <Lock size={14} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'rgba(27,42,78,0.4)' }} />
                    <input type="password" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} placeholder="Repeat your password"
                      style={{ ...inputStyle(errors.confirmPassword), paddingLeft: 38 }}
                      onFocus={e => e.target.style.borderColor = '#FF5E3A'}
                      onBlur={e => e.target.style.borderColor = errors.confirmPassword ? '#FF5E3A' : '#1B2A4E'}
                    />
                  </div>
                  {errors.confirmPassword && <p style={{ color: '#FF5E3A', fontSize: 11.5, marginTop: 4 }}>{errors.confirmPassword}</p>}
                </div>

                <button type="submit" style={{
                  width: '100%', padding: '13px 24px', borderRadius: 999,
                  background: '#FF5E3A', color: '#fff', fontFamily: 'DM Sans, sans-serif',
                  fontWeight: 700, fontSize: 15, border: '1.5px solid #1B2A4E',
                  boxShadow: '0 3px 0 #1B2A4E', cursor: 'pointer',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                  transition: 'transform 0.15s, box-shadow 0.15s', marginTop: 4,
                }}
                  onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-1px)'; e.currentTarget.style.boxShadow = '0 5px 0 #1B2A4E'; }}
                  onMouseLeave={e => { e.currentTarget.style.transform = ''; e.currentTarget.style.boxShadow = '0 3px 0 #1B2A4E'; }}
                >
                  Continue <ArrowRight size={16} />
                </button>
              </form>

              <p style={{ textAlign: 'center', fontSize: 13, color: 'rgba(27,42,78,0.6)', marginTop: 20 }}>
                Already have an account?{' '}
                <Link to="/login" style={{ color: '#FF5E3A', fontWeight: 700, textDecoration: 'none' }}>Sign in</Link>
              </p>
            </motion.div>
          )}

          {/* Step 1: Skills */}
          {step === 1 && (
            <motion.div key="step1" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
              <h1 style={{ fontFamily: 'Fraunces, serif', fontSize: 30, fontWeight: 500, color: '#1B2A4E', marginBottom: 4, letterSpacing: '-0.03em' }}>
                Add your skills
              </h1>
              <p style={{ color: 'rgba(27,42,78,0.6)', fontSize: 14, marginBottom: 24 }}>Help us match you with the right people</p>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
                {/* Skills Offered */}
                <div>
                  <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, fontWeight: 700, color: '#1B2A4E', marginBottom: 8 }}>
                    <span style={{ width: 20, height: 20, borderRadius: '50%', background: '#FF5E3A', border: '1.5px solid #1B2A4E', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontSize: 10 }}>↑</span>
                    Skills you can teach
                  </label>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <input
                      value={newOffered}
                      onChange={e => setNewOffered(e.target.value)}
                      onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addSkill(newOffered, 'offered'); setNewOffered(''); } }}
                      placeholder="Type a skill and press Enter"
                      style={{ flex: 1, padding: '10px 14px', borderRadius: 12, border: '1.5px solid #1B2A4E', background: 'white', fontFamily: 'DM Sans, sans-serif', fontSize: 13, color: '#1B2A4E', outline: 'none' }}
                      onFocus={e => e.target.style.borderColor = '#FF5E3A'}
                      onBlur={e => e.target.style.borderColor = '#1B2A4E'}
                    />
                    <button onClick={() => { addSkill(newOffered, 'offered'); setNewOffered(''); }} type="button"
                      style={{ padding: '10px 14px', borderRadius: 12, background: '#FF5E3A', border: '1.5px solid #1B2A4E', boxShadow: '0 2px 0 #1B2A4E', color: 'white', cursor: 'pointer', display: 'flex', alignItems: 'center' }}>
                      <Plus size={16} />
                    </button>
                  </div>
                  {offeredSkills.length > 0 && (
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 10 }}>
                      {offeredSkills.map(s => (
                        <span key={s} style={{ display: 'inline-flex', alignItems: 'center', gap: 5, padding: '5px 12px', background: '#FF5E3A', color: 'white', border: '1.5px solid #1B2A4E', boxShadow: '0 2px 0 #1B2A4E', borderRadius: 999, fontSize: 12, fontWeight: 600, fontFamily: 'DM Sans, sans-serif' }}>
                          {s}
                          <button onClick={() => removeSkill(s, 'offered')} style={{ background: 'none', border: 'none', color: 'rgba(255,255,255,0.8)', cursor: 'pointer', padding: 0, fontSize: 14, lineHeight: 1, display: 'flex' }}>×</button>
                        </span>
                      ))}
                    </div>
                  )}
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 8 }}>
                    {suggestedOffered.filter(s => !offeredSkills.includes(s)).map(s => (
                      <button key={s} onClick={() => addSkill(s, 'offered')} type="button"
                        style={{ fontSize: 12, padding: '4px 10px', border: '1.5px solid rgba(27,42,78,0.25)', borderRadius: 999, color: 'rgba(27,42,78,0.55)', background: 'white', cursor: 'pointer', fontFamily: 'DM Sans, sans-serif', transition: 'all 0.15s' }}
                        onMouseEnter={e => { e.currentTarget.style.borderColor = '#FF5E3A'; e.currentTarget.style.color = '#FF5E3A'; }}
                        onMouseLeave={e => { e.currentTarget.style.borderColor = 'rgba(27,42,78,0.25)'; e.currentTarget.style.color = 'rgba(27,42,78,0.55)'; }}
                      >+ {s}</button>
                    ))}
                  </div>
                </div>

                {/* Skills Wanted */}
                <div>
                  <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, fontWeight: 700, color: '#1B2A4E', marginBottom: 8 }}>
                    <span style={{ width: 20, height: 20, borderRadius: '50%', background: '#1B2A4E', border: '1.5px solid #1B2A4E', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontSize: 10 }}>↓</span>
                    Skills you want to learn
                  </label>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <input
                      value={newWanted}
                      onChange={e => setNewWanted(e.target.value)}
                      onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addSkill(newWanted, 'wanted'); setNewWanted(''); } }}
                      placeholder="Type a skill and press Enter"
                      style={{ flex: 1, padding: '10px 14px', borderRadius: 12, border: '1.5px solid #1B2A4E', background: 'white', fontFamily: 'DM Sans, sans-serif', fontSize: 13, color: '#1B2A4E', outline: 'none' }}
                      onFocus={e => e.target.style.borderColor = '#1B2A4E'}
                      onBlur={e => e.target.style.borderColor = '#1B2A4E'}
                    />
                    <button onClick={() => { addSkill(newWanted, 'wanted'); setNewWanted(''); }} type="button"
                      style={{ padding: '10px 14px', borderRadius: 12, background: '#1B2A4E', border: '1.5px solid #1B2A4E', boxShadow: '0 2px 0 rgba(27,42,78,0.4)', color: 'white', cursor: 'pointer', display: 'flex', alignItems: 'center' }}>
                      <Plus size={16} />
                    </button>
                  </div>
                  {wantedSkills.length > 0 && (
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 10 }}>
                      {wantedSkills.map(s => (
                        <span key={s} style={{ display: 'inline-flex', alignItems: 'center', gap: 5, padding: '5px 12px', background: '#1B2A4E', color: '#F3ECDB', border: '1.5px solid #1B2A4E', borderRadius: 999, fontSize: 12, fontWeight: 600, fontFamily: 'DM Sans, sans-serif' }}>
                          {s}
                          <button onClick={() => removeSkill(s, 'wanted')} style={{ background: 'none', border: 'none', color: 'rgba(243,236,219,0.7)', cursor: 'pointer', padding: 0, fontSize: 14, lineHeight: 1, display: 'flex' }}>×</button>
                        </span>
                      ))}
                    </div>
                  )}
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 8 }}>
                    {suggestedWanted.filter(s => !wantedSkills.includes(s)).map(s => (
                      <button key={s} onClick={() => addSkill(s, 'wanted')} type="button"
                        style={{ fontSize: 12, padding: '4px 10px', border: '1.5px solid rgba(27,42,78,0.25)', borderRadius: 999, color: 'rgba(27,42,78,0.55)', background: 'white', cursor: 'pointer', fontFamily: 'DM Sans, sans-serif', transition: 'all 0.15s' }}
                        onMouseEnter={e => { e.currentTarget.style.borderColor = '#1B2A4E'; e.currentTarget.style.color = '#1B2A4E'; }}
                        onMouseLeave={e => { e.currentTarget.style.borderColor = 'rgba(27,42,78,0.25)'; e.currentTarget.style.color = 'rgba(27,42,78,0.55)'; }}
                      >+ {s}</button>
                    ))}
                  </div>
                </div>

                {/* Buttons */}
                <div style={{ display: 'flex', gap: 10, marginTop: 4 }}>
                  <button onClick={() => setStep(0)} type="button"
                    style={{ flex: 1, padding: '13px 24px', borderRadius: 999, background: 'white', color: '#1B2A4E', fontFamily: 'DM Sans, sans-serif', fontWeight: 700, fontSize: 14, border: '1.5px solid #1B2A4E', boxShadow: '0 3px 0 #1B2A4E', cursor: 'pointer', transition: 'transform 0.15s' }}
                    onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-1px)'}
                    onMouseLeave={e => e.currentTarget.style.transform = ''}
                  >Back</button>
                  <button onClick={handleCreateAccount} disabled={isLoading} type="button"
                    style={{ flex: 2, padding: '13px 24px', borderRadius: 999, background: '#FF5E3A', color: '#fff', fontFamily: 'DM Sans, sans-serif', fontWeight: 700, fontSize: 14, border: '1.5px solid #1B2A4E', boxShadow: '0 3px 0 #1B2A4E', cursor: isLoading ? 'not-allowed' : 'pointer', opacity: isLoading ? 0.7 : 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, transition: 'transform 0.15s, box-shadow 0.15s' }}
                    onMouseEnter={e => { if (!isLoading) { e.currentTarget.style.transform = 'translateY(-1px)'; e.currentTarget.style.boxShadow = '0 5px 0 #1B2A4E'; }}}
                    onMouseLeave={e => { e.currentTarget.style.transform = ''; e.currentTarget.style.boxShadow = '0 3px 0 #1B2A4E'; }}
                  >
                    {isLoading ? 'Creating…' : 'Create account'}
                  </button>
                </div>
              </div>
            </motion.div>
          )}

          {/* Step 2: Done */}
          {step === 2 && (
            <motion.div key="step2" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} style={{ textAlign: 'center', padding: '24px 0' }}>
              <motion.div
                initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', duration: 0.5 }}
                style={{ width: 80, height: 80, borderRadius: '50%', background: '#C4EE4F', border: '1.5px solid #1B2A4E', boxShadow: '0 4px 0 #1B2A4E', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 24px' }}
              >
                <CheckCircle size={36} color="#1B2A4E" />
              </motion.div>
              <h2 style={{ fontFamily: 'Fraunces, serif', fontSize: 32, fontWeight: 500, color: '#1B2A4E', marginBottom: 8, letterSpacing: '-0.03em' }}>
                You're in!
              </h2>
              <p style={{ color: 'rgba(27,42,78,0.6)', fontSize: 14 }}>Redirecting to your dashboard…</p>
            </motion.div>
          )}
        </div>
      </motion.div>
    </div>
  );
}
