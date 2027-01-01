#import "figures.typ": architecture, example, example-strip
#import "internals.typ": malvi-figure, fusion-figure
#set document(title: "Key Phrases Color the Whole Song", author: "chthollyphile", keywords: ("Melanin-Fusion-5","Malvi-Nano-6","multi-task learning","keyword extraction","palette prediction"))
#set page(paper:"a4", margin:(left:18mm,right:18mm,top:19mm,bottom:19mm), numbering:"1",
 header:context if counter(page).get().first() > 1 [
   #set text(size:8.3pt,fill:rgb("#424a50"))
   #smallcaps[Key Phrases Color the Whole Song] #h(1fr) #emph[Folia Technical Report]
   #v(-2pt)#line(length:100%,stroke:.4pt)
 ])
#set text(font:"Libertinus Serif",size:10.95pt,lang:"en",hyphenate:true)
#set par(justify:true,leading:.655em,spacing:.72em)
#set heading(numbering:"1.1")
#show heading.where(level:1): set text(size:13.1pt)
#show heading.where(level:2): set text(size:11.1pt)
#show heading: set block(above:1.02em,below:.56em)
#show link: set text(fill:rgb("#165055"))
#show math.equation.where(block:true): set block(above:.65em,below:.65em)
#set table(stroke:none,align:(x,y)=>if x==0 {left} else {right},inset:(x:4.2pt,y:3.4pt))
#let two(body)=columns(2,gutter:6.5mm,body)
#let tab(n,caption,body)=block(width:100%,breakable:false,above:10pt,below:10pt)[
  #set text(size:9.3pt)
  #set par(leading:.45em,spacing:.42em)
  *Table #n.* #caption
  #v(3pt)
  #body
]
#let rule=table.hline(stroke:.7pt)
#let mid=table.hline(stroke:.35pt)
#let bib(i,t)=block(above:8pt,below:8pt)[#set par(hanging-indent:1.5em,leading:.46em,justify:false);\[#i\] #t]
#let note(t)=text(size:9.2pt,t)
#align(center)[
 #text(size:25pt,weight:"bold")[Key Phrases Color the Whole Song]
 #v(7pt)
 #text(size:11.2pt)[#link("https://github.com/chthollyphile")[chthollyphile]]
 #v(1pt)
 #text(size:9.6pt)[Folia Project #h(7pt) $dot$ #h(7pt) Technical Report #h(7pt) $dot$ #h(7pt) January 2027]
]
#v(5pt)
#block(inset:(x:10mm))[
 #set text(size:10pt)
 #set par(leading:.53em)
 #align(center)[*Abstract*]
 A text-conditioned music player must select salient phrases, predict readable foreground colors, and assign a coherent palette and name to an entire song. We investigate whether the contextual features of a phrase ranker can improve the song-level outputs of a compact inference system. Malvi-Nano-6 reranks lexical candidates and proposed spans using global and distance-biased attention. Melanin-Fusion-5 jointly tunes a shared block on the selected states while keeping candidate search and upstream attention fixed. On 500 held-out songs, keyword F1 increases from 59.03% to 63.20% relative to Malvi-Nano-5. Against Melanin-Fusion-4, within-script palette pairing gain increases by 0.0872 scaled OKLab units (paired 95% interval 0.0519 to 0.1208). Distinct names increase from 633 to 798 per 1,000 outputs, largely because of a separate reuse penalty. We find no clear improvement in title accuracy or joint term-color F1. The complete binary SDK occupies 3.946 MB and has a median warm latency of 2.8 ms in a desktop Chromium worker.
]
#v(5pt)
#two[
= Introduction
A song can evoke a particular color through a single image, a repeated phrase, or a contrast between two passages. A theme generator must also produce a readable foreground, preserve some variation across songs, and assign related names to light and dark themes. These objectives need not agree. A model that predicts a small set of common palettes may attain a low mean error while conveying little information about which song was provided.

We study two coupled prediction problems. The first selects word types, locates their occurrences, and assigns foreground colors. The second predicts a pair of named palettes from the whole text. A simple integration places a stronger word ranker after an existing theme generator. Under that design, a better ranking cannot change a palette or a title that has already been computed.

We compare this direct substitution with a shared model that makes the final candidate states available to both song-level heads. The design keeps image processing separate. An optional set of representative cover colors can adjust a cached theme without repeating text inference.

#colbreak()
== Research questions
*RQ1.* At a fixed selection budget, does contextual reranking improve keyword extraction and joint word-color prediction?

*RQ2.* Does using the final shortlist during multi-task training improve the association between a song and its palette beyond replacing the word module alone?

*RQ3.* Which changes in naming, palette diversity and latency can be attributed to the shared block, and which depend on decoding or packaging choices?

= Related work
Keyword selection can be expressed as ranking textual units, as in TextRank \[1\]. Our unit of selection is a candidate word type with one or more source spans. We use contextual self-attention \[2\] and a distance-dependent bias related to relative position modeling \[3\]. A compact semantic table derives from offline MiniLM representations \[4\].

The shared block follows the multi-task learning principle of learning a representation under several supervision signals \[5\]. We test a gradient projection control motivated by Yu et al. \[6\]. Neither word extraction quality nor palette error alone measures user preference.
]
#example-strip()
#pagebreak()
#architecture()
#pagebreak()
#two[
= Models
== Candidate generation
The input is a sequence of text tokens with source positions. Malvi-Nano-6 (Figure 3) encodes words and known phrases of up to four tokens. It preserves phrase boundaries and punctuation gaps. A second proposal mechanism considers additional contiguous sequences of Han characters and kana. The first 40 ranked candidates and up to 12 extra proposals enter a contextual reranker. Entries outside this window retain their relative ordering with scores adjusted at the boundary.

Each candidate has lexical, structural and position features. The released configuration uses 176 base channels and twelve semantic channels of dimension 16. These encode the term, three character positions and up to four neighbors on either side. A boundary can suppress a neighbor. A 4-bit table provides these features without a language model at inference.

== Contextual phrase ranking
A 64-dimensional stem is followed by two attention heads of width eight. For query $i$, key $j$, and head $a$, the attention scores are
$ s_(i j)^a = (q_i^a dot k_j^a)/sqrt(8) + b_a(d_(i j)), $
where $d_(i j)$ is the distance between first token positions. One head has zero bias. The other subtracts $1.6 ln(1+d_(i j)/4)$, favoring nearby terms. Attention weights are obtained by a row-wise softmax. Concatenating both weighted value sums with the stem gives the 80-dimensional vector $u_i$.

A residual scorer adds a correction to the initial logit. In descending score order, a term is retained if at least one occurrence does not overlap positions already assigned. Further occurrences are kept where possible. Offsets are half-open UTF-16 intervals. The standalone release uses a threshold of 0.15. Fusion-5 keeps up to 16 terms for pooling before applying its own display threshold.

== Word color
The base predictor estimates separate light and dark foreground colors. Repeated annotations from D4 and D1 provide compact corrections for 29,637 terms. The default assigns one stable color to a type in each theme.
#colbreak()
A separate optional branch can adjust individual occurrences using local modifiers. A second optional transformation separates neighboring output colors within a limited displacement in OKLab \[7\]. Neither option is required by the default extraction benchmark.

== Shared contextual block
Melanin-Fusion-5 (Figure 4) retains its first-pass song features. For each shortlisted candidate it also constructs a 192-dimensional record. This record contains $u_i$, a 64-dimensional lexical vector, a 32-dimensional summary $e_i$ of the term and its neighbors, six preliminary color coordinates and ten scalar features. The scalar features include rank, span width, proposal origin, frequency, position and validity indicators.

We initialize the shared branch from the last two Nano 6 scoring layers. A new projection incorporates $e_i$. For a valid contextual candidate, the hidden state and logit are
$ h_i &= "SiLU"(W u_i + U e_i + b), \ r_i &= r_i^0 + v^T h_i + a^T g_i + c, $
where $g_i$ contains eight span and score features. Here $r_i^0$ denotes the initial logit supplied to the residual scorer. The hidden dimension is 24. A separate linear layer maps $h_i$ to six color corrections, three per theme.

We weight each valid candidate using both predicted relevance and a bounded attention term. With $sigma$ denoting the logistic function,
$ w_i &= sigma(r_i) exp("clip"(p^T h_i, -1.5, 1.5)), \ alpha_i &= w_i / (sum_j w_j) . $
The gate can amplify or attenuate a relevant term. The pooled representation concatenates weighted summaries of the lexical and semantic vectors (96), hidden states (24), attention outputs (16), two color moments (12) and span features (8). This gives 156 additional features. Appending these to the existing song representations gives 328 inputs to the palette head and 764 to the name head.

The final discrete shortlist is fixed for training. Gradients flow through the new shared branch and its readouts. They do not update the upstream attention layers, change tokenization or regenerate candidate spans.
]
#pagebreak()
#example()
#pagebreak()
#malvi-figure()
#pagebreak()
#fusion-figure()
#pagebreak()
#two[
= Experimental design
== Data and partitions
We use the D4 snapshot 17328. Records were partitioned by song group. Checks included identifiers, provider and media identifier pairs, and lyric digests. The original reference for each song defines the primary target.

#tab(1,[Dataset partitions. D1 counts term lists. D4 counts complete songs.],table(columns:(1fr,auto,auto,auto),rule,[*Set*],[*Train*],[*Validation*],[*Test*],mid,[D4],[9,946],[500],[500],[D1],[22,515],[773],[753],rule))

Training statistics exclude each song's own document and positive-term contributions. The pretrained models had access to the training split and were not retrained separately for every fold. D1 contributes positive terms and color supervision without labeling every absent term negative.

For Nano 6, 1,806 training songs supplied 3,988 additional references. Their influence was constrained by reliability and total weight per song. The Fusion loss used the primary reference. No held-out cover image was used for training. A reserved Gold set and private user themes were excluded.

== Training and selection
Nano 6 uses pointwise classification and a weighted pairwise loss. We ran AdamW with cosine decay at three seeds and evaluated moving averages of the weights. Nine shortlisted configurations were evaluated in the exported runtime. The selection score assigned weights of 0.55, 0.10, 0.15, 0.15 and 0.05 to whole-song F1, long-song F1, whole-song precision at five, excerpt F1 and excerpt precision at five. The selected configuration was #raw("versewide-431"), epoch 25.

The Fusion training set yielded 159,085 aligned candidate records, including 15,742 multi-token spans. Training combines a palette loss, naming loss, keyword classification loss and color loss with parameter anchoring:
$ cal(L) &= cal(L)_P + 1.7 cal(L)_N + 1.1 cal(L)_K \ &quad + 0.4 cal(L)_C + 1.8 cal(L)_A . $
The palette loss includes reference error, a mismatched-pair margin, a local repulsion term and a deviation penalty relative to the first pass.
#colbreak()
The naming objective uses a smooth absolute loss and a cosine penalty of weight 0.45. Targets mix a distilled 64-dimensional representation with a direction derived from reference title characters. The keyword loss is binary cross-entropy. Word-color regression supervises matched terms only. Anchoring measures mean squared displacement from the initial shared parameters.

We trained nine settings at seeds 431, 712 and 907 using Adam \[8\], cosine decay and 240 steps of 256 songs. Initial learning rates for the shared, palette and title parameters were 0.0012, 0.004 and 0.00022. We averaged parameters across seeds and across two validation-selected settings with title-character fractions of 0.24 and 0.32. Only one network is evaluated at runtime.

== Paired naming
We score 8,263 observed light and dark name pairs using the predicted semantic vector, literal character and bigram matches, and keyword evidence. To discourage concentrated outputs, we estimate name frequencies across the top three training predictions with weights 1, 0.45 and 0.2. For pair $(l,d)$, the deployed score subtracts
$ 0.8 sum_(s in {l,d}) ln(1 + n_s/12), $
where $n_s$ is the weighted count for name $s$. The adjustment is folded into the pair bias before export. It requires no history of a user's songs.

== Baselines
The standalone comparison uses Nano 5 and Nano 6 at the same 0.15 threshold and 16-term budget. Fusion-4 uses the earlier #raw("around-431") ranker at 0.30. The direct swap uses the released Nano 6 at a validation-selected threshold of 0.25 while retaining the earlier song heads. Fusion-5 also uses 0.25. The direct swap preserves all eight palette entries and both names on all 1,000 validation and test songs.

Thresholds and calibration settings were selected on validation data. We froze the deployment configuration before scoring the test split. The test set has been examined in earlier generations of this research.

The choice of the word head maximized joint F1 plus 0.6 times keyword F1 minus 0.008 times mean matched color error. We tested four thresholds and four score blends at three tint strengths.
]
#pagebreak()
#two[
= Evaluation
== Metrics
We aggregate the numbers of selected types, references and matches over songs before computing F1. A joint match also requires that the mean distance between the two predicted word colors and the corresponding references be at most 10. We report Euclidean distances in OKLab multiplied by 100. Paired-name F1 compares sets of characters pooled over the two titles of each song.

For palette $P_i$ and reference $Y_j$, define
$ D(i,j) = 100/8 sum_(k=1)^8 norm(P_(i k)-Y_(j k))_2 . $
The eight entries are backgrounds and three foreground roles for light and dark themes. Our primary measure of song specificity is
$ G = 1/(n B) sum_(b=1)^B sum_(i=1)^n
 (D(i,pi_b(i)) - D(i,i)), $
where $B=2000$ and each permutation preserves the dominant script group. Larger $G$ indicates greater sensitivity to correct pairing. The near-duplicate rate is the fraction of songs with at least one other predicted palette at a mean scaled distance below 2.

For differences, we resample songs in pairs across systems 4,000 times, preserving the numerator and denominator of each micro-average. We report percentile intervals from 2.5% to 97.5%. Intervals condition on the trained models and the fixed permutations. We do not adjust for multiple comparisons.

== Standalone extraction
#tab(2,[Standalone results on D4. All entries are percentages. A long song has at least 400 tokens.],table(columns:(1fr,auto,auto),rule,[*Metric*],[*Nano 5*],[*Nano 6*],mid,
[Keyword F1],[59.03],[63.20],
[Precision at five],[79.08],[83.08],
[Long-song F1 ($n=101$)],[51.33],[55.81],
[40-token excerpt F1],[54.78],[58.68],
[Joint F1, no background],[38.73],[41.27],
[Joint F1, fixed background],[34.73],[36.98],rule))

Nano 6 matched 5,182 of 8,449 reference terms, compared with 4,839 for Nano 5. It returned 7,950 terms, five more than Nano 5. The increase in keyword F1 was 4.17 percentage points (95% interval 3.53 to 4.79).
#colbreak()
Removing phrase selection reduced Nano 6 F1 to 60.36%. Given the same 8,449 D4 reference terms, mean word-color error fell from 9.762 to 9.675. On 2,048 synthetic modifier-swap pairs, both changes exceeded the required signed projection threshold in 99.27% of cases, up from 88.23%. These tests measure a controlled response to modifiers. They do not establish the desirability of changing colors in natural lyrics.

== Whole-song results
#tab(3,[No-cover test results on 500 songs. A denotes the original Fusion-4, B the direct swap, and C Fusion-5. F1 and duplicate rates are percentages.],table(columns:(1fr,auto,auto,auto),rule,[*Metric*],[*A*],[*B*],[*C*],mid,
[Palette error],[5.0884],[5.0884],[5.0690],
[Pairing gain],[1.7738],[1.7738],[1.8610],
[Near duplicates],[11.2],[11.2],[10.4],
[Name F1],[32.98],[32.98],[33.38],
[Unique names],[633],[633],[798],
[Top name count],[27],[27],[11],
[Keyword F1],[63.12],[63.21],[63.25],
[Joint F1],[37.99],[37.85],[37.86],rule))

Fusion-5 improved pairing gain over A by 0.0872 (95% interval 0.0519 to 0.1208). Mean palette error decreased by 0.0194 (−0.0536 to 0.0165). Error declined on 264 songs. On the long-song subset it increased by 0.0503 (−0.0283 to 0.1256). The evidence for better pairing is stronger than for lower absolute error.

The number of distinct names increased by 165 out of 1,000 outputs. The ten most frequent names accounted for 60 outputs, down from 132. Character F1 increased by 0.40 percentage points (−0.71 to 1.53). Both names were unchanged on 180 songs.

Fusion-5 matched 5,169 reference terms. Its joint F1 changed by −0.13 percentage points relative to A (−0.53 to 0.27). Mean color error on the 4,854 shared matches changed from 9.7640 to 9.7595. The standalone and theme-level joint scores have different background and legibility constraints and are not directly comparable.
]
#pagebreak()
#two[
= Mechanism analysis
== Interventions after training
We tested the frozen model by substituting a randomly permuted set of contextual candidates while retaining first-pass song features. Separate tests used uniform pooling, restored the initial shared parameters, or suppressed multi-token phrases during pooling. We held the final palette readout fixed.

#tab(4,[Interventions on the same fitted model. Dup. is the percentage of near duplicates.],table(columns:(1fr,auto,auto,auto),rule,[*Condition*],[*Error*],[*Gain*],[*Dup.*],mid,
[Permuted],[5.3593],[1.2670],[10.6],
[Uniform weights],[5.0507],[1.8202],[12.8],
[Initial block],[5.0666],[1.8226],[13.2],
[No spans in pool],[5.0972],[1.8551],[12.4],
[Complete],[5.0690],[1.8610],[10.4],rule))

The permutation strongly reduces gain. This intervention disrupts the joint distribution of the inputs, so its effect cannot be interpreted as an additive contribution of the ranker. Uniform pooling reduced error but increased duplication. The span intervention changed the pooling mask without repeating candidate selection.

== Gradient interaction
We separately trained four controls, holding the palette mixing factor at 1.04 for comparison. The stop-gradient condition retained its initialized naming regression. The projection control removed the component of the auxiliary gradient opposing the palette gradient in the shared block. It detected 492 conflicts in 720 updates over three seeds.

#tab(5,[Retrained controls at a common mixing factor. The release uses a separately calibrated factor of 1.08.],table(columns:(1fr,auto,auto),rule,[*Training*],[*Error*],[*Gain*],mid,
[Shared block frozen],[5.0246],[1.8068],
[Joint],[5.0030],[1.8282],
[No name gradient],[5.0030],[1.8285],
[Gradient projection],[5.0027],[1.8288],rule))

Conflict frequency alone was a poor guide to the final score. The difference between joint training and projection was 0.0006 in pairing gain. The release retains joint training without gradient projection. An alternative with a smaller absolute error of 4.9504 achieved that value with a 27.4% near-duplicate rate. Calibration therefore considered both separation and agreement with the reference.
#colbreak()
== Name reuse
Removing the reuse penalty raised name F1 to 34.28%, but reduced distinct names to 592 and increased the most frequent name count to 31. Applying the new scoring rule to the old semantic embedding still yielded 804 distinct names. The diversity change is therefore attributable mainly to calibration. It is not evidence of a similarly large increase in semantic accuracy.

= Cover guidance and deployment
== Optional color conditioning
An independent routine clusters a downsampled $50 times 50$ cover and retains up to five colors. A chroma and lightness filter selects an eligible hue. We interpolate background coordinates toward separate light and dark targets and shift foreground chromaticity by smaller role-specific amounts. The nominal strength is 0.75, attenuated by chroma and rank. Neutral or missing covers preserve the text-only result.

Of 500 test songs, 390 had stored swatches and 323 received guidance. Across all songs, pairing gain rose from 1.6957 to 1.7773 (difference 0.0816, interval 0.0486 to 0.1122). The near-duplicate rate fell from 8.6% to 5.0%. Among the 323 active cases, mean background distance to the target rose from 1.8136 to 1.8241. We do not infer a gain in perceived harmony from these distances.

== Inference cost
#tab(6,[Warm latency in ms, median / 95th percentile. Size in decimal MB. The standalone ranker performs a smaller task than A, B and C in Table 3.],table(columns:(1fr,auto,auto,auto),rule,[*System*],[*MB*],[*Node*],[*Worker*],mid,
[Nano 6],[2.494],[1.31 / 2.54],[1.4 / 2.6],
[A],[3.883],[4.16 / 7.52],[3.6 / 6.4],
[B],[3.904],[3.97 / 7.03],[3.0 / 5.2],
[C],[3.946],[3.97 / 7.12],[2.8 / 4.8],rule))

We used Windows, a Ryzen 7 9700X, Node 25.9.0 and Chromium 153. Each theme system received 40 warm-up inputs, followed by three passes over 500 songs. Node calls were interleaved. Chromium used isolated module workers. Measurements exclude image decoding, swatch extraction and interface rendering.
]
#pagebreak()
#two[
= Discussion
The direct swap improves keyword coverage slightly but cannot alter either song-level output. The shared block changes this relationship. It exposes final candidate states to both heads, and the intervention results show that these states influence palette pairing. The change in mean absolute error is small. A model can become more discriminative without becoming more faithful to a single reference palette.

The complete binary SDK fits in 3,945,815 bytes. Its first Node call, including module import, took 88.5 ms in a separate cold-start test. The median process resident-memory increase after 32 songs and garbage collection was 66.1 MB. Warm Node latency varied across runs, with a median of 3.284 ms on a repeat measurement. Applying swatches to a cached text representation took a median of 0.227 ms. The 4 ms target was met for pooled medians, but not for the tail.

== Limitations
The same evaluation partition has served several model generations. A new independently collected test set would better assess transfer. The primary annotation is one of many plausible choices. Agreement with an annotated color does not establish reading comfort. Synthetic modifier swaps test one aspect of context sensitivity.

The candidate vocabulary and the paired Chinese name bank constrain the output space. Segmentation, rare scripts and mixed-language text can affect both selection and naming. Short phrases from training may recur. We did not assess mobile energy use, complete player latency or user preference. Future evaluations should separate readability, cover harmony, title naturalness and perceived distinctiveness.

= Conclusion
Contextual reranking improves standalone keyword extraction. Under a small on-device budget, sharing the final candidate representation also improves song-to-palette association. The evidence favors a reduction in name reuse, with little evidence for a simultaneous gain in joint word-color accuracy. A release choice should account for this trade-off and for tail latency.
#colbreak()
#heading(numbering:none)[Reproducibility and availability]
An independent local replay from feature extraction through all 27 Fusion runs reproduced the selected parameters, evaluation reports and inference archives byte for byte. The accompanying release includes inference code, model parameters, build scripts, selected training methods, aggregate evaluation files and SHA-256 manifests. Readers can rebuild inference and audit the layer counts and metrics. The full training pipeline and underlying records remain private.

The Nano 6 release corresponds to revision #raw("3906d65") of croc-nano. The Fusion-5 experiment used the theme system at #raw("249c7e1") with Folia at #raw("dee99ca42"). The report records author-run experiments and has not undergone external peer review.

#heading(numbering:none)[Acknowledgments]
We thank #link("https://github.com/furry-maimai-fork")[furry-maimai-fork] for providing the Folia theme cache dataset. We also thank all Folia Cloud Cache users who contributed data to the dataset. These acknowledgments do not imply endorsement or permission to redistribute the underlying records.

#heading(numbering:none)[References]
#set text(size:9.8pt)
#bib(1,[R. Mihalcea and P. Tarau. #link("https://aclanthology.org/W04-3252/")[TextRank: Bringing Order into Text]. In _EMNLP_, 2004.])
#bib(2,[A. Vaswani et al. #link("https://arxiv.org/abs/1706.03762")[Attention Is All You Need]. In _NeurIPS_, 2017.])
#bib(3,[P. Shaw, J. Uszkoreit, and A. Vaswani. #link("https://arxiv.org/abs/1803.02155")[Self-Attention with Relative Position Representations]. In _NAACL-HLT_, 2018.])
#bib(4,[W. Wang et al. #link("https://arxiv.org/abs/2002.10957")[MiniLM: Deep Self-Attention Distillation for Task-Agnostic Compression of Pre-Trained Transformers]. In _NeurIPS_, 2020.])
#bib(5,[R. Caruana. #link("https://doi.org/10.1023/A:1007379606734")[Multitask Learning]. _Machine Learning_, 28, 41-75, 1997.])
#bib(6,[T. Yu et al. #link("https://arxiv.org/abs/2001.06782")[Gradient Surgery for Multi-Task Learning]. In _NeurIPS_, 2020.])
#bib(7,[W3C. #link("https://www.w3.org/TR/css-color-4/#ok-lab")[CSS Color Module Level 4]. Section on OKLab and OKLCH color spaces.])
#bib(8,[D. P. Kingma and J. Ba. #link("https://arxiv.org/abs/1412.6980")[Adam: A Method for Stochastic Optimization]. In _ICLR_, 2015.])
]

