#include <wasm_simd128.h>
// Score eight title pairs together. Accumulation order matches the JS fallback.
__attribute__((export_name("score")))
void score(const signed char *restrict w, const double *restrict x, double *restrict y, int n) {
    for(int i=0;i<n;i+=8){
        v128_t sum[4];
        for(int k=0;k<4;k++)sum[k]=wasm_f64x2_splat(0);
        for(int j=0;j<64;j++){
            v128_t a=wasm_i16x8_load8x8(w+64*i+8*j);
            v128_t v=wasm_v128_load64_splat(x+j);
            v128_t l=wasm_i32x4_extend_low_i16x8(a),h=wasm_i32x4_extend_high_i16x8(a);
            v128_t p[4]={l,wasm_i32x4_shuffle(l,l,2,3,0,1),h,wasm_i32x4_shuffle(h,h,2,3,0,1)};
            for(int k=0;k<4;k++)sum[k]=wasm_f64x2_add(sum[k],wasm_f64x2_mul(wasm_f64x2_convert_low_i32x4(p[k]),v));
        }
        for(int k=0;k<4;k++)wasm_v128_store(y+i+2*k,sum[k]);
    }
}
