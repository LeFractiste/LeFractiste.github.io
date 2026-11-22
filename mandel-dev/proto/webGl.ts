// Snippet conceptuel (WebGL2) - à adapter à ton contexte / canvas

// Programmes GLSL: deux codes exécutables sur le GPU.
// Vertex Shader : positionne les sommets
// pour un calcul plein écran ou sur une grille, souvent un simple rectangle composé de deux triangles couvrant tout le viewport).
// Fragment Shader : s'exécute en parallèle pour chaque pixel (ou chaque maille de grille).
// Exemple : lecture d'une grille (width x height) et d'une LUT (1024 x 1)
// avec mise en évidence d'une bande DEM entre uEps et 2.0 * uEps.
// aPos: Attribute position in clip space: Coordonnées (x,y) de (-1,-1) à (1,1) sous forme de vec4 (x,y,z,1)
// uVu: varying uv - texture space. Coordonnée (vUv.x, vUv.y) de (0,0) à (1,1) interpolée entre les sommets. Orientation y à vérifier!

// Buffers & Attributs (createBuffer, bufferData, vertexAttribPointer) :
// pousser des tableaux typés (Float32Array, Uint8Array, Int32Array) depuis TypeScript vers le GPU.

// Textures (createTexture, texImage2D, texSubImage2D) :
// très pratique pour passer un tableau d'itérations ou une LUT de palette au shader !
// Une texture RGBA (Uint8Array) ou R32F / RG32F (Float32Array dans WebGL2) permet
// au fragment shader de faire des lectures rapides (texture(...)).

// Uniforms (uniform1f, uniform1i, uniform2f, uniformMatrix4fv) :
// passer des scalaires ou paramètres légers depuis TypeScript à chaque frame (uEps, uCycles, uResolution, uTime).

// Programmes & Shaders (createShader, shaderSource, compileShader, createProgram, linkProgram, useProgram) :
// compiler le GLSL et lier le pipeline.

// Rendu (drawArrays, drawElements) : déclencher l'exécution parallèle sur le GPU.

// Optionnel / avancé : Transform Feedback ou Framebuffers (createFramebuffer) :
// garder un résultat calculé sur le GPU pour une passe suivante ou le relire (readPixels),
// bien que pour de l'affichage pur (comme coloriser une grille ou un DEM),
// dessiner sur le canvas WebGL directement est souvent le plus simple.

export interface WebGLGridRenderer {
  recalcGrid(iterData: Float32Array, paletteRgba: Uint8Array, eps: number): void;
  dispose(): void;
}

// Vertex Shader
const VERTEX_SHADER_SRC = `#version 300 es
in vec2 aPos;
out vec2 vUv;
void main() {
  vUv = aPos * 0.5 + 0.5;
  gl_Position = vec4(aPos, 0.0, 1.0);
}
`;

// Fragment Shader : s'exécute en parallèle pour chaque pixel
const FRAGMENT_SHADER_SRC = `#version 300 es
precision highp float;

in vec2 vUv;
out vec4 fragColor;

// Uniforms 
uniform sampler2D uIterTex;    // grille de valeurs (ex. itérations ou distance DEM)
uniform sampler2D uPaletteTex; // LUT 1024x1 en RGBA
uniform float uEps;
uniform float uMaxIter;

void main() {
  float val = texture(uIterTex, vUv).r;

  // Normalisation simple [0..1] pour lookup dans la palette 1024x1
  float t = clamp(val / max(uMaxIter, 1.0), 0.0, 0.9999);
  vec4 baseColor = texture(uPaletteTex, vec2(t, 0.5));

  // Bordure fine DEM entre Eps et 2 * Eps
  float bandLow = uEps;
  float bandHigh = 2.0 * uEps;
  if (val >= bandLow && val < bandHigh) {
    fragColor = vec4(1.0, 1.0, 1.0, 1.0); // accent bordure DEM
    return;
  }

  fragColor = baseColor;
}
`;

export function createGridWebGLSnippet(
  canvas: HTMLCanvasElement,
  gridWidth: number,
  gridHeight: number,
  lutLength: number = 1024
): WebGLGridRenderer | null {
  const gl = canvas.getContext("webgl2");
  if (!gl) return null;

  // Compilateur maison !
  const compile = (type: number, src: string) => {
    const sh = gl.createShader(type)!;
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    return sh;
  };

  const prog = gl.createProgram()!;
  gl.attachShader(prog, compile(gl.VERTEX_SHADER, VERTEX_SHADER_SRC));
  gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FRAGMENT_SHADER_SRC));
  gl.linkProgram(prog);
  gl.useProgram(prog);

  /** Quad plein écran (2 triangles) - @todo: quels triangles? */
  const quad = new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]);
  const vbo = gl.createBuffer()!;
  gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
  gl.bufferData(gl.ARRAY_BUFFER, quad, gl.STATIC_DRAW);

  const aPosLoc = gl.getAttribLocation(prog, "aPos");
  gl.enableVertexAttribArray(aPosLoc);
  gl.vertexAttribPointer(aPosLoc, 2, gl.FLOAT, false, 0, 0);

  // Texture grille (nécessite EXT_color_buffer_float / float texture support selon formats)
  const iterTex = gl.createTexture()!;
  gl.bindTexture(gl.TEXTURE_2D, iterTex);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

  // Texture palette (1024 x 1 RGBA)
  const palTex = gl.createTexture()!;
  gl.bindTexture(gl.TEXTURE_2D, palTex);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

  const uIterTexLoc = gl.getUniformLocation(prog, "uIterTex");
  const uPaletteTexLoc = gl.getUniformLocation(prog, "uPaletteTex");
  const uEpsLoc = gl.getUniformLocation(prog, "uEps");
  const uMaxIterLoc = gl.getUniformLocation(prog, "uMaxIter");

  const recalcGrid = (iterData: Float32Array, paletteRgba: Uint8Array, eps: number) => {
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.useProgram(prog);

    // Upload grille vers unité texture 0
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, iterTex);
    gl.texImage2D(
      gl.TEXTURE_2D,
      0,
      gl.R32F,
      gridWidth,
      gridHeight,
      0,
      gl.RED,
      gl.FLOAT,
      iterData
    );
    gl.uniform1i(uIterTexLoc, 0);

    // Upload LUT 1024x1 vers unité texture 1
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, palTex);
    gl.texImage2D(
      gl.TEXTURE_2D,
      0,
      gl.RGBA,
      lutLength,
      1,
      0,
      gl.RGBA,
      gl.UNSIGNED_BYTE,
      paletteRgba
    );
    gl.uniform1i(uPaletteTexLoc, 1);

    gl.uniform1f(uEpsLoc, eps);
    gl.uniform1f(uMaxIterLoc, 1000.0); // à remplacer par iterMax réel

    gl.drawArrays(gl.TRIANGLES, 0, 6);
  };

  const dispose = () => {
    gl.deleteTexture(iterTex);
    gl.deleteTexture(palTex);
    gl.deleteBuffer(vbo);
    gl.deleteProgram(prog);
  };

  return { recalcGrid, dispose };
}
