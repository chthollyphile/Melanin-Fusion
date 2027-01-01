from minilm import Mini
from data import *
# Isolated term embeddings. No held-out terms share a dynamically quantized batch with training terms.
m=Mini(3)
for part in ['train','test']:
    terms=sorted({k for r in labels(part)[1] for k in r})
    save(base/(part+'-terms.json'),terms)
    np.save(base/(part+'-terms.npy'),m.encode(terms,True))
