import {useRef,useState} from 'react';
import data from './navigation.json';
import './source-nav.css';
const labels=['Products','Solutions','Resources'];
const links=[['Customers','/customers'],['Pricing','/pricing']];
const right=[['Sign in','https://dashboard.brex.com/'],['See a demo','/book-a-demo'],['Get started','/signup']];
const url=p=>p.startsWith('http')?p:'https://www.brex.com'+p;
export default function App(){
 const [open,setOpen]=useState(null),[pinned,setPinned]=useState(false);const root=useRef(null);
 function leave(){if(!pinned&&!root.current.contains(document.activeElement))setOpen(null)}
 function keyboard(e){const nav=[...root.current.querySelectorAll('nav [role=menuitem]')],current=nav.indexOf(document.activeElement),sub=[...root.current.querySelectorAll('.submenu .css-1ts5jar')];if(['ArrowRight','ArrowLeft','ArrowDown','ArrowUp'].includes(e.key)){e.preventDefault();if(current>=0){if(e.key==='ArrowDown'&&labels.includes(document.activeElement.textContent)){setOpen(document.activeElement.textContent);setPinned(true);setTimeout(()=>root.current.querySelector('.submenu .css-1ts5jar')?.focus(),0)}else nav[(current+(e.key==='ArrowLeft'?-1:1)+nav.length)%nav.length].focus()}else if(sub.length){let i=sub.indexOf(document.activeElement);sub[(i+(e.key==='ArrowUp'?-1:1)+sub.length)%sub.length].focus()}}}
 function anchor([name,href]){return <li key={name} role="none"><a role="menuitem" tabIndex={-1} className={name==='Get started'?'css-tlbyu4':'css-1s4nk7l'} href={url(href)}>{name}</a></li>}
 return <><header id="navigation" ref={root} onMouseLeave={leave} onKeyDown={keyboard} onBlur={e=>{if(!e.currentTarget.contains(e.relatedTarget)&&!pinned)setOpen(null)}}>
 <nav className="css-zfmdwl" aria-label="Main navigation"><ul role="menubar" className="css-1irzh0v"><li role="none"><a href="https://www.brex.com/" className="css-xnby84" role="menuitem" tabIndex={0} aria-label="Brex logo"><div className="css-wx3r5y" dangerouslySetInnerHTML={{__html:data.logo}}/></a></li>
 {labels.map(name=><li key={name} role="none"><button type="button" role="menuitem" tabIndex={-1} aria-haspopup="true" aria-expanded={open===name} className={open===name?'css-1ic9c3t':'css-55zzdl'} onMouseEnter={()=>{setOpen(name);setPinned(false)}} onClick={()=>{setOpen(name);setPinned(true)}} onFocus={()=>setOpen(name)}><span className="css-1pkgpg1">{name}</span><svg className="css-pgo1du" style={open===name?{transform:'none'}:undefined}><path d="M9.61914 5.42871L5.77152 1.53977L1.9239 5.42871" stroke={open===name?'#FF3D00':'#15191E'} strokeWidth="1.92381" strokeLinecap="round" strokeLinejoin="round"/></svg></button></li>)}{links.map(anchor)}</ul><ul role="menubar" className="css-cr7ld3">{right.map(anchor)}</ul></nav>
 {open&&<div key={open} className="submenu" dangerouslySetInnerHTML={{__html:data.panels[open]}} onClick={e=>{let a=e.target.closest('a');if(a&&a.getAttribute('href')?.startsWith('/'))a.href=url(a.getAttribute('href'))}}/>}
 </header>{open&&<div className="backdrop" onMouseEnter={leave}/>}</>;
}
