#include "dot.c"

// Keep the same Math.exp as the engine. Cross the JS boundary in batches instead of once per score.
__attribute__((import_module("env"), import_name("expAll"))) void expAll(double *x, int n);
__attribute__((import_module("env"), import_name("siluAll"))) void siluAll(double *x, int n);

static void normalize(const double *x, double *y, int n) {
    for (int i = 0; i < n; i++, x += 64, y += 64) {
        double sum = 0, variance = 0;
        for (int j = 0; j < 64; j++) sum += x[j];
        double avg = sum / 64;
        for (int j = 0; j < 64; j++) {
            double d = x[j] - avg;
            variance += d * d;
        }
        double sd = __builtin_sqrt(variance / 64 + 1e-5);
        for (int j = 0; j < 64; j++) y[j] = (x[j] - avg) / sd;
    }
}
static void residualSum(double *x, const double *y, int n) {
    for (int i = 0; i < n * 64; i+=2)
        wasm_v128_store(x+i,wasm_f64x2_add(wasm_v128_load(x+i),wasm_v128_load(y+i)));
}
static inline int lo(int i) { return i > 8 ? i - 8 : 0; }
static inline int hi(int i, int n) { return i + 9 < n ? i + 9 : n; }

static void attend(const double *qkv, const double *bias, double *logits, double *out, int n) {
    int t = 0;
    for (int i = 0; i < n; i++) {
        for (int h = 0; h < 4; h++) {
            const double *q = qkv + i*192 + h*16;
            int start = t;
            double max = -__builtin_inf();
            for (int j = lo(i); j < hi(i,n); j++) {
                const double *k = qkv + j*192 + 64 + h*16;
                double score = 0;
                #pragma clang loop unroll(full)
                for (int d = 0; d < 16; d++) score += q[d] * k[d];
                score = score * 0.25 + bias[h*17+j-i+8];
                if (score > max) max = score;
                logits[t++] = score;
            }
            for (int j = start; j < t; j++) logits[j] -= max;
        }
    }
    expAll(logits, t);
    t = 0;
    for (int i = 0; i < n; i++) {
        const int start = lo(i), end = hi(i,n);
        for (int h = 0; h < 4; h++) {
            double den = 0;
            for (int j = 0; j < end-start; j++) den += logits[t+j];
            v128_t y[8];
            #pragma clang loop unroll(full)
            for (int d = 0; d < 8; d++) y[d] = wasm_f64x2_splat(0.);
            for (int j = start; j < end; j++) {
                const double *v = qkv + j*192 + 128 + h*16;
                const v128_t scale = wasm_f64x2_splat(logits[t++]/den);
                #pragma clang loop unroll(full)
                for (int d = 0; d < 8; d++)
                    y[d] = wasm_f64x2_add(y[d],wasm_f64x2_mul(scale,wasm_v128_load(v+d*2)));
            }
            #pragma clang loop unroll(full)
            for (int d = 0; d < 8; d++) wasm_v128_store(out+i*64+h*16+d*2,y[d]);
        }
    }
}

// A layer receives at most 66 positions. Six extra scratch rows allow full final SIMD tiles.
__attribute__((export_name("block")))
void block(double *x, int count, const double *bias, const double *qkv, const double *project,
           const double *up, const double *down) {
    double *norm=x+72*64, *q=norm+72*64, *z=q+72*192, *temp=z+72*64;
    normalize(x,norm,count);
    batch(qkv,qkv+64*192,norm,q,64,192,count);
    attend(q,bias,temp,z,count);
    batch(project,project+64*64,z,norm,64,64,count);
    residualSum(x,norm,count);
    normalize(x,norm,count);
    batch(up,up+64*64,norm,z,64,64,count);
    siluAll(z,count*64);
    batch(down,down+64*64,z,norm,64,64,count);
    residualSum(x,norm,count);
}
