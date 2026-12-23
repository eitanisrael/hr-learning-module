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
export const admin = {
 regular:{prompt:'איזה תחום עוסק ברישום האישי של משרתים בשגרה?',why:'רישום אישי בשגרה שייך למשא״ן סדיר.',sources:[refs.regular]},
 welfare:{prompt:'איזה תחום עוסק במענה לצורכי הפרט והמשפחה הקשורים לתנאי השירות?',why:'מענה לצורכי הפרט והמשפחה הקשורים לתנאי השירות שייך לת״ש.',sources:[refs.welfare]},
};
