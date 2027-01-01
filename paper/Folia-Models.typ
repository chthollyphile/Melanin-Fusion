#import "repeated.typ": paired
#import "comparison.typ": ranking, language-table, script-plot, words-table, palette-table, frontier, speed-table
#import "evidence.typ": pipeline, curve, intervals, mood, extent
#import "figures.typ": architecture, example, example-strip
#import "internals.typ": malvi-figure, fusion-figure
#set document(title: "Coloring Language in Under Four Megabytes", author: "chthollyphile", keywords: ("Melanin-Fusion-5","Malvi-Nano-6","multilingual extraction","semantic compression","mood-sensitive coloring","multi-task learning","keyword extraction","palette prediction"))
#set page(paper:"a4", margin:(left:18mm,right:18mm,top:19mm,bottom:19mm), numbering:"1",
 header:context if counter(page).get().first() > 1 [
   #set text(size:8.3pt,fill:rgb("#424a50"))
   #smallcaps[Coloring Language in Under Four Megabytes] #h(1fr) #emph[Folia Technical Report]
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
#let bib(i,t)=block(above:5pt,below:5pt)[#set par(hanging-indent:1.5em,leading:.46em,justify:false);\[#i\] #t]
#let note(t)=text(size:9.2pt,t)
#align(center)[
 #text(size:22pt,weight:"bold")[Coloring Language in Under Four Megabytes]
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
 We present two on-device models for multilingual keyword and phrase extraction and mood-sensitive color prediction. Malvi-Nano-6 compresses multilingual MiniLM features into a task-trained 4-bit lookup table. Its 2.494 MB runtime reaches 63.20% keyword F1 on 500 songs. On matched candidates it scores 49.21% versus 46.27% for a supervised multilayer perceptron. Transfer is limited. On 600 legal excerpts across six languages, Nano-6 achieves 1.25% F1 versus 2.35% for MiniLM cosine ranking. Melanin-Fusion-5 reuses contextual phrase states to predict paired palettes and names in under 4 MB. A rescaled MiniLM ridge model achieves comparable song-to-palette association but produces more near duplicates, 75.2% versus 10.4%. In a desktop Chromium worker, full warm inference took a median of 4.5 ms by default and 4.4 ms with a seed. After one encoding pass, rendering in batches of eight took *0.175 ms per variant*. On short live edits with fresh segmentation, the worker returned context-specific word colors in a median of 0.1 ms. Neither timing includes drawing.
]
#v(5pt)
#two[
= Introduction
Changing “warm rain” to “cold rain” can alter the color of one word and the atmosphere of an entire passage. A player must infer both from text while keeping foregrounds readable on two backgrounds. We call this response to imagery and context _mood-sensitive coloring_. We evaluate color associations and make no inference about a listener's emotions.

A model can reduce average color error by returning a few common palettes. That strategy loses information about which song it received. Conversely, a stronger keyword ranker cannot improve a palette if a separate system has already generated it.

We make three contributions. First, we transfer multilingual word semantics to a compact ranker that runs without its teacher. Second, we use the final phrase states to train four predictions together and test which gains survive controlled comparisons. Third, we separate encoding from repeated rendering so that a user can explore alternatives interactively.
#colbreak()
== Research questions
*RQ1.* How much of the extraction performance survives a common candidate pool and transfer to other languages and a new domain?

*RQ2.* Can a compact model map imagery to word colors and distinct song palettes as well as a full multilingual encoder?

*RQ3.* Which operations fit a real-time budget, and what must be computed or retained first?

= Related work
Keyword selection can be expressed as ranking textual units, as in TextRank \[1\]. Our unit of selection is a candidate word type with one or more source spans. We use contextual self-attention \[2\] and a distance-dependent bias related to relative position modeling \[3\]. A compact semantic table derives from offline multilingual MiniLM representations \[4\].

The shared block learns one representation under several supervision signals \[5\]. We test a gradient projection control motivated by Yu et al. \[6\]. Neither word extraction quality nor palette error alone measures user preference.
]
#example-strip()
#pagebreak()
#architecture()
#pagebreak()
#two[
= Models
== Candidate generation
The input is a sequence of text tokens with source positions. Malvi-Nano-6 (Figure 3) retains the first-pass ranker of Nano-5 and its frozen Croc character n-gram encoder. It scores words and known phrases of up to four tokens. It preserves phrase boundaries and punctuation gaps. A second proposal mechanism considers additional contiguous sequences of Han characters and kana. Up to 40 first-pass candidates and 12 extra proposals enter a contextual reranker. Entries outside this window retain their relative ordering with scores adjusted at the boundary.

Each candidate has lexical, structural and position features. The released configuration uses 176 base channels and twelve semantic channels of dimension 16. These encode the term, three character positions and up to four neighbors on either side. A boundary can suppress a neighbor. A 4-bit table provides these features without running the teacher at inference.

== Contextual phrase ranking
A 64-dimensional stem is followed by two attention heads of width eight. For query $i$, key $j$, and head $a$, the attention scores are
$ s_(i j)^a = (q_i^a dot k_j^a)/sqrt(8) + b_a(d_(i j)), $
where $d_(i j)$ is the distance between first token positions. One head has zero bias. The other subtracts $1.6 ln(1+d_(i j)/4)$, favoring nearby terms. Attention weights are obtained by a row-wise softmax. Concatenating both weighted value sums with the stem gives the 80-dimensional vector $u_i$.

A residual scorer adds a correction to the initial logit. In descending score order, a term is retained if at least one occurrence does not overlap positions already assigned. Further occurrences are kept where possible. Offsets are half-open UTF-16 intervals. The standalone release uses a threshold of 0.15. Fusion-5 keeps up to 16 terms for pooling before applying its own display threshold.

== Word color
The base predictor estimates separate light and dark foreground colors. Repeated annotations from D4 and D1 provide compact corrections for 29,637 terms. The default theme gives a type one color per side.
#colbreak()
A separate optional branch can adjust individual occurrences using local modifiers. Another option separates neighboring colors within a bounded displacement in OKLab \[7\]. Neither option is required by the default extraction benchmark.

== Shared contextual block
Melanin-Fusion-5 (Figure 4) retains its first-pass song features. For each shortlisted candidate it also constructs a 192-dimensional record. This record contains $u_i$, a 64-dimensional lexical vector, a 32-dimensional summary $e_i$ of the term and its neighbors, six preliminary color coordinates and ten scalar features. The scalar features include rank, span width, proposal origin, frequency, position and validity indicators.

We initialize the shared branch from the last two Nano 6 scoring layers. A new projection incorporates $e_i$. For a valid contextual candidate, the hidden state and logit are
$ h_i &= "SiLU"(W u_i + U e_i + b), \ r_i &= r_i^0 + v^T h_i + a^T g_i + c, $
where $g_i$ contains eight span and score features. Here $r_i^0$ denotes the initial logit supplied to the residual scorer. The hidden dimension is 24. A separate linear layer maps $h_i$ to six color corrections, three per theme.

We weight each valid candidate using both predicted relevance and a bounded attention term. With $sigma$ denoting the logistic function,
$ w_i &= sigma(r_i) exp("clip"(p^T h_i, -1.5, 1.5)), \ alpha_i &= w_i / (sum_j w_j) . $
The gate can amplify or attenuate a relevant term. The pooled representation concatenates weighted summaries of the lexical and semantic vectors (96), hidden states (24), attention outputs (16), two color moments (12) and span features (8). This gives 156 additional features. Appending these to the existing song representations gives 328 inputs to the palette head and 764 to the name head.

The discrete shortlist is fixed during Fusion training. Gradients flow through the new shared branch and its readouts. They do not update the upstream attention layers, change tokenization or regenerate candidate spans.
]
#pagebreak()
#example()
#pagebreak()
#malvi-figure()
#pagebreak()
#fusion-figure()
#pagebreak()
= Training data and supervision
#pipeline()
#two[
== Separate the prediction targets
D4 snapshot 17328 pairs lyrics with named light and dark themes. We partitioned by song group and checked identifiers, provider and media pairs, and lyric digests. The primary annotation supplies the eight role colors, paired names and selected words. A separate D1 corpus supplies lists of positive terms and colors. A missing D1 term gives no evidence that a word should be suppressed.

#tab(1,[D4 counts songs. D1 counts term lists.],table(columns:(1fr,auto,auto,auto),rule,[*Set*],[*Train*],[*Validation*],[*Test*],mid,[D4],[9,946],[500],[500],[D1],[22,515],[773],[753],rule))

For each training song we subtract its contributions to document counts and positive-term counts before computing lexical features. The pretrained models had seen training data. We did not refit those encoders separately for every fold. We excluded the reserved Gold set, private user themes and held-out covers from training.

== Multiple valid readings
A term omitted by one annotator may appear in a second version. For 1,806 training songs we recovered 3,988 additional references. Exact matches receive weight 1 and text matches 0.4.
#colbreak()
For term $i$, let $h_i$ indicate membership in the primary list, $m_i$ sum the weights of extra lists containing it, and $M$ sum all extra weights for that song. The soft target is
$ q_i=(a h_i+m_i)/(a+M), quad a=max(1,0.8 M). $
Without extra references, $q_i=h_i$. Even for a much duplicated song, the primary list retains at least $4/9$ of the vote. Nano-6 combines this evidence with the hard membership label for each training view. Fusion-5 uses the primary theme for joint supervision.

== Two different teachers
The #link("https://huggingface.co/sentence-transformers/paraphrase-multilingual-MiniLM-L12-v2")[multilingual MiniLM encoder] \[4\] supplies fixed word and character features. We use the 12-layer paraphrase-multilingual-MiniLM-L12-v2 checkpoint, frozen for the entire experiment. Its projection learns from ranking errors. Separately, Carmi supplies a 64-dimensional *song-level target* to the naming regression. Only training rows carry that hidden state. The deployed name head reconstructs a related direction from the song and phrase features available at inference.

Both teachers can therefore be absent from the device. The word encoder, compact semantic table and song heads remain. The listener supplies text and, optionally, cover colors.
]
#pagebreak()
= Training Malvi-Nano-6
#two[
== Recover missing phrases
The initial vocabulary can exclude a useful phrase before a ranker sees it. We train a separate 40 → 16 → 1 classifier on 1,939,418 potential spans, including 8,844 positives. Each batch oversamples 512 positives in 4,096 draws. We add the log ratio of sampled to population class odds to the training logits to correct for this sampling.

At a budget of 12 extra proposals per song, the selected classifier recovers 216 of 378 eligible validation positives. These enter a pool with the leading 40 first-pass candidates. A full song and one excerpt of 20, 40, 80 or 160 tokens per training song yield 19,892 views and 881,181 valid candidate rows.

== Compress semantics for ranking
Offline we mean-pool the non-special states of frozen multilingual MiniLM for 44,185 distinct strings, standardize each dimension and clip at four standard deviations. These strings form the offline source. A separate admission rule requires a count of at least eight for the whole-term channel. Character positions use their own table.

A bias-free projection $P$ maps a 384-vector $x$ to 16 values. During training the forward pass uses
$ z=tanh(P x), quad q="round"(7z)/7. $
A straight-through estimator passes the gradient through rounding unchanged. The ranking loss trains $P$ without a separate teacher-logit or reconstruction objective.
#colbreak()
At export two codes fit in each byte. A semantic vector shrinks from 1,536 bytes at FP32 to 8 bytes, a *192-fold reduction in vector payload* before indexing. Each candidate reads the term, three character positions and eight neighboring positions. These twelve lookups contribute 192 of its 368 inputs. The table replaces MiniLM and the projection on device.

== Rank within each song
We use $y_i=0.25 h_i+0.75 q_i$ for the selected run, with hard labels restricted to words present in each view. Let $r_i$ denote the corrected logit and $w_(i j)=max(y_i-y_j,0)$. The loss adds 0.14 times the following term to mean binary cross-entropy,
$ L_"pair" = (sum_(i,j) w_(i j) ln(1+exp(r_j-r_i)))/(max(1,sum_(i,j) w_(i j))). $
We exclude padding and average across songs. The residual output starts at zero, so the first forward pass preserves the initial ranking.

Each batch contains 128 full views and 32 excerpts. Sampling weights scale with token count clipped to 80–960 and raised to 0.45. We run 105 updates per epoch with AdamW, weight decay 0.05, gradient norm cap 1.5 and cosine decay from 0.00165 to 0.00018. After each update we retain 98.7% of the previous moving average.
]
#v(10pt)
#curve()
#v(7pt)
#block(width:100%,inset:(x:9pt,y:7pt),fill:rgb("#f2f7f6"))[
 #set text(size:10pt)
 #set par(leading:.48em,justify:false)
 *Training the local color head.* Synthetic windows supervise the modifier position and hue. Padded windows add intervening words. Examples from real text teach the null choice. We use 22 epochs of 110 AdamW updates with batches of 256. Selection balances color response against unnecessary changes. The selected locator uses seed 907. Section 11 tests whether it assigns different colors to the same noun.
]
#pagebreak()
= Training Melanin-Fusion-5
#two[
== Freeze search, copy the scorer
Run the selected Nano-6 model once on each training song. Resolve span overlaps before gathering features. The cache holds up to 16 rows of 192 values per song, with a mask for empty slots. All 159,085 retained candidates aligned with the contextual output, including 15,742 multi-token phrases. We also verify the 657 first-pass values of each song against Fusion-4.

We copy the 80 → 24 → 1 residual scorer into the shared branch and initialize the semantic adapter, span correction, pooling and tint weights to zero. The original scorer continues to choose candidates. With an initially uniform exponential gate the pooling weights are proportional to the copied relevance probabilities. This gives the optimizer a useful starting point while keeping candidate membership fixed.

== Initialize the song heads
For each song we compute the initial 156-value summary and estimate its mean and scale on training data. A regularized least-squares fit gives a conservative palette predictor. To retain variation, we mix it with a second solution that uses whitening and singular value decomposition to match the target covariance. The initial proportions are 45% and 55%, respectively.

For naming, let $c$ be the Carmi hidden target. We estimate a second vector $d$ by averaging centered pair embeddings for each title character separately on the light and dark sides, shrinking rare characters toward zero. We sum the unique reference characters on each side and match the resulting features to the scale of $c$. We initialize a ridge regression on $(1-f)c+f d$.

== Optimize four predictions
The model in Figure 4 minimizes
$ L &= L_P + 1.7 L_N + 1.1 L_K \ &quad + 0.4 L_C + 1.8 L_A . $
The anchor $L_A$ sums the mean squared displacement of each shared parameter tensor from its initialization.
#colbreak()
*Palette.* The reference error averages the eight role distances. A soft margin of 0.6 encourages a lower error for the correct song than for a shifted prediction. We also compare each prediction to references shifted by 1, 4 and 11 places in the minibatch. A small squared penalty of weight 0.008 limits departure from the first-pass prediction.

To discourage collapse, find the four nearest *predictions* for each song in the batch. Hold these neighbor indices fixed during backpropagation. For a selected pair with reference distance $d$ and predicted distance $u$, the target separation is $g=min(d,6)/2$. We penalize
$ ln(1+exp(3(g-u)))/3. $
Similar references thus require little separation. The penalty does not impose a common minimum distance on every pair of songs.

*Naming.* $L_N$ combines smooth absolute error with 0.45 times cosine distance to the mixed target. A later lookup converts the predicted vector into a pair of names.

*Words and colors.* $L_K$ is binary cross-entropy on the valid shortlist. We match terms after case folding. Only positive matches contribute to $L_C$, a smooth absolute loss on the corrected six color coordinates divided by eight. This mask prevents an unannotated term from learning an arbitrary zero color.

== Update schedule
We draw 256 distinct songs per update and run 240 Adam steps \[8\] with cosine decay. The initial learning rates are 0.0012 for the shared block, 0.004 for the palette head and 0.00022 for naming. We cap the shared gradient norm at 2.

The song losses reach the copied scorer through continuous pooling, while word losses supervise individual candidates. A term omitted by the frozen search cannot be recovered by increasing its loss weight. This is one reason to measure proposal recall first.
]
#v(10pt)
#block(width:100%,inset:(x:10pt,y:9pt),fill:rgb("#f2f7f6"))[
 #set text(size:10.35pt)
 #set par(leading:.53em,justify:false)
 *What happened during training?* In the selected setting with $f=0.24$, the mean palette loss across three seeds was 3.490 before the first update, 3.108 before update 121 and 3.308 before the final update. The naming loss at the same points was 0.143, 0.147 and 0.152. Each snapshot uses a new minibatch. These values illustrate why we score the exported models on separate validation songs instead of choosing a run by its last training loss.
]
#pagebreak()
= Model selection and evaluation protocol
#two[
== Select a deployable ranker
For each run, we rank checkpoints by a weighted validation score. Whole-song F1, long-song F1, precision at five, excerpt F1 and excerpt precision at five receive weights 0.55, 0.10, 0.15, 0.15 and 0.05. Excerpts use 40 tokens. Long songs have at least 400.

We replayed nine shortlisted exports. Eligible packages fit within 2.5 MB and improve full-song F1, precision at five, joint F1 and long-song F1 over Nano-5 without reducing excerpt F1. We first prefer packages reaching all three validation targets, then use the score and size to break ties.

#tab(2,[Three seeds of the eight-neighbor model. Percentages are from the exported runtimes.],table(columns:(1fr,auto,auto,auto,auto),inset:(x:3.1pt,y:3.4pt),rule,
[*Seed*],[*Full*],[*Long*],[*P\@5*],[*Score*],mid,
[Target],[65.00],[60.00],[83.00],[–],
[*431*],[65.33],[*60.02*],[84.28],[66.44],
[712],[65.37],[59.48],[84.80],[*66.52*],
[907],[65.14],[58.86],[84.00],[66.17],rule))

Seed 712 scored highest but fell below 60% on long songs. We chose epoch 25 of seed 431. The separate word-color estimator starts from a D1-trained head. We estimate residuals on D4 keywords and D1 lists, downweighting large errors on each side. A validation sweep over frequency cutoffs and quantization steps retains 29,637 correction entries in 99,046 bytes.

== Select the shared predictor
We train nine settings at seeds 431, 712 and 907. We average parameters within each setting before comparing blends on validation. Eligible blends have palette error at most 5.076 and near-duplicate rate at most 14.2%. The criterion rewards pairing gain and penalizes error, duplication and departure from a target dispersion ratio of 0.84.

The selected model averages two settings equally. Their character fractions $f$ are 0.24 and 0.32. Six fits therefore contribute to one set of weights. We fold the input transforms into the readouts and quantize the naming matrix to 16 bits with a separate scale per output.
#colbreak()
== Decode paired names
The 8,263 pairs in the bank each link a light title to a dark title. Scoring combines the predicted embedding with character, bigram and keyword evidence. We estimate each name's reuse count from the top three training predictions, giving them weights 1, 0.45 and 0.2. For pair $(l,d)$, the exported bias includes a deduction of
$ 0.8 sum_(s in {l,d}) ln(1+n_s/12). $
This is a training-set statistic. It requires no user history. We select word settings by joint F1 plus 0.6 times keyword F1 minus 0.008 times matched color error, over four thresholds, four score blends and three tint strengths.

== Evaluation
Term F1 uses counts pooled over songs. Joint F1 additionally requires mean light/dark word-color distance at most 10. Distances are Euclidean in OKLab multiplied by 100. Name F1 compares the sets of characters in the two predicted and two reference names per song.

Let $P_i$ be a predicted palette and $Y_j$ a reference, each with eight normalized OKLab colors. Define
$ D(i,j) = 100/8 sum_(k=1)^8 norm(P_(i k)-Y_(j k))_2 . $
We measure pairing gain by comparing correct references to within-script permutations,
$ G = 1/(n B) sum_(b=1)^B sum_(i=1)^n
 (D(pi_b(i),i) - D(i,i)). $
Here $B=2000$. A higher value indicates better song specificity. A near duplicate has another prediction at mean scaled distance below 2.

For original model comparisons we bootstrap songs in pairs 4,000 times and recompute micro-averages from counts. Intervals use the 2.5th and 97.5th percentiles and condition on fixed models and permutations. There is no multiplicity correction. We froze the configurations before test scoring. Earlier generations had already used the test partition.
]

#pagebreak()
= Keyword and phrase extraction
#tab(3,[Extraction at a maximum of 16 unique types. All values are percentages. The first eight numeric columns use the 500-song D4 test partition. Short and long split at 400 tokens. EU reports micro-F1 on the separate legal transfer set. Phrase F1 counts contiguous matches spanning two to four input tokens.],ranking())
#two[
== How much comes from the candidate pool?
Nano-6 selects 7,950 terms and matches 5,182 of 8,449 annotations. Its F1 of 63.20% (95% interval 61.89 to 64.43) exceeds the supervised MLP by 16.98 percentage points. The paired interval for this difference is 15.76 to 18.26 points. This comparison changes both proposal coverage and scoring.

To isolate ranking, we retain up to 40 words and 24 multi-token spans by TF-IDF, excluding stop words at span boundaries. This covers 4,753 D4 references. Intersecting that set with Nano's ranked vocabulary leaves 4,707 references. All models in panel C rank exactly these same candidates. The MLP reaches 46.27% and the restricted Nano ranker 49.21%. The smaller gap makes the dependence on candidate supply visible.

All systems receive the same source and ICU boundaries. We compare case-folded strings, greedily retaining available nonoverlapping occurrences in descending rank order. Unmatched references remain in the D4 denominator. P\@5 and P\@10 divide the hits in the final list by five or ten per song. Missing slots receive zero credit.
#colbreak()
== External comparators
The term-frequency baseline uses log counts and training document frequencies. We implement a TextRank-style graph \[1\] with a four-token window, damping 0.85 and 30 iterations. The RAKE-style method scores stop-word-delimited runs of up to four words by degree over frequency. Both are adaptations. YAKE! 0.4.8 \[9\] sees space-separated ICU tokens with hard boundaries restored. We map its first 64 candidates back to the source.

A KeyBERT-style baseline \[10\] ranks by cosine similarity between multilingual MiniLM document and candidate embeddings. We run the full transformer with quantized ONNX weights and mean-pool across successive 126-piece chunks. No target labels train the encoder. The TF-IDF shortlist uses D4 document counts, including for legal transfer.

Our supervised baseline uses two hidden layers of 48 and 16 units. It combines frequency, position, shape, script and span features with candidate and positive counts from D4 training songs. We subtract each training song's own contribution to these counts. Training uses 599,173 candidate rows and a fixed 12-epoch budget. Only the MLP and Nano use task labels in this comparison.
]
#pagebreak()
= Multilingual evidence and transfer
#script-plot()
#tab(4,[Zero-shot transfer to EUROPA. Each row contains the same 100 judgments in a different language. Refs counts exact extractable types across those prefixes. Hits counts correct Nano-6 types. The remaining columns report F1 in percent. Degree denotes the shared-pool degree score in Table 3, panel B.],language-table())
#two[
== Script coverage in D4
For Figure 7, texts with at least 10% kana among alphabetic characters enter the kana-rich group first. Otherwise a share of at least 65% of Han, ASCII letters, Hangul or remaining letters defines a group. We call the ASCII group Latin. Texts below the threshold are mixed. English, Chinese, Japanese and Korean cannot be identified reliably from this rule.

The Han and Latin groups have 237 and 153 songs. In contrast, only three songs pass the Hangul threshold. A separate validation analysis using a simple plurality places 12 songs in the Hangul group. Estimates change with this choice. Neither partition warrants an equal-accuracy claim.

== Cross-domain protocol
We use the first test shard of EUROPA \[11\]. Among 379 judgments available in six languages, we take the first 100 by SHA-256 order of the case identifier. This fixes the same subject matter across translations. We fit nothing to legal data. Language codes supply stop lists to the lexical baselines.
#colbreak()
For each document we retain the first 512 ICU tokens and evaluate only exact, case-folded annotations found as one-to-four-token spans there. Of 6,167 reference types, 524 survive. We score all 600 prefixes, including the 234 with no eligible reference. The result measures extraction under a short input budget. It is not comparable to the original full-judgment generation benchmark.

== Where transfer fails
Nano-6 finds 56 of 524 targets and predicts 8,408 types. It returns no multi-token hits among 351 phrase references. Its micro-F1 is 1.25% (0.90 to 1.62), below both the degree score at 2.59% and MiniLM cosine at 2.35%. Restricting to the 366 prefixes with eligible references gives Nano-6 1.96%.

We resample judgments 2,000 times, retaining their six translations together. The paired interval for Nano minus MiniLM is −1.74 to −0.44 points. For Greek, observing no hits makes the usual empirical bootstrap degenerate. We omit that interval. The domain, label density and phrase vocabulary all change at once.
]
#pagebreak()
= Word color and local context
#mood()
#tab(5,[Color prediction for the same 8,449 D4 test terms. Seen and unseen refer to D4 training annotations. Within 10 and Pass are percentages. Pass tests both sides individually against fixed backgrounds before correction. Adjusted is mean error after contrast correction. Joint is joint F1 in percent with the same MLP term selector.],words-table())
#two[
== Controlled word-color prediction
We compare a global mean, a per-term mean with global fallback, a hashed character 1–3-gram ridge and a MiniLM ridge. Both regressions predict six coordinates from the term alone. Nano-6 receives each song's reference term list as context and also benefits from D1 training. These differences in supervision and input limit causal interpretation.

Nano-6 has the lowest overall error. On 1,418 terms absent from D4 training annotations, MiniLM ridge does better, 12.44 versus 13.20. These terms can occur in other training sources. With the native Nano selector and full song, joint F1 is 41.27%. The last column instead keeps the MLP's hits fixed and evaluates their colors in the supplied-list experiment.

With backgrounds #raw("#fcf9f3") and #raw("#181b27"), all methods pass the 3.2 contrast floor after correction. For Nano-6 the error rises from 9.67 to 10.20. Readability correction has a measurable cost relative to the original target colors.
#colbreak()
== Is the response local?
In six languages we independently construct lists of 12 nouns with red/blue and warm/cold modifiers. In the control, six intervening words move the cue outside the four-token radius. We project each color change onto a fixed blue-to-red or cool-to-warm axis and require more than one scaled unit in the expected direction on both sides.

#tab(6,[Directional successes out of 12 per cue pair. Entries give adjacent / distant counts.],table(columns:(1fr,auto,auto),inset:(x:4pt,y:2.4pt),rule,[*Language*],[*Red / blue*],[*Warm / cold*],mid,
[English],[7 / 1],[6 / 0],[Chinese],[0 / 0],[0 / 0],[Japanese],[1 / 1],[4 / 4],[Korean],[1 / 1],[0 / 0],[French],[1 / 1],[0 / 0],[Spanish],[1 / 1],[0 / 0],rule))

Only the English lists improve with adjacency under this tokenization. The other lists show that global color shifts can occur without a local response. These lists supply entire modifier strings as single tokens. In particular, joining a Chinese color word to a particle can hide the cue. Figure 9 retests this behavior on raw text.
]
#pagebreak()
= Coloring the same word twice
#paired()
#two[
== How a modifier reaches a noun
Changing the entire sentence can shift the global color prior of every word. Figure 9 holds that prior fixed between A and B. The offline supplement lets readers edit the same text. With context disabled, both occurrences share one type color. With context enabled, only the occurrence map carries the two separate predictions. A renderer keyed solely by the string “apple” discards this distinction.

The local network encodes the target and four neighbors on each side. Each of nine slots combines 64 lexical and eight role features. A 72 → 48 → 16 network maps each slot to a compact state. A second network maps the 144 stacked values to eight neighbor logits and a null choice. Ineligible positions are masked using cue membership and word form.

For prior $b_s$ on side $s$, let $a_j$ be the probability of cue $j$ after including the null logit and $c_j$ its inferred color. The release applies
$ b'_s=b_s+0.66 sum_(j=1)^8 a_j (c_j-b_s). $
The null option leaves mass on the prior. We train the locator on clean and padded windows with cue-position cross-entropy, smooth color losses and examples that require no change. Calibration sets the null-logit bias to −1.
#colbreak()
== A reversal test on raw text
We paired green and red with 24 Chinese nouns. Each sentence repeats the noun, then we swap the adjective order. A success requires both noun spans in both orders, with a higher red-minus-green channel value under the red modifier on both theme sides. This test complements the perceptual distances in Table 5.

The default keyword settings retained both exact occurrences for 20 of 24 nouns in both orders. All 20 followed the cue. Removing the selection threshold and cap raised that count to 22. Inserting the Chinese attributive particle before each noun yielded 24 of 24. Disabling the local head produced zero directional successes. These are controlled constructions, not a population estimate.

== Live edits
We replayed ten raw inputs, including partial prefixes, both isolated phrases and both orders. Every edit invoked segmentation, scoring and contextual coloring again. The model was already loaded. No prepared song was reused.

After 200 warm-ups, 2,000 sequential Chromium worker round trips took a median of *0.1 ms* and a p95 of *0.3 ms*. The median of 100 twenty-edit batch means was 0.115 ms. This measures short strings of one to nine characters, including messaging but excluding keyboard handling, layout and drawing.
]
#pagebreak()


= Song-level palettes and names
#tab(7,[D4 test songs without cover guidance. Lower error, fewer duplicates and higher pairing gain are desirable. Spread is mean distance from the palette centroid divided by its reference counterpart. Name F1 is a percentage. Unique counts distinct names in 1,000 outputs. A dash indicates that the method does not predict names.],palette-table())
#frontier()
#two[
== External predictors
All predictors use the same lyrics. Supervised baselines fit 24 scaled OKLab coordinates from 9,946 training songs. The linear models use ridge penalty 1 and either an 8,192-bin hashed character TF-IDF vector with 2–4-grams or the 384-dimensional MiniLM representation. A second semantic regressor uses 128 hidden ReLU units and 32 training epochs. Both fixed-budget MLPs reached their epoch limits without convergence.

The nearest-song baseline copies the theme of the highest cosine match in the training index. The random control samples training songs with replacement. All baseline predictions pass through the same lightness, gamut and contrast projection as Fusion-5. Only retrieval, random sampling and Fusion-5 return names.

== Matching the spread
The lowest mean error, 4.6474, comes from MiniLM ridge. However, 99.2% of its predictions have another prediction at mean distance below two. To test whether simple rescaling accounts for the difference, we performed a post hoc calibration using validation data.
#colbreak()
We multiply the deviation from the mean training prediction by a single factor. Among factors from 1 to 4 in increments of 0.25, the factor 1.75 most closely matches the validation spread target of 0.84.

Rescaling increases pairing gain from 1.2232 to 1.7797. Fusion-5 reaches 1.8610. The difference of 0.0813 has a paired interval from −0.0254 to 0.1838. We cannot resolve a clear advantage over this calibrated baseline on pairing alone. Mean error also overlaps, with a difference of 0.0588 (−0.0462 to 0.1660). The clearest separation is the fraction of near duplicates, 10.4% versus 75.2%.

== Naming and retrieval
Nearest-neighbor retrieval produces 879 distinct names compared with 798 for Fusion-5. Its character F1 is 25.86% versus 33.38%. Random sampling produces even more distinct names but weaker correspondence to the references. Counting unique names alone would favor a system that ignores the input entirely.
]
#pagebreak()


= Internal baselines and interventions
#intervals()
#two[
== Standalone extraction
Nano-5 and Nano-6 both use a 0.15 threshold and a 16-term budget. This comparison changes the selection and coloring system while holding the output budget fixed.

#tab(8,[Standalone results on D4. All entries are percentages. A long song has at least 400 tokens.],table(columns:(1fr,auto,auto),rule,[*Metric*],[*Nano 5*],[*Nano 6*],mid,
[Keyword F1],[59.03],[63.20],
[Precision at five],[79.08],[83.08],
[Long-song F1 ($n=101$)],[51.33],[55.81],
[40-token excerpt F1],[54.78],[58.68],
[Joint F1, no background],[38.73],[41.27],
[Joint F1, fixed background],[34.73],[36.98],rule))

Nano 6 matched 5,182 of 8,449 reference terms, compared with 4,839 for Nano 5. It returned 7,950 terms, five more than Nano 5. The increase in keyword F1 was 4.17 percentage points (95% interval 3.53 to 4.79).

#tab(9,[Frozen Nano-6 interventions on D4 test songs. F1 in percent. Zeroing features can produce inputs outside the training distribution.],table(columns:(1fr,auto,auto),inset:(x:3pt,y:2.7pt),rule,[*Intervention*],[*Term*],[*Joint*],mid,
[No phrases],[60.36],[39.33],
[Zero all semantic inputs],[60.47],[39.83],
[Zero neighbor lookups],[61.51],[40.55],
[No distance bias],[61.95],[40.36],
[Zero attention outputs],[59.78],[39.11],
[Intact],[63.20],[41.27],rule))

Removing the semantic channels reduces F1 by 2.73 points (95% interval 2.12 to 3.32). This is a test-time intervention. It does not estimate the performance of a smaller model trained without MiniLM.
#colbreak()
== Whole-song results
Fusion-4 uses an earlier ranker at threshold 0.30. The direct swap installs Nano-6 at 0.25 and preserves every palette and name on all 1,000 validation and test songs. Fusion-5 also uses 0.25.

#tab(10,[No-cover test results on 500 songs. A denotes the original Fusion-4, B the direct swap, and C Fusion-5. F1 and duplicate rates are percentages.],table(columns:(1fr,auto,auto,auto),rule,[*Metric*],[*A*],[*B*],[*C*],mid,
[Palette error],[5.0884],[5.0884],[5.0690],
[Pairing gain],[1.7738],[1.7738],[1.8610],
[Near duplicates],[11.2],[11.2],[10.4],
[Name F1],[32.98],[32.98],[33.38],
[Unique names],[633],[633],[798],
[Top name count],[27],[27],[11],
[Keyword F1],[63.12],[63.21],[63.25],
[Joint F1],[37.99],[37.85],[37.86],rule))

Relative to Fusion-4, pairing gain increases by 0.0872 (95% interval 0.0519 to 0.1208). Error changes by −0.0194 (−0.0536 to 0.0165). For long songs the error change is +0.0503 (−0.0283 to 0.1256).

Distinct names increase by 165. Character F1 rises by 0.40 points (−0.71 to 1.53). Both names remain identical on 180 songs. The next section separates the reuse penalty from the learned embedding.

Fusion-5 matches 5,169 terms. Joint F1 changes by −0.13 points (−0.53 to 0.27). The standalone and integrated results use different background and legibility constraints.
]
#pagebreak()
#two[
= Mechanism analysis
== Interventions after training
We tested the frozen model by substituting a randomly permuted set of contextual candidates while retaining first-pass song features. Separate tests used uniform pooling, restored the initial shared parameters, or suppressed multi-token phrases during pooling. We held the final palette readout fixed.

#tab(11,[Interventions on the same fitted model. Dup. is the percentage of near duplicates.],table(columns:(1fr,auto,auto,auto),rule,[*Condition*],[*Error*],[*Gain*],[*Dup.*],mid,
[Permuted],[5.3593],[1.2670],[10.6],
[Uniform weights],[5.0507],[1.8202],[12.8],
[Initial block],[5.0666],[1.8226],[13.2],
[No spans in pool],[5.0972],[1.8551],[12.4],
[Complete],[5.0690],[1.8610],[10.4],rule))

The permutation strongly reduces gain. This intervention disrupts the joint distribution of the inputs, so its effect cannot be interpreted as an additive contribution of the ranker. Uniform pooling reduced error but increased duplication. The span intervention changed the pooling mask without repeating candidate selection.

== Gradient interaction
We separately trained four controls, holding the palette mixing factor at 1.04 for comparison. The stop-gradient condition retained its initialized naming regression. The projection control removed the component of the auxiliary gradient opposing the palette gradient in the shared block. It detected 492 conflicts in 720 updates over three seeds.

#tab(12,[Retrained controls at a common mixing factor. The release uses a separately calibrated factor of 1.08.],table(columns:(1fr,auto,auto),rule,[*Training*],[*Error*],[*Gain*],mid,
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

Of 500 test songs, 390 had stored swatches and 323 received guidance. Comparing Fusion-4 with Fusion-5 under the same policy, gain rose from 1.6957 to 1.7773 (difference 0.0816, interval 0.0486 to 0.1122). The near-duplicate rate fell from 8.6% to 5.0%. Among the 323 active cases, mean background distance to the target rose from 1.8136 to 1.8241. We do not infer a gain in perceived harmony from these distances.

== Inference cost
#tab(13,[Original release. Warm latency in ms, median / 95th percentile. Size in decimal MB. The standalone ranker performs a smaller task than A, B and C in Table 10.],table(columns:(1fr,auto,auto,auto),rule,[*System*],[*MB*],[*Node*],[*Worker*],mid,
[Nano 6],[2.494],[1.31 / 2.54],[1.4 / 2.6],
[A],[3.883],[4.16 / 7.52],[3.6 / 6.4],
[B],[3.904],[3.97 / 7.03],[3.0 / 5.2],
[C],[3.946],[3.97 / 7.12],[2.8 / 4.8],rule))

We used Windows, a Ryzen 7 9700X, Node 25.9.0 and Chromium 153. Each theme system received 40 warm-up inputs, followed by three passes over 500 songs. Node calls were interleaved. Chromium used isolated module workers. Measurements exclude image decoding, swatch extraction and interface rendering.
]
#pagebreak()
= What fits on a desktop CPU?
#tab(14,[Local CPU benchmark on the same 100 D4 test songs, every fifth song in file order, median 306 ICU tokens. The first four rows perform selection and the last three predict a song palette. Cold includes setup and the first call. Warm p50 and p95 are milliseconds per input. Sizes and resident memory use decimal MB.],speed-table())
#two[
== Scope of the measurements
We ran each method in a separate process on the Ryzen 7 9700X. After 20 warm-ups we recorded one pass over 100 songs. The Node runtimes include text segmentation. The Python lexical rankers reuse segmentation. The MiniLM regressors include tokenization and run up to five CPU threads. Their timing ends before final color correction. Nano-6 returns occurrence colors as well as selected terms. Fusion-5 returns names and word colors in addition to its palette.

Cold timing starts after reading benchmark inputs and launching each interpreter. Python setup includes method-specific imports. RSS measures the whole process after the timed pass, including the host and inputs. It is sensitive to allocation and garbage collection. Table 13 uses a different protocol on all 500 songs.

== What the size counts
For Nano-6 and Fusion-5 we count the deployed runtime files. The three Fusion files total 3,945,520 bytes. Adding the CLI and types gives 3,948,459 bytes in SDK 1.1. The integrated runtime includes the required Nano components. Loading a second copy of Nano-6 would double-count shared work.

For the external methods we count the IDF file, fitted MLP and counts where used, and the MiniLM tokenizer, quantized transformer and numerical head or index. Retrieval includes one 384-value float vector and 24 color bytes per training song. These are lower bounds excluding library code, stop lists and name strings. The compact ranker is much smaller than the full MiniLM pipeline. A frequency-based baseline is faster in this experiment.
#colbreak()
== Interactive use after encoding
An unseeded call preserves the original prediction. For a nonzero seed the generator samples an anchor from the salient terms, scores eight rotations using both the anchor and the seed, and applies role-dependent changes to the paired colors. It samples a complete pair from the ten highest-scoring names. Cover guidance and contrast correction follow. The learned weights are unchanged.

#tab(15,[SDK 1.1, desktop Chromium worker. Three interleaved warm passes over 500 validation songs. Times in milliseconds.],table(columns:(1fr,auto,auto),rule,
[*Operation*],[*Median*],[*p95*],mid,
[Text to default theme],[4.5],[7.6],
[Text to seeded theme],[4.4],[7.5],
[*Cached variant*],[*0.175*],[*0.250*],rule))

For each prepared song we timed eight renders and divided elapsed time by eight. Quantiles summarize these per-song means. The sub-millisecond result excludes text encoding, choosing among recent alternatives and drawing the interface.

== A diversity trade-off
Seeds 1–8 at strength 0.6 produced eight distinct color vectors per song under both cover policies. All 8,000 validation variants preserved keyword order and passed contrast checks. Distinct HEX values need not look distinct.

In text-only generation, mean cross-song duplication fell from 13.40% to 3.68%. Palette error rose from 5.06 to 5.61 and pairing gain fell from 1.78 to 1.62. This motivates an explicit choice to request alternatives. We evaluated fixed seeds separately from the demo's history-aware selection.
]
#pagebreak()
= Full-song coloring with a fixed encoder
#extent()
#two[
== A bounded shortlist and a complete map
The theme model has a 16-term budget. A lyric display may need a color for every occurrence, including the words that contributed little to the song summary. Expanding the original shortlist would change the inputs to the trained heads.

SDK 1.2.0-rc.3 retains a compact copy of the lexical states after encoding. A second pass can select nonoverlapping occurrences from the full ranking, with the threshold set to zero and no term cap. This leaves the song heads unchanged. Each occurrence stores a half-open UTF-16 interval, importance score and index into paired light and dark color tables. Switching backgrounds reuses the spans.

For a saved theme, a separate path bypasses the palette and name heads. On each side, manual entries override saved theme colors, then the model fills uncovered positions. A user-controlled fraction limits the newly colored terms. Existing colors bypass the correction routine, so the contrast guarantees for new predictions do not extend to user overrides.

== A bounded chroma change
Chroma adjustment operates on model colors before final rendering. For an input chroma $C$ in the active interval, set
$ t=(C-0.045)/(U-0.045). $
At default strength 0.5 the proposed increase is $4 A t(1-t)$. The upper bound $U$ and amplitude $A$ are 0.155 and 0.018 for words and 0.180 and 0.029 for accents. Larger strengths apply another partial pass. The runtime checks gamut, lightness, hue drift, order and final contrast before accepting changes.
#colbreak()
== Validation of the candidate
We replayed 500 validation songs under both cover policies. With the chroma control set to zero, all 1,000 themes matched SDK 1.1. The candidate default of 0.5 changed 1,363 of 2,000 accents and 15,263 of 31,540 theme word colors. Names, backgrounds, primary and secondary foregrounds and the ordered keyword list stayed unchanged.

For text-only backgrounds, 139,109 nonoverlapping spans covered all 148,838 segmented tokens. This includes 8,082 multi-token phrases. The complete ranking matched standalone Nano-6 on every song. Changing chroma preserved every span. The minimum contrast was 3.20. Coverage here measures placement. It says nothing about whether all words deserve emphasis.

#tab(16,[Candidate microbenchmark on the same synthetic 29-line multilingual input. Chromium 153 worker, 24 warm-ups and 120 calls per operation, ms.],table(columns:(1fr,auto,auto),inset:(x:3pt,y:3.4pt),rule,
[*Operation*],[*Median*],[*p95*],mid,
[Seeded theme with cover],[3.8],[4.7],
[Prepare for a saved theme],[1.4],[1.7],
[First fill after preparation],[1.6],[2.0],
[Cached fill, new fraction],[0.1],[0.2],
[First full map after preparation],[1.2],[1.4],
[New theme and cached map],[0.5],[0.7],rule))

The five candidate SDK files occupy 3,964,177 bytes. We verified the original parameter digest and checked both JavaScript and WebAssembly paths. Each row times a separate operation. The fixed-input timing cannot replace the multi-song measurements in Tables 14 and 15. This candidate has no new learned parameters or independent preference study.
]
#pagebreak()

#two[
= Discussion
The advantage over supervised term ranking shrinks when we control the candidate set. A practical next step is to measure proposal recall in each new domain before replacing the contextual scorer. The legal transfer results also suggest a mismatch in output density. A system trained to emphasize many words in a song can overwhelm a sparse set of legal labels.

In the original 2,048 clean synthetic modifier swaps, Nano-6 passed both directional checks in 99.27% of pairs, up from 88.23% for Nano-5. These templates supply known cues. The raw-input experiment in Figure 9 exposes failures in segmentation and selection, while the multilingual lists in Table 6 expose limits of cue coverage.

The strongest palette comparison is against the rescaled semantic regressor. Its paired interval includes the Fusion-5 gain. Fusion's main advantage in this comparison is producing more distinct palettes within a smaller runtime. A consumer interested solely in reducing reference error may prefer the unscaled regressor.

== Limitations
The same evaluation partition has served several model generations. A new independently collected test set would better assess transfer. The primary annotation is one of many plausible choices. Agreement with an annotated color does not establish reading comfort. Synthetic modifier swaps test one aspect of context sensitivity.

The fixed shortlist and Chinese name bank constrain the output space. Segmentation, rare scripts and mixed-language text can affect both selection and naming. Short phrases from training may recur. We did not assess mobile energy use, complete player latency or user preference. Future evaluations should separate readability, cover harmony, title naturalness and perceived distinctiveness.

= Conclusion
A compact phrase ranker can serve both local highlighting and whole-song prediction. The strongest evidence comes from the training domain. A full semantic regressor is competitive for palette accuracy and unseen terms. Reusing the encoded state makes interactive variations inexpensive, while generalization across domains and consistent response to multilingual cues remain open problems.
#colbreak()
#heading(numbering:none)[Reproducibility and availability]
An internal replay of all 27 Fusion fits reproduced the selected parameters and reports. The release includes the inference source, selected methods, external comparison scripts, aggregate results and checksums. Full training records and the complete training pipeline are private. The legal comparison uses the #link("https://huggingface.co/datasets/NCube/europa")[EUROPA test data] with a pinned shard and deterministic subset.

The original Nano and Fusion experiments used revisions #raw("3906d65") and #raw("249c7e1") respectively. We distinguish the original SDK, the 1.1 renderer and a 1.2 release candidate. This technical report has not undergone peer review.

#heading(numbering:none)[Acknowledgments]
We thank #link("https://github.com/furry-maimai-fork")[furry-maimai-fork] for providing the Folia theme cache dataset. We also thank all Folia Cloud Cache users who contributed data to the dataset. These acknowledgments do not imply endorsement or permission to redistribute the underlying records.

#heading(numbering:none)[References]
#set text(size:9.1pt)
#bib(1,[R. Mihalcea and P. Tarau. #link("https://aclanthology.org/W04-3252/")[TextRank: Bringing Order into Text]. In _EMNLP_, 2004.])
#bib(2,[A. Vaswani et al. #link("https://arxiv.org/abs/1706.03762")[Attention Is All You Need]. In _NeurIPS_, 2017.])
#bib(3,[P. Shaw, J. Uszkoreit, and A. Vaswani. #link("https://arxiv.org/abs/1803.02155")[Self-Attention with Relative Position Representations]. In _NAACL-HLT_, 2018.])
#bib(4,[W. Wang et al. #link("https://arxiv.org/abs/2002.10957")[MiniLM: Deep Self-Attention Distillation for Task-Agnostic Compression of Pre-Trained Transformers]. In _NeurIPS_, 2020.])
#bib(5,[R. Caruana. #link("https://doi.org/10.1023/A:1007379606734")[Multitask Learning]. _Machine Learning_, 28, 41-75, 1997.])
#bib(6,[T. Yu et al. #link("https://arxiv.org/abs/2001.06782")[Gradient Surgery for Multi-Task Learning]. In _NeurIPS_, 2020.])
#bib(7,[W3C. #link("https://www.w3.org/TR/css-color-4/#ok-lab")[CSS Color Module Level 4]. Section on OKLab and OKLCH color spaces.])
#bib(8,[D. P. Kingma and J. Ba. #link("https://arxiv.org/abs/1412.6980")[Adam: A Method for Stochastic Optimization]. In _ICLR_, 2015.])
#bib(9,[R. Campos et al. #link("https://github.com/INESCTEC/yake")[YAKE! Keyword extraction from single documents using multiple local features]. _Information Sciences_, 509, 257-289, 2020.])
#bib(10,[M. Grootendorst. #link("https://github.com/MaartenGr/KeyBERT")[KeyBERT]. Software and embedding-based keyword ranking method.])
#bib(11,[O. Salaün et al. #link("https://aclanthology.org/2024.acl-long.687/")[EUROPA: A Legal Multilingual Keyphrase Generation Dataset]. In _ACL_, 12718-12736, 2024.])
]
