#import "figures.typ": fmt, blue, teal, clay, ink, quiet, mint, light, pale, boxat, lab, pathline, smallcap
#import "evidence.typ": cap, hair, lineat
// Tables and plots read the same aggregate measurements used in the release checks.
#let raw(name) = json("../research/results/comparisons/" + name + ".json")
#let d4 = raw("d4-rank").results
#let eu = raw("legal-rank").results
#let pal=raw("palette")
#let cal=raw("calibrated").test
#let per(x)=fmt(x*100,k:2)
#let ci(r)=per(r.ci.first())+" to "+per(r.ci.last())
#let highlight(x)=text(weight:"bold",fill:teal,x)
#let ranking()={
 let row(k,name)={
    let r=d4.all.at(k)
    let v=(name,per(r.precision),per(r.recall),per(r.f1),per(r.p5),per(r.p10),per(r.phraseF1),per(d4.short.at(k).f1),per(d4.long.at(k).f1),per(eu.all.at(k).f1))
    if k in ("nano","restricted") {v.map(highlight)} else {v}
 }
 let group(x)=table.cell(colspan:10,align:left,fill:pale,text(size:8.8pt,weight:"bold",fill:quiet,x))
 table(columns:(1fr,auto,auto,auto,auto,auto,auto,auto,auto,auto),inset:(x:3.25pt,y:2.85pt),
  table.hline(stroke:.7pt),
  [*Method*],[*P*],[*R*],[*F1*],[*P\@5*],[*P\@10*],[*Phrase*],[*Short*],[*Long*],[*EU*],
  group([A    Method-specific candidates]),
  ..row("tf1","TF-IDF words"),..row("textrank1","TextRank-style words"),..row("rake","RAKE-style spans"),
  ..row("yake","YAKE!"),..row("nano","Malvi-Nano-6"),
  group([B    Input-only shortlist of up to 40 words and 24 spans]),
  ..row("tf","TF-IDF"),..row("graph","Graph rank"),..row("degree","Degree / frequency"),..row("bert","MiniLM cosine"),..row("mlp","Supervised MLP"),
  group([C    Identical support, intersecting B with Nano's ranked vocabulary]),
  ..row("tf_match","TF-IDF"),..row("graph_match","Graph rank"),..row("degree_match","Degree / frequency"),..row("bert_match","MiniLM cosine"),..row("mlp_match","Supervised MLP"),..row("restricted","Nano-6 restricted"),
  table.hline(stroke:.7pt))
}
#let language-table()={
    let lines=()
    for (lang,name) in (("en","English"),("fr","French"),("de","German"),("es","Spanish"),("it","Italian"),("el","Greek")){
       let a=eu.at(lang)
       lines+=(name,str(a.nano.reference),str(a.nano.hits),per(a.nano.f1),if a.nano.hits==0 {[–]}else{ci(a.nano)},per(a.bert.f1),per(a.degree.f1),per(a.yake.f1))
    }
    table(columns:(1fr,auto,auto,auto,auto,auto,auto,auto),inset:(x:5pt,y:3pt),table.hline(stroke:.7pt),
    [*Language*],[*Refs*],[*Hits*],[*Nano*],[*95% CI*],[*MiniLM*],[*Degree*],[*YAKE!*],table.hline(stroke:.4pt),
    ..lines,table.hline(stroke:.35pt),[*All*],[524],[56],highlight(per(eu.all.nano.f1)),ci(eu.all.nano),per(eu.all.bert.f1),per(eu.all.degree.f1),per(eu.all.yake.f1),table.hline(stroke:.7pt))
}
#let script-plot()=[
 #cap(7,[NANO-6 KEYWORD F1 BY SCRIPT PROFILE   /   D4 TEST])
 #align(center,block(width:490pt,height:160pt)[
  #let x(p)=108+295*(p - .3)/.5
  #for v in range(3,9){
    let u=x(v/10)
    pathline(u,3,u,134,clr:hair,th:.55pt)
    lab(u - 14,141,28,str(v*10)+"%",sz:8.5pt,clr:quiet,al:center)
  }
  #for (j,(k,n)) in (("zh","Han"),("en","Latin"),("ja","Kana-rich"),("mixed","Mixed"),("other","Other"),("ko","Hangul")).enumerate(){
    let r=d4.at(k).nano
    let y=13+22*j
    let c=if r.documents < 10 {clay}else{teal}
    lab(0,y - 5,77,n,sz:9.6pt,b:true)
    lab(65,y - 5,32,str(r.documents),sz:9.4pt,clr:quiet,al:right)
    pathline(x(r.ci.first()),y,x(r.ci.last()),y,clr:c,th:1.65pt)
    for a in r.ci {pathline(x(a),y - 3,x(a),y+3,clr:c,th:.95pt)}
    boxat(x(r.f1) - 3.5,y - 3.5,7,7,c,rad:4pt)
    lab(410,y - 5,80,per(r.f1)+"%",al:right,clr:c,b:true,sz:9.5pt)
  }
 ])
 #smallcap([*The numbers beside the labels count songs.* Bars show 95% intervals from 2,000 song resamples. Orange marks groups with fewer than ten songs. A script profile does not establish the language of a song.])
]
#let words-table()={
 let lines=()
 for (k,n) in (("mean","Global mean"),("lookup","Term lookup"),("char","Character ridge"),("minilm","MiniLM ridge"),("nano","Malvi-Nano-6")){
    let d=raw("word").methods.at(k)
    let v=(n,fmt(d.error),fmt(d.known),fmt(d.unseen),per(d.within10),per(d.readable),fmt(d.safeError),per(d.mlpJoint))
    lines+=if k=="nano" {v.map(highlight)}else{v}
 }
 table(columns:(1fr,auto,auto,auto,auto,auto,auto,auto),inset:(x:5.2pt,y:3.3pt),table.hline(stroke:.7pt),
 [*Estimator*],[*Error*],[*Seen*],[*Unseen*],[*Within 10*],[*Pass*],[*Adjusted*],[*Joint*],table.hline(stroke:.35pt),..lines,table.hline(stroke:.7pt))
}
#let palette-table()={
 let lines=()
 for (k,n) in (("mean","Training mean"),("random","Random training theme"),("char","Character TF-IDF ridge"),("nearest","MiniLM nearest song"),("minilm","MiniLM ridge"),("dense","MiniLM MLP"),("adjust","MiniLM ridge, rescaled"),("fusion","Melanin-Fusion-5")){
    let d=if k=="adjust"{cal}else{pal.at(k)}
    let names=d.at("naming",default:none)
    let v=(n,fmt(d.error,k:4),fmt(d.gain,k:4),per(d.near2),fmt(d.spread),if names==none {[–]}else{per(names.f1)},if names==none {[–]}else{str(names.unique)})
    lines+=if k=="fusion"{v.map(highlight)}else{v}
 }
 table(columns:(1fr,auto,auto,auto,auto,auto,auto),inset:(x:5.6pt,y:3.35pt),table.hline(stroke:.7pt),
 [*Model*],[*Error*],[*Gain*],[*Dup. %*],[*Spread*],[*Name F1*],[*Unique*],table.hline(stroke:.35pt),..lines,table.hline(stroke:.7pt))
}
#let frontier()=[
 #cap(10,[PAIRING GAIN AND NEAR DUPLICATION])
 #align(center,block(width:490pt,height:133pt)[
  #let series=((pal.fusion,"Fusion-5",teal),(cal,"MiniLM ridge, scaled",blue),(pal.dense,"MiniLM MLP",blue),(pal.minilm,"MiniLM ridge",blue),(pal.nearest,"MiniLM retrieval",blue),(pal.char,"Character ridge",quiet))
  #for (x,t) in ((135,"PAIRING GAIN   ↑"),(320,"DUPLICATE RATE   ↓")) {lab(x,1,164,t,sz:8.7pt,b:true,clr:quiet)}
  #for (i,(d,n,c)) in series.enumerate(){
     let y=20+i*18
     lab(0,y,125,n,sz:9.5pt,clr:c,b:i==0)
     boxat(135,y+1,125,7,pale,rad:0pt)
     boxat(135,y+1,125*d.gain/2,7,c,rad:0pt)
     lab(261,y,41,fmt(d.gain,k:2),sz:9.3pt,al:right)
     boxat(320,y+1,121,7,pale,rad:0pt)
     boxat(320,y+1,121*d.near2,7,if i==0{teal}else{clay},rad:0pt)
     lab(442,y,48,fmt(100*d.near2,k:1)+"%",sz:9.3pt,al:right)
  }
  #lineat(130)
 ])
 #smallcap([*A calibration check.* Rescaling the ridge predictions closes much of the pairing gap, yet three in four predictions still have a close neighbor. The horizontal scales run from 0 to 2 for gain and 0 to 100% for duplicates.])
]
#let speed-table()={
 let lines=()
 for (k,n,r) in (("tf","TF-IDF shortlist","Python"),("mlp","Supervised MLP","Python"),("cosine","MiniLM cosine","Python"),("nano","Malvi-Nano-6","Node"),("ridge","MiniLM ridge","Python"),("nearest","MiniLM retrieval","Python"),("fusion","Melanin-Fusion-5","Node")){
    let d=raw("cpu").methods.at(k)
    let v=(n,r,fmt(d.bytes/1e6),fmt(d.cold,k:1),fmt(d.p50,k:2),fmt(d.p95,k:2),fmt(d.rss/1e6,k:1))
    lines+=if r=="Node"{v.map(highlight)}else{v}
 }
 table(columns:(1fr,auto,auto,auto,auto,auto,auto),inset:(x:6.4pt,y:3.6pt),table.hline(stroke:.7pt),
 [*Method*],[*Host*],[*MB*],[*Cold*],[*p50*],[*p95*],[*RSS*],table.hline(stroke:.35pt),..lines.slice(0,28),table.hline(stroke:.35pt),..lines.slice(28),table.hline(stroke:.7pt))
}
