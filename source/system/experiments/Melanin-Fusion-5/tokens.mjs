// Preserve the post-attention row, lexical representation, semantic channels, preliminary color and span evidence.
export function contextVector(w,i,n){
 const r=w.context,x=new Float32Array(192);
 if(r.state)x.set(r.state);
 x.set(w.x,80);
 if(r.sem)for(let j=0;j<16;j++){
    const k=176+j;
    x[144+j]=r.sem[k]+.25*(r.sem[k+16]+r.sem[k+32]+r.sem[k+48]);
    let sum=0;
    for(let q=4;q<12;q++)sum+=r.sem[k+16*q];
    x[160+j]=sum/8;
 }
 x.set(w.untinted,176);
 const [a,b]=r.places[0];
 x.set([w.score,Math.min(10,Math.max(-10,r.prior??0)),i/15,b-a,Number(!!r.novel),Math.log1p(r.places.length),a/n,Math.log1p(w.word.length),Number(!!r.state),1],182);
 return x;
}
