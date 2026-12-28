import {useRef,useState} from 'react';
import cards from './cards.json';
export default function App(){
 const rail=useRef(null);const [position,setPosition]=useState(0);const [maximum,setMaximum]=useState(2401);
 function update(){const e=rail.current;setPosition(e.scrollLeft);setMaximum(e.scrollWidth-e.clientWidth)}
 function move(direction){rail.current.scrollBy({left:direction*396,behavior:'smooth'})}
 return <main id="finance-insights" aria-labelledby="insights-title">
  <header className="section-heading"><h2 id="insights-title">Trending insights on intelligent finance.</h2></header>
  <section className="carousel" aria-label="Trending finance articles">
   <div className="container">
    <div ref={rail} className="rail" onScroll={update}><div className="cards">
     {cards.map((card,i)=><a key={card.href} className="card-slot" href={'https://www.brex.com'+card.href}><article className="card"><div className="image"><img src={card.image} alt={card.alt}/></div><div className="spacer"/><h3>{card.title}</h3><p>{card.description}</p><div className="metadata"/></article></a>)}
    </div></div>
    <div className="scroll-track" onPointerDown={e=>{const track=e.currentTarget;track.setPointerCapture(e.pointerId);const drag=ev=>{const rect=track.getBoundingClientRect();rail.current.scrollLeft=Math.max(0,Math.min(maximum,(ev.clientX-rect.left-rect.width*.1875)/(rect.width*.625)*maximum))};drag(e);track.onpointermove=drag;track.onpointerup=()=>{track.onpointermove=null}}}><div className="scroll-thumb" style={{left:`${position/maximum*62.5}%`}}/></div>
    <div className="controls"><button aria-label="Previous articles" disabled={position<1} onClick={()=>move(-1)}><span>&lt;-</span></button><button aria-label="Next articles" disabled={position>=maximum-1} onClick={()=>move(1)}><span>-&gt;</span></button></div>
   </div>
  </section>
 </main>
}
