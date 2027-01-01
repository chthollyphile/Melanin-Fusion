#import "figures.typ": ex, ink, quiet, blue, light, teal, mint, clay, sand, pale, sans, txt, put, lab, boxat, pathline, fmt
// Figures 3 and 4 share a coordinate system in points. Widths and counts come from the exported tensors.
#let data = json("architecture.json")
#let totals = data.counts
#let hair = rgb("#bdcbd0")
#let plum = rgb("#5a4687")
#let num(n) = {
  let s=str(n)
  if s.len() > 3 { s.slice(0,-3)+","+s.slice(-3) } else { s }
}
#let ruleat(y, x:0, end:490, c:hair, t:.55pt)=pathline(x,y,end,y,clr:c,th:t)
#let stem(x,y,z,c:quiet,t:.85pt)=pathline(x,y,x,z,clr:c,th:t)
#let arrow(x,y,z,c:quiet)={
  stem(x,y,z - 2,c:c)
  place(top+left,dx:(x - 2.6)*1pt,dy:(z - 4.6)*1pt,polygon(fill:c,stroke:none,(0pt,0pt),(5.2pt,0pt),(2.6pt,4.6pt)))
}
#let junction(x,y,c:quiet)=boxat(x - 1.65,y - 1.65,3.3,3.3,c,rad:1.65pt)
#let flag(x,y,w,t,c)={
  boxat(x,y+1,6,6,c,rad:1pt)
  lab(x+10,y,w - 10,t,clr:quiet,sz:9.2pt)
}
#let panel(x,y,w,id,name)={
  lab(x,y,w,[#text(fill:teal)[#id]#h(6pt)#name],sz:11pt,b:true)
}
#let caption(x,y,w,body,size:10.45pt)=put(x,y,w,[
  #set par(leading:3.4pt,justify:false)
  #text(size:size,fill:ink,hyphenate:false,body)
])
#let titlebar(id,model,name)={
  lab(0,1,240,[FIGURE #id   /   INTERNAL ARCHITECTURE],sz:9.4pt,b:true,clr:teal)
  lab(260,1,230,model,sz:9.6pt,b:true,clr:teal,al:right)
  put(0,20,490,text(size:18pt,weight:"bold",fill:ink,name))
  ruleat(44,c:ink,t:.8pt)
}
#let node(x,y,w,title,sub,c:blue,bg:light,h:34)={
  boxat(x,y,w,h,bg,rad:2.4pt,edge:.55pt+c.lighten(47%))
  lab(x+2,y+6,w - 4,title,b:true,sz:10.3pt,al:center,clr:c)
  lab(x+2,y+20,w - 4,sub,sz:9.35pt,al:center,clr:ink)
}
#let cell(x,y,w,s,c:ink,b:false,align:left,sz:9.55pt)=lab(x,y,w,s,sz:sz,clr:c,b:b,al:align)
#let row(y,name,entry,c:ink,init:none)={
  cell(4,y,136,name,c:c,b:c!=ink)
  cell(144,y,143,entry.widths.map(str).join(" → "))
  cell(272,y,148,if init==none {entry.params.map(num).join(" + ")} else {init},align:right)
  cell(423,y,62,num(entry.count),align:right,b:true)
}
#let head(y,detail:[Parameters by layer])={
  ruleat(y,c:ink,t:.7pt)
  for (x,w,t,a) in ((4,136,[Module],left),(144,139,[Layer widths],left),(283,137,detail,right),(423,62,[Total],right)){
    cell(x,y+6,w,t,align:a,c:quiet,b:true,sz:9.25pt)
  }
  ruleat(y+19)
}
#let note(y,label,body)=caption(0,y,490,[#text(fill:teal,weight:"bold",label) #body],size:10.2pt)
// Both matrices use the same linear scale. Reorder both axes together for reading in lyric order.
#let labels = ("Even","the","the rain","rain","whispers","Take","Take care","care")
#let idx(t)=data.terms.position(w=>w==t)
#let heat(v)=color.mix((rgb("#eef4f5"),(1 - v)*100%),(rgb("#075465"),v*100%),space:color.rgb)
#let heatmap(x,y,n)={
  let mat=data.maps.at(n)
  let step=11.55
  let id=labels.position(w=>w=="Take care")
  lab(x - 5,y - 31,104,if n==0 {[Global]}else{[Distance-biased]},sz:10.5pt,b:true,al:center)
  for (i,s) in labels.enumerate(){
    let off=i*step
    cell(x+off,y - 13,step,str(i+1),align:center,c:quiet,sz:8.4pt)
    cell(x - 12,y+off+2,9,str(i+1),align:center,c:if i==id {clay}else{quiet},b:i==id,sz:8.4pt)
    for (j,t) in labels.enumerate(){
      let val=mat.at(idx(s)).at(idx(t))
      boxat(x+j*step,y+off,step - .7,step - .7,heat(val),rad:0pt)
    }
  }
  boxat(x - .8,y+id*step - .7,8*step+.9,step+.7,none,edge:1pt+clay,rad:.4pt)
}
#let malvi-figure()=align(center,block(width:490pt,height:717pt)[
  #titlebar(3,[Malvi-Nano-6],[How words and phrases compete for a highlight])
  #panel(0,56,240,[a],[Candidate scoring])
  #panel(259,56,231,[b],[Attention on the lyric in Figure 2])
  #stem(245,56,395,c:hair,t:.5pt)
  #node(0,80,111,[Lexical ranker],[Up to 40 terms])
  #node(120,80,111,[Span proposals],[Up to 12 more])
  #for x in (55.5,175.5){stem(x,114,121)}
  #ruleat(121,x:55.5,end:175.5,c:quiet,t:.85pt)
  #arrow(115.5,121,131)
  #node(0,131,231,[368 inputs per candidate],[176 features + 12 × 16 semantic values],c:quiet,bg:pale)
  #arrow(115.5,165,178)
  #node(0,178,231,[64-unit stem with SiLU],[Project to queries, keys and values],c:teal,bg:mint)
  #stem(115.5,212,219)
  #ruleat(219,x:52,end:161,c:quiet,t:.85pt)
  #for x in (52,161){arrow(x,219,227)}
  #node(0,227,104,[Global head],[8 values],c:teal,bg:mint)
  #node(109,227,104,[Biased head],[8 values],c:teal,bg:mint)
  #stem(224,212,269,c:teal)
  #for x in (52,161){stem(x,261,269)}
  #ruleat(269,x:52,end:224,c:quiet,t:.85pt)
  #junction(115.5,269)
  #arrow(115.5,269,279)
  #node(0,279,231,[Residual scorer  ·  80 → 24 → 1],[64 stem values + two 8-value heads],c:teal,bg:mint)
  #arrow(115.5,313,326)
  #boxat(0,326,231,22,ink,rad:2pt)
  #lab(0,332,231,[Add to initial logit and rerank],sz:10.2pt,b:true,clr:white,al:center)
  #arrow(115.5,348,361)
  #node(0,361,231,[Resolve overlaps, then color],[Up to 16 terms  ·  two colors per term])
  #heatmap(272,115,0)
  #heatmap(394,115,1)
  #for i in range(100){boxat(302+i*1.46,221,1.51,5,heat(i/99),rad:0pt)}
  #cell(266,220,29,[0],align:right,c:quiet,sz:8.5pt)
  #cell(454,220,33,[1.0],c:quiet,sz:8.5pt)
  #for (i,t) in labels.enumerate(){
    let x=262+115*calc.floor(i/4)
    let y=240+14*calc.rem(i,4)
    let high=t=="Take care"
    cell(x,y,12,str(i+1),c:if high {clay}else{teal},b:true)
    cell(x+17,y,90,t,c:if high {clay}else{ink},b:high)
  }
  #ruleat(300,x:259)
  #caption(259,310,231,[Rows are queries and columns are keys. Each row sums to one. The outlined query, *Take care*, gives itself #fmt(100*data.maps.at(0).at(idx("Take care")).at(idx("Take care")),k:1)% of its attention in the global head and #fmt(100*data.maps.at(1).at(idx("Take care")).at(idx("Take care")),k:1)% in the distance-biased head. Both heads see all eight keys. These weights precede the separate pooling step in Figure 2.])
  #flag(259,386,117,[Frozen for this fit],blue)
  #flag(376,386,114,[Trained here],teal)
  #panel(0,414,490,[c],[Dense layers in the standalone model])
  #head(435)
  #{
    let m=data.nano
    for (i,(label,key)) in (("Lexical encoder","encoder"),("Initial ranker","initial"),("Span proposal","proposal"),("Context stem","stem"),("Joint Q, K, V projection","qkv"),("Residual scorer","residual"),("Base color","base"),("Light and dark offsets","color"),("Optional cue encoder","cue"),("Optional cue scorer","modifier")).enumerate(){
      let y=460+15*i
      if i==3 {boxat(0,y - 4,490,45,mint,rad:0pt)}
      row(y,label,m.at(key),c:if i>=3 and i<=5 {teal} else {blue})
    }
  }
  #ruleat(607,c:ink,t:.7pt)
  #cell(4,614,402,[All deployed dense layers, including the optional cue model],b:true)
  #cell(414,614,71,num(totals.nanoDense),align:right,b:true)
  #note(638,[Training.],[The reranker learns #num(totals.nanoRank) dense parameters on fixed candidates. A bias-free 384 → 16 projection adds 6,144 during training (#num(totals.nanoRank + 6144) in all). Its outputs become a 4-bit lookup table at export. Fusion-5 freezes this entire selection path.])
  #note(681,[Counting.],[Widths run from input to output. Counts include biases and exclude lookup tables, normalization statistics and scales. Hashed character 1-, 2- and 3-grams provide the encoder’s three 16-value inputs.])
])
#let bar(x,y,w,values,fills)={
  let base=x
  for (i,v) in values.enumerate(){
    let length=w*v/values.sum()
    boxat(base,y,length - .75,7,fills.at(i),rad:0pt)
    base+=length
  }
}
#let fusion-figure()=align(center,block(width:490pt,height:717pt)[
  #titlebar(4,[Melanin-Fusion-5],[How phrase evidence reaches both song heads])
  #panel(0,56,166,[a],[Whole song])
  #panel(170,56,315,[b],[Shared computation per selected term])
  #boxat(0,79,153,217,light,edge:.55pt+blue.lighten(47%),rad:2.4pt)
  #cell(8,88,138,[Frozen song encoder],c:blue,b:true,sz:10.35pt)
  #cell(8,107,138,[Word types  136 → 64])
  #cell(8,122,138,[Mean, SD + 4 pools → 384])
  #cell(8,137,138,[Palette state  384 → 96])
  #ruleat(155,x:8,end:145,c:blue.lighten(55%))
  #cell(8,165,138,[Semantic gate  24 → 1],c:blue,b:true)
  #cell(8,180,138,[Mix two 64-d summaries.],sz:9.2pt)
  #cell(8,203,138,[Palette  ·  172],c:blue,b:true)
  #bar(8,217,137,(96,64,12),(blue,plum,clay))
  #cell(8,231,138,[96 state + 64 mix + 12 stats],sz:9pt)
  #cell(8,250,138,[Naming  ·  608],c:blue,b:true)
  #bar(8,264,137,(96,384,64,64),(blue,rgb("#6698ba"),plum,plum))
  #cell(8,278,138,[96 + 384 + 64 + 64],sz:9pt)
  #node(170,79,320,[Frozen Nano-6 shortlist  ·  up to 16 terms],[192 values per term, including state and local semantics])
  #for x in (247,413){arrow(x,113,126)}
  #node(170,126,154,[Context  ·  80 → 24],[Copy the Nano-6 layer],c:teal,bg:mint)
  #node(336,126,154,[Semantics  ·  32 → 24],[Initialize at zero],c:teal,bg:mint)
  #for x in (247,413){stem(x,160,170)}
  #ruleat(170,x:247,end:413,c:quiet,t:.85pt)
  #arrow(330,170,180)
  #boxat(170,180,320,22,teal,rad:2pt)
  #lab(170,186,320,[Add and apply SiLU  ·  24 shared units],sz:10.5pt,clr:white,b:true,al:center)
  #for x in (220,330,440){arrow(x,202,217)}
  #node(170,217,100,[Relevance],[Prior + span + rank],c:teal,bg:mint)
  #node(280,217,100,[Pool gate],[Bounded weight],c:teal,bg:mint)
  #node(390,217,100,[Color offsets],[24 → 6],c:teal,bg:mint)
  #for x in (220,330){stem(x,251,258)}
  #ruleat(258,x:220,end:330,c:quiet,t:.85pt)
  #arrow(275,258,266)
  #boxat(170,266,210,30,pale,edge:.6pt+hair,rad:2pt)
  #lab(170,271,210,[Normalize across terms],sz:10.1pt,b:true,al:center)
  #lab(170,284,210,[Weighted summary  ·  156],sz:9.35pt,al:center)
  #for x in (76.5,275){arrow(x,296,308)}
  #boxat(0,308,380,22,ink,rad:2pt)
  #lab(0,314,380,[Append the 156 values to each song input],sz:10.2pt,b:true,clr:white,al:center)
  #for x in (92,288){arrow(x,330,343)}
  #arrow(440,251,266)
  #boxat(390,266,100,30,pale,edge:.6pt+hair,rad:2pt)
  #lab(390,271,100,[Add to base],sz:10.1pt,b:true,al:center)
  #lab(390,284,100,[word colors],sz:9.35pt,al:center)
  #arrow(440,296,343)
  #node(0,343,184,[Palette  ·  328 → 24],[Eight three-channel colors],c:teal,bg:mint)
  #node(196,343,184,[Naming  ·  764 → 64],[Score #num(data.pairs) pairs with word cues],c:teal,bg:mint)
  #node(390,343,100,[Highlights],[Relevance ≥ 0.25],c:quiet,bg:pale)
  #flag(0,389,164,[Frozen in Fusion-5],blue)
  #flag(170,389,169,[Jointly optimized],teal)
  #flag(348,389,142,[Fixed computation],quiet)
  #panel(0,416,490,[c],[Parameters updated by the four training objectives])
  #head(436,detail:[Initialization])
  #{
    let m=data.joint
    let init=("Nano-6 hidden layer","Zeros","Nano-6 output layer","Zeros","Zeros","Zeros","Two palette fits","Ridge regression")
    for (i,(label,key)) in (("Context projection","context"),("Semantic adapter","adapt"),("Relevance","rank"),("Span correction","span"),("Pool gate","pool"),("Color offsets","tint"),("Palette readout","palette"),("Name embedding","name")).enumerate(){
      let y=461+15*i
      if i==6 {boxat(0,y - 4,490,30,mint,rad:0pt)}
      row(y,label,m.at(key),c:if i>=6 {teal} else {ink},init:init.at(i))
    }
  }
  #ruleat(587,c:ink,t:.7pt)
  #cell(4,594,403,[Joint fit  ·  #num(totals.shared) in the term block and #num(totals.joint - totals.shared) in the song heads],b:true)
  #cell(410,594,75,num(totals.joint),align:right,b:true)
  #note(618,[Gradient flow.],[The original ranker selects the terms and stays frozen. A copy of its 80 → 24 → 1 scorer learns from palette, naming, keyword and word-color losses. Only the adapter, span and pool layers omit biases. The palette head starts from a blend of least-squares and covariance matching.])
  #note(665,[Dense layers.],[The SDK stores #num(totals.dense) weights and biases across Nano-6 (#num(totals.nanoDense)), the first-pass song path (#num(totals.prior)), its gate (#num(totals.gate)), three word correctors (#num(totals.corrections)) and the joint fit. This includes optional layers. The name head scores a fixed bank with keyword evidence and a separate reuse penalty.])
])
