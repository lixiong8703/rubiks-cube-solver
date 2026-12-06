// Whole-cube rotations for the multi-axis search (own code, written for this entry).
//
// The two-phase search's subgroup H = <U, D, R2, F2, L2, B2> is tied to the
// U/D axis. The same cube solved with a different axis as U/D (the old F/B or
// R/L axis) decomposes differently, and the shortest two-phase solution can be
// shorter there. So: rotate the cube so another axis becomes U/D, solve the
// rotated cube, map the moves back through the inverse rotation.
//
// A rotation is a 3x3 signed permutation matrix on 3D coordinates. Each
// facelet is identified by (position, normal); both rotate with the matrix.
// The facelet now at target (face, r, c) came from R^-1(target), and its
// letter (the colour of its centre) is relabelled by R, since the centre that
// was at face L now sits at face R(L). Moves map back through R^-1, keeping
// the turn amount (2 / ') — a clockwise turn seen from outside stays
// clockwise under rotation.

const FACES = 'URFDLB';
const N = { U: [0, 1, 0], D: [0, -1, 0], R: [1, 0, 0], L: [-1, 0, 0], F: [0, 0, 1], B: [0, 0, -1] };
// "Up" (toward the top row of the face as drawn in the kit's net) and "right"
// for each face, seen from outside. Verified against the kit's corner/edge
// facelet tables (e.g. U1 is the ULB corner, R1 the URF corner, F1 the UFL).
const UP = { U: [0, 0, -1], R: [0, 1, 0], F: [0, 1, 0], D: [0, 0, 1], L: [0, 1, 0], B: [0, 1, 0] };
const RIGHT = { U: [1, 0, 0], R: [0, 0, -1], F: [1, 0, 0], D: [1, 0, 0], L: [0, 0, 1], B: [-1, 0, 0] };

const vec = (a) => a.join(',');
const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const scale = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
const mat = (m, v) => [
  m[0][0] * v[0] + m[0][1] * v[1] + m[0][2] * v[2],
  m[1][0] * v[0] + m[1][1] * v[1] + m[1][2] * v[2],
  m[2][0] * v[0] + m[2][1] * v[1] + m[2][2] * v[2],
];
const transpose = (m) => [[m[0][0], m[1][0], m[2][0]], [m[0][1], m[1][1], m[2][1]], [m[0][2], m[1][2], m[2][2]]];

function posOf(face, r, c) {
  return add(add(N[face], scale(RIGHT[face], c - 1)), scale(UP[face], 1 - r));
}
const idxOf = (face, r, c) => FACES.indexOf(face) * 9 + r * 3 + c;

// (position, normal) -> (face, r, c). Position alone is not enough: a
// corner's three facelets share one position and differ in normal.
const POS_MAP = new Map();
for (const f of FACES) {
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) POS_MAP.set(vec(posOf(f, r, c)) + '|' + vec(N[f]), [f, r, c]);
  }
}

function faceOfNormal(n) {
  for (const f of FACES) if (vec(N[f]) === vec(n)) return f;
  throw new Error('no face for normal ' + n);
}

// Rotation matrices. X: (x,y,z)->(x,-z,y), the old F/B axis becomes U/D.
// Z: (x,y,z)->(-y,x,z), the old R/L axis becomes U/D.
export const ROT = {
  X: [[1, 0, 0], [0, 0, -1], [0, 1, 0]],
  Z: [[0, -1, 0], [1, 0, 0], [0, 0, 1]],
};

/** The facelet string of the cube rotated by M (a rotation matrix). */
export function rotateFacelets(s, M) {
  const Mi = transpose(M);
  const out = new Array(54);
  for (const f of FACES) {
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 3; c++) {
        const target = idxOf(f, r, c);
        const [sf, sr, sc] = POS_MAP.get(vec(mat(Mi, posOf(f, r, c))) + '|' + vec(mat(Mi, N[f])));
        out[target] = faceOfNormal(mat(M, N[s[idxOf(sf, sr, sc)]]));
      }
    }
  }
  return out.join('');
}

/** Map move indices (face*3+pow, 0..17) solved on the rotated cube back to the original cube. */
export function unrotateMoves(moves, M) {
  const Mi = transpose(M);
  return moves.map((m) => {
    const face = (m / 3) | 0;
    const pow = m % 3;
    const newFace = FACES.indexOf(faceOfNormal(mat(Mi, N[FACES[face]])));
    return newFace * 3 + pow;
  });
}
