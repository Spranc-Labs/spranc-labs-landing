import { Canvas, useFrame } from '@react-three/fiber'
import { useRef, useMemo, useState, useEffect, useCallback } from 'react'
import * as THREE from 'three'

// Physics constants
const PHYSICS = {
  BLOCK_SIZE: 0.6,
  GRAVITY: -5,
  GROUND_Y: -3,
  SPAWN_Y: 8,

  // Mass properties
  MASS_MIN: 0.8,
  MASS_MAX: 1.2,

  // Angular velocity ranges
  ANGULAR_VELOCITY_XY: 6,
  ANGULAR_VELOCITY_Z: 4,

  // Drift properties
  DRIFT_RANGE: 0.2,

  // Damping
  DAMPING_MIN: 0.85,
  DAMPING_MAX: 0.95,
  DAMPING_ANGULAR: 0.85,

  // Bounce properties
  BOUNCINESS_MIN: 0.05,
  BOUNCINESS_MAX: 0.15,
  MAX_BOUNCE_VELOCITY: 0.8,
  MIN_BOUNCE_THRESHOLD: 0.1,

  // Rotation damping
  ROTATION_DAMPING_MIN: 0.88,
  ROTATION_DAMPING_MAX: 0.98,

  // Build mode
  BUILD_SPEED: 0.05,
  BUILD_SETTLE_THRESHOLD: 0.01,
  BUILD_ROTATION_DAMPING: 0.95,
  BUILD_COLLISION_TOLERANCE: 0.9,

  // Collision
  COLLISION_HORIZONTAL_TOLERANCE: 0.5,
  COLLISION_IMPACT_THRESHOLD: 2,
  COLLISION_RANGE: 2,
  COLLISION_Y_RANGE: 1.5,

  // Settling
  SETTLE_ROTATION_TIME: 0.5,
  SETTLE_WOBBLE_TIME: 0.6,
  SETTLE_SNAP_START_TIME: 0.2,
  SETTLE_SNAP_STRENGTH: 8,

  // Idle/spawning
  IDLE_TIMEOUT: 10000, // 10 seconds
  MAX_STACK_LEVELS: 20,
}

// Helper function to convert position to unique grid key (extracted for performance)
const positionToKey = (pos, blockSize = PHYSICS.BLOCK_SIZE) => {
  return `${Math.round(pos[0] / blockSize)},${Math.round(pos[1] / blockSize)},${Math.round(pos[2] / blockSize)}`
}

// Custom shader material with halftone dither
const DitherMaterial = ({ isDarkMode }) => {
  const materialRef = useRef()

  const vertexShader = `
    varying vec3 vNormal;
    varying vec3 vPosition;

    void main() {
      vNormal = normalize(normalMatrix * normal);
      vPosition = position;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `

  const fragmentShader = `
    uniform bool uIsDarkMode;
    varying vec3 vNormal;
    varying vec3 vPosition;

    void main() {
      // Enhanced lighting calculation for better depth
      vec3 lightDir = normalize(vec3(1.0, 1.0, 1.0));
      vec3 lightDir2 = normalize(vec3(-0.5, 0.5, 0.5));

      float diff1 = max(dot(vNormal, lightDir), 0.0);
      float diff2 = max(dot(vNormal, lightDir2), 0.0) * 0.3;
      float brightness = (diff1 + diff2) * 0.9 + 0.1;

      // Halftone dither pattern
      vec2 uv = gl_FragCoord.xy * 0.18;
      vec2 center = fract(uv) - 0.5;
      float dist = length(center);

      if (uIsDarkMode) {
        // Dark mode: white dots on black background
        float radius = brightness * 0.48;
        float dither = smoothstep(radius + 0.02, radius - 0.02, dist);
        gl_FragColor = vec4(vec3(dither), 1.0);
      } else {
        // Light mode: black dots on white background
        // Invert the brightness mapping for better light mode contrast
        float invertedBrightness = 1.0 - brightness;
        float radius = invertedBrightness * 0.52;  // Larger dots for more black
        float dither = smoothstep(radius + 0.02, radius - 0.02, dist);

        // Create black dots on white
        float lightModeDither = 1.0 - dither;
        // Enhance contrast
        lightModeDither = mix(0.15, 1.0, lightModeDither);  // Darken whites, keep blacks

        gl_FragColor = vec4(vec3(lightModeDither), 1.0);
      }
    }
  `

  // Update uniform when isDarkMode changes
  useEffect(() => {
    if (materialRef.current) {
      materialRef.current.uniforms.uIsDarkMode.value = isDarkMode
      materialRef.current.uniformsNeedUpdate = true
    }
  }, [isDarkMode])

  return (
    <shaderMaterial
      ref={materialRef}
      vertexShader={vertexShader}
      fragmentShader={fragmentShader}
      uniforms={{
        uIsDarkMode: { value: isDarkMode }
      }}
    />
  )
}

// Ground plane with isometric grid
const GridGround = ({ isDarkMode }) => {
  const materialRef = useRef()

  const vertexShader = `
    varying vec2 vUv;
    varying vec3 vWorldPosition;

    void main() {
      vUv = uv;
      vec4 worldPos = modelMatrix * vec4(position, 1.0);
      vWorldPosition = worldPos.xyz;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `

  const fragmentShader = `
    uniform float uDarkMode;
    varying vec2 vUv;
    varying vec3 vWorldPosition;

    void main() {
      // Grid parameters - larger grid size
      float gridSize = 1.2;  // Doubled from 0.6
      float lineWidth = 0.02;

      // Calculate grid coordinates
      vec2 coord = vWorldPosition.xz / gridSize;
      vec2 grid = abs(fract(coord - 0.5) - 0.5) / fwidth(coord);
      float line = min(grid.x, grid.y);

      // Create grid lines
      float gridLine = 1.0 - min(line, 1.0);

      // Distance-based fade (extended range)
      float dist = length(vWorldPosition.xz);
      float fade = smoothstep(50.0, 3.0, dist);

      // Theme-based opacity and color using mix
      // Dark mode: subtle gray, lower opacity (0.3)
      // Light mode: darker gray (0.3), much lower opacity (0.12)
      vec3 lightColor = vec3(0.3);
      vec3 darkColor = vec3(0.5);  // Subtle gray
      float lightOpacity = 0.12;
      float darkOpacity = 0.3;

      vec3 color = mix(lightColor, darkColor, uDarkMode);
      float alpha = gridLine * mix(lightOpacity, darkOpacity, uDarkMode) * fade;

      gl_FragColor = vec4(color, alpha);
    }
  `

  // Update uniform when isDarkMode changes
  useEffect(() => {
    if (materialRef.current) {
      materialRef.current.uniforms.uDarkMode.value = isDarkMode ? 1.0 : 0.0
      materialRef.current.uniformsNeedUpdate = true
    }
  }, [isDarkMode])

  return (
    <mesh position={[0, -3.29, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <planeGeometry args={[200, 200]} />
      <shaderMaterial
        ref={materialRef}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        uniforms={{
          uDarkMode: { value: isDarkMode ? 1.0 : 0.0 }
        }}
        transparent={true}
        depthWrite={false}
      />
    </mesh>
  )
}

// Individual block with physics
function Block({ position, targetPosition, buildMode, shouldBuild, id, blockPositions, isDarkMode }) {
  const meshRef = useRef()
  const velocity = useRef(0)
  const settled = useRef(false)
  const hasLanded = useRef(false)

  // Random physics properties (initialized once)
  const physics = useRef({
    mass: PHYSICS.MASS_MIN + Math.random() * (PHYSICS.MASS_MAX - PHYSICS.MASS_MIN),
    angularVelocity: {
      x: (Math.random() - 0.5) * PHYSICS.ANGULAR_VELOCITY_XY * 2,
      y: (Math.random() - 0.5) * PHYSICS.ANGULAR_VELOCITY_XY * 2,
      z: (Math.random() - 0.5) * PHYSICS.ANGULAR_VELOCITY_Z * 2,
    },
    drift: {
      x: (Math.random() - 0.5) * PHYSICS.DRIFT_RANGE,
      z: (Math.random() - 0.5) * PHYSICS.DRIFT_RANGE,
    },
    damping: PHYSICS.DAMPING_MIN + Math.random() * (PHYSICS.DAMPING_MAX - PHYSICS.DAMPING_MIN),
    bounciness: PHYSICS.BOUNCINESS_MIN + Math.random() * (PHYSICS.BOUNCINESS_MAX - PHYSICS.BOUNCINESS_MIN),
    rotationDamping: PHYSICS.ROTATION_DAMPING_MIN + Math.random() * (PHYSICS.ROTATION_DAMPING_MAX - PHYSICS.ROTATION_DAMPING_MIN),
    maxBounceVelocity: PHYSICS.MAX_BOUNCE_VELOCITY,
    initialRotation: {
      x: Math.random() * Math.PI * 2,
      y: Math.random() * Math.PI * 2,
      z: Math.random() * Math.PI * 2,
    },
    wobblePhase: Math.random() * Math.PI * 2,
    settleTime: 0,
  }).current

  // Initialize rotation
  useEffect(() => {
    if (meshRef.current) {
      meshRef.current.rotation.x = physics.initialRotation.x
      meshRef.current.rotation.y = physics.initialRotation.y
      meshRef.current.rotation.z = physics.initialRotation.z
    }
  }, [])

  // Reset settled state when shouldBuild changes to true
  useEffect(() => {
    if (shouldBuild && buildMode) {
      settled.current = false
    }
  }, [shouldBuild, buildMode])

  // Cleanup Three.js resources on unmount
  useEffect(() => {
    return () => {
      if (meshRef.current) {
        // Dispose geometry
        if (meshRef.current.geometry) {
          meshRef.current.geometry.dispose()
        }
        // Dispose material
        if (meshRef.current.material) {
          if (Array.isArray(meshRef.current.material)) {
            meshRef.current.material.forEach(material => material.dispose())
          } else {
            meshRef.current.material.dispose()
          }
        }
      }
    }
  }, [])

  useFrame((state, delta) => {
    if (!meshRef.current) return

    if (shouldBuild && buildMode && !settled.current) {
      // Move to target position
      const dx = targetPosition[0] - meshRef.current.position.x
      const dy = targetPosition[1] - meshRef.current.position.y
      const dz = targetPosition[2] - meshRef.current.position.z

      const newX = meshRef.current.position.x + dx * PHYSICS.BUILD_SPEED
      const newY = meshRef.current.position.y + dy * PHYSICS.BUILD_SPEED
      const newZ = meshRef.current.position.z + dz * PHYSICS.BUILD_SPEED

      // Check for collisions with other blocks during build
      let canMove = true
      Object.entries(blockPositions.current).forEach(([otherId, otherPos]) => {
        if (otherId !== id.toString() && otherPos.settled) {
          const distX = Math.abs(newX - otherPos.x)
          const distY = Math.abs(newY - otherPos.y)
          const distZ = Math.abs(newZ - otherPos.z)

          // If too close to another settled block, don't move there
          const tolerance = PHYSICS.BLOCK_SIZE * PHYSICS.BUILD_COLLISION_TOLERANCE
          if (distX < tolerance && distY < tolerance && distZ < tolerance) {
            canMove = false
          }
        }
      })

      if (canMove) {
        meshRef.current.position.x = newX
        meshRef.current.position.y = newY
        meshRef.current.position.z = newZ
      }

      // Settle rotation
      meshRef.current.rotation.x *= PHYSICS.BUILD_ROTATION_DAMPING
      meshRef.current.rotation.y *= PHYSICS.BUILD_ROTATION_DAMPING
      meshRef.current.rotation.z *= PHYSICS.BUILD_ROTATION_DAMPING

      // Update position in collision system while moving
      blockPositions.current[id] = {
        x: meshRef.current.position.x,
        y: meshRef.current.position.y,
        z: meshRef.current.position.z,
        mass: physics.mass,
        velocity: 0,
        hasLanded: false,
        settled: false,
      }

      const threshold = PHYSICS.BUILD_SETTLE_THRESHOLD
      if (Math.abs(dx) < threshold && Math.abs(dy) < threshold && Math.abs(dz) < threshold) {
        settled.current = true

        // Snap to exact grid position when settling
        const snappedX = Math.round(meshRef.current.position.x / PHYSICS.BLOCK_SIZE) * PHYSICS.BLOCK_SIZE
        const snappedY = Math.round(meshRef.current.position.y / PHYSICS.BLOCK_SIZE) * PHYSICS.BLOCK_SIZE
        const snappedZ = Math.round(meshRef.current.position.z / PHYSICS.BLOCK_SIZE) * PHYSICS.BLOCK_SIZE

        meshRef.current.position.x = snappedX
        meshRef.current.position.y = snappedY
        meshRef.current.position.z = snappedZ

        // Mark as settled and collidable in the collision system
        blockPositions.current[id] = {
          x: snappedX,
          y: snappedY,
          z: snappedZ,
          mass: physics.mass,
          velocity: 0,
          hasLanded: false,
          settled: true,
        }
      }
    } else if (shouldBuild && buildMode && settled.current) {
      // Keep updating position even when settled so collision system knows where we are
      blockPositions.current[id] = {
        x: meshRef.current.position.x,
        y: meshRef.current.position.y,
        z: meshRef.current.position.z,
        mass: physics.mass,
        velocity: 0,
        hasLanded: false,
        settled: true,
      }
    } else if (!shouldBuild && !hasLanded.current) {
      // Physics-based falling
      velocity.current += PHYSICS.GRAVITY * delta

      const newY = meshRef.current.position.y + velocity.current * delta

      // Apply horizontal drift while falling
      meshRef.current.position.x += physics.drift.x * delta
      meshRef.current.position.z += physics.drift.z * delta

      // Ground collision
      let collisionY = PHYSICS.GROUND_Y
      let foundSupport = false

      // Check collision with other blocks (both landed and settled organized blocks)
      Object.entries(blockPositions.current).forEach(([otherId, otherPos]) => {
        if (otherId !== id.toString() && (otherPos.hasLanded || otherPos.settled)) {
          const dx = meshRef.current.position.x - otherPos.x
          const dz = meshRef.current.position.z - otherPos.z
          const horizontalDist = Math.sqrt(dx * dx + dz * dz)

          // Stricter collision: blocks must be almost exactly aligned
          if (horizontalDist < PHYSICS.BLOCK_SIZE * PHYSICS.COLLISION_HORIZONTAL_TOLERANCE) {
            const potentialY = otherPos.y + PHYSICS.BLOCK_SIZE
            if (potentialY > collisionY) {
              collisionY = potentialY
              foundSupport = true
            }
          }
        }
      })

      // Check if we hit something
      if (newY <= collisionY) {
        // Calculate impact momentum
        const impactMomentum = Math.abs(velocity.current) * physics.mass

        // Snap to exact grid position
        const snappedX = Math.round(meshRef.current.position.x / PHYSICS.BLOCK_SIZE) * PHYSICS.BLOCK_SIZE
        const snappedZ = Math.round(meshRef.current.position.z / PHYSICS.BLOCK_SIZE) * PHYSICS.BLOCK_SIZE
        const snappedY = Math.round(collisionY / PHYSICS.BLOCK_SIZE) * PHYSICS.BLOCK_SIZE

        meshRef.current.position.x = snappedX
        meshRef.current.position.y = snappedY
        meshRef.current.position.z = snappedZ

        // Apply displacement force to nearby blocks based on momentum
        if (foundSupport && impactMomentum > PHYSICS.COLLISION_IMPACT_THRESHOLD) {
          Object.entries(blockPositions.current).forEach(([otherId, otherPos]) => {
            if (otherId !== id.toString() && (otherPos.hasLanded || otherPos.settled)) {
              const dx = otherPos.x - snappedX
              const dz = otherPos.z - snappedZ
              const horizontalDist = Math.sqrt(dx * dx + dz * dz)

              // Only affect blocks within collision range
              const collisionDist = PHYSICS.BLOCK_SIZE * PHYSICS.COLLISION_RANGE
              const collisionYDist = PHYSICS.BLOCK_SIZE * PHYSICS.COLLISION_Y_RANGE
              if (horizontalDist < collisionDist && Math.abs(otherPos.y - snappedY) < collisionYDist) {
                const displacementForce = (impactMomentum / (otherPos.mass || 1)) * 0.02
                const falloff = Math.max(0, 1 - horizontalDist / collisionDist)

                // Apply small displacement (this will be picked up in next frame)
                if (otherPos.hasLanded && !otherPos.settled) {
                  // Small chance to disturb recently landed blocks
                  const disturbChance = falloff * displacementForce
                  if (Math.random() < disturbChance * 0.1) {
                    // Mark for potential re-landing (handled elsewhere)
                  }
                }
              }
            }
          })
        }

        // Momentum-based bounce (heavier = less bounce from same impact)
        const baseBounce = Math.abs(velocity.current) * physics.bounciness
        const momentumBounce = baseBounce / Math.sqrt(physics.mass)
        velocity.current = Math.min(momentumBounce, physics.maxBounceVelocity)

        // If bounce is too small, consider landed
        if (Math.abs(velocity.current) < PHYSICS.MIN_BOUNCE_THRESHOLD) {
          velocity.current = 0
          hasLanded.current = true
          physics.settleTime = 0

          // Update shared position with snapped coordinates
          blockPositions.current[id] = {
            x: snappedX,
            y: snappedY,
            z: snappedZ,
            mass: physics.mass,
            velocity: 0,
            hasLanded: true,
          }

          // Impact-based rotation transfer (stronger with more momentum)
          const rotationImpulse = Math.min(impactMomentum * 0.5, 3)
          physics.angularVelocity.x += (Math.random() - 0.5) * rotationImpulse
          physics.angularVelocity.y += (Math.random() - 0.5) * rotationImpulse
        }
      } else {
        meshRef.current.position.y = newY

        // Update position in shared state with velocity for momentum calculations
        blockPositions.current[id] = {
          x: meshRef.current.position.x,
          y: meshRef.current.position.y,
          z: meshRef.current.position.z,
          mass: physics.mass,
          velocity: velocity.current,
          hasLanded: false,
        }
      }

      // Apply angular velocity (rotation while falling)
      meshRef.current.rotation.x += physics.angularVelocity.x * delta
      meshRef.current.rotation.y += physics.angularVelocity.y * delta
      meshRef.current.rotation.z += physics.angularVelocity.z * delta

    } else if (!shouldBuild && hasLanded.current) {
      // Settling behavior with wobble
      physics.settleTime += delta

      // Check for nearby high-impact collisions and add shake effect
      let nearbyImpactShake = 0
      Object.entries(blockPositions.current).forEach(([otherId, otherPos]) => {
        if (otherId !== id.toString() && !otherPos.hasLanded && otherPos.velocity) {
          const dx = meshRef.current.position.x - otherPos.x
          const dz = meshRef.current.position.z - otherPos.z
          const horizontalDist = Math.sqrt(dx * dx + dz * dz)
          const momentum = Math.abs(otherPos.velocity) * (otherPos.mass || 1)

          // If high-momentum block is falling nearby, add shake
          if (horizontalDist < 1.5 && momentum > 3 && physics.settleTime < 1.0) {
            const shakeFalloff = Math.max(0, 1 - horizontalDist / 1.5)
            nearbyImpactShake += (momentum * shakeFalloff * 0.01)
          }
        }
      })

      // Dampen angular velocity quickly
      physics.angularVelocity.x *= PHYSICS.DAMPING_ANGULAR
      physics.angularVelocity.y *= PHYSICS.DAMPING_ANGULAR
      physics.angularVelocity.z *= PHYSICS.DAMPING_ANGULAR

      // Apply remaining rotation (only while settling)
      if (physics.settleTime < PHYSICS.SETTLE_ROTATION_TIME) {
        meshRef.current.rotation.x += physics.angularVelocity.x * delta
        meshRef.current.rotation.y += physics.angularVelocity.y * delta
        meshRef.current.rotation.z += physics.angularVelocity.z * delta
      }

      // Strong snap to grid angles - start early and apply to all axes
      if (physics.settleTime > PHYSICS.SETTLE_SNAP_START_TIME) {
        const snapAngle = Math.PI / 2 // 90 degrees
        const snapStrength = Math.min((physics.settleTime - PHYSICS.SETTLE_SNAP_START_TIME) * 10, PHYSICS.SETTLE_SNAP_STRENGTH)

        // Snap all three axes to ensure flat resting
        const targetX = Math.round(meshRef.current.rotation.x / snapAngle) * snapAngle
        meshRef.current.rotation.x += (targetX - meshRef.current.rotation.x) * snapStrength * delta

        const targetY = Math.round(meshRef.current.rotation.y / snapAngle) * snapAngle
        meshRef.current.rotation.y += (targetY - meshRef.current.rotation.y) * snapStrength * delta

        const targetZ = Math.round(meshRef.current.rotation.z / snapAngle) * snapAngle
        meshRef.current.rotation.z += (targetZ - meshRef.current.rotation.z) * snapStrength * delta
      }

      // Wobble after landing + shake from nearby impacts
      if (physics.settleTime < PHYSICS.SETTLE_WOBBLE_TIME) {
        const baseWobble = Math.sin(state.clock.elapsedTime * 10 + physics.wobblePhase) *
                          0.015 * (1 - physics.settleTime / PHYSICS.SETTLE_WOBBLE_TIME)
        meshRef.current.position.y += baseWobble + nearbyImpactShake
      } else if (nearbyImpactShake > 0) {
        // Even after settling, react to very nearby impacts
        meshRef.current.position.y += nearbyImpactShake * 0.5
      }
    }
  })

  return (
    <mesh ref={meshRef} position={position}>
      <boxGeometry args={[PHYSICS.BLOCK_SIZE, PHYSICS.BLOCK_SIZE, PHYSICS.BLOCK_SIZE]} />
      <DitherMaterial key={isDarkMode ? 'dark' : 'light'} isDarkMode={isDarkMode} />
    </mesh>
  )
}

// Main component
function DitherBlocks({ buildTrigger, isDarkMode }) {
  const [blocks, setBlocks] = useState([])
  const blockPositions = useRef({})
  const nextId = useRef(0)
  const spawnTimer = useRef(0)
  const [buildMode, setBuildMode] = useState(false)
  const [isIdle, setIsIdle] = useState(false)
  const [isPageVisible, setIsPageVisible] = useState(true)
  const idleTimerRef = useRef(null)
  const [screenSize, setScreenSize] = useState({
    width: typeof window !== 'undefined' ? window.innerWidth : 1920,
    isMobile: typeof window !== 'undefined' ? window.innerWidth <= 767 : false,
    isTablet: typeof window !== 'undefined' ? window.innerWidth > 767 && window.innerWidth <= 1024 : false,
  })

  // Detect screen size changes
  useEffect(() => {
    const handleResize = () => {
      const width = window.innerWidth
      setScreenSize({
        width,
        isMobile: width <= 767,
        isTablet: width > 767 && width <= 1024,
      })
    }

    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  // Idle detection - pause spawning after inactivity
  useEffect(() => {
    const resetIdleTimer = () => {
      setIsIdle(false)
      clearTimeout(idleTimerRef.current)
      idleTimerRef.current = setTimeout(() => {
        setIsIdle(true)
      }, PHYSICS.IDLE_TIMEOUT)
    }

    // Initial timer
    resetIdleTimer()

    // Listen for user activity
    const events = ['mousemove', 'mousedown', 'keypress', 'scroll', 'touchstart', 'click']
    events.forEach(event => {
      window.addEventListener(event, resetIdleTimer)
    })

    return () => {
      clearTimeout(idleTimerRef.current)
      events.forEach(event => {
        window.removeEventListener(event, resetIdleTimer)
      })
    }
  }, [])

  // Page visibility detection - pause when tab is not visible
  useEffect(() => {
    const handleVisibilityChange = () => {
      setIsPageVisible(!document.hidden)
    }

    document.addEventListener('visibilitychange', handleVisibilityChange)
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange)
  }, [])

  // Responsive parameters based on screen size
  const sceneParams = useMemo(() => {
    if (screenSize.isMobile) {
      return {
        spawnXMin: -2,
        spawnXMax: 5,
        spawnZMin: -4,
        spawnZMax: 0,
        buildingOffsetX: 1,
        cameraPosition: [1, 2.5, 7],
        cameraFov: 75,
        spawnInterval: 800, // Slower on mobile
      }
    } else if (screenSize.isTablet) {
      return {
        spawnXMin: 1,
        spawnXMax: 10,
        spawnZMin: -8,
        spawnZMax: 0,
        buildingOffsetX: 6,
        cameraPosition: [8, 4, 9],
        cameraFov: 65,
        spawnInterval: 700,
      }
    } else {
      return {
        spawnXMin: 2,
        spawnXMax: 14,
        spawnZMin: -10,
        spawnZMax: 0,
        buildingOffsetX: 8,
        cameraPosition: [10, 4, 10],
        cameraFov: 60,
        spawnInterval: 600,
      }
    }
  }, [screenSize])

  // Building structure for organized mode - creates a cube based on block count
  const buildingStructure = useMemo(() => {
    return (blockCount) => {
      const structure = []

      // Calculate cube dimensions based on block count
      const cubeSize = Math.ceil(Math.cbrt(blockCount)) // Cube root for roughly cubic shape

      let index = 0
      for (let y = 0; y < cubeSize && index < blockCount; y++) {
        for (let z = 0; z < cubeSize && index < blockCount; z++) {
          for (let x = 0; x < cubeSize && index < blockCount; x++) {
            structure.push([
              x * PHYSICS.BLOCK_SIZE + sceneParams.buildingOffsetX - (cubeSize * PHYSICS.BLOCK_SIZE) / 2,
              y * PHYSICS.BLOCK_SIZE - 2,
              z * PHYSICS.BLOCK_SIZE - (cubeSize * PHYSICS.BLOCK_SIZE) / 2,
            ])
            index++
          }
        }
      }

      return structure
    }
  }, [sceneParams.buildingOffsetX])

  // Memoized function to find next available position
  const getAvailablePosition = useCallback((baseIndex, positions, assignedPositions) => {
    let currentPos = positions[baseIndex]
    if (!currentPos) {
      // Fallback if we run out of positions - stack upward
      const lastPos = positions[positions.length - 1]
      const key = positionToKey(lastPos)
      let yOffset = 0
      while (assignedPositions.has(`${key.split(',')[0]},${parseInt(key.split(',')[1]) + yOffset},${key.split(',')[2]}`)) {
        yOffset++
      }
      currentPos = [lastPos[0], lastPos[1] + yOffset * PHYSICS.BLOCK_SIZE, lastPos[2]]
    }

    let posKey = positionToKey(currentPos)

    // If position is free, use it
    if (!assignedPositions.has(posKey)) {
      assignedPositions.add(posKey)
      return currentPos
    }

    // Position occupied - try stacking above
    let yLevel = 1
    while (yLevel < PHYSICS.MAX_STACK_LEVELS) {
      const abovePos = [currentPos[0], currentPos[1] + yLevel * PHYSICS.BLOCK_SIZE, currentPos[2]]
      const aboveKey = positionToKey(abovePos)
      if (!assignedPositions.has(aboveKey)) {
        assignedPositions.add(aboveKey)
        return abovePos
      }
      yLevel++
    }

    // If still no space, try next position in array
    if (baseIndex + 1 < positions.length) {
      return getAvailablePosition(baseIndex + 1, positions, assignedPositions)
    }

    // Absolute fallback
    return currentPos
  }, [])

  // Trigger build mode - assign building positions to all blocks
  useEffect(() => {
    if (buildTrigger > 0) {
      setBuildMode(true)
      setBlocks((prev) => {
        const positions = buildingStructure(prev.length)
        const assignedPositions = new Set()

        return prev.map((block, index) => ({
          ...block,
          shouldBuild: true,
          targetPosition: getAvailablePosition(index, positions, assignedPositions),
        }))
      })
    }
  }, [buildTrigger, buildingStructure, getAvailablePosition])

  // Spawn blocks continuously (only when page is active and not idle)
  useEffect(() => {
    const interval = setInterval(() => {
      // Don't spawn if page is idle or not visible
      if (isIdle || !isPageVisible) {
        return
      }

      const id = nextId.current++
      const x = Math.random() * (sceneParams.spawnXMax - sceneParams.spawnXMin) + sceneParams.spawnXMin
      const y = PHYSICS.SPAWN_Y
      const z = Math.random() * (sceneParams.spawnZMax - sceneParams.spawnZMin) + sceneParams.spawnZMin

      setBlocks((prev) => [
        ...prev,
        {
          id,
          position: [x, y, z],
          targetPosition: [x, PHYSICS.GROUND_Y, z], // Default target is ground position
          shouldBuild: false, // New blocks fall naturally
        },
      ])
    }, sceneParams.spawnInterval)

    return () => clearInterval(interval)
  }, [buildingStructure, sceneParams, isIdle, isPageVisible])

  return (
    <Canvas
      camera={{ position: sceneParams.cameraPosition, fov: sceneParams.cameraFov }}
      style={{ width: '100%', height: '100%', background: 'transparent' }}
    >
      <ambientLight intensity={0.5} />
      <directionalLight position={[10, 10, 5]} intensity={1} castShadow />
      <pointLight position={[-10, -10, -5]} intensity={0.3} />

      {/* Grid ground */}
      <GridGround key={isDarkMode ? 'dark' : 'light'} isDarkMode={isDarkMode} />

      {blocks.map((block) => (
        <Block
          key={block.id}
          id={block.id}
          position={block.position}
          targetPosition={block.targetPosition}
          buildMode={buildMode}
          shouldBuild={block.shouldBuild}
          blockPositions={blockPositions}
          isDarkMode={isDarkMode}
        />
      ))}
    </Canvas>
  )
}

export default DitherBlocks
