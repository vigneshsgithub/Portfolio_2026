// ascii.vert — fullscreen quad (clip-space positions passed straight through).
attribute vec2 aPos;
void main() {
  gl_Position = vec4(aPos, 0.0, 1.0);
}
