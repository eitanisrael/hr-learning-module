import React, { type ReactNode, type ButtonHTMLAttributes } from 'react';
export function FileCard({children,lang,dir}:{children:ReactNode;lang:string;dir:'rtl'|'ltr'}) { return <main className="study-card" lang={lang} dir={dir}>{children}</main>; }
export function Header({title,fact,intro}:{title:string;fact:string;factKnown?:boolean;intro:string}) { return <header><h1 className="file-title">{title}</h1><p className="study-kicker">{fact}</p><p>{intro}</p></header>; }
export function Group({label,children}:{label:string;heading?:boolean;children:ReactNode}) { const id=React.useId(); return <section aria-labelledby={id}><h2 className="file-group-heading" id={id}>{label}</h2>{children}</section>; }
export function Closing({children}:{children:ReactNode}) { return <footer>{children}</footer>; }
export function Callout({title,children}:{title:string;children:ReactNode}) { return <aside className="study-callout"><strong>{title}</strong><p>{children}</p></aside>; }
export function TextLink({href,children}:{href:string;children:ReactNode}) { return <a href={href} target="_blank" rel="noopener noreferrer">{children}</a>; }
export function FileButton({variant,compact,...props}:ButtonHTMLAttributes<HTMLButtonElement>&{variant:string;compact?:boolean}) { return <button type="button" className={`file-button study-button study-button-${variant}${compact?' study-button-compact':''}`} {...props} />; }
