import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, MapPin, Star } from 'lucide-react';
import Navbar from '../components/layout/Navbar';

const trendingSkills = ['Python 🐍','Guitar 🎸','UI/UX Design 🎨','Spanish 🇪🇸','Yoga 🧘','Photography 📸','Machine Learning 🤖','Cooking 👨‍🍳','Public Speaking 🎤','Video Editing 🎬'];

const howItWorks = [
  { num: '1', title: 'Build your profile', desc: 'List 1-3 skills you can teach and 1-3 you want to learn.', bg: '#C4EE4F' },
  { num: '2', title: 'Get matched',        desc: 'Our matcher pairs you filtered by skill, distance and language.', bg: '#BFD4E2' },
  { num: '3', title: '15-min trust call',  desc: 'A short intro chat. Vibe-check the match before committing.', bg: '#F4C9B8' },
  { num: '4', title: 'Swap & grow',        desc: 'Schedule sessions, rate each other and unlock badges.', bg: '#C3D2A8' },
];

const stories = [
  { quote: 'I taught Bengali poetry and learned Python in return. Two months later we co-built a project together.', name: 'Aanya R.', role: 'Student · Kolkata', initial: 'A', color: '#FF5E3A', skills: ['Bengali poetry', 'Python'] },
  { quote: 'The 15-minute trust call is genius. I knew within five minutes whether my match would show up — and she did.', name: 'Devika P.', role: 'Designer · Bengaluru', initial: 'D', color: '#1B2A4E', skills: ['UI Design', 'Embroidery'] },
  { quote: 'I teach guitar to a college student. He teaches me CAD for my furniture business. We laugh more than we learn.', name: 'Karan M.', role: 'Carpenter · Pune', initial: 'K', color: '#7E2D4F', skills: ['Guitar', 'CAD'] },
];

const faqs = [
  { q: 'Is SkillSwap really free?', a: 'Yes — completely. The model is barter: one skill out, one skill in. We never charge for matches, sessions or chats.' },
  { q: "What if I don't gel with my match?", a: "That's exactly what the 15-minute trust call is for. Just walk away — no penalty. You'll be re-matched quickly." },
  { q: "What if I'm a beginner with nothing to teach?", a: "Everyone has something worth teaching — a hobby, a language, a recipe. We help you figure out what to offer." },
  { q: 'Do sessions happen in person or online?', a: 'Whatever you both prefer. Use the distance filter for nearby in-person meetups, or swap entirely on video.' },
];

export default function Landing() {
  const [openFaq, setOpenFaq] = useState(0);

  return (
    <div style={{ minHeight: '100vh', overflowX: 'hidden' }}>
      <Navbar />

      {/* ── Hero ───────────────────────────────────────────── */}
      <header style={{ padding: '64px 0 72px', position: 'relative', overflow: 'hidden' }}>
        {/* Decorative floaters */}
        <svg style={{ position:'absolute', top:'8%', left:'47%', width:32, height:32, color:'#FF5E3A', pointerEvents:'none', animation:'float 6s ease-in-out infinite' }} viewBox="0 0 24 24" fill="currentColor"><path d="M12 0l2.5 9.5L24 12l-9.5 2.5L12 24l-2.5-9.5L0 12l9.5-2.5z"/></svg>
        <svg style={{ position:'absolute', bottom:'18%', left:'43%', width:22, height:22, color:'#8FC91F', pointerEvents:'none', animation:'float 8s ease-in-out infinite 2s' }} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M12 2v20M2 12h20"/></svg>

        <div style={{ maxWidth: 1200, margin: '0 auto', padding: '0 28px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1.1fr 0.9fr', gap: 50, alignItems: 'center' }}>
            <div>
              {/* Live tag */}
              <motion.div initial={{ opacity:0, y:16 }} animate={{ opacity:1, y:0 }}
                style={{ display:'inline-flex', alignItems:'center', gap:8, padding:'7px 14px', border:'1.5px solid #1B2A4E', borderRadius:999, background:'white', fontSize:12.5, fontWeight:600, letterSpacing:'0.06em', textTransform:'uppercase', boxShadow:'0 2px 0 #1B2A4E', marginBottom:28 }}>
                <span style={{ width:9, height:9, borderRadius:'50%', background:'#FF5E3A', position:'relative', flexShrink:0 }}>
                  <span style={{ position:'absolute', inset:-4, borderRadius:'50%', background:'#FF5E3A', opacity:0.4, animation:'pulse-dot 1.8s ease-out infinite' }} />
                </span>
                <span style={{ color:'rgba(27,42,78,0.6)' }}>Live now &nbsp;·&nbsp; <strong style={{ color:'#1B2A4E' }}>Aanya</strong> just matched with <strong style={{ color:'#1B2A4E' }}>Rohan</strong></span>
              </motion.div>

              <motion.h1 initial={{ opacity:0, y:24 }} animate={{ opacity:1, y:0 }} transition={{ delay:0.08 }}
                style={{ fontFamily:'Fraunces, Georgia, serif', fontWeight:400, fontSize:'clamp(52px,8vw,100px)', lineHeight:0.97, letterSpacing:'-0.035em', marginBottom:24 }}>
                <span style={{ position:'relative' }}>
                  Teach
                  <svg style={{ position:'absolute', inset:'-16% -8%', width:'116%', height:'132%', overflow:'visible', pointerEvents:'none' }} viewBox="0 0 200 80" preserveAspectRatio="none">
                    <path d="M 22 42 C 22 12, 180 6, 188 40 C 196 72, 26 80, 14 52 C 7 32, 20 14, 32 16" fill="none" stroke="#FF5E3A" strokeWidth="3" strokeLinecap="round"/>
                  </svg>
                </span>{' '}what you know.<br/>
                <em style={{ fontFamily:'Instrument Serif, Fraunces, serif', fontStyle:'italic', fontWeight:400 }}>Learn what you don't.</em>
              </motion.h1>

              <motion.p initial={{ opacity:0, y:16 }} animate={{ opacity:1, y:0 }} transition={{ delay:0.16 }}
                style={{ fontSize:18, lineHeight:1.6, color:'rgba(27,42,78,0.7)', maxWidth:500, marginBottom:32 }}>
                SkillSwap pairs you with neighbours and locals to <strong style={{ color:'#1B2A4E' }}>barter skills</strong> — you teach guitar, they teach Python. No fees. No fluff.
              </motion.p>

              <motion.div initial={{ opacity:0, y:12 }} animate={{ opacity:1, y:0 }} transition={{ delay:0.24 }}
                style={{ display:'flex', gap:12, flexWrap:'wrap', marginBottom:32 }}>
                <Link to="/register" style={{
                  display:'inline-flex', alignItems:'center', gap:8, padding:'16px 28px',
                  background:'#FF5E3A', color:'#fff', fontFamily:'DM Sans, sans-serif',
                  fontWeight:700, fontSize:16, borderRadius:999,
                  border:'1.5px solid #1B2A4E', boxShadow:'0 4px 0 #1B2A4E',
                  textDecoration:'none', transition:'transform 0.15s, box-shadow 0.15s',
                }}
                  onMouseEnter={e => { e.currentTarget.style.transform='translateY(-2px)'; e.currentTarget.style.boxShadow='0 6px 0 #1B2A4E'; }}
                  onMouseLeave={e => { e.currentTarget.style.transform=''; e.currentTarget.style.boxShadow='0 4px 0 #1B2A4E'; }}
                >
                  Start your first swap <ArrowRight size={18} />
                </Link>
                <a href="#how" style={{
                  display:'inline-flex', alignItems:'center', padding:'16px 28px',
                  background:'transparent', color:'#1B2A4E', fontFamily:'DM Sans, sans-serif',
                  fontWeight:600, fontSize:16, borderRadius:999,
                  border:'1.5px solid #1B2A4E', boxShadow:'0 3px 0 #1B2A4E',
                  textDecoration:'none', transition:'transform 0.15s, box-shadow 0.15s',
                }}
                  onMouseEnter={e => { e.currentTarget.style.transform='translateY(-2px)'; e.currentTarget.style.boxShadow='0 5px 0 #1B2A4E'; }}
                  onMouseLeave={e => { e.currentTarget.style.transform=''; e.currentTarget.style.boxShadow='0 3px 0 #1B2A4E'; }}
                >
                  How it works
                </a>
              </motion.div>

              {/* Social proof */}
              <motion.div initial={{ opacity:0 }} animate={{ opacity:1 }} transition={{ delay:0.4 }}
                style={{ display:'flex', gap:24, flexWrap:'wrap', fontSize:13 }}>
                <div style={{ display:'flex', alignItems:'center', gap:10 }}>
                  <div style={{ display:'flex' }}>
                    {['#FF5E3A','#1B2A4E','#8FC91F','#7E2D4F','#3D4B6E'].map((c,i) => (
                      <span key={i} style={{ width:30, height:30, borderRadius:'50%', background:c, border:'2px solid #F3ECDB', marginRight:-10, display:'inline-flex', alignItems:'center', justifyContent:'center', color:'#fff', fontSize:11, fontWeight:700 }}>
                        {['A','R','M','S','K'][i]}
                      </span>
                    ))}
                  </div>
                  <span style={{ color:'rgba(27,42,78,0.65)', marginLeft:14 }}><strong style={{ color:'#1B2A4E' }}>2,400+</strong> swaps this month</span>
                </div>
                <div style={{ display:'flex', alignItems:'center', gap:6 }}>
                  <span style={{ color:'#FF5E3A', fontSize:16, letterSpacing:2 }}>★★★★★</span>
                  <span style={{ color:'rgba(27,42,78,0.65)' }}><strong style={{ color:'#1B2A4E' }}>4.9</strong> avg. trust rating</span>
                </div>
              </motion.div>
            </div>

            {/* Hero visual */}
            <div style={{ position:'relative', height:520, display:'flex', alignItems:'center', justifyContent:'center' }} className="hidden md:flex">
              {/* Card A */}
              <motion.div initial={{ opacity:0, x:40 }} animate={{ opacity:1, x:0 }} transition={{ delay:0.3 }}
                style={{ position:'absolute', top:0, left:0, width:270, background:'white', border:'1.5px solid #1B2A4E', boxShadow:'0 6px 0 #1B2A4E', borderRadius:20, padding:18, animation:'float 6s ease-in-out infinite' }}>
                <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:14 }}>
                  <div style={{ width:40, height:40, borderRadius:'50%', background:'#FF5E3A', border:'1.5px solid #1B2A4E', display:'flex', alignItems:'center', justifyContent:'center', color:'#fff', fontWeight:700 }}>A</div>
                  <div>
                    <p style={{ fontFamily:'Fraunces, serif', fontWeight:600, fontSize:14 }}>Aanya, 21</p>
                    <p style={{ fontSize:11.5, color:'rgba(27,42,78,0.5)', display:'flex', alignItems:'center', gap:3 }}><MapPin size={10}/>1.2 km · Kolkata</p>
                  </div>
                </div>
                {[['Can teach','Bengali poetry','#C4EE4F'],['Wants to learn','Python basics','#BFD4E2']].map(([label,skill,bg])=>(
                  <div key={label} style={{ display:'flex', justifyContent:'space-between', alignItems:'center', padding:'7px 0', borderTop:'1px dashed rgba(27,42,78,0.15)', fontSize:13 }}>
                    <span style={{ color:'rgba(27,42,78,0.6)' }}>{label}</span>
                    <span style={{ padding:'3px 10px', background:bg, border:'1px solid #1B2A4E', borderRadius:999, fontSize:12, fontWeight:600 }}>{skill}</span>
                  </div>
                ))}
              </motion.div>

              {/* Swap circle */}
              <div style={{ position:'absolute', top:'37%', left:'50%', transform:'translate(-50%,-50%)', zIndex:4, width:60, height:60, background:'#FF5E3A', border:'2px solid #1B2A4E', borderRadius:'50%', boxShadow:'0 5px 0 #1B2A4E', display:'flex', alignItems:'center', justifyContent:'center', fontFamily:'Caveat, cursive', fontSize:17, fontWeight:700, color:'#fff' }}>
                SWAP
              </div>

              {/* Card B */}
              <motion.div initial={{ opacity:0, x:-40 }} animate={{ opacity:1, x:0 }} transition={{ delay:0.45 }}
                style={{ position:'absolute', bottom:40, right:0, width:270, background:'#EBE2CB', border:'1.5px solid #1B2A4E', boxShadow:'0 6px 0 #1B2A4E', borderRadius:20, padding:18, animation:'float 6s ease-in-out infinite 3s' }}>
                <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:14 }}>
                  <div style={{ width:40, height:40, borderRadius:'50%', background:'#1B2A4E', border:'1.5px solid #1B2A4E', display:'flex', alignItems:'center', justifyContent:'center', color:'#F3ECDB', fontWeight:700 }}>R</div>
                  <div>
                    <p style={{ fontFamily:'Fraunces, serif', fontWeight:600, fontSize:14 }}>Rohan, 23</p>
                    <p style={{ fontSize:11.5, color:'rgba(27,42,78,0.5)', display:'flex', alignItems:'center', gap:3 }}><MapPin size={10}/>800 m · Salt Lake</p>
                  </div>
                </div>
                {[['Can teach','Python basics','#BFD4E2'],['Wants to learn','Bengali poetry','#F4C9B8']].map(([label,skill,bg])=>(
                  <div key={label} style={{ display:'flex', justifyContent:'space-between', alignItems:'center', padding:'7px 0', borderTop:'1px dashed rgba(27,42,78,0.15)', fontSize:13 }}>
                    <span style={{ color:'rgba(27,42,78,0.6)' }}>{label}</span>
                    <span style={{ padding:'3px 10px', background:bg, border:'1px solid #1B2A4E', borderRadius:999, fontSize:12, fontWeight:600 }}>{skill}</span>
                  </div>
                ))}
              </motion.div>

              {/* Match badge */}
              <motion.div initial={{ opacity:0, scale:0.8 }} animate={{ opacity:1, scale:1 }} transition={{ delay:0.6 }}
                style={{ position:'absolute', bottom:0, left:20, width:200, background:'#C4EE4F', border:'1.5px solid #1B2A4E', boxShadow:'0 4px 0 #1B2A4E', borderRadius:16, padding:'12px 16px' }}>
                <p style={{ fontFamily:'Caveat, cursive', fontSize:22, fontWeight:700, color:'#1B2A4E' }}>+1 match! 🎉</p>
                <p style={{ fontSize:12, color:'rgba(27,42,78,0.65)' }}>First swap unlocked</p>
              </motion.div>
            </div>
          </div>
        </div>
      </header>

      {/* ── Marquee strip ──────────────────────────────────── */}
      <div style={{ background:'#1B2A4E', padding:'20px 0', transform:'rotate(-1.2deg)', margin:'0 -4%', borderTop:'1.5px solid #1B2A4E', borderBottom:'1.5px solid #1B2A4E', overflow:'hidden' }}>
        <div style={{ display:'flex', width:'max-content', animation:'marquee-scroll 30s linear infinite' }}>
          {[...trendingSkills,...trendingSkills].map((s,i)=>(
            <span key={i} style={{ display:'inline-flex', alignItems:'center', gap:18, padding:'0 20px', fontFamily:'Fraunces, serif', fontSize:30, fontWeight:400, fontStyle:'italic', color:'#F3ECDB', whiteSpace:'nowrap' }}>
              {s} <span style={{ color:'#C4EE4F', fontSize:22 }}>✦</span>
            </span>
          ))}
        </div>
      </div>

      {/* ── Stats strip ────────────────────────────────────── */}
      <section style={{ background:'#C4EE4F', padding:'60px 0', borderBottom:'1.5px solid #1B2A4E' }}>
        <div style={{ maxWidth:1100, margin:'0 auto', padding:'0 28px' }}>
          <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:20, textAlign:'center' }}>
            {[['12,000+','Swaps completed'],['47','Cities'],['12','Languages'],['₹0','Charged. Ever.']].map(([num,label],i)=>(
              <motion.div key={i} initial={{ opacity:0, y:20 }} whileInView={{ opacity:1, y:0 }} viewport={{ once:true }} transition={{ delay:i*0.08 }}>
                <p style={{ fontFamily:'Fraunces, serif', fontSize:'clamp(48px,7vw,88px)', fontWeight:400, lineHeight:0.9, color:'#1B2A4E', letterSpacing:'-0.04em' }}>{num}</p>
                <p style={{ fontSize:12, fontWeight:700, color:'#1B2A4E', marginTop:8, textTransform:'uppercase', letterSpacing:'0.1em' }}>{label}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── How it works ───────────────────────────────────── */}
      <section id="how" style={{ padding:'100px 0', background:'#EBE2CB', borderBottom:'1.5px solid #1B2A4E' }}>
        <div style={{ maxWidth:1100, margin:'0 auto', padding:'0 28px' }}>
          <div style={{ textAlign:'center', marginBottom:60 }}>
            <span style={{ fontFamily:'Caveat, cursive', color:'#FF5E3A', fontSize:28, display:'inline-block', transform:'rotate(-2deg)' }}>in 4 steps</span>
            <h2 style={{ fontFamily:'Fraunces, serif', fontSize:'clamp(36px,5vw,64px)', fontWeight:400, letterSpacing:'-0.03em', margin:'8px 0 14px' }}>
              How a swap <em style={{ fontFamily:'Instrument Serif, serif', fontStyle:'italic' }}>actually</em> works
            </h2>
            <p style={{ fontSize:17, color:'rgba(27,42,78,0.65)', maxWidth:500, margin:'0 auto' }}>No paid courses, no lengthy onboarding. You're swapping within a week.</p>
          </div>
          <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(220px,1fr))', gap:22 }}>
            {howItWorks.map((s,i)=>(
              <motion.div key={i} initial={{ opacity:0, y:24 }} whileInView={{ opacity:1, y:0 }} viewport={{ once:true }} transition={{ delay:i*0.1 }}
                style={{ background:'white', border:'1.5px solid #1B2A4E', boxShadow:'0 5px 0 #1B2A4E', borderRadius:20, padding:28, position:'relative', transition:'transform 0.2s' }}
                onMouseEnter={e => e.currentTarget.style.transform='translateY(-5px)'}
                onMouseLeave={e => e.currentTarget.style.transform=''}
              >
                <div style={{ position:'absolute', top:-18, left:22, width:38, height:38, background:'#1B2A4E', color:'#F3ECDB', borderRadius:'50%', display:'flex', alignItems:'center', justifyContent:'center', fontFamily:'Fraunces, serif', fontSize:17, fontWeight:600 }}>{s.num}</div>
                <div style={{ width:50, height:50, background:s.bg, border:'1.5px solid #1B2A4E', borderRadius:14, margin:'14px 0 16px', display:'flex', alignItems:'center', justifyContent:'center', fontSize:22 }}>
                  {['👤','📍','⏱','✅'][i]}
                </div>
                <h3 style={{ fontFamily:'Fraunces, serif', fontSize:22, fontWeight:500, marginBottom:8 }}>{s.title}</h3>
                <p style={{ fontSize:14, color:'rgba(27,42,78,0.65)', lineHeight:1.55 }}>{s.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Manifesto ──────────────────────────────────────── */}
      <section style={{ background:'#1B2A4E', padding:'120px 0', textAlign:'center', position:'relative', overflow:'hidden' }}>
        <div style={{ position:'absolute', inset:0, backgroundImage:'radial-gradient(circle at 20% 30%, rgba(196,238,79,0.1) 0%, transparent 40%), radial-gradient(circle at 80% 70%, rgba(255,94,58,0.08) 0%, transparent 40%)' }} />
        <div style={{ maxWidth:900, margin:'0 auto', padding:'0 28px', position:'relative', zIndex:1 }}>
          <span style={{ display:'inline-block', padding:'7px 16px', background:'rgba(196,238,79,0.12)', border:'1px solid #C4EE4F', color:'#C4EE4F', borderRadius:999, fontSize:12, fontWeight:600, textTransform:'uppercase', letterSpacing:'0.12em', marginBottom:36 }}>Our philosophy</span>
          <h2 style={{ fontFamily:'Fraunces, serif', fontSize:'clamp(44px,9vw,120px)', fontWeight:300, color:'#F3ECDB', lineHeight:0.95, letterSpacing:'-0.04em', marginBottom:28 }}>
            This isn't a course.<br/>It isn't a marketplace.<br/>
            <em style={{ fontFamily:'Instrument Serif, serif', fontStyle:'italic', color:'#C4EE4F' }}>It's a barter.</em>
          </h2>
          <p style={{ fontFamily:'Caveat, cursive', fontSize:28, color:'#C4EE4F', transform:'rotate(-1.5deg)', display:'inline-block' }}>one skill out, one skill in. that's the whole thing.</p>
        </div>
      </section>

      {/* ── Stories ────────────────────────────────────────── */}
      <section style={{ padding:'100px 0' }}>
        <div style={{ maxWidth:1100, margin:'0 auto', padding:'0 28px' }}>
          <div style={{ textAlign:'center', marginBottom:56 }}>
            <span style={{ fontFamily:'Caveat, cursive', color:'#FF5E3A', fontSize:28, display:'inline-block', transform:'rotate(-2deg)' }}>stories from the swap</span>
            <h2 style={{ fontFamily:'Fraunces, serif', fontSize:'clamp(36px,5vw,60px)', fontWeight:400, letterSpacing:'-0.03em', margin:'8px 0' }}>
              From <em style={{ fontFamily:'Instrument Serif, serif', fontStyle:'italic' }}>complete</em> beginners to confident teachers
            </h2>
          </div>
          <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(280px,1fr))', gap:24 }}>
            {stories.map((s,i)=>(
              <motion.div key={i} initial={{ opacity:0, y:24 }} whileInView={{ opacity:1, y:0 }} viewport={{ once:true }} transition={{ delay:i*0.1 }}
                style={{ background:'white', border:'1.5px solid #1B2A4E', boxShadow:'0 5px 0 #1B2A4E', borderRadius:20, padding:30, transform:`rotate(${[-1,0.5,-0.8][i]}deg)`, transition:'transform 0.25s, box-shadow 0.25s' }}
                onMouseEnter={e => { e.currentTarget.style.transform='rotate(0) translateY(-4px)'; e.currentTarget.style.boxShadow='0 8px 0 #1B2A4E'; }}
                onMouseLeave={e => { e.currentTarget.style.transform=`rotate(${[-1,0.5,-0.8][i]}deg)`; e.currentTarget.style.boxShadow='0 5px 0 #1B2A4E'; }}
              >
                <div style={{ display:'flex', gap:6, marginBottom:16, flexWrap:'wrap' }}>
                  {s.skills.map(sk=>(
                    <span key={sk} style={{ padding:'3px 10px', background:'#F4C9B8', border:'1px solid #1B2A4E', borderRadius:999, fontSize:11.5, fontWeight:600 }}>{sk}</span>
                  ))}
                </div>
                <p style={{ fontFamily:'Fraunces, serif', fontSize:19, fontStyle:'italic', lineHeight:1.45, marginBottom:20, color:'#1B2A4E', fontWeight:400 }}>
                  <span style={{ fontSize:64, lineHeight:0, color:'#FF5E3A', verticalAlign:-28, marginRight:4, fontStyle:'normal' }}>"</span>
                  {s.quote}
                </p>
                <div style={{ display:'flex', alignItems:'center', gap:12, paddingTop:16, borderTop:'1px dashed rgba(27,42,78,0.2)' }}>
                  <div style={{ width:42, height:42, borderRadius:'50%', background:s.color, border:'1.5px solid #1B2A4E', display:'flex', alignItems:'center', justifyContent:'center', color:'#fff', fontWeight:700 }}>{s.initial}</div>
                  <div>
                    <p style={{ fontWeight:600, fontSize:14 }}>{s.name}</p>
                    <p style={{ fontSize:12, color:'rgba(27,42,78,0.5)' }}>{s.role}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── FAQ ────────────────────────────────────────────── */}
      <section style={{ background:'#EBE2CB', borderTop:'1.5px solid #1B2A4E', borderBottom:'1.5px solid #1B2A4E', padding:'90px 0' }}>
        <div style={{ maxWidth:800, margin:'0 auto', padding:'0 28px' }}>
          <div style={{ textAlign:'center', marginBottom:48 }}>
            <span style={{ fontFamily:'Caveat, cursive', color:'#FF5E3A', fontSize:26, display:'inline-block', transform:'rotate(-2deg)' }}>good questions</span>
            <h2 style={{ fontFamily:'Fraunces, serif', fontSize:'clamp(34px,5vw,56px)', fontWeight:400, letterSpacing:'-0.03em', margin:'8px 0' }}>Things you're <em style={{ fontFamily:'Instrument Serif, serif', fontStyle:'italic' }}>probably</em> wondering</h2>
          </div>
          <div style={{ display:'flex', flexDirection:'column', gap:12 }}>
            {faqs.map((f,i)=>(
              <div key={i} style={{ background:'white', border:'1.5px solid #1B2A4E', borderRadius:16, overflow:'hidden', boxShadow: openFaq===i ? '0 4px 0 #1B2A4E' : '0 2px 0 #1B2A4E', transition:'box-shadow 0.2s' }}>
                <button onClick={()=>setOpenFaq(openFaq===i?-1:i)}
                  style={{ width:'100%', display:'flex', justifyContent:'space-between', alignItems:'center', gap:16, padding:'20px 24px', cursor:'pointer', fontFamily:'DM Sans, sans-serif', fontWeight:600, fontSize:16.5, color:'#1B2A4E', background:'transparent', border:'none', textAlign:'left' }}>
                  {f.q}
                  <span style={{ fontSize:24, fontWeight:300, color:'#FF5E3A', flexShrink:0, transition:'transform 0.25s', transform:openFaq===i?'rotate(45deg)':'rotate(0)' }}>+</span>
                </button>
                {openFaq===i && (
                  <motion.div initial={{ height:0, opacity:0 }} animate={{ height:'auto', opacity:1 }} style={{ padding:'0 24px 20px', color:'rgba(27,42,78,0.7)', fontSize:15.5, lineHeight:1.65 }}>
                    {f.a}
                  </motion.div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Final CTA ──────────────────────────────────────── */}
      <section style={{ padding:'130px 0', textAlign:'center', position:'relative' }}>
        <div style={{ position:'absolute', inset:'28px 5%', background:'#C4EE4F', border:'2px solid #1B2A4E', borderRadius:40, boxShadow:'0 14px 0 #1B2A4E', zIndex:0 }} />
        <div style={{ maxWidth:700, margin:'0 auto', padding:'0 28px', position:'relative', zIndex:1 }}>
          <h2 style={{ fontFamily:'Instrument Serif, serif', fontSize:'clamp(44px,8vw,90px)', fontWeight:400, fontStyle:'italic', lineHeight:0.95, letterSpacing:'-0.03em', marginBottom:20, color:'#1B2A4E' }}>
            Your next skill is one swap away.
          </h2>
          <p style={{ fontSize:18, color:'#1B2A4E', maxWidth:480, margin:'0 auto 30px', fontWeight:500 }}>
            Join thousands of people learning and teaching — for free, forever.
          </p>
          <Link to="/register" style={{
            display:'inline-flex', alignItems:'center', gap:10, padding:'18px 36px',
            background:'#1B2A4E', color:'#F3ECDB', fontFamily:'DM Sans, sans-serif',
            fontWeight:700, fontSize:17, borderRadius:999, border:'1.5px solid #1B2A4E',
            boxShadow:'0 5px 0 rgba(27,42,78,0.5)', textDecoration:'none',
            transition:'transform 0.15s, box-shadow 0.15s',
          }}
            onMouseEnter={e => { e.currentTarget.style.transform='translateY(-2px)'; e.currentTarget.style.boxShadow='0 7px 0 rgba(27,42,78,0.5)'; }}
            onMouseLeave={e => { e.currentTarget.style.transform=''; e.currentTarget.style.boxShadow='0 5px 0 rgba(27,42,78,0.5)'; }}
          >
            Create your free profile <ArrowRight size={20} />
          </Link>
        </div>
      </section>

      {/* ── Footer ─────────────────────────────────────────── */}
      <footer style={{ background:'#1B2A4E', color:'#F3ECDB', padding:'64px 0 28px', position:'relative', zIndex:2 }}>
        <div style={{ maxWidth:1100, margin:'0 auto', padding:'0 28px' }}>
          <div style={{ display:'grid', gridTemplateColumns:'1.4fr 1fr 1fr 1fr', gap:40, paddingBottom:40, borderBottom:'1px solid rgba(243,236,219,0.14)' }}>
            <div>
              <p style={{ fontFamily:'Fraunces, serif', fontSize:24, fontWeight:600, letterSpacing:'-0.04em' }}>skillswap<span style={{ color:'#FF5E3A' }}>.</span></p>
              <p style={{ color:'rgba(243,236,219,0.6)', marginTop:12, fontSize:14, lineHeight:1.6, maxWidth:280 }}>A peer-to-peer skill exchange built on trust, community and the radical idea that we all have something to teach.</p>
            </div>
            {[
              { h:'Product', links:['How it works','Features','Community','Mobile apps'] },
              { h:'Trust', links:['Safety','Privacy','Community rules','Report an issue'] },
              { h:'Company', links:['About','Blog','Contact','Press kit'] },
            ].map(col=>(
              <div key={col.h}>
                <h5 style={{ fontFamily:'DM Sans, sans-serif', fontWeight:700, fontSize:12, textTransform:'uppercase', letterSpacing:'0.12em', color:'#C4EE4F', marginBottom:16 }}>{col.h}</h5>
                <ul style={{ listStyle:'none', padding:0 }}>
                  {col.links.map(l=>(
                    <li key={l} style={{ marginBottom:10 }}>
                      <a href="#" style={{ color:'rgba(243,236,219,0.7)', fontSize:14, textDecoration:'none', transition:'color 0.15s' }}
                        onMouseEnter={e => e.currentTarget.style.color='#F3ECDB'}
                        onMouseLeave={e => e.currentTarget.style.color='rgba(243,236,219,0.7)'}
                      >{l}</a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <div style={{ paddingTop:24, display:'flex', justifyContent:'space-between', alignItems:'center', flexWrap:'wrap', gap:12, fontSize:13, color:'rgba(243,236,219,0.45)' }}>
            <span>© 2026 SkillSwap. Made with care in Kolkata.</span>
            <span>v1.0 · built on barter, not subscriptions.</span>
          </div>
          <p style={{ fontFamily:'Instrument Serif, serif', fontSize:'clamp(56px,12vw,160px)', fontWeight:400, color:'rgba(243,236,219,0.04)', textAlign:'center', lineHeight:0.85, marginTop:40, fontStyle:'italic', userSelect:'none' }}>skillswap.</p>
        </div>
      </footer>
    </div>
  );
}
