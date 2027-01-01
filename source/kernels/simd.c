#include <wasm_simd128.h>

// Tile four token rows and eight outputs. The caller reserves the entire last partial tile.
__attribute__((export_name("batch")))
void batch(const float *restrict weights, const float *restrict bias,
           const float *restrict input, float *restrict output,
           int width, int height, int count) {
    for (int k = 0; k < height; k += 8) {
        for (int i = 0; i < count; i += 4) {
            v128_t value[4][2];
            #pragma clang loop unroll(full)
            for (int r = 0; r < 4; r++) {
                value[r][0] = wasm_v128_load(bias + k);
                value[r][1] = wasm_v128_load(bias + k + 4);
            }
            #pragma clang loop unroll(disable)
            for (int d = 0; d < width; d++) {
                const float *p = weights + k * width + d * 8;
                const v128_t lo = wasm_v128_load(p);
                const v128_t hi = wasm_v128_load(p + 4);
                #pragma clang loop unroll(full)
                for (int r = 0; r < 4; r++) {
                    const v128_t x = wasm_v128_load32_splat(input + (i + r) * width + d);
                    value[r][0] = wasm_f32x4_add(value[r][0], wasm_f32x4_mul(lo, x));
                    value[r][1] = wasm_f32x4_add(value[r][1], wasm_f32x4_mul(hi, x));
                }
            }
            #pragma clang loop unroll(full)
            for (int r = 0; r < 4; r++) {
                wasm_v128_store(output + (i + r) * height + k, value[r][0]);
                wasm_v128_store(output + (i + r) * height + k + 4, value[r][1]);
            }
        }
    }
}
