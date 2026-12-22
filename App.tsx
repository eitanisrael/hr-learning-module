import React, { useRef, useState } from 'react';
import { Callout, Closing, FileButton, FileCard, TextLink } from './ui';
import { acronyms, concepts, game, glossary, admin, type Question, type Ref } from './data';
import './style.css';

const activities = [
 {id:'concepts', title:'שאלות על מושגים', heading:'תרגול מושגים', detail:'מה ההבדל בין משא״ן סדיר לת״ש? עונים ומקבלים הסבר.', meta:`${concepts.length} שאלות`},
 {id:'dictionary', title:'מילון ראשי תיבות', heading:'מילון ראשי תיבות', detail:'מחפשים לפי קיצור או פירוש, ופותחים את המקור.', meta:`${glossary.length} ערכים`},
 {id:'acronyms', title:'תרגול ראשי תיבות', heading:'תרגול ראשי תיבות', detail:'בוחרים את הפירוש הנכון לקיצורים שתפגשו בקורס.', meta:`${acronyms.length} שאלות`},
 {id:'game', title:'למי פונים?', heading:'למי פונים?', detail:'קוראים שאלה קצרה ובוחרים את תחום הטיפול.', meta:`${game.length} מצבים`},
 {id:'qa', title:'שאלות לחומר', heading:'שאלות לחומר', detail:'רואים איך מוצגת תשובה שנבדקה, ומה קורה כשהתשובה לא נמצאה.', meta:'הדגמה'},
] as const;
type Screen = 'start' | typeof activities[number]['id'];
function Icon({name}:{name:string}) {
 const paths:Record<string,string> = {
  arrow:'m14 6-6 6 6 6m-6-6h12', back:'m10 6 6 6-6 6m6-6H4',
 };
 return <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={paths[name]}/></svg>;
}
const normal = (text: string) => text.toLowerCase().replace(/[\u0591-\u05bd\u05bf-\u05c7׳״'"\s]/g,'');
function Evidence({sources}:{sources:Ref[]}) {
 return <ul className="hr-evidence" aria-label="מקורות">{sources.map((s,i) => <li key={s.label+i}><TextLink href={s.url}>{s.label}</TextLink></li>)}</ul>;
}
function Intro({go}:{go:(id:Screen)=>void}) {
 const [first,...index] = activities;
 return <>
  <header className="hr-cover">
   <div className="hr-masthead"><span>דף פתיחה</span><span className="hr-volume">מבוא</span></div>
   <h1>לומדת מבוא<br/> למשא״ן</h1>
   <p className="hr-cover-intro">היכרות ראשונה עם מערך משאבי האנוש דרך שאלות ומצבים מהשירות.</p>
  </header>
  <nav className="hr-activity-nav" aria-label="פעילויות הלומדה">
   <button className="hr-first-exercise" type="button" onClick={()=>go(first.id)}>
    <span className="hr-first-meta"><span>מתחילים כאן</span><small>{first.meta}</small></span>
    <strong>{first.title}</strong>
    <span className="hr-first-hint">{first.detail}</span>
    <span className="hr-first-action">לתרגול הראשון <Icon name="arrow"/></span>
   </button>
   <h2 id="hr-intro-heading">עוד בלומדה</h2>
   <ol className="hr-index" start={2}>{index.map((item,i)=><li key={item.id}><button type="button" onClick={()=>go(item.id)}>
    <bdi className="hr-index-number" aria-hidden="true">{String(i+2).padStart(2,'0')}</bdi>
    <span className="hr-card-text"><span className="hr-card-title"><strong>{item.title}</strong><small>{item.meta}</small></span><span className="hr-card-detail">{item.detail}</span></span>
    <span className="hr-forward"><Icon name="arrow"/></span>
   </button></li>)}</ol>
  </nav>
  <details className="hr-coverage"><summary>מה נבדק ומה עוד חסר</summary>
    <p>תרגול מבוא: <bdi>{glossary.length}</bdi> קיצורים ושני תחומים, משא״ן סדיר ות״ש. ליד התשובות מופיעים מקורות ציבוריים לבדיקת ההסברים.</p>
    <p>התרגול אינו תחליף לנוהל עדכני או לייעוץ במקרה אישי.</p>
  </details>
 </>;
}
function Dictionary() {
 const [q, setQ] = useState('');
 const result = glossary.filter(x=>normal([x.short,x.full,x.desc].join(' ')).includes(normal(q)));
 return <section aria-label="חיפוש במילון">
   <div className="hr-search"><label htmlFor="hr-search">חפשו קיצור או פירוש</label><input id="hr-search" value={q} onChange={e=>setQ(e.currentTarget.value)} placeholder="למשל: אכ״א או כוח האדם" autoComplete="off" /></div>
   <p className="hr-meta" role="status">{result.length ? `${result.length} מתוך ${glossary.length} ערכים` : 'לא נמצאו ערכים בחיפוש הזה.'}</p>
   {q && <FileButton variant="ghost" compact onClick={()=>setQ('')}>נקה חיפוש</FileButton>}
   <div className="hr-termgrid">{result.map(x=><details key={x.short} className="hr-term"><summary><strong>{x.short}</strong><span>{x.full}</span></summary><div className="hr-term-inner"><p className="hr-meta">{x.category}</p><p>{x.desc}</p><Evidence sources={x.sources}/></div></details>)}</div>
 </section>;
}
function Round({deck, scenario=false}:{deck:Question[], scenario?:boolean}) {
 const [step, setStep] = useState(0);
 const [picked,setPicked] = useState<number | null>(null);
 const [graded,setGraded] = useState(false);
 const [history,setHistory] = useState<number[]>([]);
 const questionHeading = useRef<HTMLHeadingElement>(null);
 const shiftFocus = () => requestAnimationFrame(()=>questionHeading.current?.focus({preventScroll:true}));
 const reset = () => {setStep(0);setPicked(null);setGraded(false);setHistory([]);shiftFocus();};
 const score = history.filter((idx,i)=>idx===deck[i].answer).length;
 if (step>=deck.length) return <section className="hr-round" aria-label="סבב תרגול">
   <div className="hr-finish"><h2 ref={questionHeading} tabIndex={-1}>הסבב הסתיים</h2><p><strong>{score} מתוך {deck.length}</strong> תשובות נכונות</p><FileButton variant="primary" onClick={reset}>סבב נוסף</FileButton></div>
 </section>;
 const q = deck[step];
 const correct = picked===q.answer;
 return <section className="hr-round" aria-label="סבב תרגול">
  <div className="hr-progress"><span>{scenario?'מצב':'שאלה'} <bdi>{step+1}</bdi> מתוך <bdi>{deck.length}</bdi></span><div aria-hidden="true" className="hr-steps">{deck.map((_,i)=><i key={i} data-step={i<step?'done':i===step?'current':'later'}/>)}</div></div>
  {scenario && <p className="hr-meta">בחרו את התחום המתאים.</p>}
  <h2 className="hr-prompt" ref={questionHeading} tabIndex={-1}><bdi className="hr-question-number" aria-hidden="true">{String(step+1).padStart(2,'0')}</bdi><span>{q.prompt}</span></h2>
  <div className="hr-choices" role="group" aria-label="אפשרויות תשובה">{q.choices.map((c,i)=><button key={c} type="button" aria-pressed={picked===i} disabled={graded} data-mark={graded&&i===q.answer?'right':graded&&i===picked?'wrong':picked===i?'picked':'none'} onClick={()=>setPicked(i)}><span aria-hidden="true">{'אבגד'[i]}</span>{c}</button>)}</div>
  {graded && <div className="hr-feedback" data-correct={correct} aria-live="polite"><strong>{correct?'נכון':'לא הפעם'}</strong><p>{q.why}</p><Evidence sources={q.sources}/></div>}
  <div className="hr-actions">{graded ? <FileButton variant="primary" onClick={()=>{setStep(step+1);setPicked(null);setGraded(false);shiftFocus();}}>{step+1===deck.length?'לתוצאה':scenario?'למצב הבא':'לשאלה הבאה'}</FileButton> : <FileButton variant="primary" disabled={picked===null} onClick={()=>{if(picked!==null){setHistory([...history,picked]);setGraded(true);}}}>בדיקה</FileButton>}</div>
 </section>;
}
function CourseQuestions() {
 const [example,setExample] = useState<'in'|'out'|null>(null);
 return <section aria-label="הדגמה של שאלות ותשובות">
   <Callout title="הדגמה בלבד">אין כאן בוט פעיל. בחרו שאלה כדי לראות תשובה מוכנה מראש או הודעה שאין תשובה.</Callout>
   <div className="hr-choices hr-demo" role="group" aria-label="אפשרויות הדגמה">
     <button type="button" aria-pressed={example==='in'} onClick={()=>setExample('in')}>{admin.regular.prompt}</button>
     <button type="button" aria-pressed={example==='out'} onClick={()=>setExample('out')}>הצגת מצב ללא תשובה</button>
   </div>
   <div aria-live="polite">{example==='in' && <div className="hr-feedback" data-correct="true"><strong>משא״ן סדיר</strong><p>{admin.regular.why}</p><Evidence sources={admin.regular.sources}/></div>}
   {example==='out' && <div className="hr-feedback"><strong>לא נמצאה תשובה בתוכן שנבדק.</strong></div>}</div>
 </section>;
}
export function App() {
 const [screen,setScreen] = useState<Screen>('start');
 const panel = useRef<HTMLDivElement>(null);
 const change = (id:Screen) => {setScreen(id);requestAnimationFrame(()=>panel.current?.focus());};
 const current=activities.find(item=>item.id===screen);
 return <FileCard lang="he" dir="rtl"><div className="hr-shell">
  <div className="hr-panel" ref={panel} tabIndex={-1} aria-label={current?.heading ?? 'לומדת מבוא למשא״ן'}>
   {current && <header className="hr-activity-head">
    <button type="button" className="hr-back" onClick={()=>change('start')}><Icon name="back"/> <span>חזרה לבחירת פעילות</span></button>
    <div className="hr-inner-heading"><h1>{current.heading}</h1><bdi aria-hidden="true">{String(activities.indexOf(current)+1).padStart(2,'0')}</bdi></div>
   </header>}
   {screen==='start' && <Intro go={change} />}
   {screen==='concepts' && <Round key={screen} deck={concepts}/>}
   {screen==='dictionary' && <Dictionary />}
   {screen==='acronyms' && <Round key={screen} deck={acronyms}/>}
   {screen==='game' && <Round key={screen} deck={game} scenario/>}
   {screen==='qa' && <CourseQuestions />}
  </div>
  <div className="hr-footer"><Closing>גרסת מבוא להרצה מקומית</Closing></div>
 </div></FileCard>;
}
