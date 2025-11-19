import { shaderMaterial } from '@react-three/drei'
import { extend } from '@react-three/fiber'
import * as THREE from 'three'

const DitherShaderMaterial = shaderMaterial(
  {
    time: 0,
    color: new THREE.Color(1, 1, 1),
  },
  // Vertex Shader
  `
    varying vec2 vUv;
    varying vec3 vNormal;
    varying vec3 vPosition;

    void main() {
      vUv = uv;
      vNormal = normalize(normalMatrix * normal);
      vPosition = position;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  // Fragment Shader
  `
    uniform float time;
    uniform vec3 color;
    varying vec2 vUv;
    varying vec3 vNormal;
    varying vec3 vPosition;

    // Dither pattern function
    float dither8x8(vec2 position, float brightness) {
      int x = int(mod(position.x, 8.0));
      int y = int(mod(position.y, 8.0));
      int index = x + y * 8;
      float limit = 0.0;

      if (x < 8) {
        if (index == 0) limit = 0.0;
        if (index == 1) limit = 32.0;
        if (index == 2) limit = 8.0;
        if (index == 3) limit = 40.0;
        if (index == 4) limit = 2.0;
        if (index == 5) limit = 34.0;
        if (index == 6) limit = 10.0;
        if (index == 7) limit = 42.0;
        if (index == 8) limit = 48.0;
        if (index == 9) limit = 16.0;
        if (index == 10) limit = 56.0;
        if (index == 11) limit = 24.0;
        if (index == 12) limit = 50.0;
        if (index == 13) limit = 18.0;
        if (index == 14) limit = 58.0;
        if (index == 15) limit = 26.0;
        if (index == 16) limit = 12.0;
        if (index == 17) limit = 44.0;
        if (index == 18) limit = 4.0;
        if (index == 19) limit = 36.0;
        if (index == 20) limit = 14.0;
        if (index == 21) limit = 46.0;
        if (index == 22) limit = 6.0;
        if (index == 23) limit = 38.0;
        if (index == 24) limit = 60.0;
        if (index == 25) limit = 28.0;
        if (index == 26) limit = 52.0;
        if (index == 27) limit = 20.0;
        if (index == 28) limit = 62.0;
        if (index == 29) limit = 30.0;
        if (index == 30) limit = 54.0;
        if (index == 31) limit = 22.0;
        if (index == 32) limit = 3.0;
        if (index == 33) limit = 35.0;
        if (index == 34) limit = 11.0;
        if (index == 35) limit = 43.0;
        if (index == 36) limit = 1.0;
        if (index == 37) limit = 33.0;
        if (index == 38) limit = 9.0;
        if (index == 39) limit = 41.0;
        if (index == 40) limit = 51.0;
        if (index == 41) limit = 19.0;
        if (index == 42) limit = 59.0;
        if (index == 43) limit = 27.0;
        if (index == 44) limit = 49.0;
        if (index == 45) limit = 17.0;
        if (index == 46) limit = 57.0;
        if (index == 47) limit = 25.0;
        if (index == 48) limit = 15.0;
        if (index == 49) limit = 47.0;
        if (index == 50) limit = 7.0;
        if (index == 51) limit = 39.0;
        if (index == 52) limit = 13.0;
        if (index == 53) limit = 45.0;
        if (index == 54) limit = 5.0;
        if (index == 55) limit = 37.0;
        if (index == 56) limit = 63.0;
        if (index == 57) limit = 31.0;
        if (index == 58) limit = 55.0;
        if (index == 59) limit = 23.0;
        if (index == 60) limit = 61.0;
        if (index == 61) limit = 29.0;
        if (index == 62) limit = 53.0;
        if (index == 63) limit = 21.0;
      }

      return brightness < limit / 64.0 ? 0.0 : 1.0;
    }

    void main() {
      // Calculate lighting
      vec3 lightDir = normalize(vec3(1.0, 1.0, 1.0));
      float diff = max(dot(vNormal, lightDir), 0.0);
      float brightness = diff * 0.7 + 0.3;

      // Apply dither pattern
      vec2 ditherPos = gl_FragCoord.xy * 2.0;
      float dithered = dither8x8(ditherPos, brightness);

      vec3 finalColor = color * dithered;
      gl_FragColor = vec4(finalColor, 1.0);
    }
  `
)

extend({ DitherShaderMaterial })

export default DitherShaderMaterial
