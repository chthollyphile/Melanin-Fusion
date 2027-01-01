#import "figures.typ": ink, teal, quiet, mint, pale, clay, sans, put, boxat, lab, smallcap, pathline
#import "evidence.typ": cap, hair, across
#let exam=json("../research/results/comparisons/apples.json")
// Each chip is filled directly from the matching SDK occurrence. The Chinese strings are inputs.
#let paired()=[
 #cap(9,[ONE NOUN, TWO OCCURRENCES])
 #align(center,block(width:490pt,height:246pt)[
   #let apple(side,x,y)={
      let h=side.light
      boxat(x,y,28,27,rgb(h),rad:3pt)
      lab(x+35,y+1,85,upper(h),sz:10pt,b:true)
      lab(x+35,y+16,86,upper(side.dark),sz:9.1pt,clr:quiet)
      boxat(x,y+19,28,8,rgb(side.dark),rad:1pt)
   }
   #let source(t,x,y,w)=put(x,y,w,text(t,font:("Microsoft YaHei","Noto Sans CJK SC","SimSun"),size:14.5pt,weight:"bold",fill:ink))
   #lab(0,6,226,[RAW INPUT   /   ENGLISH GLOSS],sz:9.1pt,clr:quiet,b:true)
   #lab(247,6,127,[FIRST “APPLE”],sz:9.1pt,clr:quiet,b:true)
   #lab(373,6,117,[SECOND “APPLE”],sz:9.1pt,clr:quiet,b:true)
   #pathline(0,22,489,22,th:.6pt,clr:quiet)
   #for (i,(id,key,name,gloss)) in (
     (2,"stable","A   Context off","Green apple and red apple"),
     (2,"local","B   Context on","Green apple and red apple"),
     (3,"local","C   Order reversed","Red apple and green apple")
   ).enumerate(){
      let row=exam.cases.at(id)
      let y=26+62*i
      if i==1 {boxat(0,y,490,60,mint,rad:2pt)}
      lab(8,y+5,227,name,sz:9.3pt,b:true,clr:if i==0{quiet}else{teal})
      source(row.text,8,y+19,224)
      for (j,item) in row.at(key).enumerate(){
         let u=8+(2+5*j)*14.5
         pathline(u,y+38,u+28,y+38,clr:rgb(item.light),th:2.2pt)
      }
      lab(8,y+44,225,gloss,sz:9.9pt,clr:quiet)
      for (j,item) in row.at(key).enumerate(){
        apple(item,247+126*j,y+17)
      }
      if i!=1 {pathline(0,y+60,490,y+60,th:.48pt,clr:hair)}
   }
   #lab(8,222,476,[Upper swatch and code   /   light theme          Lower swatch and code   /   dark theme],sz:9.5pt,clr:quiet)
 ])
 #smallcap([*A within-sentence control.* A and B use identical text and token spans. Only the optional occurrence head changes. C swaps the two modifiers. The noun at offsets \[2, 4) and \[7, 9) is the same in every row. The swatches show the two raw foreground predictions before background correction.])
]
