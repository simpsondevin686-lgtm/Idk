uniform vec3 baseColor;
uniform float time;
varying vec3 vWorldPosition;
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
void main(){float grain=hash(floor(vWorldPosition.xz*2.0));vec3 color=baseColor*(0.88+grain*0.2);gl_FragColor=vec4(color,1.0);}
