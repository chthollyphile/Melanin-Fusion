// Vector figures. All measured values in the example come from the release runtimes.
#let ex = json("trace.json")
#let ink=rgb("#172c38")
#let quiet=rgb("#425866")
#let blue=rgb("#235988")
#let light=rgb("#ebf3fb")
#let teal=rgb("#00645e")
#let mint=rgb("#e3f4ef")
#let clay=rgb("#964a16")
#let sand=rgb("#fff1db")
#let pale=rgb("#f4f6f7")
#let sans=("Arial","DejaVu Sans","Libertinus Serif")
#let txt(s, sz:10.6pt, clr:ink, b:false) = text(font:sans,size:sz,fill:clr,weight:if b {"bold"} else {"regular"},hyphenate:false,s)
#let put(x,y,w,body,al:left) = place(top+left,dx:x*1pt,dy:y*1pt,block(width:w*1pt)[
  #set par(justify:false,leading:3.5pt,spacing:0pt)
  #align(al,body)
])
#let boxat(x,y,w,h,fill,edge:none,rad:4pt)=place(top+left,dx:x*1pt,dy:y*1pt,rect(width:w*1pt,height:h*1pt,fill:fill,radius:rad,stroke:edge))
#let lab(x,y,w,body,sz:10.6pt,clr:ink,b:false,al:left) = put(x,y,w,txt(body,sz:sz,clr:clr,b:b),al:al)
#let pathline(x,y,u,v,clr:quiet,th:1.15pt)=place(top+left,dx:x*1pt,dy:y*1pt,line(end:((u - x)*1pt,(v - y)*1pt),stroke:(paint:clr,thickness:th)))
#let down(x,y,v,clr:quiet)={
 pathline(x,y,x,v - 3,clr:clr,th:1.35pt)
 place(top+left,dx:(x - 3.5)*1pt,dy:(v - 6)*1pt,polygon(fill:clr,stroke:none,(0pt,0pt),(7pt,0pt),(3.5pt,6pt)))
}
#let step(n,x,y,t,w:437)={
 boxat(x,y,20,20,ink,rad:10pt)
 lab(x,y+5,20,str(n),sz:10.3pt,clr:white,b:true,al:center)
 lab(x+28,y+3,w,t,sz:13pt,b:true)
}
#let heading(k,t) = [
 #txt(k,sz:9.8pt,clr:teal,b:true)
 #v(3pt)
 #text(size:18pt,weight:"bold",t)
 #v(5pt)
]
#let smallcap(s)=block(width:100%)[#set par(leading:.5em,justify:false);#text(size:10pt,fill:quiet,s)]
#let architecture() = [
 #heading([FIGURE 1   /   MODEL ARCHITECTURE],[From one text to a palette, names and highlights])
 #set par(leading:.56em)
 Read from top to bottom. The left branch retains a whole-song summary. The right branch resolves competing phrases and learns how strongly each should influence the song. Both branches feed the palette and naming heads.
 #v(7pt)
 #align(center,block(width:490pt,height:544pt)[
    #boxat(0,0,490,53,light,edge:.9pt+blue)
    #lab(0,9,490,[1   Tokenize the lyrics and encode each candidate once],sz:13pt,b:true,clr:blue,al:center)
    #lab(0,31,490,[Reuse the token vectors, positions and first-pass scores in both branches.],al:center)
    #down(76,53,74,clr:blue)
    #down(332,53,74,clr:blue)
    #boxat(0,74,151,122,light,edge:.9pt+blue)
    #lab(11,86,129,[SONG PATH],sz:9.5pt,b:true,clr:blue)
    #lab(11,105,131,[Whole-text features],sz:11.5pt,b:true)
    #lab(11,127,131,[Pool token states across the song. Keep the first-pass color and semantic summaries.])
    #boxat(172,74,318,122,light,edge:.9pt+blue)
    #lab(184,86,294,[PHRASE PATH   /   MALVI-NANO-6],sz:9.5pt,b:true,clr:blue)
    #lab(184,105,294,[Up to 40 terms + up to 12 proposed spans],sz:11.5pt,b:true)
    #boxat(184,126,141,26,white,edge:.65pt+blue)
    #boxat(336,126,142,26,white,edge:.65pt+blue)
    #lab(184,134,141,[Global attention],sz:10.5pt,clr:blue,b:true,al:center)
    #lab(336,134,142,[Local attention],sz:10.5pt,clr:blue,b:true,al:center)
    #lab(184,161,294,[One head sees all terms. The other favors neighbors. Rerank and resolve overlaps. Keep up to 16 terms.])
    #down(332,196,219,clr:blue)
    #down(76,196,219,clr:blue)
    #boxat(0,219,151,142,pale,edge:.8pt+quiet)
    #lab(11,231,131,[DIRECT FEATURES],sz:9.5pt,b:true,clr:quiet)
    #lab(11,252,131,[172 for color],sz:12pt,b:true)
    #lab(11,271,131,[Song state, semantics and color statistics.])
    #lab(11,305,131,[608 for naming],sz:12pt,b:true)
    #lab(11,324,131,[Song state and two semantic summaries.])
    #boxat(172,219,318,72,mint,edge:1.25pt+teal)
    #lab(184,230,296,[2   Shared block in Melanin-Fusion-5],sz:12.6pt,b:true,clr:teal)
    #lab(184,252,295,[Each candidate carries 192 features. A 24-unit state combines attention output with local semantics.])
    #pathline(332,291,332,302,clr:teal)
    #pathline(247,302,415,302,clr:teal)
    #down(247,302,314,clr:teal)
    #down(415,302,314,clr:teal)
    #boxat(172,314,151,70,mint,edge:.9pt+teal)
    #lab(183,325,132,[Weighted pooling],sz:11.5pt,b:true,clr:teal)
    #lab(183,345,130,[Normalize importance. Sum to 156 features.])
    #boxat(344,314,146,122,mint,edge:.9pt+teal)
    #lab(355,325,126,[Word heads],sz:11.5pt,b:true,clr:teal)
    #lab(355,346,124,[Update relevance scores and predict six color offsets per term.])
    #lab(355,404,124,[Score cutoff 0.25 for visible words.],sz:10pt,clr:teal,b:true)
    #down(76,361,402)
    #down(247,384,402)
    #boxat(0,402,323,34,ink,rad:3pt)
    #lab(0,413,323,[3   Append the pooled vector to each direct input],sz:11.3pt,b:true,clr:white,al:center)
    #for (x,w,t,n,s) in (
      (0,151,[Palette],[172 + 156 = 328 inputs],[Four color roles in each of two themes.]),
      (172,151,[Paired names],[608 + 156 = 764 inputs],[Score name pairs with keyword evidence.]),
      (344,146,[Highlights],[Up to 16 terms],[One foreground color per term and theme.])
    ){
      down(x+w/2,436,456)
      boxat(x,456,w,84,white,edge:1.1pt+teal)
      lab(x+10,467,w - 18,t,sz:13pt,b:true,clr:teal)
      lab(x+10,487,w - 18,n,sz:10.2pt,b:true)
      lab(x+10,506,w - 18,s,sz:10.2pt)
    }
 ])
 #v(6pt)
 #smallcap([*Training.* Blue blocks stay frozen. Green blocks learn from palette, name, keyword and word-color losses. Arrows show the forward pass. The first-pass summaries bypass the shortlist.])
 #v(4pt)
 #smallcap([*At inference.* Optional cover colors act after prediction. They can change the palette and highlight colors while preserving the terms and names. Figure 2 follows one input through these steps.])
]
#let fmt(n,k:3) = {
 let q=str(calc.round(n,digits:k)).split(".")
 q.at(0)+"."+(q.at(1,default:"")+"000000").slice(0,k)
}
#let trace = ex.trace
#let candidates=trace.filter(r=>"alpha" in r)
#let first=trace.sorted(key:r=> -r.initial)
#let phrase = candidates.find(r=>r.word=="Take care")
#let share(r) = fmt(100*r.alpha,k:1)+"%"
#let tracecolor(term) = if term==phrase.word {teal} else if term=="care" {clay} else {quiet}
#let example()=[
 #heading([FIGURE 2   /   WORKED EXAMPLE],[Why “Take care” outranks “care”])
 #set par(leading:.56em)
 #emph[#ex.text] #h(3pt) We chose this original line to illustrate a reversal in rank. All scores and colors come from the released models. We exclude the example from evaluation.
 #v(5pt)
 #align(center,block(width:490pt,height:551pt)[
   #step(1,0,0,[Form two phrases from six words])
   #for (i,token) in ex.tokens.enumerate(){
      let x=28+78*i
      boxat(x,26,72,21,light,rad:2pt)
      lab(x,32,72,token.word,sz:11pt,clr:blue,b:true,al:center)
   }
   #for (i,term) in ((1,"the rain"),(4,phrase.word)){
      let x=28+78*i
      pathline(x,50,x,55,clr:teal)
      pathline(x,55,x+150,55,clr:teal)
      pathline(x+150,50,x+150,55,clr:teal)
      lab(x,59,150,term,sz:10.5pt,b:true,clr:teal,al:center)
   }
   #step(2,0,79,[Rerank with context, then resolve overlaps])
   #for (x,t) in ((28,[Initial score]),(233,[Reranked score]),(370,[Decision])){
      lab(x,106,118,t,sz:10.3pt,b:true,clr:quiet)
   }
   #pathline(28,119,490,119,clr:quiet,th:.65pt)
   #for (i,r) in trace.enumerate(){
      let y=125+i*15.5
      let a=first.at(i)
      let col=tracecolor(r.word)
      let prev=tracecolor(a.word)
      let j=first.position(z=>z.word==r.word)
      let kept="alpha" in r
      lab(28,y,74,a.word,clr:prev,b:prev!=quiet)
      lab(105,y,36,fmt(a.initial),clr:prev,al:right)
      pathline(150,129+15.5*j,222,y+4,clr:col,th:if col==quiet {.85pt} else {1.8pt})
      lab(233,y,76,r.word,clr:col,b:col!=quiet)
      lab(305,y,40,fmt(r.score),clr:col,al:right)
      lab(370,y,118,if kept {[Keep]} else {[Skip overlap]},sz:10.3pt,clr:if kept {teal} else {clay},b:true)
   }
   #boxat(28,250,462,35,sand)
   #lab(36,256,446,[The score for “care” falls more than the score for “Take care”. The phrase wins both positions, blocking “Take” and “care”. By contrast, “rain” blocks “the rain”.],sz:10.2pt,clr:clay)
   #step(3,0,295,[Weight the five terms that survive])
   #for (x,t) in ((28,[Term]),(119,[Relevance]),(212,[Gate]),(274,[Product]),(367,[Pool share])){
      lab(x,322,93,t,sz:10pt,b:true,clr:quiet)
   }
   #for (i,r) in candidates.enumerate(){
      let y=340+16*i
      let col=if r.word==phrase.word {teal} else {ink}
      lab(28,y,89,r.word,b:true,clr:col)
      lab(120,y,52,fmt(r.probability,k:4),clr:col)
      lab(179,y,18,[×],clr:quiet)
      lab(207,y,48,fmt(r.gate,k:4),clr:col)
      lab(252,y,18,[≈],clr:quiet)
      lab(275,y,54,fmt(r.weight,k:4),clr:col)
      boxat(342,y,95,9,pale,rad:0pt)
      boxat(342,y,95*r.alpha,9,teal,rad:0pt)
      lab(439,y,50,share(r),al:right,b:true,clr:teal)
   }
   #lab(28,423,462,[Divide each product by the sum of all five. For “Take care”, #fmt(phrase.weight,k:4) ÷ #fmt(ex.total,k:4) ≈ #share(phrase). “Even” and “the” still contribute, although neither gets a display color.],sz:10.4pt)
   #step(4,0,459,[Apply a cover color after prediction])
   #boxat(29,493,17,17,rgb(ex.cover),rad:2pt)
   #lab(54,491,125,[Cover #upper(ex.cover)],sz:10.3pt,b:true)
   #lab(54,508,119,[Strength #str(int(ex.power*100))%],sz:10pt,clr:quiet)
   #for (i,k) in ("light","dark").enumerate(){
      let y=487+31*i
      let v=ex.output.at(k)
      lab(173,y+6,43,if i==0 {[Light]} else {[Dark]},b:true)
      for (j,c) in (v.plain.first(),v.guided.first()).enumerate(){
         let x=218+145*j
         boxat(x,y,126,24,rgb(c),edge:.55pt+rgb("#a9b1b8"),rad:2pt)
         lab(x,y+7,126,upper(c),sz:10.5pt,clr:if i==0 {ink} else {white},al:center,b:true)
      }
      put(344,y+6,19,[$arrow.r$],al:center)
   }
 ])
 #v(1pt)
 #smallcap([*Reading the scores.* Malvi-Nano-6 ranks candidates in step 2. Melanin-Fusion-5 recomputes relevance in step 3. Pool shares weight the song summary before the 0.25 display cutoff. We round only for display.])
 #v(4pt)
 #smallcap([*Reading the swatches.* The left column shows the text-only backgrounds. The right column shows the same prediction with cover guidance. The selected words and the pair of names stay fixed.])
]
#let example-strip() = [
  #v(6pt)
  #align(center,block(width:490pt,height:77pt)[
    #for (i,k) in ("light","dark").enumerate(){
      let v=ex.output.at(k)
      let x=248*i
      let highlight(word)=text(fill:rgb(v.words.find(w=>w.word==word).color),word)
      boxat(x,0,242,74,rgb(v.plain.first()),rad:2pt)
      lab(x+14,10,213,if i==0 {[LIGHT THEME]} else {[DARK THEME]},sz:9pt,b:true,clr:rgb(v.plain.at(1)))
      put(x+14,29,218,[
        #set text(font:sans,size:14pt,weight:"bold",fill:rgb(v.plain.at(1)))
        Even the #highlight("rain") #highlight("whispers"), \
        “#highlight(phrase.word).”
      ])
    }
  ])
  #smallcap([*One input, two outputs.* The model assigns colors to “rain”, “whispers” and “Take care”. Other words use the default text color. Figure 1 shows the architecture. Figure 2 shows how the model selects and weights these terms.])
]
