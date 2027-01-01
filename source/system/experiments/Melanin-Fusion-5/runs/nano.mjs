export const model=Object.freeze({"name": "Malvi-Nano-6", "rank": "versewide", "rankSeed": 431, "columns": 176, "dim": 16, "semantic": "joint", "neighbors": 8, "relative": true, "structure": true, "proposalSeed": 431, "localSeed": 907, "context": "gated-1.5-907", "cueMode": "gated", "nullBias": -1.0, "blend": 0.66, "tintStep": 0.6, "half": true, "color": "d1+tint", "colorSeed": 712, "bits": 5, "trim": 1, "entries": 81074, "threshold": 0.15, "limit": 16});
const layout={"base.q":[0,720907],"base.step":[720908,16],"base.scale":[720972,3],"base.center":[720984,3],"base.encoder.0.weight":[720996,3072],"base.encoder.0.bias":[733284,64],"base.encoder.2.weight":[733540,4096],"base.encoder.2.bias":[749924,64],"base.head.0.weight":[750180,8192],"base.head.0.bias":[782948,64],"base.head.2.weight":[783204,192],"base.head.2.bias":[783972,3],"r.center":[783984,152],"r.inverse":[784592,152],"r.net.0.weight":[785200,7296],"r.net.0.bias":[814384,48],"r.net.3.weight":[814576,1152],"r.net.3.bias":[819184,24],"r.net.5.weight":[819280,24],"r.net.5.bias":[819376,1],"c.center":[819380,132],"c.inverse":[819908,132],"c.net.0.weight":[820436,8448],"c.net.0.bias":[854228,64],"c.net.3.weight":[854484,2048],"c.net.3.bias":[862676,32],"c.net.5.weight":[862804,192],"c.net.5.bias":[863572,6],"book":[863596,255],"lex":[864616,427443],"cue.token.0.weight":[1292060,3456],"cue.token.0.bias":[1298972,48],"cue.token.2.weight":[1299164,768],"cue.token.2.bias":[1300700,16],"cue.point.0.weight":[1300764,9216],"cue.point.0.bias":[1319196,64],"cue.point.2.weight":[1319452,2048],"cue.point.2.bias":[1323548,32],"cue.point.4.weight":[1323676,288],"cue.point.4.bias":[1324252,9],"p.center":[1324288,40],"p.inverse":[1324448,40],"p.net.0.weight":[1324608,640],"p.net.0.bias":[1327168,16],"p.net.2.weight":[1327232,16],"p.net.2.bias":[1327296,1],"chars":[1327300,55839],"offsets4":[1383140,99046],"a.center":[1482188,176],"a.inverse":[1482892,176],"a.stem.weight":[1483596,23552],"a.stem.bias":[1530700,64],"a.qkv.weight":[1530956,3072],"a.qkv.bias":[1537100,48],"a.out.0.weight":[1537292,1920],"a.out.0.bias":[1541132,24],"a.out.3.weight":[1541228,24],"a.out.3.bias":[1541276,1],"meaning":[1541280,267839]};
const payload='__MALVI_PAYLOAD__';
const kernel='AGFzbQEAAAABCwFgB39/f39/f38AAwIBAAQFAXABAQEFAwEAEAYJAX8BQYCAwAALBxICBm1lbW9yeQIABWJhdGNoAAAK0AQBzQQGCX8CewV/CHsCfwZ7AkAgBUEBSA0AIARBAnQhByAEQQN0IQggBEEEdCEJIARBDGwhCiAEQQV0IQsgBkEBSCEMQQAhDQNAAkAgDA0AIAMgDUECdCIOaiEPIAEgDmoiDv0AABAhECAO/QAAACERQQAhEiACIRMDQAJAAkAgBEEASg0AIBJBA3IhFCASQQJyIRUgEkEBciEWIBAhFyARIRggECEZIBEhGiAQIRsgESEcIBAhHSARIR4MAQsgEkEDciEUIBJBAnIhFSASQQFyIRYgEyEOIAAhHyAEISAgECEXIBEhGCAQIRkgESEaIBAhGyARIRwgECEdIBEhHgNAIB9BEGr9AAAAIiEgDiAKav0JAAAiIv3mASAX/eQBIRcgISAOIAhq/QkAACIj/eYBIBn95AEhGSAhIA4gB2r9CQAAIiT95gEgG/3kASEbIB/9AAAAIiUgDv0JAAAiJv3mASAe/eQBIR4gJSAi/eYBIBj95AEhGCAlICP95gEgGv3kASEaICUgJP3mASAc/eQBIRwgISAm/eYBIB395AEhHSAOQQRqIQ4gH0EgaiEfICBBf2oiIA0ACwsgDyASIAVsQQJ0aiIOIB39CwAQIA4gHv0LAAAgDyAWIAVsQQJ0aiIOIBv9CwAQIA4gHP0LAAAgDyAVIAVsQQJ0aiIOIBn9CwAQIA4gGv0LAAAgDyAUIAVsQQJ0aiIOIBf9CwAQIA4gGP0LAAAgEyAJaiETIBJBBGoiEiAGSA0ACwsgACALaiEAIA1BCGoiDSAFSA0ACwsL';
var FoliaColor=(()=>{var m=Object.defineProperty;var P=Object.getOwnPropertyDescriptor;var $=Object.getOwnPropertyNames;var w=Object.prototype.hasOwnProperty;var F=(t,r)=>{for(var n in r)m(t,n,{get:r[n],enumerable:!0})},I=(t,r,n,e)=>{if(r&&typeof r=="object"||typeof r=="function")for(let s of $(r))!w.call(t,s)&&s!==n&&m(t,s,{get:()=>r[s],enumerable:!(e=P(r,s))||e.enumerable});return t};var D=t=>I(m({},"__esModule",{value:!0}),t);var K={};F(K,{getContrastRatio:()=>R,getOklabDistance:()=>H,hexToOklch:()=>A,oklabToOklch:()=>p,oklchToHex:()=>S});var g=t=>{let r=t/255;return r<=.04045?r/12.92:Math.pow((r+.055)/1.055,2.4)},_=t=>255*(t<=.0031308?t*12.92:1.055*Math.pow(t,.4166666666666667)-.055),x=({L:t,a:r,b:n})=>{let e=Math.pow(t+.3963377774*r+.2158037573*n,3),s=Math.pow(t-.1055613458*r-.0638541728*n,3),o=Math.pow(t-.0894841775*r-1.291485548*n,3);return[4.0767416621*e-3.3077115913*s+.2309699292*o,-1.2684380046*e+2.6097574011*s-.3413193965*o,-.0041960863*e-.7034186147*s+1.707614701*o]},c=({r:t,g:r,b:n})=>{let e=g(t),s=g(r),o=g(n),a=Math.cbrt(.4122214708*e+.5363325363*s+.0514459929*o),u=Math.cbrt(.2119034982*e+.6806995451*s+.1073969566*o),h=Math.cbrt(.0883024619*e+.2817188376*s+.6299787005*o);return{L:.2104542553*a+.793617785*u-.0040720468*h,a:1.9779984951*a-2.428592205*u+.4505937099*h,b:.0259040371*a+.7827717662*u-.808675766*h}},d=t=>{let[r,n,e]=x(t).map(s=>_(Math.max(0,Math.min(1,s))));return{r,g:n,b:e}},p=({L:t,a:r,b:n})=>{let e=Math.atan2(n,r)*180/Math.PI;return{L:t,C:Math.hypot(r,n),h:e<0?e+360:e}},l=({L:t,C:r,h:n})=>{let e=n*Math.PI/180;return{L:t,a:r*Math.cos(e),b:r*Math.sin(e)}},M=t=>p(c(t)),f=t=>x(t).every(r=>r>=-1e-4&&r<=1.0001),k=t=>{let r=Math.max(0,Math.min(1,t.L)),n={L:r,C:Math.max(0,t.C),h:t.h};if(f(l(n)))return n;let e=0,s=n.C;for(let o=0;o<16;o+=1){let a=(e+s)/2;f(l({L:r,C:a,h:t.h}))?e=a:s=a}return{L:r,C:e,h:t.h}},O=(t,r)=>Math.hypot(t.L-r.L,t.a-r.a,t.b-r.b);var C=(t,r,n,e)=>{if(!t.has(r)&&t.size>=e){let s=t.keys().next();s.done||t.delete(s.value)}return t.set(r,n),n};var B=t=>Number.isFinite(t);var E=t=>{if(!t)return"fallback";if(t.startsWith("#")){let n=t.slice(1),e=s=>Number.parseInt(s,16);return/^[0-9a-fA-F]{3}$/.test(n)?{r:e(n[0]+n[0]),g:e(n[1]+n[1]),b:e(n[2]+n[2])}:/^[0-9a-fA-F]{6}$/.test(n)?{r:e(n.slice(0,2)),g:e(n.slice(2,4)),b:e(n.slice(4,6))}:"fallback"}let r=t.match(/^rgba?\(([^)]+)\)$/);if(r){let[n,e,s]=r[1].split(",").slice(0,3).map(o=>Number.parseFloat(o.trim()));return[n,e,s].every(B)?{r:n,g:e,b:s}:"fallback"}return"passthrough"},T=new Map,G=512,N=t=>{let r=typeof t=="string"?t.trim():"",n=T.get(r);return n===void 0&&(n=C(T,r,E(r),G)),{normalized:r,parsed:n}};var y=t=>{let{parsed:r}=N(t);return typeof r=="string"?null:{...r}};var b=t=>Math.max(0,Math.min(255,Math.round(t)));var i=t=>{let r=typeof t=="string"?y(t):null;return r?{r:b(r.r),g:b(r.g),b:b(r.b)}:null},z=({r:t,g:r,b:n})=>`#${[t,r,n].map(e=>b(e).toString(16).padStart(2,"0")).join("")}`;var L=t=>{let r=i(t);if(!r)return 0;let n=e=>{let s=e/255;return s<=.03928?s/12.92:Math.pow((s+.055)/1.055,2.4)};return .2126*n(r.r)+.7152*n(r.g)+.0722*n(r.b)},R=(t,r)=>{let n=L(t),e=L(r),[s,o]=n>e?[n,e]:[e,n];return(s+.05)/(o+.05)};var A=t=>{let r=i(t);return r?M(r):null},H=(t,r)=>{let n=i(t),e=i(r);return n&&e?O(c(n),c(e)):1/0},S=t=>z(d(l(k(t))));return D(K);})();
const classes=[[48,57,2],[65,90,1],[95,95,4],[97,122,1],[170,170,1],[173,173,3],[181,181,1],[186,186,1],[192,214,1],[216,246,1],[248,705,1],[710,721,1],[736,740,1],[748,748,1],[750,750,1],[768,879,3],[880,884,1],[886,887,1],[890,893,1],[895,895,1],[902,902,1],[904,906,1],[908,908,1],[910,929,1],[931,1013,1],[1015,1153,1],[1155,1161,3],[1162,1327,1],[1329,1366,1],[1369,1369,1],[1376,1416,1],[1425,1469,3],[1471,1471,3],[1473,1474,3],[1476,1477,3],[1479,1479,3],[1488,1514,1],[1519,1522,1],[1536,1541,3],[1552,1562,3],[1564,1564,3],[1568,1610,1],[1611,1631,3],[1632,1641,2],[1646,1647,1],[1648,1648,3],[1649,1747,1],[1749,1749,1],[1750,1757,3],[1759,1764,3],[1765,1766,1],[1767,1768,3],[1770,1773,3],[1774,1775,1],[1776,1785,2],[1786,1788,1],[1791,1791,1],[1807,1807,3],[1808,1808,1],[1809,1809,3],[1810,1839,1],[1840,1866,3],[1869,1957,1],[1958,1968,3],[1969,1969,1],[1984,1993,2],[1994,2026,1],[2027,2035,3],[2036,2037,1],[2042,2042,1],[2045,2045,3],[2048,2069,1],[2070,2073,3],[2074,2074,1],[2075,2083,3],[2084,2084,1],[2085,2087,3],[2088,2088,1],[2089,2093,3],[2112,2136,1],[2137,2139,3],[2144,2154,1],[2160,2183,1],[2185,2191,1],[2192,2193,3],[2199,2207,3],[2208,2249,1],[2250,2307,3],[2308,2361,1],[2362,2364,3],[2365,2365,1],[2366,2383,3],[2384,2384,1],[2385,2391,3],[2392,2401,1],[2402,2403,3],[2406,2415,2],[2417,2432,1],[2433,2435,3],[2437,2444,1],[2447,2448,1],[2451,2472,1],[2474,2480,1],[2482,2482,1],[2486,2489,1],[2492,2492,3],[2493,2493,1],[2494,2500,3],[2503,2504,3],[2507,2509,3],[2510,2510,1],[2519,2519,3],[2524,2525,1],[2527,2529,1],[2530,2531,3],[2534,2543,2],[2544,2545,1],[2556,2556,1],[2558,2558,3],[2561,2563,3],[2565,2570,1],[2575,2576,1],[2579,2600,1],[2602,2608,1],[2610,2611,1],[2613,2614,1],[2616,2617,1],[2620,2620,3],[2622,2626,3],[2631,2632,3],[2635,2637,3],[2641,2641,3],[2649,2652,1],[2654,2654,1],[2662,2671,2],[2672,2673,3],[2674,2676,1],[2677,2677,3],[2689,2691,3],[2693,2701,1],[2703,2705,1],[2707,2728,1],[2730,2736,1],[2738,2739,1],[2741,2745,1],[2748,2748,3],[2749,2749,1],[2750,2757,3],[2759,2761,3],[2763,2765,3],[2768,2768,1],[2784,2785,1],[2786,2787,3],[2790,2799,2],[2809,2809,1],[2810,2815,3],[2817,2819,3],[2821,2828,1],[2831,2832,1],[2835,2856,1],[2858,2864,1],[2866,2867,1],[2869,2873,1],[2876,2876,3],[2877,2877,1],[2878,2884,3],[2887,2888,3],[2891,2893,3],[2901,2903,3],[2908,2909,1],[2911,2913,1],[2914,2915,3],[2918,2927,2],[2929,2929,1],[2946,2946,3],[2947,2947,1],[2949,2954,1],[2958,2960,1],[2962,2965,1],[2969,2970,1],[2972,2972,1],[2974,2975,1],[2979,2980,1],[2984,2986,1],[2990,3001,1],[3006,3010,3],[3014,3016,3],[3018,3021,3],[3024,3024,1],[3031,3031,3],[3046,3055,2],[3072,3076,3],[3077,3084,1],[3086,3088,1],[3090,3112,1],[3114,3129,1],[3132,3132,3],[3133,3133,1],[3134,3140,3],[3142,3144,3],[3146,3149,3],[3157,3158,3],[3160,3162,1],[3164,3165,1],[3168,3169,1],[3170,3171,3],[3174,3183,2],[3200,3200,1],[3201,3203,3],[3205,3212,1],[3214,3216,1],[3218,3240,1],[3242,3251,1],[3253,3257,1],[3260,3260,3],[3261,3261,1],[3262,3268,3],[3270,3272,3],[3274,3277,3],[3285,3286,3],[3292,3294,1],[3296,3297,1],[3298,3299,3],[3302,3311,2],[3313,3314,1],[3315,3315,3],[3328,3331,3],[3332,3340,1],[3342,3344,1],[3346,3386,1],[3387,3388,3],[3389,3389,1],[3390,3396,3],[3398,3400,3],[3402,3405,3],[3406,3406,1],[3412,3414,1],[3415,3415,3],[3423,3425,1],[3426,3427,3],[3430,3439,2],[3450,3455,1],[3457,3459,3],[3461,3478,1],[3482,3505,1],[3507,3515,1],[3517,3517,1],[3520,3526,1],[3530,3530,3],[3535,3540,3],[3542,3542,3],[3544,3551,3],[3558,3567,2],[3570,3571,3],[3585,3632,1],[3633,3633,3],[3634,3635,1],[3636,3642,3],[3648,3654,1],[3655,3662,3],[3664,3673,2],[3713,3714,1],[3716,3716,1],[3718,3722,1],[3724,3747,1],[3749,3749,1],[3751,3760,1],[3761,3761,3],[3762,3763,1],[3764,3772,3],[3773,3773,1],[3776,3780,1],[3782,3782,1],[3784,3790,3],[3792,3801,2],[3804,3807,1],[3840,3840,1],[3864,3865,3],[3872,3881,2],[3893,3893,3],[3895,3895,3],[3897,3897,3],[3902,3903,3],[3904,3911,1],[3913,3948,1],[3953,3972,3],[3974,3975,3],[3976,3980,1],[3981,3991,3],[3993,4028,3],[4038,4038,3],[4096,4138,1],[4139,4158,3],[4159,4159,1],[4160,4169,2],[4176,4181,1],[4182,4185,3],[4186,4189,1],[4190,4192,3],[4193,4193,1],[4194,4196,3],[4197,4198,1],[4199,4205,3],[4206,4208,1],[4209,4212,3],[4213,4225,1],[4226,4237,3],[4238,4238,1],[4239,4239,3],[4240,4249,2],[4250,4253,3],[4256,4293,1],[4295,4295,1],[4301,4301,1],[4304,4346,1],[4348,4680,1],[4682,4685,1],[4688,4694,1],[4696,4696,1],[4698,4701,1],[4704,4744,1],[4746,4749,1],[4752,4784,1],[4786,4789,1],[4792,4798,1],[4800,4800,1],[4802,4805,1],[4808,4822,1],[4824,4880,1],[4882,4885,1],[4888,4954,1],[4957,4959,3],[4992,5007,1],[5024,5109,1],[5112,5117,1],[5121,5740,1],[5743,5759,1],[5761,5786,1],[5792,5866,1],[5870,5880,1],[5888,5905,1],[5906,5909,3],[5919,5937,1],[5938,5940,3],[5952,5969,1],[5970,5971,3],[5984,5996,1],[5998,6000,1],[6002,6003,3],[6016,6067,1],[6068,6099,3],[6103,6103,1],[6108,6108,1],[6109,6109,3],[6112,6121,2],[6155,6159,3],[6160,6169,2],[6176,6264,1],[6272,6276,1],[6277,6278,3],[6279,6312,1],[6313,6313,3],[6314,6314,1],[6320,6389,1],[6400,6430,1],[6432,6443,3],[6448,6459,3],[6470,6479,2],[6480,6509,1],[6512,6516,1],[6528,6571,1],[6576,6601,1],[6608,6617,2],[6656,6678,1],[6679,6683,3],[6688,6740,1],[6741,6750,3],[6752,6780,3],[6783,6783,3],[6784,6793,2],[6800,6809,2],[6823,6823,1],[6832,6877,3],[6880,6891,3],[6912,6916,3],[6917,6963,1],[6964,6980,3],[6981,6988,1],[6992,7001,2],[7019,7027,3],[7040,7042,3],[7043,7072,1],[7073,7085,3],[7086,7087,1],[7088,7097,2],[7098,7141,1],[7142,7155,3],[7168,7203,1],[7204,7223,3],[7232,7241,2],[7245,7247,1],[7248,7257,2],[7258,7293,1],[7296,7306,1],[7312,7354,1],[7357,7359,1],[7376,7378,3],[7380,7400,3],[7401,7404,1],[7405,7405,3],[7406,7411,1],[7412,7412,3],[7413,7414,1],[7415,7417,3],[7418,7418,1],[7424,7615,1],[7616,7679,3],[7680,7957,1],[7960,7965,1],[7968,8005,1],[8008,8013,1],[8016,8023,1],[8025,8025,1],[8027,8027,1],[8029,8029,1],[8031,8061,1],[8064,8116,1],[8118,8124,1],[8126,8126,1],[8130,8132,1],[8134,8140,1],[8144,8147,1],[8150,8155,1],[8160,8172,1],[8178,8180,1],[8182,8188,1],[8203,8207,3],[8234,8238,3],[8255,8256,4],[8276,8276,4],[8288,8292,3],[8294,8303,3],[8305,8305,1],[8319,8319,1],[8336,8348,1],[8400,8432,3],[8450,8450,1],[8455,8455,1],[8458,8467,1],[8469,8469,1],[8473,8477,1],[8484,8484,1],[8486,8486,1],[8488,8488,1],[8490,8493,1],[8495,8505,1],[8508,8511,1],[8517,8521,1],[8526,8526,1],[8544,8584,1],[11264,11492,1],[11499,11502,1],[11503,11505,3],[11506,11507,1],[11520,11557,1],[11559,11559,1],[11565,11565,1],[11568,11623,1],[11631,11631,1],[11647,11647,3],[11648,11670,1],[11680,11686,1],[11688,11694,1],[11696,11702,1],[11704,11710,1],[11712,11718,1],[11720,11726,1],[11728,11734,1],[11736,11742,1],[11744,11775,3],[11823,11823,1],[12293,12293,5],[12294,12294,6],[12295,12295,5],[12321,12329,5],[12330,12335,3],[12337,12341,6],[12344,12347,5],[12348,12348,1],[12353,12438,5],[12441,12442,3],[12445,12447,5],[12449,12538,5],[12540,12540,6],[12541,12543,5],[12549,12591,1],[12593,12686,1],[12704,12735,1],[12784,12799,5],[13312,19903,5],[19968,40959,5],[40960,42124,1],[42192,42237,1],[42240,42508,1],[42512,42527,1],[42528,42537,2],[42538,42539,1],[42560,42606,1],[42607,42610,3],[42612,42621,3],[42623,42653,1],[42654,42655,3],[42656,42735,1],[42736,42737,3],[42775,42783,1],[42786,42888,1],[42891,42972,1],[42993,43009,1],[43010,43010,3],[43011,43013,1],[43014,43014,3],[43015,43018,1],[43019,43019,3],[43020,43042,1],[43043,43047,3],[43052,43052,3],[43072,43123,1],[43136,43137,3],[43138,43187,1],[43188,43205,3],[43216,43225,2],[43232,43249,3],[43250,43255,1],[43259,43259,1],[43261,43262,1],[43263,43263,3],[43264,43273,2],[43274,43301,1],[43302,43309,3],[43312,43334,1],[43335,43347,3],[43360,43388,1],[43392,43395,3],[43396,43442,1],[43443,43456,3],[43471,43471,1],[43472,43481,2],[43488,43492,1],[43493,43493,3],[43494,43503,1],[43504,43513,2],[43514,43518,1],[43520,43560,1],[43561,43574,3],[43584,43586,1],[43587,43587,3],[43588,43595,1],[43596,43597,3],[43600,43609,2],[43616,43638,1],[43642,43642,1],[43643,43645,3],[43646,43695,1],[43696,43696,3],[43697,43697,1],[43698,43700,3],[43701,43702,1],[43703,43704,3],[43705,43709,1],[43710,43711,3],[43712,43712,1],[43713,43713,3],[43714,43714,1],[43739,43741,1],[43744,43754,1],[43755,43759,3],[43762,43764,1],[43765,43766,3],[43777,43782,1],[43785,43790,1],[43793,43798,1],[43808,43814,1],[43816,43822,1],[43824,43866,1],[43868,43881,1],[43888,44002,1],[44003,44010,3],[44012,44013,3],[44016,44025,2],[44032,55203,6],[55216,55238,1],[55243,55291,1],[63744,64109,5],[64112,64217,5],[64256,64262,1],[64275,64279,1],[64285,64285,1],[64286,64286,3],[64287,64296,1],[64298,64310,1],[64312,64316,1],[64318,64318,1],[64320,64321,1],[64323,64324,1],[64326,64433,1],[64467,64829,1],[64848,64911,1],[64914,64967,1],[65008,65019,1],[65024,65039,3],[65056,65071,3],[65075,65076,4],[65101,65103,4],[65136,65140,1],[65142,65276,1],[65279,65279,3],[65296,65305,2],[65313,65338,1],[65343,65343,4],[65345,65370,1],[65382,65391,5],[65392,65392,6],[65393,65437,5],[65438,65470,1],[65474,65479,1],[65482,65487,1],[65490,65495,1],[65498,65500,1],[65529,65531,3],[65536,65547,1],[65549,65574,1],[65576,65594,1],[65596,65597,1],[65599,65613,1],[65616,65629,1],[65664,65786,1],[65856,65908,1],[66045,66045,3],[66176,66204,1],[66208,66256,1],[66272,66272,3],[66304,66335,1],[66349,66378,1],[66384,66421,1],[66422,66426,3],[66432,66461,1],[66464,66499,1],[66504,66511,1],[66513,66517,1],[66560,66717,1],[66720,66729,2],[66736,66771,1],[66776,66811,1],[66816,66855,1],[66864,66915,1],[66928,66938,1],[66940,66954,1],[66956,66962,1],[66964,66965,1],[66967,66977,1],[66979,66993,1],[66995,67001,1],[67003,67004,1],[67008,67059,1],[67072,67382,1],[67392,67413,1],[67424,67431,1],[67456,67461,1],[67463,67504,1],[67506,67514,1],[67584,67589,1],[67592,67592,1],[67594,67637,1],[67639,67640,1],[67644,67644,1],[67647,67669,1],[67680,67702,1],[67712,67742,1],[67808,67826,1],[67828,67829,1],[67840,67861,1],[67872,67897,1],[67904,67929,1],[67968,68023,1],[68030,68031,1],[68096,68096,1],[68097,68099,3],[68101,68102,3],[68108,68111,3],[68112,68115,1],[68117,68119,1],[68121,68149,1],[68152,68154,3],[68159,68159,3],[68192,68220,1],[68224,68252,1],[68288,68295,1],[68297,68324,1],[68325,68326,3],[68352,68405,1],[68416,68437,1],[68448,68466,1],[68480,68497,1],[68608,68680,1],[68736,68786,1],[68800,68850,1],[68864,68899,1],[68900,68903,3],[68912,68921,2],[68928,68937,2],[68938,68965,1],[68969,68973,3],[68975,68997,1],[69248,69289,1],[69291,69292,3],[69296,69297,1],[69314,69319,1],[69370,69375,3],[69376,69404,1],[69415,69415,1],[69424,69445,1],[69446,69456,3],[69488,69505,1],[69506,69509,3],[69552,69572,1],[69600,69622,1],[69632,69634,3],[69635,69687,1],[69688,69702,3],[69734,69743,2],[69744,69744,3],[69745,69746,1],[69747,69748,3],[69749,69749,1],[69759,69762,3],[69763,69807,1],[69808,69818,3],[69821,69821,3],[69826,69826,3],[69837,69837,3],[69840,69864,1],[69872,69881,2],[69888,69890,3],[69891,69926,1],[69927,69940,3],[69942,69951,2],[69956,69956,1],[69957,69958,3],[69959,69959,1],[69968,70002,1],[70003,70003,3],[70006,70006,1],[70016,70018,3],[70019,70066,1],[70067,70080,3],[70081,70084,1],[70089,70092,3],[70094,70095,3],[70096,70105,2],[70106,70106,1],[70108,70108,1],[70144,70161,1],[70163,70187,1],[70188,70199,3],[70206,70206,3],[70207,70208,1],[70209,70209,3],[70272,70278,1],[70280,70280,1],[70282,70285,1],[70287,70301,1],[70303,70312,1],[70320,70366,1],[70367,70378,3],[70384,70393,2],[70400,70403,3],[70405,70412,1],[70415,70416,1],[70419,70440,1],[70442,70448,1],[70450,70451,1],[70453,70457,1],[70459,70460,3],[70461,70461,1],[70462,70468,3],[70471,70472,3],[70475,70477,3],[70480,70480,1],[70487,70487,3],[70493,70497,1],[70498,70499,3],[70502,70508,3],[70512,70516,3],[70528,70537,1],[70539,70539,1],[70542,70542,1],[70544,70581,1],[70583,70583,1],[70584,70592,3],[70594,70594,3],[70597,70597,3],[70599,70602,3],[70604,70608,3],[70609,70609,1],[70610,70610,3],[70611,70611,1],[70625,70626,3],[70656,70708,1],[70709,70726,3],[70727,70730,1],[70736,70745,2],[70750,70750,3],[70751,70753,1],[70784,70831,1],[70832,70851,3],[70852,70853,1],[70855,70855,1],[70864,70873,2],[71040,71086,1],[71087,71093,3],[71096,71104,3],[71128,71131,1],[71132,71133,3],[71168,71215,1],[71216,71232,3],[71236,71236,1],[71248,71257,2],[71296,71338,1],[71339,71351,3],[71352,71352,1],[71360,71369,2],[71376,71395,2],[71424,71450,1],[71453,71467,3],[71472,71481,2],[71488,71494,1],[71680,71723,1],[71724,71738,3],[71840,71903,1],[71904,71913,2],[71935,71942,1],[71945,71945,1],[71948,71955,1],[71957,71958,1],[71960,71983,1],[71984,71989,3],[71991,71992,3],[71995,71998,3],[71999,71999,1],[72000,72000,3],[72001,72001,1],[72002,72003,3],[72016,72025,2],[72096,72103,1],[72106,72144,1],[72145,72151,3],[72154,72160,3],[72161,72161,1],[72163,72163,1],[72164,72164,3],[72192,72192,1],[72193,72202,3],[72203,72242,1],[72243,72249,3],[72250,72250,1],[72251,72254,3],[72263,72263,3],[72272,72272,1],[72273,72283,3],[72284,72329,1],[72330,72345,3],[72349,72349,1],[72368,72440,1],[72544,72551,3],[72640,72672,1],[72688,72697,2],[72704,72712,1],[72714,72750,1],[72751,72758,3],[72760,72767,3],[72768,72768,1],[72784,72793,2],[72818,72847,1],[72850,72871,3],[72873,72886,3],[72960,72966,1],[72968,72969,1],[72971,73008,1],[73009,73014,3],[73018,73018,3],[73020,73021,3],[73023,73029,3],[73030,73030,1],[73031,73031,3],[73040,73049,2],[73056,73061,1],[73063,73064,1],[73066,73097,1],[73098,73102,3],[73104,73105,3],[73107,73111,3],[73112,73112,1],[73120,73129,2],[73136,73179,1],[73184,73193,2],[73440,73458,1],[73459,73462,3],[73472,73473,3],[73474,73474,1],[73475,73475,3],[73476,73488,1],[73490,73523,1],[73524,73530,3],[73534,73538,3],[73552,73561,2],[73562,73562,3],[73648,73648,1],[73728,74649,1],[74752,74862,1],[74880,75075,1],[77712,77808,1],[77824,78895,1],[78896,78912,3],[78913,78918,1],[78919,78933,3],[78944,82938,1],[82944,83526,1],[90368,90397,1],[90398,90415,3],[90416,90425,2],[92160,92728,1],[92736,92766,1],[92768,92777,2],[92784,92862,1],[92864,92873,2],[92880,92909,1],[92912,92916,3],[92928,92975,1],[92976,92982,3],[92992,92995,1],[93008,93017,2],[93027,93047,1],[93053,93071,1],[93504,93548,1],[93552,93561,2],[93760,93823,1],[93856,93880,1],[93883,93907,1],[93952,94026,1],[94031,94031,3],[94032,94032,1],[94033,94087,3],[94095,94098,3],[94099,94111,1],[94176,94177,1],[94179,94179,5],[94180,94180,3],[94192,94193,3],[94194,94198,5],[94208,101589,6],[101631,101662,6],[101760,101874,6],[110576,110579,5],[110581,110587,5],[110589,110590,5],[110592,110882,5],[110898,110898,5],[110928,110930,5],[110933,110933,5],[110948,110951,5],[110960,111355,6],[113664,113770,1],[113776,113788,1],[113792,113800,1],[113808,113817,1],[113821,113822,3],[113824,113827,3],[118000,118009,2],[118528,118573,3],[118576,118598,3],[119141,119145,3],[119149,119170,3],[119173,119179,3],[119210,119213,3],[119362,119364,3],[119808,119892,1],[119894,119964,1],[119966,119967,1],[119970,119970,1],[119973,119974,1],[119977,119980,1],[119982,119993,1],[119995,119995,1],[119997,120003,1],[120005,120069,1],[120071,120074,1],[120077,120084,1],[120086,120092,1],[120094,120121,1],[120123,120126,1],[120128,120132,1],[120134,120134,1],[120138,120144,1],[120146,120485,1],[120488,120512,1],[120514,120538,1],[120540,120570,1],[120572,120596,1],[120598,120628,1],[120630,120654,1],[120656,120686,1],[120688,120712,1],[120714,120744,1],[120746,120770,1],[120772,120779,1],[120782,120831,2],[121344,121398,3],[121403,121452,3],[121461,121461,3],[121476,121476,3],[121499,121503,3],[121505,121519,3],[122624,122654,1],[122661,122666,1],[122880,122886,3],[122888,122904,3],[122907,122913,3],[122915,122916,3],[122918,122922,3],[122928,122989,1],[123023,123023,3],[123136,123180,1],[123184,123190,3],[123191,123197,1],[123200,123209,2],[123214,123214,1],[123536,123565,1],[123566,123566,3],[123584,123627,1],[123628,123631,3],[123632,123641,2],[124112,124139,1],[124140,124143,3],[124144,124153,2],[124368,124397,1],[124398,124399,3],[124400,124400,1],[124401,124410,2],[124608,124638,1],[124640,124642,1],[124643,124643,3],[124644,124645,1],[124646,124646,3],[124647,124653,1],[124654,124655,3],[124656,124660,1],[124661,124661,3],[124670,124671,1],[124896,124902,1],[124904,124907,1],[124909,124910,1],[124912,124926,1],[124928,125124,1],[125136,125142,3],[125184,125251,1],[125252,125258,3],[125259,125259,1],[125264,125273,2],[126464,126467,1],[126469,126495,1],[126497,126498,1],[126500,126500,1],[126503,126503,1],[126505,126514,1],[126516,126519,1],[126521,126521,1],[126523,126523,1],[126530,126530,1],[126535,126535,1],[126537,126537,1],[126539,126539,1],[126541,126543,1],[126545,126546,1],[126548,126548,1],[126551,126551,1],[126553,126553,1],[126555,126555,1],[126557,126557,1],[126559,126559,1],[126561,126562,1],[126564,126564,1],[126567,126570,1],[126572,126578,1],[126580,126583,1],[126585,126588,1],[126590,126590,1],[126592,126601,1],[126603,126619,1],[126625,126627,1],[126629,126633,1],[126635,126651,1],[130032,130041,2],[131072,173791,5],[173824,178205,5],[178208,183981,5],[183984,191456,5],[191472,192093,5],[194560,195101,5],[196608,201546,5],[201552,210041,5],[917505,917505,3],[917536,917631,3],[917760,917999,3]];
const internal={"'":9,",":8,".":9,":":1,";":8,"\u00b7":1,"\u00b8":15,"\u02c2":15,"\u02c3":15,"\u02c4":15,"\u02c5":15,"\u02d2":15,"\u02d3":15,"\u02d4":15,"\u02d5":15,"\u02d6":15,"\u02d7":15,"\u02de":15,"\u02df":15,"\u02e5":15,"\u02e6":15,"\u02e7":15,"\u02e8":15,"\u02e9":15,"\u02ea":15,"\u02eb":15,"\u02ed":15,"\u02ef":15,"\u02f0":15,"\u02f1":15,"\u02f2":15,"\u02f3":15,"\u02f4":15,"\u02f5":15,"\u02f6":15,"\u02f7":15,"\u02f8":15,"\u02f9":15,"\u02fa":15,"\u02fb":15,"\u02fc":15,"\u02fd":15,"\u02fe":15,"\u02ff":15,"\u037e":8,"\u0387":1,"\u055a":15,"\u055b":15,"\u055c":15,"\u055e":15,"\u055f":1,"\u0589":8,"\u058a":15,"\u05f3":15,"\u05f4":1,"\u060c":8,"\u060d":8,"\u066b":15,"\u066c":8,"\u07f8":8,"\u109e":15,"\u109f":15,"\u19de":15,"\u19df":15,"\u1aa0":15,"\u1aa1":15,"\u1aa2":15,"\u1aa3":15,"\u1aa4":15,"\u1aa5":15,"\u1aa6":15,"\u1aa8":15,"\u1aa9":15,"\u1aaa":15,"\u1aab":15,"\u1aac":15,"\u1aad":15,"\u2018":9,"\u2019":9,"\u2024":9,"\u2027":1,"\u2044":8,"\u24b6":15,"\u24b7":15,"\u24b8":15,"\u24b9":15,"\u24ba":15,"\u24bb":15,"\u24bc":15,"\u24bd":15,"\u24be":15,"\u24bf":15,"\u24c0":15,"\u24c1":15,"\u24c2":15,"\u24c3":15,"\u24c4":15,"\u24c5":15,"\u24c6":15,"\u24c7":15,"\u24c8":15,"\u24c9":15,"\u24ca":15,"\u24cb":15,"\u24cc":15,"\u24cd":15,"\u24ce":15,"\u24cf":15,"\u24d0":15,"\u24d1":15,"\u24d2":15,"\u24d3":15,"\u24d4":15,"\u24d5":15,"\u24d6":15,"\u24d7":15,"\u24d8":15,"\u24d9":15,"\u24da":15,"\u24db":15,"\u24dc":15,"\u24dd":15,"\u24de":15,"\u24df":15,"\u24e0":15,"\u24e1":15,"\u24e2":15,"\u24e3":15,"\u24e4":15,"\u24e5":15,"\u24e6":15,"\u24e7":15,"\u24e8":15,"\u24e9":15,"\ua708":15,"\ua709":15,"\ua70a":15,"\ua70b":15,"\ua70c":15,"\ua70d":15,"\ua70e":15,"\ua70f":15,"\ua710":15,"\ua711":15,"\ua712":15,"\ua713":15,"\ua714":15,"\ua715":15,"\ua716":15,"\ua720":15,"\ua721":15,"\ua789":15,"\ua78a":15,"\uaa77":15,"\uaa78":15,"\uaa79":15,"\uaade":15,"\uaadf":15,"\uab5b":15,"\ufe13":1,"\ufe50":8,"\ufe52":9,"\ufe54":8,"\ufe55":1,"\uff07":9,"\uff0c":8,"\uff0e":9,"\uff1a":1,"\uff1b":8,"\ud805\udf3f":15,"\ud83c\udd30":15,"\ud83c\udd31":15,"\ud83c\udd32":15,"\ud83c\udd33":15,"\ud83c\udd34":15,"\ud83c\udd35":15,"\ud83c\udd36":15,"\ud83c\udd37":15,"\ud83c\udd38":15,"\ud83c\udd39":15,"\ud83c\udd3a":15,"\ud83c\udd3b":15,"\ud83c\udd3c":15,"\ud83c\udd3d":15,"\ud83c\udd3e":15,"\ud83c\udd3f":15,"\ud83c\udd40":15,"\ud83c\udd41":15,"\ud83c\udd42":15,"\ud83c\udd43":15,"\ud83c\udd44":15,"\ud83c\udd45":15,"\ud83c\udd46":15,"\ud83c\udd47":15,"\ud83c\udd48":15,"\ud83c\udd49":15,"\ud83c\udd50":15,"\ud83c\udd51":15,"\ud83c\udd52":15,"\ud83c\udd53":15,"\ud83c\udd54":15,"\ud83c\udd55":15,"\ud83c\udd56":15,"\ud83c\udd57":15,"\ud83c\udd58":15,"\ud83c\udd59":15,"\ud83c\udd5a":15,"\ud83c\udd5b":15,"\ud83c\udd5c":15,"\ud83c\udd5d":15,"\ud83c\udd5e":15,"\ud83c\udd5f":15,"\ud83c\udd60":15,"\ud83c\udd61":15,"\ud83c\udd62":15,"\ud83c\udd63":15,"\ud83c\udd64":15,"\ud83c\udd65":15,"\ud83c\udd66":15,"\ud83c\udd67":15,"\ud83c\udd68":15,"\ud83c\udd69":15,"\ud83c\udd70":15,"\ud83c\udd71":15,"\ud83c\udd72":15,"\ud83c\udd73":15,"\ud83c\udd74":15,"\ud83c\udd75":15,"\ud83c\udd76":15,"\ud83c\udd77":15,"\ud83c\udd78":15,"\ud83c\udd79":15,"\ud83c\udd7a":15,"\ud83c\udd7b":15,"\ud83c\udd7c":15,"\ud83c\udd7d":15,"\ud83c\udd7e":15,"\ud83c\udd7f":15,"\ud83c\udd80":15,"\ud83c\udd81":15,"\ud83c\udd82":15,"\ud83c\udd83":15,"\ud83c\udd84":15,"\ud83c\udd85":15,"\ud83c\udd86":15,"\ud83c\udd87":15,"\ud83c\udd88":15,"\ud83c\udd89":15,"\ud83c\udffb":15,"\ud83c\udffc":15,"\ud83c\udffd":15,"\ud83c\udffe":15,"\ud83c\udfff":15};
const probes=[["A","B"],["A","2"],["1","B"],["1","2"]];
// Only bridge differences discovered from synthetic punctuation probes. Keep all original substrings.
let icuSegmenter, disagreements;
function symbols(text) {
  if (typeof text!=='string') throw TypeError('Expected lyrics string');
  const chars=Array.from(text);
  const types=chars.map(c=>{
    const cp=c.codePointAt(0);let a=0,b=classes.length-1;
    while(a<=b){const mid=(a+b)>>1,range=classes[mid];if(cp<range[0])b=mid-1;else if(cp>range[1])a=mid+1;else return range[2];}
    return 0;
  });
  return {chars,types};
}
function relation(left,right) {
  if((left!==1&&left!==2)||(right!==1&&right!==2))return 0;
  return 1<<((left-1)*2+right-1);
}
function checkEngine(){
  icuSegmenter=new Intl.Segmenter('zh-CN',{granularity:'word'});
  disagreements=new Map();
  for(const [c,expected] of Object.entries(internal)){
    let seen=0;
    for(const [j,[a,b]] of probes.entries()){
      const sample=a+c+b;
      const first=icuSegmenter.segment(sample).containing(0);
      if(first?.isWordLike&&first.segment===sample)seen|=1<<j;
    }
    if(seen!==expected)disagreements.set(c,seen^expected);
  }
}
function segmentLocal(text){
  if(typeof text!=='string')throw TypeError('Expected lyrics string');
  if(!icuSegmenter)checkEngine();
  let adjusted=text;
  if(disagreements.size){
    const {chars,types}=symbols(text);
    for(let i=1;i<chars.length-1;i++){
      const changed=disagreements.get(chars[i]);
      if(!changed)continue;
      let a=i-1,b=i+1;
      while(a>0&&types[a]===3)a--;
      while(b+1<types.length&&types[b]===3)b++;
      const mask=relation(types[a],types[b]);
      if(changed&mask){
        const replacement=internal[chars[i]]&mask?(types[a]===1?'A':'1'):' ';
        chars[i]=replacement.repeat(chars[i].length);
      }
    }
    adjusted=chars.join('');
  }
  const output=[];
  for(const part of icuSegmenter.segment(adjusted)){
    if(part.isWordLike)output.push({start:part.index,word:text.slice(part.index,part.index+part.segment.length)});
  }
  return output;
}

// Shared quantized Croc encoder. SIMD batches and the fallback sum each output in the same order.

let spare,active;
const vector=n=>{
 if(!active||active.at+n>active.data.length)return new Float64Array(n);
 const start=active.at;active.at+=n;
 return active.data.subarray(start,start+n);
};
export function scoped(f){
 const previous=active;
 active=spare??{at:0,data:new Float64Array(262144)};spare=null;
 try{return f()}finally{
  active.data.fill(0,0,active.at);
  active.at=0;spare=active;active=previous;
  const simd=packed?.simd;if(simd)simd.heap.fill(0,simd.input);
 }
}

const silu = (x) => x / (1 + Math.exp(-x));
const decode = (s) =>
  Uint8Array.fromBase64 ? Uint8Array.fromBase64(s) : Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
let packed;
function decompress(raw) {
  if (model.bits === 8) return new Int8Array(raw.buffer, raw.byteOffset, raw.length);
  const width = model.bits,
    step = 2 * width + 1,
    maximum = (1 << (width - 1)) - 1;
  const result = new Float32Array(65537 * 16);
  let at = 0;
  for (let start = 0; start < raw.length; start += step) {
    const scale = raw[start] / maximum;
    let bits = 0,
      value = 0;
    for (let i = 1; i < step; i++) {
      value |= raw[start + i] << bits;
      bits += 8;
      while (bits >= width) {
        result[at++] = scale * ((value & ((1 << width) - 1)) - maximum);
        value >>>= width;
        bits -= width;
      }
    }
  }
  if (at !== result.length) throw Error('Invalid embedding shape');
  return result;
}
function expandTerms(w) {
  const src = w.lex;
  const keys = new Uint32Array(model.entries),
    values = new Uint32Array(model.entries);
  let p = 0,
    h = 0;
  for (let i = 0; i < keys.length; i++) {
    let step = 1,
      next;
    do {
      next = src[p++];
      h += (next & 127) * step;
      step *= 128;
    } while (next & 128);
    keys[i] = h;
    const tag = src[p++],
      code = src[p++];
    const fields = code === 255 ? src[p++] | (src[p++] << 8) | (src[p++] << 16) : w.book[code];
    values[i] = (tag << 24) | fields;
  }
  if (p !== src.length) throw Error('Unexpected table length');
  w.keys = keys;
  w.values = values;
}
function weights() {
  if (packed) return packed;
  const buffer = decode(payload),
    w = Object.create(null);
  for (const [key, [offset, n]] of Object.entries(layout)) {
    const pos = buffer.byteOffset + offset;
    if (key === 'base.q') w[key] = decompress(new Uint8Array(buffer.buffer, pos, n));
    else if (key === 'book') w[key] = new Uint32Array(buffer.buffer, pos, n);
    else if (["lex", "chars", "meaning", "offsets4"].includes(key)) w[key] = new Uint8Array(buffer.buffer, pos, n);
    else if (model.half && /^(a|cue)\..+\.weight$/.test(key)) w[key] = unpackHalf(buffer.buffer,pos,n);
    else w[key] = new Float32Array(buffer.buffer, pos, n);
  }
  expandTerms(w);
  const offsets = new Uint32Array(65537);
  let j = 0;
  for (let i = 0; i < offsets.length; i++) {
    while (j < w.keys.length && w.keys[j] >>> 16 < i) j++;
    offsets[i] = j;
  }
  w.offsets = offsets;
  buildIndices(w);
  w.simd = accelerate(w);
  packed = w;
  return w;
}

export function backend() {
  return weights().simd ? 'simd' : 'js';
}

function head(input, w, key) {
  const x = standardized(input, w, key);
  const hidden = layer(x, w, key + '.net.0', true);
  return layer(layer(hidden, w, key + '.net.3', true), w, key + '.net.5');
}
function hashGram(n) {
  n = Math.imul(n ^ (n >>> 16), 0x7feb352d);
  n = Math.imul(n ^ (n >>> 15), 0x846ca68b);
  return 1 + ((n ^ (n >>> 16)) & 65535);
}
function grams(word, w, row) {
  const chars = [];
  for (const c of word.trim()) {
    let n = c.codePointAt(0);
    if (n >= 65281 && n <= 65374) n -= 65248;
    chars.push(n >= 65 && n <= 90 ? n + 32 : n);
    if (chars.length === 24) break;
  }
  const q = w['base.q'],
    scale = w['base.step'];
  for (let p = 0; p < 3; p++) {
    const n = chars.length - p;
    for (let j = 0; j < n; j++) {
      let k = chars[j];
      if (p) k = Math.imul(k, 0x9e3779b1) ^ chars[j + 1] ^ 0xa511e9b3;
      if (p === 2) k = Math.imul(k, 0x85ebca77) ^ chars[j + 2] ^ 0xc2b2ae3d;
      const offset = 16 * hashGram(k);
      for (let z = 0; z < 16; z++) row[p * 16 + z] += q[offset + z];
    }
    const norm = Math.sqrt(Math.max(n, 1));
    for (let z = 0; z < 16; z++) row[p * 16 + z] *= scale[z] / norm;
  }
  return row;
}
function encode(keys, w) {
  const rows=slabs(keys.length,48);
  for(let i=0;i<rows.length;i++)grams(keys[i],w,rows[i]);
  const first = layer(
    rows,
    w,
    'base.encoder.0',
    true,
  );
  return layer(first, w, 'base.encoder.2', true);
}
function sumWords(words) {
  const sum = vector(64);
  for (const x of words) for (let d = 0; d < 64; d++) sum[d] += x[d];
  return sum;
}

// Lexical evidence is frozen at export. A candidate always points at contiguous input tokens.
function termIndex(key, w) {
  let h = 2166136261,
    tag = 17;
  for(let i=0;i<key.length;i++){
    const n=key.codePointAt(i); if(n>65535)i++;
    h = Math.imul(h ^ n, 16777619) >>> 0;
    tag = (tag * 31 + n) & 255;
  }
  const block = h >>> 16;
  for (let j = w.offsets[block]; j < w.offsets[block + 1]; j++) {
    if (w.keys[j] === h && w.values[j] >>> 24 === tag) return j;
  }
  return -1;
}
function lookup(key,w){
  const pos=termIndex(key,w);
  return pos<0?0:w.values[pos]&0xffffff;
}
// Check coverage without forcing callers to split or merge the same words as ICU.
// A keycap emoji may be a word-like digit in one engine and a symbol in another.
function verifyCoverage(text, tokens) {
  let cursor = 0;
  for (const { word, start } of wordsOf(text)) {
    for (const match of word.matchAll(/[0-9]\uFE0F?\u20E3|[\p{L}\p{Nd}\p{Nl}]/gu)) {
      if (match[0].endsWith('\u20E3')) continue;
      const index = start + match.index;
      while (cursor < tokens.length && tokens[cursor].end <= index) cursor++;
      const span = tokens[cursor];
      if (!span || span.start > index || span.end < index + match[0].length)
        throw RangeError('Incomplete token spans');
    }
  }
}
function wordsOf(text, supplied) {
  if (typeof text !== 'string') throw TypeError('Expected text');
  const parts = supplied === undefined ? segmentLocal(text) : supplied,
    tokens = [];
  if (!Array.isArray(parts)) throw TypeError('Expected token spans');
  let prev = 0,
    skipped = false;
  for (const p of parts) {
    if (!p || typeof p.word !== 'string' || !Number.isSafeInteger(p.start)) throw TypeError('Invalid token');
    const word = p.word.trim();
    const start = p.start + p.word.length - p.word.trimStart().length;
    if (
      supplied &&
      (!word ||
        word !== p.word ||
        p.end !== start + word.length ||
        start < prev ||
        text.slice(start, p.end) !== word)
    )
      throw RangeError('Mismatched token spans');
    if (supplied) skipped ||= /[\p{L}\p{Nd}\p{Nl}]/u.test(text.slice(prev, start));
    if (!word) continue;
    const gap = start === prev ? '+' : start === prev + 1 && text[prev] === ' ' ? ' ' : '|';
    prev = start + word.length;
    tokens.push({ word, start, end: prev, gap });
  }
  if (supplied && (skipped || /[\p{L}\p{Nd}\p{Nl}]/u.test(text.slice(prev)))) verifyCoverage(text, tokens);
  return tokens;
}
export function segment(text) {
  return wordsOf(text).map(({ word, start, end }) => ({ word, start, end }));
}
function collectLiteral(tokens, w, phrases) {
  const rows = new Map(),
    types = new Set();
  for (let i = 0; i < tokens.length; i++) {
    let word = tokens[i].word;
    for (let j = i; j < tokens.length && j < i + (phrases ? 4 : 1); j++) {
      if (j > i) {
        const t = tokens[j];
        if (t.gap === '|') break;
        word += (t.gap === ' ' ? ' ' : '') + t.word;
        if (word.length > 24 && Array.from(word).length > 24) break;
      }
      const key = word.toLowerCase();
      const prior = rows.get(key);
      const code = prior?.code ?? lookup(key, w);
      if (j > i && !(code >>> 8)) continue;
      if (j === i) types.add(key);
      if (prior) prior.places.push([i, j]);
      else rows.set(key, { word, key, code, places: [[i, j]] });
    }
  }
  return { rows: Array.from(rows.values()), types: types.size };
}
function lexical(row, tokens, types) {
  const { key, places, code } = row,
    n = tokens.length,
    count = places.length;
  let width = 4,
    first = 0,
    last = 0;
  for (const [a, b] of places) {
    width = Math.min(width, b - a + 1);
    first += Number(!a || tokens[a].gap === '|');
    last += Number(b + 1 === n || tokens[b + 1].gap === '|');
  }
  const start = places[0][0],
    end = places[count - 1][1];
  const d = (code & 255) / 20,
    h = ((code >>> 8) & 255) / 20,
    r = (code >>> 16) / 20;
  const df = Math.expm1(d),
    hits = Math.expm1(h),
    extras = Math.expm1(r);
  return [
    Math.log1p(n),
    Math.log1p(types),
    n / types,
    Math.log1p(count),
    (count / n) * 100,
    start / n,
    (end - start) / n,
    width,
    first / count,
    last / count,
    Math.log1p(Array.from(key).length),
    +/^[\x00-\x7F]+$/.test(key),
    +/^\p{Nd}+$/u.test(key),
    +/[一-鿿]/.test(key),
    +/[぀-ヿ]/.test(key),
    +/[가-힯]/.test(key),
    d,
    h,
    r,
    (hits + 0.4) / (df + 3),
    (extras + 0.3) / (df + extras + 3),
    (Math.min(df, hits) + 0.05) / (df + 0.5),
    +(h > 0),
    +(r > 0),
  ];
}
function pick(frame, opts) {
  // Preserve every nonoverlapping occurrence of a chosen type, including its original casing.
  const taken = new Uint8Array(frame.tokens.length);
  const chosen = [];
  for (const row of frame.rows) {
    if (row.score < opts.threshold || (opts.limit && chosen.length >= opts.limit)) break;
    const spans = [];
    for (const [i, j] of row.places) {
      let clash = false;
      for (let k = i; k <= j; k++)
        if (taken[k]) {
          clash = true;
          break;
        }
      if (clash) continue;
      spans.push([i, j]);
      taken.fill(1, i, j + 1);
    }
    if (spans.length) chosen.push({ row, spans });
  }
  return chosen;
}

// Predict both polarities only for selected terms. A supplied background changes final colors only.
function paint(raw, sum, size, lyrics, w) {
  if (!raw.length) return [];
  const rows = raw.map((x) => {
    const v = vector(128);
    v.set(x);
    for (let j = 0; j < 64; j++) v[j + 64] = lyrics ? sum[j] / size : (sum[j] - x[j]) / Math.max(size - 1, 1);
    return v;
  });
  const hidden = layer(rows, w, 'base.head.0', true);
  const origin = layer(hidden, w, 'base.head.2');
  const data = raw.map((x, i) => {
    const z = vector(132);
    z.set(x);
    z.set(hidden[i], 64);
    for (let d = 0; d < 3; d++) z[d + 128] = origin[i][d] * w['base.scale'][d] + w['base.center'][d];
    z[131] = Number(lyrics);
    return z;
  });
  const offsets = head(data, w, 'c');
  return offsets.map((v, i) => v.map((p, d) => data[i][128 + (d % 3)] + 18 * Math.tanh(p / 3)));
}
function rgb(v, start) {
  return FoliaColor.oklchToHex(
    FoliaColor.oklabToOklch({
      L: Math.min(1, Math.max(0, v[start] / 100)),
      a: v[start + 1] / 100,
      b: v[start + 2] / 100,
    }),
  ).toLowerCase();
}
function readable(hex, bg, minimum) {
  if (!bg || FoliaColor.getContrastRatio(hex, bg) >= minimum) return hex;
  // Try both poles because a mid-tone background may not allow the preferred direction.
  const origin = FoliaColor.hexToOklch(hex);
  let best,
    loss = Infinity;
  for (const endpoint of ['#000000', '#ffffff']) {
    if (FoliaColor.getContrastRatio(endpoint, bg) < minimum) continue;
    let yes = endpoint === '#000000' ? 0 : 1,
      no = origin.L,
      valid = endpoint;
    for (let i = 0; i < 11; i++) {
      const L = (yes + no) * 0.5,
        probe = FoliaColor.oklchToHex({ ...origin, L });
      if (FoliaColor.getContrastRatio(probe, bg) >= minimum) {
        yes = L;
        valid = probe;
      } else no = L;
    }
    const cost = FoliaColor.getOklabDistance(hex, valid);
    if (cost < loss) {
      loss = cost;
      best = valid;
    }
  }
  if (!best) throw RangeError('Unreachable contrast');
  return best.toLowerCase();
}
function swatch(labs, o) {
  const rawLight = rgb(labs, 0),
    rawDark = rgb(labs, 3);
  const light = readable(rawLight, o.lightBackground, o.minContrast);
  const dark = readable(rawDark, o.darkBackground, o.minContrast);
  let color = light;
  if (o.background) {
    const isLight =
      FoliaColor.getContrastRatio('#000000', o.background) >=
      FoliaColor.getContrastRatio('#ffffff', o.background);
    color = readable(isLight ? rawLight : rawDark, o.background, o.minContrast);
  }
  return { light, dark, color, rawLight, rawDark };
}

const cueRoles={"known":["amber","black","blue","bright","brown","chocolate","cold","dark","golden","gray","green","grey","happy","indigo","orange","pink","purple","red","rosy","sad","silver","violet","warm","white","yellow","乳白","亮白","亮白色","亮紫","亮红","全黑","冬天","冰冷","冷清","冷漠","午夜","咖啡色","哭泣","喜悦","土褐","墨绿","夏天","大红","天蓝","天青","孤独","宁静","宝蓝","希望","平静","幸福","幽暗","忧郁","快乐","恐惧","悲伤","愤怒","日出","明亮","明黄","春天","晨曦","晴朗","暗灰","暗紫","暗红","暗红色","暗黑","暮色","月光","杏色","栗色","桃红","梦幻","棕","棕黄","橘","橘色","橙","橙色","橙黄","欢笑","水蓝","泪水","洁白","浅灰","浅红","浅绿","浅绿色","浅黄","浑浊","海蓝","淡紫","淡绿","淡蓝","淡黄","淡黄色","深夜","深紫","深绿","深蓝","深蓝色","清晨","清澈","温暖","温柔","湖蓝","湛蓝","漆黑","火红","灰","灰暗","灰白","灰色","灰蒙蒙","灰黑","热情","热烈","狂暴","玫红","白","白白","破旧","碧绿","碧蓝","离别","秋天","笑声","米白","粉","粉紫","粉红","粉红色","粉色","紫","紫红","紫色","红","红红","红色","红艳","纯白","绝望","绿","绿绿","绿色","艳红","草绿","蓝","蓝紫","蓝色","蓝蓝","褐","褐色","重逢","金色","金黄","银白","阳光","阴沉","青","青翠","青翠色","青色","靛青","鲜红","黄","黄昏","黄色","黄黄","黎明","黑","黑暗","黑沉","黑漆漆","黑色","黑黑","黛色","黝黑"],"direct":["amber","brown","chocolate","golden","gray","grey","indigo","orange","pink","purple","rosy","silver","violet","乳白","亮白","亮白色","亮紫","亮红","全黑","咖啡色","土褐","墨绿","大红","天蓝","天青","宝蓝","明黄","暗灰","暗紫","暗红","暗红色","暗黑","杏色","栗色","桃红","棕","棕黄","橘","橘色","橙","橙色","橙黄","水蓝","浅灰","浅红","浅绿色","浅黄","海蓝","淡紫","淡绿","淡蓝","淡黄","淡黄色","深绿","深蓝色","湖蓝","灰","灰暗","灰白","灰蒙蒙","灰黑","玫红","白","白白","碧蓝","米白","粉","粉紫","粉红","粉红色","紫","紫红","红","红红","红艳","纯白","绿","绿绿","艳红","草绿","蓝","蓝紫","蓝蓝","褐","褐色","金黄","青","青翠","青翠色","青色","靛青","黄","黄黄","黑","黑暗","黑沉","黑漆漆","黑黑","黛色","黝黑"],"endings":"红橙黄绿青蓝紫粉灰黑白金银棕褐","conjunction":["和","而","但","与","又","或","还有","以及","但是","可是","and","or","but","yet"],"link":["的","地","得","之","像","一样","般","一个","一片","那","这","个","片","a","an","the","of"],"verb":["是","有","变成","变得","显得","看起来","变","成","映","出","了","闪","着","透","泛","is","was","becomes","looks","seems"]};
// Use the same float32 reduction order in WebAssembly and JavaScript. All scratch slots are private.
function accelerate(w) {
  if (typeof WebAssembly === 'undefined') return;
  let api;
  try {
    api = new WebAssembly.Instance(new WebAssembly.Module(decode(kernel))).exports;
  } catch {
    return;
  }
  const heap = new Float32Array(api.memory.buffer);
  let p = 32768,
    stride = 0,
    block = 0;
  const slots = Object.create(null);
  for (const key of Object.keys(w)) {
    if (!key.endsWith('.weight')) continue;
    const name = key.slice(0, -7),
      a = w[key],
      b = w[name + '.bias'];
    const n = b.length,
      width = a.length / n;
    if (n % 8) continue;
    stride = Math.max(stride, width);
    block = Math.max(block, n);
    slots[name] = [4 * p, 4 * (p + a.length)];
    for (let k = 0; k < n; k += 8)
      for (let j = 0; j < width; j++) for (let i = 0; i < 8; i++) heap[p++] = a[(k + i) * width + j];
    heap.set(b, p);
    p += n;
  }
  const count = Math.min(96, 4 * Math.floor((heap.length - p) / (4 * (stride + block))));
  if (count < 4) throw Error('Unexpected layer sizes');
  return { api, heap, slots, input: p, output: p + count * stride, count };
}
function slabs(n, width) {
  const values = vector(n * width),
    rows = new Array(n);
  for (let i = 0; i < n; i++) rows[i] = values.subarray(i * width, (i + 1) * width);
  return rows;
}
function layer(xs, w, name, activate = false) {
  if (!xs.length) return [];
  const a = w[name + '.weight'],
    b = w[name + '.bias'],
    width = xs[0].length,
    n = b.length;
  if (width * n !== a.length) throw Error('Unexpected input width');
  const result = vector(xs.length * n);
  const batch = w.simd,
    slot = batch?.slots[name];
  if (slot) {
    const { input, output, heap, api } = batch;
    for (let at = 0; at < xs.length; at += batch.count) {
      const count = Math.min(batch.count, xs.length - at);
      for (let j = 0; j < count; j++) heap.set(xs[at + j], input + j * width);
      api.batch(slot[0], slot[1], input * 4, output * 4, width, n, count);
      result.set(heap.subarray(output, output + n * count), n * at);
    }
  } else if (n % 8 === 0) {
    const f = Math.fround,
      temp = new Float32Array(width);
    for (let r = 0; r < xs.length; r++) {
      temp.set(xs[r]);
      for (let i = 0; i < n; i += 8) {
        let t0 = b[i],
          t1 = b[i + 1],
          t2 = b[i + 2],
          t3 = b[i + 3],
          t4 = b[i + 4],
          t5 = b[i + 5],
          t6 = b[i + 6],
          t7 = b[i + 7];
        for (let j = 0, p = i * width; j < width; j++, p++) {
          const z = temp[j];
          if (z === 0) continue;
          t0 = f(t0 + f(a[p] * z));
          t1 = f(t1 + f(a[p + width] * z));
          t2 = f(t2 + f(a[p + 2 * width] * z));
          t3 = f(t3 + f(a[p + 3 * width] * z));
          t4 = f(t4 + f(a[p + 4 * width] * z));
          t5 = f(t5 + f(a[p + 5 * width] * z));
          t6 = f(t6 + f(a[p + 6 * width] * z));
          t7 = f(t7 + f(a[p + 7 * width] * z));
        }
        const at = r * n + i;
        result[at] = t0;
        result[at + 1] = t1;
        result[at + 2] = t2;
        result[at + 3] = t3;
        result[at + 4] = t4;
        result[at + 5] = t5;
        result[at + 6] = t6;
        result[at + 7] = t7;
      }
    }
  } else {
    for (let r = 0; r < xs.length; r++) {
      const x = xs[r];
      for (let i = 0; i < n; i++) {
        let t = b[i];
        for (let j = 0, p = i * width; j < width; j++, p++) t += a[p] * x[j];
        result[r * n + i] = t;
      }
    }
  }
  if (activate) for (let i = 0; i < result.length; i++) result[i] = silu(result[i]);
  return xs.map((_, i) => result.subarray(i * n, (i + 1) * n));
}
function standardized(input, w, key, rowWidth) {
  const center = w[key + '.center'],
    inv = w[key + '.inverse'],
    width = center.length;
  const rows = slabs(input.length, rowWidth ?? width);
  for (let i = 0; i < rows.length; i++) {
    const x = input[i],
      v = rows[i];
    for (let j = 0; j < width; j++) v[j] = Math.max(-6, Math.min(6, (x[j] - center[j]) * inv[j]));
  }
  return rows;
}

// Roll the fingerprint over each token just once per start. Construct multiword text only on a hit.
function collect(tokens, w, phrases) {
  const words = tokens.map((t) => t.word.toLowerCase());
  // A custom split can change Greek sigma casing or bisect a surrogate pair.
  if (tokens.some((t) => /Σ|[\uD800-\uDBFF]$/.test(t.word))) return collectLiteral(tokens, w, phrases);
  const byKey = new Map(),
    unique = new Set();
  for (let i = 0; i < tokens.length; i++) {
    const unit = words[i];
    unique.add(unit);
    let h = 2166136261,
      tag = 17,
      size = 0;
    for (let j = i; j < tokens.length && j < i + (phrases ? 4 : 1); j++) {
      const { word, gap } = tokens[j];
      if (j > i) {
        if (gap === '|') break;
        if (gap === ' ') {
          h = Math.imul(h ^ 32, 16777619) >>> 0;
          tag = (tag * 31 + 32) & 255;
          size++;
        }
      }
      size += word.length;
      if (j > i && size > 24) {
        let count = 0;
        for (let a = i; a <= j; a++)
          count += Array.from(tokens[a].word).length + +(a > i && tokens[a].gap === ' ');
        if (count > 24) break;
      }
      const part = words[j];
      for (let a = 0; a < part.length; a++) {
        const cp = part.codePointAt(a);
        if (cp > 65535) a++;
        h = Math.imul(h ^ cp, 16777619) >>> 0;
        tag = (tag * 31 + cp) & 255;
      }
      const block = h >>> 16;
      let code = 0;
      for (let p = w.offsets[block]; p < w.offsets[block + 1]; p++) {
        if (w.keys[p] === h && w.values[p] >>> 24 === tag) {
          code = w.values[p] & 0xffffff;
          break;
        }
      }
      if (j > i && !(code >>> 8)) continue;
      let surface = tokens[i].word;
      for (let a = i + 1; a <= j; a++) surface += (tokens[a].gap === ' ' ? ' ' : '') + tokens[a].word;
      const key = j === i ? unit : surface.toLowerCase();
      const had = byKey.get(key);
      if (had) had.places.push([i, j]);
      else byKey.set(key, { key, word: surface, places: [[i, j]], code });
    }
  }
  return { rows: Array.from(byKey.values()), types: unique.size, byKey, words };
}

// Reuse the ICU token map, the whole-song signal and each row's lexical vector in both passes.
function firstPass(tokens, phrases) {
  if (!tokens.length) return { rows: [], tokens, raw: [], sum: vector(64) };
  const w = weights();
  const { rows, types, byKey: initial, words } = collect(tokens, w, phrases);
  const emb = encode(
    rows.map((r) => r.key),
    w,
  );
  const byKey = initial ?? new Map();
  for (let j = 0; j < rows.length; j++) {
    const r = rows[j];
    r.x = emb[j];
    if (!initial) byKey.set(r.key, r);
  }
  const unit = tokens.map((t, i) => byKey.get(words ? words[i] : t.word.toLowerCase()));
  const raw = unit.map((r) => r.x),
    sum = sumWords(raw);
  const ctx = sum.map((v) => v / raw.length);
  const data = slabs(rows.length, 152);
  for (let i = 0; i < rows.length; i++) {
    const row = rows[i],
      input = data[i];
    row.lex = lexical(row, tokens, types);
    input.set(row.x);
    input.set(row.lex, 64);
    input.set(ctx, 88);
  }
  const score = head(data, w, 'r');
  for (let i = 0; i < rows.length; i++) rows[i].score = 1 / (1 + Math.exp(-score[i][0]));
  rows.sort((a, b) => b.score - a.score);
  return { rows, tokens, raw, sum, ctx, byKey, unit, types };
}

// Extend ICU boundaries only inside continuous CJK text. Known phrases already have a first-pass score.
const noGlyph = [0, 0, 0, 0, 0];
const noEvidence = [0, 0, 0, 0];
function glyphTable(w) {
  if (w.glyphs) return w.glyphs;
  const table = new Map(),
    codes = w.characters;
  for (let i = 0; i < codes.length; i += 3) table.set(codes[i], unpackGlyph(codes[i + 1], codes[i + 2]));
  w.glyphs = table;
  return table;
}
function unpackGlyph(f, b) {
  return [(f & 255) / 20, ((f >>> 8) & 255) / 20, (f >>> 16) / 20, (b & 255) / 20, (b >>> 8) / 20];
}
function atomEvidence(row) {
  const c = row.code;
  return [row.score, (c & 255) / 20, ((c >>> 8) & 255) / 20, (c >>> 16) / 20];
}
function inspectFrame(frame, w) {
  const byKey = frame.byKey ?? new Map();
  if (!frame.byKey) for (const row of frame.rows) byKey.set(row.key, row);
  const glyphs = glyphTable(w);
  const unit = frame.unit ?? frame.tokens.map((t) => byKey.get(t.word.toLowerCase()));
  const atom = unit.map((r) => r.atom ?? (r.atom = atomEvidence(r)));
  const first = (key) => glyphs.get(key.charCodeAt(0)) ?? noGlyph;
  const last = (key) => glyphs.get(key.charCodeAt(key.length - 1)) ?? noGlyph;
  return { byKey, unit, atom, first, last };
}
function propose(frame, info) {
  const { tokens } = frame;
  const next = new Map();
  const valid = tokens.map(({ word }) => word.length <= 5 && /^[一-鿿ぁ-ヿ]+$/u.test(word));
  for (let i = 0; i < tokens.length - 1; i++) {
    if (!valid[i]) continue;
    let key = tokens[i].word;
    for (let j = i + 1; j < tokens.length && j <= i + 3; j++) {
      if (!valid[j] || tokens[j].gap !== '+') break;
      key += tokens[j].word;
      if (key.length > 6) break;
      if (info.byKey.has(key)) continue;
      const had = next.get(key);
      if (had) had.places.push([i, j]);
      else next.set(key, { word: key, key, places: [[i, j]], code: 0 });
    }
  }
  return Array.from(next.values());
}
function spanFeatures(frame, info, { key, places }) {
  const { tokens } = frame;
  const [i, j] = places[0],
    { atom, first, last } = info;
  const left = atom[i],
    right = atom[j];
  const before = atom[i - 1] ?? noEvidence,
    after = atom[j + 1] ?? noEvidence;
  let min = left[0],
    max = left[0],
    df = 0,
    head = 0,
    tail = 0;
  for (let k = i; k <= j; k++) {
    min = Math.min(min, atom[k][0]);
    max = Math.max(max, atom[k][0]);
    df += atom[k][1];
  }
  for (const [a, b] of places) {
    head += +(!a || tokens[a].gap === '|');
    tail += +(b + 1 === tokens.length || tokens[b + 1].gap === '|');
  }
  const f = first(key),
    l = last(key);
  return [
    key.length,
    j - i + 1,
    tokens[i].word.length,
    tokens[j].word.length,
    +/[ぁ-ヿ]/u.test(key),
    +/^[ぁ-ヿ]/u.test(key),
    +/[ぁ-ヿ]$/u.test(key),
    Math.log1p(places.length),
    i / tokens.length,
    head / places.length,
    tail / places.length,
    min,
    max,
    df / (j - i + 1),
    ...left,
    ...right,
    before[0],
    before[1],
    after[0],
    after[1],
    ...f,
    ...l,
    f[3] - f[4],
    l[4] - l[3],
    f[1] - f[0],
    l[1] - l[0],
  ];
}

// Expand compact offsets at first use. Read 4-bit semantic channels only for the reranked pool.
function unpackHalf(buffer, offset, n) {
  const list = new Uint16Array(buffer, offset, n);
  const values = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const bits = list[i],
      e = (bits >> 10) & 31,
      m = bits & 1023;
    values[i] = (bits & 32768 ? -1 : 1) * (e ? (1 + m / 1024) * 2 ** (e - 15) : m * 2 ** -24);
  }
  return values;
}
function buildIndices(w) {
  const data = w.chars;
  const count = data.length / 7;
  const table = new Map(),
    glyphIndex = new Map();
  for (let i = 0; i < count; i++) {
    const p = i * 7;
    const c = data[p] | (data[p + 1] << 8);
    const a = data[p + 2] | (data[p + 3] << 8) | (data[p + 4] << 16);
    const b = data[p + 5] | (data[p + 6] << 8);
    table.set(c, unpackGlyph(a, b));
    glyphIndex.set(c, i);
  }
  w.glyphs = table;
  w.glyphIndex = glyphIndex;
  const colorSlot = new Uint32Array(model.entries),
    senseSlot = new Uint32Array(model.entries);
  let c = Math.ceil(model.entries / 8),
    s = c;
  for (let i = 0; i < model.entries; i++) {
    const test = 1 << (i & 7);
    if (w.offsets4[i >> 3] & test) {
      colorSlot[i] = c;
      c += 3;
    }
    if (w.meaning[i >> 3] & test) {
      senseSlot[i] = s;
      s += model.dim / 2;
    }
  }
  w.colorSlot = colorSlot;
  w.senseSlot = senseSlot;
  w.glyphStart = s;
  if (c !== w.offsets4.length || s + (count * model.dim) / 2 !== w.meaning.length)
    throw Error('Misaligned vocabulary');
}
function readSemantic(out, at, w, p) {
  if (!p) return;
  for (let i = 0; i < model.dim; i += 2) {
    const v = w.meaning[p++];
    out[at + i] = ((v & 15) - 7) / 7;
    out[at + i + 1] = ((v >> 4) - 7) / 7;
  }
}
function semanticInput(out, r, w, frame) {
  const d = model.dim;
  let p = model.columns;
  if (model.semantic !== 'chars') {
    if (!r.novel) readSemantic(out, p, w, w.senseSlot[termIndex(r.key, w)]);
    p += d;
  }
  if (model.semantic !== 'word') {
    const key = Array.from(r.key);
    const chars = [key[0], key[key.length - 1], key.length > 2 ? key[key.length >> 1] : ''];
    for (const c of chars) {
      const id = w.glyphIndex.get(c.codePointAt(0));
      if (id !== undefined) readSemantic(out, p, w, w.glyphStart + (id * d) / 2);
      p += d;
    }
  }
  if (model.neighbors) {
    const [a, b] = r.places[0],
      { tokens } = frame;
    for (let n = 0; n < model.neighbors; n++) {
      const j = n % 2 ? b + 1 + (n >> 1) : a - 1 - (n >> 1);
      if (j >= 0 && j < tokens.length) {
        let ok = true;
        for (let z = Math.min(j, b) + 1; z <= Math.max(j, a); z++) if (tokens[z].gap === '|') ok = false;
        if (ok) {
          const term = frame.unit[j].key;
          let pos = w.senseSlot[termIndex(term, w)];
          if (!pos) {
            const id = w.glyphIndex.get(term.charCodeAt(j < a ? term.length - 1 : 0));
            if (id !== undefined) pos = w.glyphStart + (id * d) / 2;
          }
          readSemantic(out, p, w, pos);
        }
      }
      p += d;
    }
  }
  return out;
}
function tint(cols, keys, w) {
  for (let i = 0; i < cols.length; i++) {
    const p = w.colorSlot[termIndex(keys[i], w)];
    if (!p) continue;
    for (let j = 0; j < 3; j++) {
      const v = w.offsets4[p + j];
      cols[i][2 * j] += model.tintStep * ((v & 15) - 7);
      cols[i][2 * j + 1] += model.tintStep * ((v >> 4) - 7);
    }
  }
  return cols;
}

// Score a compact pool of known terms and novel spans. Never supply labels as model features.
const fullPool = 40,
  extraPool = 12;
const zeroEmbedding = vector(64);
function rankPool(frame, info, w, phrases) {
  const rows = frame.rows.slice(0, fullPool);
  if (!phrases) return rows;
  const more = propose(frame, info);
  if (!more.length) return rows;
  const data = more.map((r) => spanFeatures(frame, info, r));
  const z = layer(layer(standardized(data, w, 'p'), w, 'p.net.0', true), w, 'p.net.2');
  for (let i = 0; i < more.length; i++) {
    more[i].novel = true;
    more[i].score = 1 / (1 + Math.exp(-z[i][0]));
  }
  more.sort((a, b) => b.score - a.score);
  const extra = more.slice(0, extraPool);
  const xs = encode(
    extra.map((r) => r.key),
    w,
  );
  for (let j = 0; j < extra.length; j++) {
    extra[j].x = xs[j];
    rows.push(extra[j]);
  }
  return rows;
}
function localStatistics(frame, info) {
  const { tokens } = frame;
  const n = tokens.length;
  const start = new Int32Array(n),
    end = new Int32Array(n),
    peak = new Float32Array(n);
  let lines = 0;
  for (let i = 0; i < n; i++) {
    const head = i === 0 || tokens[i].gap === '|';
    if (head) lines++;
    start[i] = head ? i : start[i - 1];
    peak[i] = info.atom[i][0];
  }
  for (let i = n - 1; i >= 0; i--) end[i] = i + 1 === n || tokens[i + 1].gap === '|' ? i : end[i + 1];
  let mass = 0;
  for (const r of frame.rows) {
    mass += r.score;
    for (const [i, j] of r.places)
      if (j > i) {
        for (let k = i; k <= j; k++) peak[k] = Math.max(peak[k], r.score);
      }
  }
  return { start, end, peak, lines, mass, types: frame.types ?? new Set(info.unit).size };
}
function neighbors(frame, info, local, r) {
  const { start, end, peak } = local,
    { tokens } = frame,
    { atom } = info;
  let a = 0,
    b = 0,
    size = 0,
    competition = 0,
    frequency = 0,
    crowding = 0,
    max = 0,
    first = 0,
    final = 0;
  let joinedLeft = 0,
    joinedRight = 0,
    left = 0,
    right = 0;
  for (const [i, j] of r.places) {
    const lo = start[i],
      hi = end[j],
      width = hi - lo + 1;
    first += +(lo === 0);
    final += +(hi === tokens.length - 1);
    a += (i - lo) / width;
    b += (hi - j) / width;
    size += Math.log1p(width);
    joinedLeft += +(i > 0 && tokens[i].gap === '+');
    joinedRight += +(j + 1 < tokens.length && tokens[j + 1].gap === '+');
    if (i > lo) left += atom[i - 1][0];
    if (j < hi) right += atom[j + 1][0];
    let comp = 0;
    for (let k = i; k <= j; k++) {
      comp = Math.max(comp, peak[k]);
      frequency += atom[k][1] / (j - i + 1);
    }
    competition += comp;
    let s = 0;
    for (let k = Math.max(lo, i - 4); k <= Math.min(hi, j + 4); k++) {
      if (k < i || k > j) {
        s += peak[k];
        max = Math.max(max, peak[k]);
      }
    }
    crowding += s;
  }
  const scale = 1 / r.places.length;
  return [a, b, size, competition, frequency, crowding, first, final, left, right, joinedLeft, joinedRight]
    .map((v) => v * scale)
    .concat(max);
}
function contextRows(frame, info, rows) {
  const { raw, sum, tokens } = frame;
  const ctx = frame.ctx ?? sum.map((v) => v / raw.length);
  const local = localStatistics(frame, info);
  const cut = frame.rows[15]?.score ?? 0;
  const data = slabs(rows.length, 320);
  return rows.map((r, index) => {
    const [i, j] = r.places[0];
    const rank = r.novel ? index - Math.min(frame.rows.length, fullPool) : index;
    const score = r.score;
    const logit = Math.log(Math.max(1e-6, score) / Math.max(1e-6, 1 - score));
    const f = info.first(r.key),
      l = info.last(r.key);
    const stats = [
      logit,
      score,
      +!!r.novel,
      Math.log1p(rank),
      score - cut,
      cut,
      frame.rows[0].score,
      Math.log1p(local.mass),
      Math.log1p(local.lines),
      local.mass / local.types,
      +(r.word !== r.key),
      +/^[A-Z][a-z]/.test(r.word),
      +/^[A-Z]+$/.test(r.word),
      ...(r.lex ?? lexical(r, tokens, local.types)),
      ...neighbors(frame, info, local, r),
      ...f,
      ...l,
      f[1] - f[0],
      l[1] - l[0],
      f[3] - f[4],
      l[4] - l[3],
    ];
    const x = data[index];
    x.set(stats);
    x.set(r.x, stats.length);
    x.set(ctx, stats.length + 64);
    x.set(raw[i - 1] ?? zeroEmbedding, stats.length + 128);
    x.set(raw[j + 1] ?? zeroEmbedding, stats.length + 192);
    return x;
  });
}

// Describe where a type enters the song, the surrounding vocabulary, and repeated phrases.
function discourse(frame, info, rows) {
  const t = frame.tokens,
    unit = info.unit,
    n = t.length;
  const line = new Int32Array(n),
    begins = [0],
    types = new Int32Array(n + 1),
    mass = new Float64Array(n + 1);
  const cadence = new Int32Array(n + 1),
    hits = new Float64Array(n + 1),
    prefix = new Int32Array(n + 1);
  const spacing = (i) => (i > 0 && i < n ? Math.min(20, t[i].start - t[i - 1].end) : 0);
  const points = new Map(),
    repeats = new Map();
  let total = 0,
    hash = 0;
  for (let i = 0; i < n; i++) {
    const token = unit[i];
    if (i && t[i].gap === '|') {
      begins.push(i);
      hash = 0;
    }
    line[i] = begins.length - 1;
    const known = points.get(token);
    if (known === undefined) points.set(token, points.size + 1);
    const id = known ?? points.size;
    types[i + 1] = points.size;
    hash = (Math.imul(hash, 16777619) ^ id) >>> 0;
    if (i + 1 === n || t[i + 1].gap === '|') {
      repeats.set(hash, (repeats.get(hash) ?? 0) + 1);
      cadence[line[i]] = hash;
    }
    const weight = token.score;
    total += weight;
    hits[i + 1] = total;
    mass[i + 1] = mass[i] + (known === undefined ? weight : 0);
    prefix[i + 1] = prefix[i] + +(known === undefined && weight > 0.32);
  }
  begins.push(n);
  const starts = t[0].start,
    length = Math.max(1, t[n - 1].end - starts);
  const ref = rows.filter((r) => !r.novel);
  const num = Math.max(1, ref.length),
    crowd = new Int32Array(n + 1);
  for (const r of ref) crowd[r.places[0][0] + 1]++;
  for (let i = 0; i < n; i++) crowd[i + 1] += crowd[i];
  return rows.map((r) => {
    const v = r.places;
    const [i, j] = v[0],
      [a, b] = v[v.length - 1];
    const clause = line[i],
      lo = begins[clause],
      hi = begins[clause + 1];
    const w = hi - lo,
      anchor = Math.max(1, mass[n]);
    let repeated = 0,
      distinct = 0,
      last = -1,
      maxRepeat = 0;
    let links = 0,
      front = 0,
      back = 0;
    for (const [u, z] of v) {
      const group = line[u],
        count = repeats.get(cadence[group] >>> 0);
      maxRepeat = Math.max(maxRepeat, count);
      repeated += 1 / count;
      if (group !== last) distinct++;
      if (u && unit[u - 1] === unit[i - 1]) front++;
      if (z + 1 < n && unit[z + 1] === unit[j + 1]) back++;
      if (u && z + 1 < n && unit[u - 1] === unit[i - 1] && unit[z + 1] === unit[j + 1]) links++;
      last = group;
    }
    const k = v.length,
      L = Math.max(0, i - 10),
      R = Math.min(n, j + 11);
    return [
      Math.log1p(i),
      Math.log(n - b),
      Math.log1p(clause),
      clause / (begins.length - 1),
      Math.log1p(types[i]),
      types[i] / points.size,
      types[b + 1] / points.size,
      mass[i] / anchor,
      mass[b + 1] / anchor,
      Math.log1p(mass[i]),
      Math.log1p(prefix[i]),
      prefix[i] / Math.max(1, prefix[n]),
      crowd[i] / num,
      crowd[b + 1] / num,
      Math.log1p(crowd[i]),
      (t[i].start - starts) / length,
      (t[b].end - starts) / length,
      Math.log1p(spacing(i)),
      Math.log1p(spacing(j + 1)),
      +!!(i && spacing(i) > 1),
      Math.log1p(w),
      (i - lo) / w,
      (hi - j - 1) / w,
      Math.log1p(begins.length - 1),
      (hits[hi] - hits[lo]) / w,
      (types[hi] - types[lo]) / w,
      (mass[hi] - mass[lo]) / w,
      (crowd[hi] - crowd[lo]) / w,
      (hits[R] - hits[L]) / (R - L),
      (types[R] - types[L]) / (R - L),
      (mass[R] - mass[L]) / (R - L),
      (crowd[R] - crowd[L]) / (R - L),
      Math.log1p(maxRepeat),
      Math.log1p(repeated),
      repeated / k,
      distinct / k,
      links / k,
      front / k,
      back / k,
      Math.log1p(a - i),
      info.atom[i - 1]?.[1] ?? 0,
      info.atom[j + 1]?.[1] ?? 0,
      info.atom[i - 1]?.[2] ?? 0,
      info.atom[j + 1]?.[2] ?? 0,
      info.atom[i - 2]?.[0] ?? 0,
      info.atom[j + 2]?.[0] ?? 0,
      info.atom[i]?.[0] ?? 0,
      info.atom[j]?.[0] ?? 0,
    ];
  });
}

// Attention compares each candidate with the rest of the song, optionally also favoring nearby terms.
const distanceBias = Float64Array.from({ length: 2048 }, (_, i) => 1.6 * Math.log1p(i / 4));
function attend(h, rows, w) {
  const triples = layer(h, w, 'a.qkv');
  const heads = model.relative ? 2 : 1;
  const positions = rows.map((r) => r.places[0][0]);
  const prob = vector(h.length),
    out = slabs(h.length, h[0].length + 8 * heads);
  for (let i = 0; i < h.length; i++) {
    const vec = out[i],
      row = h[i],
      q = triples[i];
    vec.set(row);
    for (let k = 0; k < heads; k++) {
      const p = k * 24;
      let max = -Infinity;
      for (let j = 0; j < h.length; j++) {
        const v = triples[j];
        const dot =
          q[p] * v[p + 8] +
          q[p + 1] * v[p + 9] +
          q[p + 2] * v[p + 10] +
          q[p + 3] * v[p + 11] +
          q[p + 4] * v[p + 12] +
          q[p + 5] * v[p + 13] +
          q[p + 6] * v[p + 14] +
          q[p + 7] * v[p + 15];
        let z = dot / Math.sqrt(8);
        if (k) {
          const d = Math.abs(positions[i] - positions[j]);
          z -= d < distanceBias.length ? distanceBias[d] : 1.6 * Math.log1p(d / 4);
        }
        prob[j] = z;
        max = Math.max(max, z);
      }
      let total = 0,
        a = 0,
        b = 0,
        c = 0,
        d = 0,
        e = 0,
        f = 0,
        g = 0,
        t = 0;
      for (let j = 0; j < h.length; j++) {
        const weight = Math.exp(prob[j] - max),
          v = triples[j];
        total += weight;
        a += weight * v[p + 16];
        b += weight * v[p + 17];
        c += weight * v[p + 18];
        d += weight * v[p + 19];
        e += weight * v[p + 20];
        f += weight * v[p + 21];
        g += weight * v[p + 22];
        t += weight * v[p + 23];
      }
      const dest = row.length + 8 * k;
      vec[dest] = a / total;
      vec[dest + 1] = b / total;
      vec[dest + 2] = c / total;
      vec[dest + 3] = d / total;
      vec[dest + 4] = e / total;
      vec[dest + 5] = f / total;
      vec[dest + 6] = g / total;
      vec[dest + 7] = t / total;
    }
  }
  return out;
}
function scoreTokens(tokens, phrases) {
  const frame = firstPass(tokens, phrases);
  if (!tokens.length) return frame;
  const w = weights(),
    info = inspectFrame(frame, w);
  const rows = rankPool(frame, info, w, phrases);
  const data = contextRows(frame, info, rows);
  if (model.structure) {
    const extra = discourse(frame, info, rows);
    if (model.columns > 320) {
      const all = slabs(data.length, model.columns);
      for (let i = 0; i < data.length; i++) {
        all[i].set(data[i]);
        all[i].set(extra[i], model.columns - 48);
        data[i] = all[i];
      }
    } else {
      for (let i = 0; i < data.length; i++) data[i].set(extra[i], model.columns - 48);
    }
  }
  const channels = model.semantic === 'chars' ? 3 : model.semantic === 'word' ? 1 : 4;
  const base = standardized(data, w, 'a', model.columns + (channels + model.neighbors) * model.dim);
  const h = layer(
    base.map((v, i) => semanticInput(v, rows[i], w, frame)),
    w,
    'a.stem',
    true,
  );
  const fused = attend(h, rows, w);
  const offsets = layer(layer(fused, w, 'a.out.0', true), w, 'a.out.3');
  const tail = frame.rows.slice(fullPool);
  for (let i = 0; i < rows.length; i++) {
    const z = data[i][0] + offsets[i][0];
    rows[i].score = 1 / (1 + Math.exp(-z));
  }
  rows.sort((a, b) => b.score - a.score);
  if (tail.length) {
    // Keep relative order beyond the attention window and avoid a jump at its boundary.
    const ratio = Math.min(1, rows[fullPool - 1].score / Math.max(1e-9, tail[0].score));
    for (const r of tail) r.score *= ratio;
    frame.rows = rows.concat(tail).sort((a, b) => b.score - a.score);
  } else frame.rows = rows;
  return frame;
}

// Infer the modifying word separately at each occurrence. The first logit can keep the ordinary colors.
const cueMembership = ['known', 'direct', 'conjunction', 'link', 'verb'].map(
  (name) => new Set(cueRoles[name]),
);
function roleOf(key) {
  const [known, direct, conjunction, link, verb] = cueMembership;
  const size = Array.from(key).length;
  const trained = known.has(key);
  const literal =
    direct.has(key) ||
    key.endsWith('色') ||
    (size >= 2 && size <= 3 && cueRoles.endings.includes(key.at(-1)));
  return [
    +(trained || literal),
    +literal,
    +trained,
    +conjunction.has(key),
    +link.has(key),
    +verb.has(key),
    +(size === 1),
    +/^[\x00-\x7f]*$/.test(key),
  ];
}
function localPaint(raw, requests, w, keys) {
  if (!requests.length) return [];
  const syntax = model.cueMode === 'syntax',
    masked = model.cueMode !== 'hinted';
  const width = syntax ? 8 : 16;
  const active = new Map();
  function include(j) {
    if (!active.has(j)) active.set(j, active.size);
  }
  for (const { start, end } of requests) {
    for (let d = 1; d <= 4; d++) {
      if (start >= d) include(start - d);
      if (end + d < raw.length) include(end + d);
    }
  }
  // Each raw vector identifies a single lexical row. Only the later point head needs occurrence context.
  const roleByKey = new Map();
  const role = key => {
    if (!roleByKey.has(key)) roleByKey.set(key,roleOf(key));
    return roleByKey.get(key);
  };
  const neighborhood = Array.from(active.keys());
  const roles = neighborhood.map(pos => role(keys[pos]));
  if (masked && !roles.some(x=>x[0])) return requests.map(t=>t.prior);
  const jobs = [], slots = new Map();
  function token(x, r) {
    if (slots.has(x)) return slots.get(x);
    const i=jobs.length;
    slots.set(x,i);
    if (syntax) jobs.push(x);
    else {
      const v=vector(72);
      v.set(x);
      v.set(r,64);
      jobs.push(v);
    }
    return i;
  }
  const neighbors=neighborhood.map((j,i)=>token(raw[j],roles[i]));
  const centers=syntax ? null : requests.map(v=>{
    if (model.cueMode!=='blind') return token(v.x,role(v.key));
    const i=jobs.length, x=vector(72);
    x.set(role(v.key),64);
    jobs.push(x);
    return i;
  });
  const encoded=layer(layer(jobs,w,'cue.token.0',true),w,'cue.token.2');
  const values=neighbors.map(i=>encoded[i]);
  const features=syntax?roles:values;
  const center=syntax ? requests.map(v=>role(v.key)) : centers.map(i=>encoded[i]);
  const source = slabs(requests.length, 9 * width);
  for (let i = 0; i < requests.length; i++) {
    const { start, end } = requests[i],
      v = source[i];
    v.set(center[i]);
    for (let d = 1; d <= 4; d++) {
      if (start >= d) v.set(features[active.get(start - d)], (5 - d) * width);
      if (end + d < raw.length) v.set(features[active.get(end + d)], (4 + d) * width);
    }
  }
  const hidden = layer(layer(source, w, 'cue.point.0', true), w, 'cue.point.2', true);
  const z = layer(hidden, w, 'cue.point.4');
  return requests.map(({ start, end, prior }, i) => {
    const score = z[i];
    score[0] += model.nullBias;
    let peak = score[0];
    for (let j = 1; j < 9; j++) {
      const k = active.get(j <= 4 ? start + j - 5 : end + j - 4);
      if (k === undefined || (masked && !roles[k][0])) score[j] = -Infinity;
      peak = Math.max(peak, score[j]);
    }
    let mass = 0;
    const mix = vector(3);
    for (let j = 1; j < 9; j++) {
      if (score[j] === -Infinity) continue;
      const value = values[active.get(j <= 4 ? start + j - 5 : end + j - 4)];
      const a = Math.exp(score[j] - peak);
      mass += a;
      for (let d = 0; d < 3; d++) mix[d] += a * (value[d] * 16 + [65, 2, 1][d]);
    }
    const total = mass + Math.exp(score[0] - peak);
    return prior.map((value, d) => value + (model.blend * (mix[d % 3] - mass * value)) / total);
  });
}

// Optional, bounded separation in OKLab. Keep the hue, verify the final rounded foreground.
const shadeDirections = [
  [0, 1],
  [-1, 0],
  [1, 0],
  [0, -1],
  [0.707, 0.707],
  [-0.707, 0.707],
];
function cartesian(o) {
  const a = (o.h * Math.PI) / 180;
  return [o.L, o.C * Math.cos(a), o.C * Math.sin(a)];
}
function shadeDistance(a, b) {
  return Math.sqrt((a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2);
}
function spaceSide(swatches, keys, side, bg, minimum) {
  const seen = new Map(),
    places = [];
  function closest(p) {
    let nearest = 0.025;
    for (const q of places) nearest = Math.min(nearest, shadeDistance(p, q));
    return nearest;
  }
  for (let i = 0; i < swatches.length; i++) {
    const row = swatches[i];
    const start = row[side];
    const id = keys[i] + '\0' + start;
    if (seen.has(id)) {
      row[side] = seen.get(id);
      continue;
    }
    // Avoid quadratic work on uncapped word lists.
    if (places.length >= 64) continue;
    const origin = FoliaColor.hexToOklch(start),
      pt = cartesian(origin);
    let best = start,
      cell = pt,
      merit = closest(pt);
    if (merit < 0.022) {
      for (const size of [0.009, 0.016, 0.023])
        for (const [dl, dc] of shadeDirections) {
          const L = origin.L + size * dl,
            C = origin.C + size * dc;
          if (L < 0 || L > 1 || C < 0 || (origin.C < 0.012 && dc !== 0)) continue;
          const color = FoliaColor.oklchToHex({ L, C, h: origin.h }).toLowerCase();
          if (bg && FoliaColor.getContrastRatio(color, bg) < minimum) continue;
          const q = cartesian(FoliaColor.hexToOklch(color)),
            shift = shadeDistance(pt, q);
          if (shift > 0.025) continue;
          const score = closest(q) - 0.24 * shift;
          if (score > merit) {
            best = color;
            cell = q;
            merit = score;
          }
        }
    }
    row[side] = best;
    seen.set(id, best);
    places.push(cell);
  }
}
function palette(labs, keys, o) {
  const out = labs.map((v) => swatch(v, o));
  if (!o.separateColors || out.length < 2) return out;
  spaceSide(out, keys, 'light', o.lightBackground, o.minContrast);
  spaceSide(out, keys, 'dark', o.darkBackground, o.minContrast);
  if (!o.background) for (const r of out) r.color = r.light;
  else spaceSide(out, keys, 'color', o.background, o.minContrast);
  return out;
}

// The detector can run on its own. Prepared renderers keep a private per-input cache for recoloring.
const hintKeys = ['background', 'lightBackground', 'darkBackground'];
const styleKeys = [...hintKeys, 'contextual', 'minContrast', 'separateColors'];
const selectKeys = ['threshold', 'limit'];
const textKeys = ['phrases', 'tokens'];
function checked(input, allowed) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) throw TypeError('Expected options');
  for (const k of Object.keys(input)) if (!allowed.includes(k)) throw TypeError('Unknown option ' + k);
  const {
    limit = model.limit,
    threshold = model.threshold,
    minContrast = 4.5,
    phrases = true,
    contextual = false,
    separateColors = false,
  } = input;
  if (!Number.isSafeInteger(limit) || limit < 0) throw RangeError('Invalid limit');
  if (!Number.isFinite(threshold) || threshold < 0 || threshold > 1) throw RangeError('Invalid threshold');
  if (!Number.isFinite(minContrast) || minContrast < 1 || minContrast > 4.5)
    throw RangeError('Contrast must be in [1,4.5]');
  if (typeof separateColors !== 'boolean') throw TypeError('Expected a boolean');
  if (typeof contextual !== 'boolean' || typeof phrases !== 'boolean') throw TypeError('Expected a boolean');
  for (const k of hintKeys)
    if (input[k] !== undefined && (typeof input[k] !== 'string' || !/^#[0-9a-f]{6}$/i.test(input[k])))
      throw TypeError('Expected #RRGGBB');
  return { ...input, limit, threshold, minContrast, contextual, phrases, separateColors };
}
const describe = ({ word, score }) => ({ word, score });
function prepared(text, frame) {
  let cached;
  const render = (options = {}) => {
    const o = checked(options, [...selectKeys, ...styleKeys]);
    if (!frame.rows.length) return { keywords: [], occurrences: [], wordColors: { light: [], dark: [] } };
    const key = [o.limit, o.threshold, o.contextual].join('/');
    if (!cached || cached.key !== key) {
      const chosen = pick(frame, o);
      const colors = tint(
        paint(
          chosen.map((v) => v.row.x),
          frame.sum,
          frame.raw.length,
          true,
          weights(),
        ),
        chosen.map((v) => v.row.key),
        weights(),
      );
      const requests = [];
      chosen.forEach(({ row, spans }, k) => {
        for (const [start, end] of spans)
          requests.push({ k, key: row.key, x: row.x, start, end, prior: colors[k] });
      });
      requests.sort((a, b) => a.start - b.start);
      const local = o.contextual
        ? localPaint(
            frame.raw,
            requests,
            weights(),
            frame.tokens.map((t) => t.word.toLowerCase()),
          )
        : null;
      cached = { key, chosen, colors, requests, local };
    }
    const { chosen, colors, requests, local } = cached;
    const shades = palette(
      colors,
      chosen.map((v) => v.row.key),
      o,
    );
    const keywords = chosen.map(({ row }, i) => ({ ...describe(row), ...shades[i] }));
    const occurrences = requests.map(({ k, start: a, end: b }, i) => {
      const start = frame.tokens[a].start,
        end = frame.tokens[b].end;
      let color = local ? swatch(local[i], o) : keywords[k];
      if (
        local &&
        o.separateColors &&
        color.rawLight === keywords[k].rawLight &&
        color.rawDark === keywords[k].rawDark
      )
        color = keywords[k];
      return { ...color, word: text.slice(start, end), score: keywords[k].score, start, end };
    });
    const pairs = (side) => keywords.map((x) => ({ word: x.word, color: x[side] }));
    return { keywords, occurrences, wordColors: { light: pairs('light'), dark: pairs('dark') } };
  };
  render.rank = () => frame.rows.map(describe);
  render.keywords = (options = {}) =>
    pick(frame, checked(options, selectKeys)).map(({ row }) => describe(row));
  return render;
}
export function prepare(text, options = {}) {
  const { phrases, tokens } = checked(options, textKeys);
  return prepared(text, scoreTokens(wordsOf(text, tokens), phrases));
}
export function keywords(text, options = {}) {
  const { phrases, tokens, threshold, limit } = checked(options, [...textKeys, ...selectKeys]);
  return prepare(text, { phrases, tokens }).keywords({ threshold, limit });
}
export function analyze(text, options = {}) {
  const cfg = checked(options, [...textKeys, ...selectKeys, ...styleKeys]);
  const { phrases, tokens, ...rest } = cfg;
  return prepare(text, { phrases, tokens })(rest);
}
export function colorize(words, options = {}) {
  const o = checked(options, styleKeys);
  if (!Array.isArray(words)) throw TypeError('Expected a word list');
  if (!words.length) return [];
  const keys = [];
  for (const word of words) {
    if (typeof word !== 'string' || !word.trim() || word.includes('\u0000')) throw TypeError('Invalid word');
    keys.push(word.trim().toLowerCase());
  }
  const w = weights(),
    unique = Array.from(new Set(keys));
  const emb = encode(unique, w),
    lookup = new Map(unique.map((k, i) => [k, emb[i]]));
  const raw = keys.map((k) => lookup.get(k));
  const labs = tint(paint(emb, sumWords(raw), raw.length, false, w), unique, w);
  const table = new Map(unique.map((k, i) => [k, labs[i]]));
  const values = keys.map((k) => table.get(k));
  const painted = o.contextual
    ? localPaint(
        raw,
        raw.map((x, i) => ({ x, key: keys[i], start: i, end: i, prior: values[i] })),
        w,
        keys,
      )
    : values;
  const shades = palette(painted, keys, o);
  return words.map((word, i) => ({ word, ...shades[i] }));
}
export default analyze;

export function jointFrame(text, supplied, leaveOut){
 let tokens;
 if(supplied){
  let cursor=0;
  tokens=supplied.map(word=>{
   const start=text.indexOf(word,cursor);
   if(start<0)throw Error('Token alignment');
   const gap=start===cursor?'+':start===cursor+1&&text[cursor]===' '?' ':'|';
   cursor=start+word.length;
   return {word,start,end:cursor,gap};
  });
 }else tokens=wordsOf(text);
 if(leaveOut)throw Error('Inference only');return firstPass(tokens,true);
}
export function colorsFor(frame){
 const chosen=pick(frame,{threshold:0,limit:24});
 const labs=paint(chosen.map(c=>c.row.x),frame.sum,frame.raw.length,true,weights());
 return chosen.map(({row},i)=>({word:row.word,score:row.score,lab:labs[i],x:row.x}));
}
export function recolor(v,lightBackground,darkBackground){
 return swatch(v,{lightBackground,darkBackground,minContrast:3.2});
}

function enrichFrame(frame, phrases=true) {
  const tokens=frame.tokens;
  if (!tokens.length) return frame;
  const w = weights(),
    info = inspectFrame(frame, w);
  const rows = rankPool(frame, info, w, phrases);
  const data = contextRows(frame, info, rows);
  if (model.structure) {
    const extra = discourse(frame, info, rows);
    if (model.columns > 320) {
      const all = slabs(data.length, model.columns);
      for (let i = 0; i < data.length; i++) {
        all[i].set(data[i]);
        all[i].set(extra[i], model.columns - 48);
        data[i] = all[i];
      }
    } else {
      for (let i = 0; i < data.length; i++) data[i].set(extra[i], model.columns - 48);
    }
  }
  const channels = model.semantic === 'chars' ? 3 : model.semantic === 'word' ? 1 : 4;
  const base = standardized(data, w, 'a', model.columns + (channels + model.neighbors) * model.dim);
  const h = layer(
    base.map((v, i) => rows[i].sem = semanticInput(v, rows[i], w, frame)),
    w,
    'a.stem',
    true,
  );
  const fused = attend(h, rows, w);
  const offsets = layer(layer(fused, w, 'a.out.0', true), w, 'a.out.3');
  const tail = frame.rows.slice(fullPool);
  for (let i = 0; i < rows.length; i++) {
    rows[i].state=fused[i]; rows[i].prior=data[i][0]; const z = data[i][0] + offsets[i][0];
    rows[i].score = 1 / (1 + Math.exp(-z));
  }
  rows.sort((a, b) => b.score - a.score);
  if (tail.length) {
    // Keep relative order beyond the attention window and avoid a jump at its boundary.
    const ratio = Math.min(1, rows[fullPool - 1].score / Math.max(1e-9, tail[0].score));
    for (const r of tail) r.score *= ratio;
    frame.rows = rows.concat(tail).sort((a, b) => b.score - a.score);
  } else frame.rows = rows;
  return frame;
}
export function refineWords(frame){
  const chosen=pick(enrichFrame(frame),{threshold:0,limit:16});
  const raw=paint(chosen.map(c=>c.row.x),frame.sum,frame.raw.length,true,weights());
  const pre=raw.map(v=>Float32Array.from(v));tint(raw,chosen.map(c=>c.row.key),weights());
  return chosen.map(({row},i)=>({word:row.word,score:row.score,lab:raw[i],x:row.x,context:row,untinted:pre[i]}));
 }

// The full lyrics branch shares the in-package word head and contrast solver.
export { checked, wordsOf, firstPass, enrichFrame, pick, weights, paint, tint, localPaint, rgb, readable };

// A fully masked neighborhood leaves the lexical prior unchanged.
export const isLocalCue = key => model.cueMode === 'hinted' || !!roleOf(key)[0];
