from data import *
from malvi5.score import aligned,measure,interval
def run():
    docs=texts('test')
    refs=labels('test')[1]
    x=node('intervene.mjs',docs)
    metrics={}
    for name,part in x.items():
        a=aligned([([w[0] for w in r[:5]],r) for r in part],refs)
        if name=='intact':baseline=a
        metrics[name]={k:v for k,v in measure(a).items() if k not in ('p5',)}
        metrics[name]['difference']=interval(baseline,a)['f1']
        print(name,metrics[name]['f1'],metrics[name]['joint_f1'],flush=True)
    src=read(root/'research/results/malvi6/test.json')['models']['nano6']
    for tag,ref in [('intact','full'),('unigrams','unigrams')]:
        assert abs(metrics[tag]['f1']-src[ref]['f1'])<1e-6
    save(out/'interventions.json',metrics)
if __name__=='__main__':run()
