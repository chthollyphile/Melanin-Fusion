"""Synthetic lexical contrasts. Test movement of a fixed noun with a nearby or a distant cue."""
from data import *
sys.path.insert(0,str(system/'tools'))
from reference import perceptual
prompts={
'en':('sky lake wind sand cloud sun desert fire morning garden path field','red blue warm cold','tree moon cup clock house paper'),
'zh':('天空 湖泊 风 沙子 云 太阳 沙漠 火焰 清晨 花园 小路 田野','红色的 蓝色的 温暖的 冰冷的','树 月亮 杯子 钟 房子 纸'),
'ja':('空 湖 風 砂 雲 太陽 砂漠 炎 朝 庭 道 野原','赤い 青い 暖かい 冷たい','木 月 コップ 時計 家 紙'),
'ko':('하늘 호수 바람 모래 구름 태양 사막 불 아침 정원 길 들판','빨간 파란 따뜻한 차가운','나무 달 컵 시계 집 종이'),
'fr':('ciel lac vent sable nuage soleil désert feu matin jardin chemin champ','rouge bleu chaud froid','arbre lune tasse horloge maison papier'),
'es':('cielo lago viento mar polvo sol desierto fuego amanecer jardín camino campo','rojo azul cálido frío','árbol luna taza reloj casa papel')}
def run():
    results={}
    for code,(nouns,cues,fill) in prompts.items():
        terms=nouns.split();aux=fill.split()
        post=code in ('fr','es')
        seq=[];indices=[]
        for target in terms:
            for cue in cues.split():
                for remote in (False,True):
                    words=[cue]+(aux+[target] if remote else [target]+aux)
                    if post: words=words[::-1]
                    seq.append(words)
                    indices.append(words.index(target))
        measurements={}
        for mode in (False,True):
            r=node('colors.mjs',{'lists':seq,'contextual':mode})
            x=perceptual([h for pair,i in zip(r,indices) for h in pair[i]]).reshape(12,2,2,2,2,3)
            d=x[:,:,0]-x[:,:,1]
            axis=perceptual(['#d84239','#3478cf','#d97940','#4285c7']).reshape(2,2,3)
            ref=norm(axis[:,0]-axis[:,1])
            progress=(d*ref[None,:,None,None,:]).sum(-1)
            stats={}
            for j,kind in enumerate(['redBlue','warmCold']):
                gap=np.linalg.norm(d[:,j],axis=-1).mean(2)
                stats[kind]=dict(n=len(gap),both=int((progress[:,j,0].min(1)>1).sum()),
                    farBoth=int((progress[:,j,1].min(1)>1).sum()),near=gap[:,0].mean(),far=gap[:,1].mean())
            measurements['local' if mode else 'stable']=stats
        results[code]=measurements
        print(code,measurements['local'],flush=True)
    save(out/'cues.json',results)
if __name__=='__main__':run()
