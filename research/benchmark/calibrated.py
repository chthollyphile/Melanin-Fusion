"""Post-hoc sensitivity analysis after the initial baseline comparison, using validation for the multiplier only."""
from data import *
import pickle
sys.path.insert(0,str(system/'tools'))
from reference import held,colors
from measure import palette_score,paired_interval
fit=pickle.loads((base/'palette.pkl').read_bytes())['minilm']
def axes(part):return fit.predict(np.load(base/(part+'.npy'))).reshape(-1,8,3)
center=axes('train').mean(0)
def compare(part,grid):
    t,truth,perm=held(part)
    y=colors(truth).astype(float)
    a=axes(part)
    data=node('project.mjs',dict(texts=t,palettes={str(k):(center+k*(a-center)).tolist() for k in grid}))
    res={k:palette_score(colors(rows).astype(float),y,perm) for k,rows in data.items()}
    return res
val=compare('validation',np.arange(1,4.01,.25).tolist())
key=min((k for k in val if k!='fusion'),key=lambda k:abs(val[k][0]['spread']-.84))
t=compare('test',[float(key)])
chosen,detail=t[key]
chosen['fusionMinusModel']={k:paired_interval(detail[k],t['fusion'][1][k]) for k in ['error','gain']}
save(out/'calibrated.json',dict(validation={k:v[0] for k,v in val.items()},scale=float(key),test=chosen))
print(key,chosen)
