#include <wasm_simd128.h>

// Each SIMD lane is a separate output row. No reductions or contractions across the input dimension.
#ifndef ROWS
#define ROWS 3
#endif
#ifndef LANES
#define LANES 8
#endif

#define PAIRS (LANES / 2)

__attribute__((export_name("batch")))
void batch(const double *restrict a, const double *restrict b, const double *restrict x,
           double *restrict out, int width, int height, int count) {
    // A partial final tile uses spare workspace rows. Those lanes never enter the returned result.
    for (int k = 0; k < height; k += LANES) {
        for (int t = 0; t < count; t += ROWS) {
            v128_t s[ROWS][PAIRS];
            #pragma clang loop unroll(full)
            for (int j = 0; j < PAIRS; j++) {
                const v128_t v = wasm_v128_load(b + k + j * 2);
                #pragma clang loop unroll(full)
                for (int r = 0; r < ROWS; r++) s[r][j] = v;
            }
            #if UNROLLING == 4
            #pragma clang loop unroll_count(4)
            #elif UNROLLING == 2
            #pragma clang loop unroll_count(2)
            #else
            #pragma clang loop unroll(disable)
            #endif
            for (int d = 0; d < width; d++) {
                v128_t w[PAIRS];
                #pragma clang loop unroll(full)
                for (int j = 0; j < PAIRS; j++)
                    w[j] = wasm_v128_load(a + k * width + d * LANES + j * 2);
                #pragma clang loop unroll(full)
                for (int r = 0; r < ROWS; r++) {
                    const v128_t u = wasm_v128_load64_splat(x + (t + r) * width + d);
                    #pragma clang loop unroll(full)
                    for (int j = 0; j < PAIRS; j++)
                        s[r][j] = wasm_f64x2_add(s[r][j], wasm_f64x2_mul(w[j], u));
                }
            }
            #pragma clang loop unroll(full)
            for (int r = 0; r < ROWS; r++) {
                #pragma clang loop unroll(full)
                for (int j = 0; j < PAIRS; j++)
                    wasm_v128_store(out + (t + r) * height + k + j * 2, s[r][j]);
            }
        }
    }
}
