import urls from './sources.json';
export type Ref={label:string;url:string};
export type Question={prompt:string;choices:string[];answer:number;why:string;sources:Ref[]};
export const refs = {
 aka:{label:'אתר צה״ל: אגף כוח האדם',url:urls.aka},
 regular:{label:'מתגייסים: משאבי אנוש סדיר',url:urls.regular},
 welfare:{label:'מתגייסים: תנאי שירות',url:urls.tash},
 omb:{label:'משרד הביטחון: נציב קבילות החיילים',url:urls.omb},
 matkal:{label:'אתר צה״ל: הפירוש של מטכ״ל',url:urls.matkal},
} as const;
export const glossary = [
 {short:'אכ״א',full:'אגף כוח האדם',category:'קיצור',desc:'אכ״א הוא הקיצור של אגף כוח האדם.',sources:[refs.aka]},
 {short:'משא״ן',full:'משאבי אנוש',category:'קיצור',desc:'משא״ן הוא הקיצור של משאבי אנוש.',sources:[refs.regular]},
 {short:'מטכ״ל',full:'המטה הכללי',category:'קיצור',desc:'מטכ״ל הוא הקיצור של המטה הכללי.',sources:[refs.matkal]},
 {short:'נקח״ל',full:'נציב קבילות החיילים',category:'קיצור',desc:'נקח״ל הוא הקיצור של נציב קבילות החיילים.',sources:[refs.omb]},
 {short:'ת״ש',full:'תנאי שירות',category:'קיצור',desc:'ת״ש הוא הקיצור של תנאי שירות.',sources:[refs.welfare]},
];
const regular='משא״ן סדיר', welfare='ת״ש';
export const admin = {
 regular:{prompt:'איזה תחום עוסק ברישום האישי של משרתים בשגרה?',why:'רישום אישי בשגרה שייך למשא״ן סדיר.',sources:[refs.regular]},
 welfare:{prompt:'איזה תחום עוסק במענה לצורכי הפרט והמשפחה הקשורים לתנאי השירות?',why:'מענה לצורכי הפרט והמשפחה הקשורים לתנאי השירות שייך לת״ש.',sources:[refs.welfare]},
};
export const concepts:Question[] = [
 {...admin.regular,choices:[welfare,regular],answer:1},
 {...admin.welfare,choices:[welfare,regular],answer:0},
];
export const game:Question[] = [
 {...admin.welfare,prompt:'לאיזה תחום מתאימה פנייה על קושי משפחתי הקשור לתנאי השירות?',choices:[regular,welfare],answer:1},
 {...admin.regular,prompt:'לאיזה תחום מתאימה פנייה על רישום אישי בשגרה?',choices:[regular,welfare],answer:0},
];
export const acronyms:Question[] = glossary.map((term,i)=>{
 const options=Array.from({length:4},(_,k)=>glossary[(i+k+4)%glossary.length].full);
 const offset=i%options.length;
 const choices=options.slice(offset).concat(options.slice(0,offset));
 return {prompt:`מה פירוש ${term.short}?`,choices,answer:choices.indexOf(term.full),why:term.desc,sources:term.sources};
});
