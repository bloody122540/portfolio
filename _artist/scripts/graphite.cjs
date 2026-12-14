const fs=require('node:fs'),sharp=require('sharp');
// Offline only. Run with Node and sharp available after replacing the hero illustrations.
const dir=__dirname+'/../public/';
const out=dir+'traces/';
fs.mkdirSync(out,{recursive:true});
const w=1200,h=675;
const clip=(v,max=1)=>Math.min(max,Math.max(0,v));
const options={raw:{width:w,height:h,channels:1}};
async function trace(slug) {
 const base=await sharp(dir+'art/'+slug+'.webp').resize(w,h).greyscale().raw().toBuffer();
 const blur=sigma=>sharp(base,options).blur(sigma).greyscale().raw().toBuffer();
 const [mid,soft]=await Promise.all([blur(1.7),blur(7)]);
 const ink=Buffer.alloc(w*h); let seed=12345678;
 const noise=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   const k=y*w+x;
   const dark=clip((208-base[k])/180);
   const detail=Math.max(0,(mid[k]-base[k])*2.4+(soft[k]-mid[k])*.85-4);
   const edge=Math.abs(base[k]-base[Math.max(0,k-w)])+Math.abs(base[k]-base[Math.max(0,k-1)]);
   const tooth=noise(),wobble=1.6*Math.sin(x*.041+y*.012)+1.2*tooth;
   const hatch=(Math.sin((x+y*.81+wobble)*1.48)>.25?0.34:0)+(Math.cos((x*.55-y+wobble)*1.11)>.26?.23:0);
   const shade=(.27+hatch+tooth*.6)*dark*81;
   ink[k]=255-clip((shade+detail+Math.max(0,edge-12)*.59)*(.82+tooth*.3),223);
 }
 await sharp(ink,options).webp({quality:79}).toFile(out+slug+'.webp')
}
(async()=>{for(const p of (await import('../src/content.js')).projects)await trace(p.slug)})();
