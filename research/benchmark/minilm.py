"""Full multilingual MiniLM transformer in the pinned AVX2 runtime, with no training labels in its input."""
from data import *
import time
class Mini:
    def __init__(self,threads=5):
        import onnxruntime as ort
        from tokenizers import Tokenizer
        w=carmi/'weights'
        self.size=0
        for k,h in [('tokenizer.json','2c3387be76557bd40970cec13153b3bbf80407865484b209e655e5e4729076b8'),('model_quint8_avx2.onnx','98a01d88b7de996cdea58c32ca71208c09968d143798814b2ea09d3439dc334f')]:
            assert digest(w/k)==h
            self.size+=(w/k).stat().st_size
        self.token=Tokenizer.from_file(str(w/'tokenizer.json'))
        self.token.no_truncation()
        self.token.no_padding()
        spec=ort.SessionOptions()
        spec.intra_op_num_threads=threads
        self.runtime=ort.InferenceSession(str(w/'model_quint8_avx2.onnx'),spec,providers=['CPUExecutionProvider'])
    def encode(self,strings,log=False):
        parts=[]
        for i,line in enumerate(strings):
            seq=self.token.encode(line).ids
            for j in range(1,max(2,len(seq)-1),126):
                v=[seq[0]]+seq[j:min(j+126,len(seq)-1)]+[seq[-1]]
                parts.append((i,v))
        parts.sort(key=lambda p:len(p[1]))
        pooled=np.zeros((len(strings),384),'f')
        begin=time.time()
        pos=0
        while pos<len(parts):
            if log and pos%6400==0: print(pos,len(parts),round(time.time()-begin,1),flush=True)
            batch=parts[pos:pos+(256 if len(parts[pos][1])<=12 else 32)]
            ids=np.ones((len(batch),len(batch[-1][1])),np.int64)
            mask=np.zeros_like(ids)
            for j,(_,seq) in enumerate(batch):
                ids[j,:len(seq)]=seq
                mask[j,:len(seq)]=1
            args={'input_ids':ids,'attention_mask':mask,'token_type_ids':np.zeros_like(ids)}
            a=self.runtime.run(None,{p.name:args[p.name] for p in self.runtime.get_inputs()})[0]
            for j,(i,seq) in enumerate(batch):
                pooled[i]+=a[j,:len(seq)].sum(0)
            pos+=len(batch)
        if log: print('finished',len(strings),time.time()-begin,flush=True)
        return norm(pooled)
if __name__=='__main__':
    m=Mini()
    for part in ('test','validation','train'):
        f=base/(part+'.npy')
        if not f.exists():np.save(f,m.encode(texts(part),True))
