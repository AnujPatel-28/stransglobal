import {products,categories,productHref,slugify} from '../../dist/assets/catalog-data.js';
export const num=n=>String(n).padStart(2,'0');
export const cat=p=>categories.find(c=>c.id===p.category);
export const catUrl=c=>'/products/'+c.id+'/';
export const sectorUrl=s=>'/industries/'+slugify(s)+'/';
import {samples} from './photos.js';
export const imageUrl=p=>'/assets/samples/'+samples[p.name]+'.webp';
const icons = {
  arrow:'M4 12h16m-7-7 7 7-7 7',
  out:'M5 19 19 5M5 5h14v14',
  down:'M12 3v18m-7-7 7 7 7-7',
  chevron:'m6 9 6 6 6-6',
  search:'M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0ZM16 16l5 5',
  menu:'M2 8h20M2 16h20',
  close:'M4 4l16 16M20 4 4 20',
  download:'M12 2v13m-5-5 5 5 5-5M4 15v5h16v-5',
  globe:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM2 12h20M12 2Q3 12 12 22Q21 12 12 2Z'
};
export const icon=name=><svg aria-hidden="true" viewBox="0 0 24 24"><path d={icons[name]}/></svg>;
export const eyebrow=s=><div className="eyebrow">{s}</div>;
export const link=(url,text,cls='button primary')=><a key={url} className={cls} href={url}>{text}{icon('out')}</a>;
export const download=<a className="text-link" href="/catalog.csv" download>{icon('download')}Download catalog</a>;
export const heading=(left,right,Tag='h2')=><div className="section-head"><Tag>{left}</Tag>{right}</div>;
export const question=()=><button className="button primary" data-enquiry="">Request a quote{icon('out')}</button>;
const normalized = str => str.toLowerCase().replaceAll('₂', '2').replaceAll('ph','f').replace(/[^a-z0-9]/g,'');
const index = new Map(products.map(p => [productHref(p), normalized([
  p.name,p.alias,p.keywords,p.grade,p.hs,p.cas,...p.industries,...(p.applications || [])
].join(' '))]));
export const matches = (p, q) => q.trim().split(/\s+/).every(t => p.category === t.toLowerCase() || index.get(productHref(p)).includes(normalized(t)));

export function saveDownload(contents,type,filename) {
  const url=URL.createObjectURL(new Blob([contents],{type}));
  const a=document.createElement('a');
  a.href=url; a.download=filename; a.click();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
}
