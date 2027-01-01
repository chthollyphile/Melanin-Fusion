#import "figures.typ": ex, ink, quiet, blue, light, teal, mint, clay, sand, pale, sans, txt, put, lab, boxat, pathline, fmt, down, smallcap
// Numeric marks and color samples come from logged runs or the reproducible SDK probes.
#let fit = json("training.json")
#let hair = rgb("#bdcbd0")
#let violet = rgb("#685291")
#let cap(n, name) = block(width:100%,above:3.5pt,below:3pt)[
  #txt([FIGURE #n   /   #name],sz:9.1pt,clr:teal,b:true)
]
#let lineat(y)=pathline(0,y,490,y,clr:hair,th:.6pt)
#let across(x,y,x2,c:quiet)={
  pathline(x,y,x2 - 2,y,clr:c,th:1.15pt)
  place(top+left,dx:(x2 - 5)*1pt,dy:(y - 2.7)*1pt,polygon(fill:c,stroke:none,(0pt,0pt),(5pt,2.7pt),(0pt,5.4pt)))
}
#let pipeline() = [
 #cap(5,[SUPERVISION AND EXPORT])
 #align(center,block(width:490pt,height:198pt)[
   #for (x,t) in ((0,[OFFLINE SOURCE]),(166,[LEARNING SIGNAL]),(361,[ON DEVICE])){
      lab(x,2,128,t,sz:9pt,b:true,clr:quiet)
   }
   #lineat(16)
   #for (i,row) in (
     (blue,light,[Multilingual MiniLM],[Frozen 384-D vectors],[Train a 384 → 16 projection],[Ranking loss through rounding],[4-bit entries],[No MiniLM pass]),
     (blue,light,[D4 terms + D1 lists],[Annotated word colors],[Fit term color corrections],[Separate light and dark targets],[Color offsets],[Two color offsets]),
     (teal,mint,[Carmi hidden states],[64-D song targets],[Mix with name characters],[Regress one naming vector],[Name head],[No Carmi pass]),
     (teal,mint,[D4 primary theme],[Palette, terms, colors],[Tune the shared block],[Use the frozen Nano shortlist],[Shared weights],[Four objectives])
   ).enumerate(){
      let (c,bg,s,t,u,v,w,z)=row
      let y=22+43*i
      boxat(0,y,140,37,pale,rad:2pt)
      boxat(0,y,2.6,37,c,rad:0pt)
      lab(9,y+6,130,s,sz:9.8pt,b:true)
      lab(9,y+21,130,t,sz:9.4pt,clr:quiet)
      across(145,y+18,161,c:c)
      lab(166,y+6,171,u,sz:10.1pt,b:true,clr:c)
      lab(166,y+21,173,v,sz:9.2pt,clr:quiet)
      across(340,y+18,355,c:c)
      boxat(361,y,129,37,bg,rad:2pt)
      lab(371,y+6,115,w,sz:10pt,b:true,clr:c)
      lab(371,y+21,116,z,sz:9.35pt)
   }
   #lineat(195)
 ])
 #smallcap([*What survives training?* The first two rows describe Nano-6. The last two describe Fusion-5. The two teachers provide different signals. Both can be removed after fitting.])
]
#let curve() = [
 #cap(6,[NANO-6 VALIDATION SCORE BY EPOCH])
 #align(center,block(width:490pt,height:134pt)[
    #let data=fit.nano.validationScore
    #let X(i)=35+445*i/(data.len() - 1)
    #let Y(s)=108 - (s*100 - 63)*22
    #for tick in range(63,68) {
       let y=Y(tick/100)
       pathline(35,y,480,y,clr:hair,th:.55pt)
       lab(0,y - 4,28,str(tick)+"%",sz:9.2pt,clr:quiet,al:right)
    }
    #for tick in (1,9,17,25,33,41,49) {
       let x=X(tick - 1)
       lab(x - 10,115,20,str(tick),sz:9.4pt,b:tick==25,clr:if tick==25 {clay} else {quiet},al:center)
    }
    #for i in range(1,data.len()) {
       pathline(X(i - 1),Y(data.at(i - 1)),X(i),Y(data.at(i)),clr:blue,th:1.45pt)
    }
    #let best=fit.nano.run.epoch - 1
    #let x=X(best)
    #let y=Y(data.at(best))
    #pathline(x,y,x,108,clr:clay,th:.85pt)
    #boxat(x - 3.7,y - 3.7,7.4,7.4,clay,edge:.75pt+white,rad:4pt)
    #lab(x - 100,0,200,[Epoch 25  ·  #fmt(100*data.at(best),k:2)%],sz:10.2pt,clr:clay,b:true,al:center)
    #pathline(x,12,x,y - 5,clr:clay,th:.85pt)
    #lab(290,76,184,[Seed 431  /  moving-average weights],sz:9.4pt,clr:quiet,al:right)
 ])
 #smallcap([*One run, 49 checkpoints.* The curve shows the composite score used within a run. Exported models must also pass a long-song criterion. Table 2 shows why the highest composite score alone would have selected a different seed.])
]
#let intervals() = [
 #cap(11,[PAIRED DIFFERENCES IN F1 ON 500 TEST SONGS])
 #align(center,block(width:490pt,height:161pt)[
   #let data=json("effects.json")
   #let X(x)=197+36*x
   #for k in range(-1,6) {
      let x=X(k)
      pathline(x,19,x,140,clr:if k==0 {quiet} else {hair},th:if k==0 {1pt} else {.45pt})
      lab(x - 10,145,20,str(k),al:center,sz:9.1pt,clr:quiet)
   }
   #lab(0,1,154,[SYSTEM AND OUTCOME],sz:8.9pt,clr:quiet,b:true)
   #lab(152,1,234,[CHANGE IN PERCENTAGE POINTS],sz:8.9pt,clr:quiet,b:true,al:center)
   #lab(382,1,108,[ESTIMATE  [95% CI]],sz:8.8pt,clr:quiet,b:true,al:right)
   #let names=([Nano · keywords],[Nano · joint color],[Fusion · keywords],[Fusion · joint color],[Fusion · name characters])
   #for (i,row) in data.enumerate(){
     let (z,lo,hi)=row
     let y=30+i*22+if i>1 {9} else {0}
     let c=if i < 2 {blue} else {teal}
     lab(0,y - 5,148,names.at(i),sz:10.2pt,b:true,clr:c)
     pathline(X(lo),y,X(hi),y,clr:c,th:1.8pt)
     for u in (lo,hi){pathline(X(u),y - 3.2,X(u),y+3.2,clr:c,th:1.1pt)}
     boxat(X(z) - 3.4,y - 3.4,6.8,6.8,c,edge:.65pt+white,rad:4pt)
     lab(381,y - 4.8,109,fmt(z,k:2)+"  ["+fmt(lo,k:2)+", "+fmt(hi,k:2)+"]",al:right,sz:9.25pt)
   }
   #lineat(67)
 ])
 #smallcap([*Reading the intervals.* Blue compares standalone Nano-6 with Nano-5. Green compares Fusion-5 with the original Fusion-4. Both standalone intervals exclude zero. All three system-level F1 intervals include zero. Palette pairing gain has different units and is reported separately.])
]
#let mood() = [
 #cap(8,[ONE MODIFIER, TWO SCALES OF COLOR])
 #align(center,block(width:490pt,height:196pt)[
   #let samples=json("mood.json")
   #for (i,s) in samples.enumerate(){
      let x=i*250
      lab(x,1,240,s.lyrics,sz:11.7pt,b:true)
      for (j,r) in s.colors.enumerate(){
         let y=26+j*78
         let c=if j==0 {ink} else {white}
         boxat(x,y,240,73,rgb(r.background),edge:if j==0 {.5pt+hair} else {none},rad:3pt)
         lab(x+12,y+9,216,if j==0 {[LIGHT]}else{[DARK]},sz:8.6pt,clr:c,b:true)
         for (k,role) in ("rain","accent").enumerate(){
            let pos=x+12+k*107
            let v=r.at(role)
            boxat(pos,y+27,26,32,rgb(v),rad:2pt)
            lab(pos+33,y+28,70,if k==0 {[“rain”]}else{[Accent]},sz:10.4pt,clr:c,b:true)
            lab(pos+33,y+45,70,upper(v),sz:9.4pt,clr:c)
         }
         lab(x+106,y+9,120,[BG  #upper(r.background)],sz:8.6pt,clr:c,al:right)
      }
   }
   #lineat(187)
 ])
 #smallcap([*A controlled example.* Only the first adjective changes. The left swatch in each panel is the unadjusted contextual color of “rain” from standalone Nano-6. Fusion-5 independently supplies the accent and the background shown behind both swatches. No cover or seed is used.])
]
#let extent() = [
 #cap(12,[THEME HIGHLIGHTS AND FULL-TEXT COLOR])
 #align(center,block(width:490pt,height:94pt)[
    #let words=json("occurrences.json")
    #for (i,all) in (false,true).enumerate(){
        let x=i*249
        let theme=ex.output.light
        let paint(w)={
           let token=words.at(w)
           let selected=theme.words.find(r=>r.word==token.text)
           let hex=if all {token.light} else if selected!=none {selected.color} else {theme.plain.at(1)}
           text(fill:rgb(hex),token.text)
        }
        boxat(x,0,241,88,rgb(theme.plain.at(0)),rad:3pt)
        lab(x+12,11,216,if all {[FULL MAP   /   5 SPANS]}else{[THEME   /   3 HIGHLIGHTS]},sz:9pt,b:true)
        put(x+12,33,218,[
          #set text(font:sans,size:14pt,weight:"bold",fill:rgb(theme.plain.at(1)))
          #paint(0) #paint(1) #paint(2) #paint(3), \
          “#paint(4).”
        ])
    }
 ])
 #smallcap([*The same six tokens as Figure 2.* The theme uses the learned display threshold. The optional map also colors “Even” and “the”. The two-token phrase “Take care” occupies one span.])
]
