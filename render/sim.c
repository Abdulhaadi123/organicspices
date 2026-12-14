/*
 * Granular drop solver (position based dynamics): thousands of seeds falling, colliding and heaping with friction.
 * A piece is one or two spheres; two spheres joined by a stick behave like a long pod or quill.
 *   gcc -O3 -march=native -ffast-math -shared -fPIC sim.c -o sim.so -lm
 */
#include <math.h>
#include <stdlib.h>
#include <string.h>

typedef struct { float x, y, z, px, py, pz, r; int piece, on, age, held; } Ball;

typedef struct {
    float dish_x, dish_y, dish_r, dish_base, dish_rim; /* a shallow bowl; dish_r <= 0 for none */
    float jar_x, jar_y, jar_r, jar_floor, jar_top;     /* a tall cylinder that holds pieces; jar_r <= 0 for none */
    float post_x, post_y, post_r, post_top;            /* a solid cylinder pieces bounce off; post_r <= 0 for none */
} World;

#define GRID 64
#define CELL 0.24f
static int head[GRID * GRID * GRID], *next_in;

static int cell_of(float x, float y, float z, int *ix, int *iy, int *iz) {
    *ix = (int)floorf(x / CELL) + GRID / 2;
    *iy = (int)floorf(y / CELL) + GRID / 2;
    *iz = (int)floorf(z / CELL) + 4;
    if (*ix < 1) *ix = 1; if (*ix > GRID - 2) *ix = GRID - 2;
    if (*iy < 1) *iy = 1; if (*iy > GRID - 2) *iy = GRID - 2;
    if (*iz < 1) *iz = 1; if (*iz > GRID - 2) *iz = GRID - 2;
    return (*iz * GRID + *iy) * GRID + *ix;
}

/* kill a share of the sideways movement of a ball that is touching something */
static void grip(Ball *b, float mu) {
    b->px += (b->x - b->px) * mu;
    b->py += (b->y - b->py) * mu;
}

static void bounds(Ball *b, const World *w) {
    float floor_z = 0.0f;
    if (w->jar_r > 0) {
        float dx = b->x - w->jar_x, dy = b->y - w->jar_y, d = sqrtf(dx * dx + dy * dy);
        float max = w->jar_r - b->r;
        if (d <= max + 0.01f && b->z < w->jar_top - 0.2f) b->held = 1; /* once in the jar, a piece stays in */
        int was_inside = b->held || hypotf(b->px - w->jar_x, b->py - w->jar_y) < w->jar_r;
        if (d < w->jar_r && b->z < w->jar_top + b->r) floor_z = w->jar_floor;
        if (b->z < w->jar_top && was_inside && d > max && d > 1e-5f) {
            b->x = w->jar_x + dx / d * max;
            b->y = w->jar_y + dy / d * max;
            grip(b, 0.2f);
        } else if (b->z < w->jar_top && !was_inside && d < w->jar_r + b->r && d > 1e-5f) {
            b->x = w->jar_x + dx / d * (w->jar_r + b->r);
            b->y = w->jar_y + dy / d * (w->jar_r + b->r);
        }
    }
    if (w->dish_r > 0) {
        float dx = b->x - w->dish_x, dy = b->y - w->dish_y, d = sqrtf(dx * dx + dy * dy);
        float was = hypotf(b->px - w->dish_x, b->py - w->dish_y);
        if (d < w->dish_r + b->r && was >= w->dish_r && b->z < w->dish_rim && d > 1e-5f) { /* outside of the bowl is solid */
            b->x = w->dish_x + dx / d * (w->dish_r + b->r);
            b->y = w->dish_y + dy / d * (w->dish_r + b->r);
        } else if (d < w->dish_r) {
            float k = d / w->dish_r, k2 = k * k;
            floor_z = w->dish_base + (w->dish_rim - w->dish_base) * k2 * k2 * k2;
        } else if (was < w->dish_r && b->z < w->dish_rim + b->r && d > 1e-5f) { /* the lip keeps pieces in */
            b->x = w->dish_x + dx / d * (w->dish_r - 0.001f);
            b->y = w->dish_y + dy / d * (w->dish_r - 0.001f);
            floor_z = w->dish_rim;
            grip(b, 0.3f);
        }
    }
    if (w->post_r > 0 && b->z < w->post_top + b->r) {
        float dx = b->x - w->post_x, dy = b->y - w->post_y, d = sqrtf(dx * dx + dy * dy);
        if (d < w->post_r + b->r && d > 1e-5f) {
            b->x = w->post_x + dx / d * (w->post_r + b->r);
            b->y = w->post_y + dy / d * (w->post_r + b->r);
        }
    }
    if (b->z < floor_z + b->r) {
        b->z = floor_z + b->r;
        grip(b, 0.55f);
        if (b->pz < b->z - 0.004f) b->pz = b->z - 0.004f; /* almost no bounce */
    }
}

/*
 * radius, half: per piece sphere radius and half-length (0 = a single sphere)
 * release: frame each piece appears; start, vel, axis: 3 floats per piece
 * out: frames * pieces * 7 floats (centre xyz, axis xyz, live)
 */
void simulate(int pieces, const float *radius, const float *half, const int *release, const float *start, const float *vel,
              const float *axis, int frames, int substeps, float gravity, float fps, const World *w, float *out) {
    Ball *balls = calloc((size_t)pieces * 2, sizeof(Ball));
    int *count = calloc((size_t)pieces, sizeof(int)), *first = calloc((size_t)pieces, sizeof(int));
    int n = 0;
    for (int i = 0; i < pieces; i++) {
        first[i] = n;
        count[i] = half[i] > 0 ? 2 : 1;
        for (int k = 0; k < count[i]; k++, n++) {
            balls[n].r = radius[i];
            balls[n].piece = i;
        }
    }
    next_in = malloc((size_t)n * sizeof(int));
    float dt = 1.0f / (fps * substeps);

    for (int f = 0; f < frames; f++) {
        for (int s = 0; s < substeps; s++) {
            if (s == 0)
                for (int i = 0; i < pieces; i++)
                    if (release[i] == f)
                        for (int k = 0; k < count[i]; k++) {
                            Ball *b = &balls[first[i] + k];
                            float side = count[i] == 2 ? (k ? half[i] : -half[i]) : 0;
                            b->x = start[i * 3] + axis[i * 3] * side;
                            b->y = start[i * 3 + 1] + axis[i * 3 + 1] * side;
                            b->z = start[i * 3 + 2] + axis[i * 3 + 2] * side;
                            b->px = b->x - vel[i * 3] * dt;
                            b->py = b->y - vel[i * 3 + 1] * dt;
                            b->pz = b->z - vel[i * 3 + 2] * dt;
                            b->on = 1;
                            b->age = 0;
                            b->held = 0;
                        }
            for (int a = 0; a < n; a++) {
                Ball *b = &balls[a];
                if (!b->on) continue;
                float vx = (b->x - b->px) * 0.9993f, vy = (b->y - b->py) * 0.9993f, vz = (b->z - b->pz) * 0.9993f;
                /* settle: tiny movements die out so heaps come to rest */
                float speed2 = vx * vx + vy * vy + vz * vz, top = 7.0f * dt;
                if (speed2 < 2.5e-7f) vx *= 0.8f, vy *= 0.8f, vz *= 0.8f;
                if (speed2 > top * top) { /* nothing in a pour moves this fast: it was an overlap */
                    float k = top / sqrtf(speed2);
                    vx *= k, vy *= k, vz *= k;
                }
                b->age++;
                b->px = b->x, b->py = b->y, b->pz = b->z;
                b->x += vx, b->y += vy, b->z += vz - gravity * dt * dt;
            }
            for (int it = 0; it < 3; it++) {
                memset(head, -1, sizeof head);
                for (int a = 0; a < n; a++) {
                    int ix, iy, iz;
                    if (!balls[a].on) continue;
                    int c = cell_of(balls[a].x, balls[a].y, balls[a].z, &ix, &iy, &iz);
                    next_in[a] = head[c];
                    head[c] = a;
                }
                for (int a = 0; a < n; a++) {
                    Ball *p = &balls[a];
                    int ix, iy, iz;
                    if (!p->on) continue;
                    cell_of(p->x, p->y, p->z, &ix, &iy, &iz);
                    for (int dz = -1; dz <= 1; dz++)
                        for (int dy = -1; dy <= 1; dy++)
                            for (int dx = -1; dx <= 1; dx++)
                                for (int b = head[((iz + dz) * GRID + iy + dy) * GRID + ix + dx]; b >= 0; b = next_in[b]) {
                                    Ball *q = &balls[b];
                                    if (b <= a || q->piece == p->piece) continue;
                                    float ex = q->x - p->x, ey = q->y - p->y, ez = q->z - p->z;
                                    float d2 = ex * ex + ey * ey + ez * ez, min = p->r + q->r;
                                    if (d2 >= min * min || d2 < 1e-10f) continue;
                                    float d = sqrtf(d2), push = (min - d) / d * 0.42f;
                                    p->x -= ex * push, p->y -= ey * push, p->z -= ez * push;
                                    q->x += ex * push, q->y += ey * push, q->z += ez * push;
                                    /* pieces that appear touching are eased apart without being launched */
                                    if (p->age < 30) p->px -= ex * push, p->py -= ey * push, p->pz -= ez * push;
                                    else if (q->age < 30) p->px -= ex * push, p->py -= ey * push, p->pz -= ez * push;
                                    if (q->age < 30) q->px += ex * push, q->py += ey * push, q->pz += ez * push;
                                    else if (p->age < 30) q->px += ex * push, q->py += ey * push, q->pz += ez * push;
                                    /* friction between pieces: damp their sliding past each other */
                                    float rx = ((q->x - q->px) - (p->x - p->px)) * 0.12f;
                                    float ry = ((q->y - q->py) - (p->y - p->py)) * 0.12f;
                                    float rz = ((q->z - q->pz) - (p->z - p->pz)) * 0.12f;
                                    p->x += rx, p->y += ry, p->z += rz;
                                    q->x -= rx, q->y -= ry, q->z -= rz;
                                }
                }
                for (int i = 0; i < pieces; i++) {
                    if (count[i] != 2 || !balls[first[i]].on) continue;
                    Ball *p = &balls[first[i]], *q = p + 1;
                    float ex = q->x - p->x, ey = q->y - p->y, ez = q->z - p->z;
                    float d = sqrtf(ex * ex + ey * ey + ez * ez);
                    if (d < 1e-6f) continue;
                    float k = (d - 2 * half[i]) / d * 0.5f;
                    p->x += ex * k, p->y += ey * k, p->z += ez * k;
                    q->x -= ex * k, q->y -= ey * k, q->z -= ez * k;
                }
                for (int a = 0; a < n; a++)
                    if (balls[a].on) bounds(&balls[a], w);
            }
        }
        for (int i = 0; i < pieces; i++) {
            float *o = &out[((size_t)f * pieces + i) * 7];
            Ball *p = &balls[first[i]], *q = count[i] == 2 ? p + 1 : p;
            o[6] = (float)p->on;
            if (!p->on) continue;
            o[0] = (p->x + q->x) / 2, o[1] = (p->y + q->y) / 2, o[2] = (p->z + q->z) / 2;
            o[3] = q->x - p->x, o[4] = q->y - p->y, o[5] = q->z - p->z;
        }
    }
    free(balls), free(count), free(first), free(next_in);
}
