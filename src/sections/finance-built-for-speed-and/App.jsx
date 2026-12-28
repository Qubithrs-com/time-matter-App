import {useEffect, useRef, useState} from 'react';

function Demo({onClose}) {
  const close = useRef(null);
  useEffect(() => {
    const old = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    close.current.focus();
    const key = e => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'Tab') {
        const nodes = [...document.querySelectorAll('.demo button, .demo video')];
        if (e.shiftKey && document.activeElement === nodes[0]) { e.preventDefault(); nodes.at(-1).focus(); }
        else if (!e.shiftKey && document.activeElement === nodes.at(-1)) { e.preventDefault(); nodes[0].focus(); }
      }
    };
    window.addEventListener('keydown', key);
    return () => { document.body.style.overflow = old; window.removeEventListener('keydown', key); };
  }, [onClose]);
  return <div className="overlay" onClick={e => {if(e.target === e.currentTarget) onClose();}}>
    <div className="demo" role="dialog" aria-modal="true" aria-label="See Brex in action">
      <div className="demo-inner"><div className="demo-toolbar"><button ref={close} onClick={onClose}>Back to page</button></div>
      <video controls autoPlay playsInline preload="auto" poster="https://assets.21st.dev/42nd/studio/780f08ce6916b2f0347c4125c4a0589506472d186e22f881b31481142e46a794/assets/demo-poster.jpg" src="https://assets.21st.dev/42nd/studio/780f08ce6916b2f0347c4125c4a0589506472d186e22f881b31481142e46a794/assets/demo.mp4" tabIndex="0" /></div>
    </div>
  </div>;
}

export default function App(){
  const [email,setEmail] = useState('');
  const [error,setError] = useState(false);
  const [demo,setDemo] = useState(false);
  const play = useRef(null);
  function submit(e) {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {setError(true);return;}
    window.location.href = 'https://www.brex.com/signup';
  }
  const closeDemo = () => {setDemo(false); requestAnimationFrame(()=>play.current?.focus());};
  return <main>
    <section className="hero" aria-labelledby="hero-title">
      <img className="hero-image" src="https://assets.21st.dev/42nd/studio/780f08ce6916b2f0347c4125c4a0589506472d186e22f881b31481142e46a794/assets/hero.webp" alt="Brex corporate card and mobile wallet on a sculpted platform" />
      <div className="hero-container"><div className="hero-copy">
        <h1 id="hero-title">Finance built for<br/>speed and control.</h1>
        <h2>Modern cards, banking, expenses, accounting, and more — in 120+ countries.</h2>
        <form onSubmit={submit} noValidate>
          <div className={`email-box ${error?'invalid':''}`}>
            <input id="workEmail-input" aria-label="Work email" name="workEmail" inputMode="email" autoComplete="email" placeholder="Enter your work email" value={email} onChange={e=>{setEmail(e.target.value);setError(false);}} aria-invalid={error} aria-describedby={error?'email-error':undefined}/>
            <button className="get-started" type="submit">Get started</button>
          </div>
          {error && <div className="error" id="email-error" role="alert">Please provide a valid email address</div>}
        </form>
        <button className="play-button" ref={play} onClick={()=>setDemo(true)}>
          <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" fillRule="evenodd" d="M12 24c6.627 0 12-5.373 12-12S18.627 0 12 0 0 5.373 0 12s5.373 12 12 12Zm0-2c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10Z"/><path fill="currentColor" d="M9.287 16.75c-.45 0-.787-.346-.787-.901V8.15c0-.555.337-.901.787-.901.234 0 .44.08.702.227l6.382 3.678c.48.273.679.494.679.845s-.2.572-.679.845L9.99 16.523c-.263.148-.468.227-.702.227Z"/></svg>
          <span>See Brex in action</span>
        </button>
      </div></div>
    </section>
    {demo && <Demo onClose={closeDemo}/>}
  </main>
}
