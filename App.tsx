import React, { useEffect, useRef, useState } from 'react';
import { Callout, FileButton, FileCard, TextLink } from './ui';
import { admin, type Question, type Ref } from './data';
import { corpsCards, glossaryEntries, glossaryCategories } from './glossary';
import { trees, corpsBranches, unitNotes, battalionSupport, acronyms, concepts, game, type TreeID } from './study';
import './style.css';

const activities = [
 {id:'corps', heading:'חיל משאבי האנוש', icon:'tree'},
 {id:'concepts', heading:'תרגול מושגים', icon:'book'},
 {id:'dictionary', heading:'מילון ראשי תיבות', icon:'dictionary'},
 {id:'acronyms', heading:'תרגול ראשי תיבות', icon:'game'},
 {id:'game', heading:'למי פונים?', icon:'game'},
 {id:'qa', heading:'שאלות לחומר', icon:'book'},
] as const;
const categories = [
 {id:'games',title:'משחקים',icon:'game',color:'apricot',entries:['game','acronyms']},
 {id:'lessons',title:'לומדות',icon:'book',color:'sky',entries:['corps','concepts','qa']},
 {id:'tree',title:'עץ המשא״ן',icon:'tree',color:'sage',entries:[]},
 {id:'dictionary',title:'מילון',icon:'dictionary',color:'sand',entries:[]},
] as const;
type Screen = 'start' | TreeID | typeof activities[number]['id'] | typeof categories[number]['id'];
const screenFromHash = (): Screen => {
 const id = window.location.hash.slice(2);
 return trees.find(x=>x.id===id)?.id ?? categories.find(x=>x.id===id)?.id ?? activities.find(x=>x.id===id)?.id ?? 'start';
};
function Icon({name}:{name:string}) {
 const paths:Record<string,string> = {
  arrow:'m14 6-6 6 6 6m-6-6h12', back:'m10 6 6 6-6 6m6-6H4',
  game:'M7 7h10a4 4 0 0 1 3.8 3l1.1 4.2A3.2 3.2 0 0 1 16.6 17L15 15H9l-1.6 2A3.2 3.2 0 0 1 2 14.2L3.2 10A4 4 0 0 1 7 7Z M8 10v4m-2-2h4m4 0h.01m3-2h.01',
  book:'M12 6v14m0-14C9.5 4.2 5.5 4 3 5v13c3-1 6.5-.5 9 2 2.5-2.5 6-3 9-2V5c-2.5-1-6.5-.8-9 1Z',
  tree:'M10 3h4v4h-4zM4 17h4v4H4zM10 17h4v4h-4zM16 17h4v4h-4zM12 7v10M6 17v-5h12v5',
  dictionary:'M5 4h12a2 2 0 0 1 2 2v14H6a2 2 0 0 1 0-4h13M5 4a2 2 0 0 0-2 2v12m10-10h3m-3 3h3M9 4v12',
 };
 return <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.55" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={paths[name]}/></svg>;
}
const normal = (text: string) => text.toLowerCase().replace(/[\u0591-\u05bd\u05bf-\u05c7׳״'"\s]/g,'');
function Evidence({sources}:{sources:Ref[]}) {
 return <ul className="hr-evidence" aria-label="מקורות">{sources.map((s,i) => <li key={s.label+i}><TextLink href={s.url}>{s.label}</TextLink></li>)}</ul>;
}
function Intro({go}:{go:(id:Screen)=>void}) {
 return <>
  <header className="hub-hero"><span className="hub-line" aria-hidden="true"/><h1>לומדת משא״ן</h1><p className="hub-subtitle">השלמת פערים לצוערי חכ״ל</p></header>
  <nav className="hub-grid" aria-label="קטגוריות הלומדה">
   {categories.map(item=><button key={item.id} type="button" className="hub-tile" data-color={item.color} onClick={()=>go(item.id)}>
    <span className="hub-icon"><Icon name={item.icon}/></span>
    <span className="hub-tile-bottom"><strong>{item.title}</strong><Icon name="arrow"/></span>
   </button>)}
  </nav>
 </>;
}
function Category({id,go}:{id:'games'|'lessons';go:(id:Screen)=>void}) {
 const category=categories.find(x=>x.id===id)!;
 return <nav className="hub-menu" aria-label={category.title}>
  {id==='games' && <button type="button" onClick={()=>window.location.assign('./air-hockey.html')}><span>הוקי אוויר</span><Icon name="arrow"/></button>}
  {category.entries.map(entry=>{
  const a=activities.find(x=>x.id===entry)!;
  return <button type="button" key={a.id} onClick={()=>go(a.id)}><span>{a.heading}</span><Icon name="arrow"/></button>;
 })}</nav>;
}
function UnitTree({id}:{id:TreeID}) {
 const [topic,setTopic] = useState<number|null>(null);
 const levels=[
  {title:'אוגדה',definition:'מסגרת שמאגדת כמה חטיבות.',people:'מפקד אוגדה וצוותי מטה.',rank:'תת־אלוף (תא״ל)'},
  {title:'חטיבה',definition:'מסגרת שמאגדת כמה גדודים.',people:'מפקד חטיבה (מח״ט), סגן מפקד חטיבה וצוותי מטה, ובהם משא״ן.',rank:'אלוף משנה (אל״מ)'},
  {title:'גדוד',definition:'מסגרת שמאגדת כמה פלוגות.',people:'מפקד גדוד (מג״ד), סגן מפקד גדוד ומפקדי פלוגות.',rank:'סגן אלוף (סא״ל)'},
  {title:'פלוגה',definition:'מסגרת שמאגדת כמה מחלקות.',people:'מפקד פלוגה (מ״פ), סגן מפקד פלוגה ומפקדי מחלקות.',rank:'סרן או רב־סרן (רס״ן)'},
  {title:'מחלקה',definition:'מסגרת שמאגדת כמה כיתות.',people:'מפקד מחלקה (מ״מ), סמל מחלקתי ומפקדי כיתות.',rank:'סגן משנה (סג״ם) או סגן'},
  {title:'כיתה',definition:'קבוצה קטנה בתוך מחלקה.',people:'מפקד כיתה (מ״כ) וחיילי הכיתה.',rank:'בדרך כלל סמל או סמל ראשון (סמ״ר)'},
 ];
 const hr=corpsBranches.slice(0,3);
 const corpsTopics=[...corpsBranches.slice(0,4),{title:'מטה'}];
 const shown=topic===null?null:corpsBranches[topic];
 return <div className="hub-tree">
  {id==='tree-brigade' && <section aria-label="משא״ן לפי דרג">
   <ol className="lv-c"><li><h3>אוגדה</h3><p><span>תא משא״ן אוגדה</span></p></li><li><h3>חטיבה</h3><p><span>קצין משא״ן חטיבתי (קמש״ח)</span><small>במפח״ט (מפקדת החטיבה)</small></p></li><li><h3>גדוד</h3><p><span>מחלקת המשא״ן</span></p></li></ol>
   <div className="hub-org hub-org-deep" aria-label="תחומי טיפול במשא״ן">
    <h2 className="hub-org-root">תחומי טיפול</h2>
    <div className="hub-org-branches">{hr.map((item,i)=><button key={item.title} type="button" aria-expanded={topic===i} onClick={()=>setTopic(topic===i?null:i)}><span className="hub-topic-marker" aria-hidden="true"/>{item.title}</button>)}</div>
    {shown && <div className="hub-topic-panel"><p>{shown.summary}</p><p><strong>דוגמה:</strong> {shown.example}</p><p>{shown.boundary}</p><Evidence sources={shown.sources}/></div>}
   </div>
  </section>}
  {id==='tree-units' && <section aria-label="מדרג יחידות"><p className="hub-muted">מבנה טיפוסי בחי״ר. התפקידים והדרגות יכולים להשתנות.</p>
   <ol className="hub-levels hub-levels-deep">{levels.map((unit,i)=><li key={unit.title}><details name="unit-level"><summary>{unit.title}</summary><div className="hub-unit-detail"><p>{unit.definition}</p><dl><div><dt>מי בתמונה</dt><dd>{unit.people}</dd></div><div><dt>דרגת המפקד המקובלת</dt><dd>{unit.rank}</dd></div><div><dt>בהקשר משא״ן</dt><dd>{unitNotes[i]}</dd></div></dl>{unit.title==='גדוד' && <section className="hub-battalion-study" aria-labelledby="hub-battalion-title"><h3 id="hub-battalion-title">{battalionSupport.title}</h3><p>{battalionSupport.description}</p><ul className="hub-battalion-roles">{battalionSupport.roles.map(role=><li key={role.label}><b>{role.label}</b><span>{role.body}</span></li>)}</ul><p className="hub-battalion-note">{battalionSupport.distinction}</p><Evidence sources={battalionSupport.sources}/></section>}{unit.title==='חטיבה' && <section className="hub-battalion-study" aria-labelledby="hub-brigade-team-title"><h3 id="hub-brigade-team-title">צק״ח</h3><p className="hub-battalion-note">צוות קרב חטיבתי. זו מסגרת, לא דרג נוסף במדרג.</p></section>}{unit.title==='פלוגה' && <section className="hub-battalion-study" aria-labelledby="hub-company-team-title"><h3 id="hub-company-team-title">צק״פ</h3><p className="hub-battalion-note">צוות קרב פלוגתי.</p></section>}</div></details></li>)}</ol>
   <section className="hub-rank-note" aria-labelledby="hub-rank-note-title">
    <h3 id="hub-rank-note-title">הידעת? מפיקוד למטה</h3>
    <table><thead><tr><th scope="col">פיקוד</th><th scope="col">מטה</th></tr></thead><tbody>
     <tr><td><strong>מג״ד</strong><small>מפקד גדוד</small></td><td><strong>רע״ן</strong><small>ראש ענף</small></td></tr>
     <tr><td><strong>מ״פ</strong><small>מפקד פלוגה</small></td><td><strong>רמ״ד</strong><small>ראש מדור</small></td></tr>
     <tr><td><strong>מ״מ</strong><small>מפקד מחלקה</small></td><td><strong>רת״ח</strong><small>ראש תחום</small></td></tr>
    </tbody></table>
   </section>
   <details className="hub-source"><summary>מקורות</summary><ul><li><TextLink href="https://www.iljournal.com/military-unit-names-sizes-explained/">מדרג היחידות בצה״ל</TextLink></li><li><TextLink href="https://he.wikipedia.org/wiki/%D7%A4%D7%9C%D7%95%D7%92%D7%94">תפקידי הפלוגה, המחלקה והכיתה</TextLink></li><li><TextLink href="https://he.wikipedia.org/wiki/%D7%9B%D7%99%D7%AA%D7%94_(%D7%A6%D7%91%D7%90)">מפקד כיתה</TextLink></li></ul></details>
  </section>}
  {id==='tree-corps' && <section aria-label="מערכים ותחומי עבודה בחיל משאבי האנוש">
   <p className="hub-muted">מפת תחומי עבודה בחיל. זו אינה מפה ארגונית מלאה.</p>
   <div className="hub-org-root">חיל משאבי האנוש</div>
   <div className="corps-peer-line" aria-hidden="true"/>
   <ul className="corps-peers" aria-label="תחומי עבודה בחיל">{corpsTopics.map((branch,i)=><li key={branch.title}><button type="button" aria-controls="corps-peer-detail" aria-expanded={topic===i} onClick={()=>setTopic(topic===i?null:i)}>{branch.title}</button></li>)}</ul>
   <div id="corps-peer-detail">{topic===4 ? <div className="hub-unit-detail corps-peer-detail"><h2>מטה</h2><ul className="hub-staff-disciplines">{[corpsBranches[5],corpsBranches[4]].map(branch=><li key={branch.title}><h3>{branch.title}</h3><p>{branch.summary}</p><dl><div><dt>דוגמה</dt><dd>{branch.example}</dd></div><div><dt>מה מבדיל</dt><dd>{branch.boundary}</dd></div></dl><Evidence sources={branch.sources}/></li>)}</ul></div> : shown && <div className="hub-unit-detail corps-peer-detail"><h2>{shown.title}</h2><p>{shown.summary}</p><dl><div><dt>דוגמה</dt><dd>{shown.example}</dd></div><div><dt>מה מבדיל</dt><dd>{shown.boundary}</dd></div></dl><Evidence sources={shown.sources}/></div>}</div>
  </section>}
 </div>;
}
function TreeMenu({go}:{go:(id:Screen)=>void}) {
 return <nav className="hub-menu hub-tree-menu" aria-label="בחירת עץ">{trees.map(tree=><button key={tree.id} type="button" onClick={()=>go(tree.id)}><span><strong>{tree.title}</strong><small>{tree.description}</small></span><Icon name="arrow"/></button>)}</nav>;
}
function Corps({go}:{go:(id:Screen)=>void}) {
 return <section className="corps" aria-label="מבנה החיל">
  <div className="corps-map"><p className="hub-muted">החיל במבט אחד</p>{corpsCards.slice(0,2).map(x=><details key={x.title} name="corps" className="corps-node"><summary><strong>{x.title}</strong><span>{x.tag}</span></summary><p>{x.body}</p><Evidence sources={x.sources}/></details>)}</div>
  <h2>הכשרה ועבודה ביחידות</h2>
  <div className="corps-cards">{corpsCards.slice(2).map(x=><details key={x.title} name="corps" className="corps-node"><summary><strong>{x.title}</strong><span>{x.tag}</span></summary><p>{x.body}</p><Evidence sources={x.sources}/></details>)}</div>
  <nav className="hub-menu" aria-label="להמשך הלמידה"><button type="button" onClick={()=>go('dictionary')}><span>מילון ראשי תיבות</span><Icon name="arrow"/></button><button type="button" onClick={()=>go('tree-brigade')}><span>משא״ן לפי דרג</span><Icon name="arrow"/></button></nav>
 </section>;
}
function Dictionary() {
 const [q, setQ] = useState('');
 const [category, setCategory] = useState('הכל');
 const [limit, setLimit] = useState(12);
 const result = glossaryEntries.filter(x=>(category==='הכל'||x.category===category)&&normal([x.short,x.full,x.desc,...(x.aliases??[])].join(' ')).includes(normal(q)));
 return <section aria-label="חיפוש במילון">
   <div className="hr-search"><label htmlFor="hr-search">חפשו קיצור או פירוש</label><input id="hr-search" value={q} onChange={e=>{setQ(e.currentTarget.value);setLimit(12);}} placeholder="למשל: קמש״ר או כוח האדם" autoComplete="off" /></div>
   <div className="gl-filters" role="group" aria-label="סינון לפי נושא">{['הכל',...glossaryCategories].map(g=><button type="button" key={g} aria-pressed={g===category} onClick={()=>{setCategory(g);setLimit(12);}}>{g}</button>)}</div>
   <p className="hr-meta" role="status">{result.length ? `${result.length} מתוך ${glossaryEntries.length} ערכים` : 'לא נמצאו ערכים בחיפוש הזה.'}</p>
   {(q||category!=='הכל') && <FileButton variant="ghost" compact onClick={()=>{setQ('');setCategory('הכל');setLimit(12);}}>נקה חיפוש</FileButton>}
   <div className="hr-termgrid">{result.slice(0,limit).map(x=><details name="glossary" key={x.short} className="hr-term"><summary><strong>{x.short}</strong><span>{x.full}</span></summary><div className="hr-term-inner"><p className="hr-meta">{x.category}</p><p>{x.desc}</p><Evidence sources={x.sources}/></div></details>)}</div>
   {limit<result.length && <FileButton variant="ghost" onClick={()=>setLimit(limit+12)}>עוד ערכים</FileButton>}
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
  <div className="hr-progress"><span>{scenario?'מצב':'שאלה'} <bdi>{step+1}</bdi> מתוך <bdi>{deck.length}</bdi></span><progress className="hr-progress-bar" max={deck.length} value={step+1} aria-label="התקדמות בסבב"/></div>
  {scenario && <p className="hr-meta">בחרו את התחום המתאים.</p>}
  <h2 className="hr-prompt" ref={questionHeading} tabIndex={-1}><bdi className="hr-question-number" dir="rtl" aria-hidden="true">{step+1}.</bdi><span>{q.prompt}</span></h2>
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
 const [screen,setScreen] = useState<Screen>(screenFromHash);
 const panel = useRef<HTMLDivElement>(null);
 useEffect(() => {
  const sync = () => {
   setScreen(screenFromHash());
   requestAnimationFrame(() => { panel.current?.focus({preventScroll:true}); window.scrollTo(0,0); });
  };
  window.addEventListener('hashchange', sync);
  return () => window.removeEventListener('hashchange', sync);
 }, []);
 const change = (id:Screen) => {window.location.hash = id === 'start' ? '/' : `/${id}`;};
 const current=activities.find(item=>item.id===screen);
 const category=categories.find(item=>item.id===screen);
 const tree=trees.find(t=>t.id===screen);
 const heading=current?.heading ?? category?.title ?? tree?.title;
 const parent:Screen = tree ? 'tree' : screen==='game'||screen==='acronyms' ? 'games' : screen==='corps'||screen==='concepts'||screen==='qa' ? 'lessons' : 'start';
 const backLabel=parent==='tree' ? 'כל העצים' : parent==='games' ? 'משחקים' : parent==='lessons' ? 'לומדות' : 'ראשי';
 return <FileCard lang="he" dir="rtl"><div className="hr-shell">
  <div className="hr-panel" ref={panel} tabIndex={-1} aria-label={heading ?? 'לומדת משא״ן'}>
   {heading && <header className="hr-activity-head">
    <button type="button" className="hr-back" onClick={()=>change(parent)}><Icon name="back"/> <span>{backLabel}</span></button>
    <div className="hr-inner-heading"><h1>{heading}</h1></div>
   </header>}
   {screen==='start' && <Intro go={change} />}
   {(screen==='games'||screen==='lessons') && <Category id={screen} go={change}/>}
   {screen==='tree' && <TreeMenu go={change}/>}
   {tree && <UnitTree key={screen} id={tree.id}/>}
   {screen==='concepts' && <Round key={screen} deck={concepts}/>}
   {screen==='corps' && <Corps go={change} />}
   {screen==='dictionary' && <Dictionary />}
   {screen==='acronyms' && <Round key={screen} deck={acronyms}/>}
   {screen==='game' && <Round key={screen} deck={game} scenario/>}
   {screen==='qa' && <CourseQuestions />}
  </div>
 </div></FileCard>;
}
