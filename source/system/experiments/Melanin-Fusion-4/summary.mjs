// Song-level evidence used by the adaptive gate, independent of artwork and reference labels.
export function describe({song,n,frame,words}){
 const count=frame.raw.length,top=words.slice(0,16),x=new Float32Array(24);
 let mass=0,sq=0,high=0,han=0,latin=0;
 const sums=new Float64Array(6),squares=new Float64Array(6);
 for(const {score:p,word,lab} of top){
  mass+=p;sq+=p*p;high+=+(p>=.45);
  han+=p*Number(/[一-鿿]/u.test(word));latin+=p*Number(/[a-z]/i.test(word));
  for(let j=0;j<6;j++){sums[j]+=p*lab[j];squares[j]+=p*lab[j]*lab[j]}
 }
 let cosine=0;
 for(let j=0;j<64;j++)cosine+=song[480+j]*song[544+j]/64;
 const z=Math.max(1e-8,mass);
 x.set([Math.log1p(count),Math.log1p(n),n/count,top[0]?.score??0,top[4]?.score??0,top[15]?.score??0,mass/16,high/16,sq/z,han/z,latin/z,cosine]);
 for(let j=0;j<6;j++){
  const mean=sums[j]/z;
  x[12+j]=mean;x[18+j]=Math.sqrt(Math.max(0,squares[j]/z-mean*mean));
 }
 return x;
}
