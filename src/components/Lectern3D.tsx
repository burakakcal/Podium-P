import React, { useRef, useEffect, useMemo } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import {
  OrbitControls,
  Text,
  Environment,
  ContactShadows,
  useTexture,
  RoundedBox,

  Float,
  Html,
} from "@react-three/drei";
import * as THREE from "three";

import { SennheiserMic, SennheiserReceiver, AudiotechnicaGooseneck, XLRBaseOnly } from "./LecternAccessories";

interface Lectern3DProps {
  material: string;
  accessories: { [id: string]: number };
  logoType: string;
  logoText: string;
  logoColor: string;
  logoImage: string | null;
  logoScale: number;
  logoPositionY: number; // 0 to 100 percentage
  cameraView: "front" | "back" | "top";
  showHotspots?: boolean;
}


function Hotspot({ position, label }: { position: [number, number, number], label: string }) {
  return (
    <group position={position}>
      <Html center distanceFactor={15}>
        <div className="relative flex flex-col items-center justify-center group cursor-pointer">
          <div className="absolute w-5 h-5 bg-brand-navy rounded-full opacity-40 animate-ping"></div>
          <div className="relative w-2.5 h-2.5 bg-brand-navy border-[1.5px] border-white rounded-full shadow-md"></div>
          <div className="absolute top-4 opacity-0 group-hover:opacity-100 transition-opacity bg-black/80 text-white text-[10px] px-2 py-1 rounded whitespace-nowrap pointer-events-none">
            {label}
          </div>
        </div>
      </Html>
    </group>
  );
}

function CameraController({ view }: { view: "front" | "back" | "top" }) {
  const { camera } = useThree();
  const controlsRef = useRef<any>(null);

  useEffect(() => {
    if (!controlsRef.current) return;
    
    // Reset target
    controlsRef.current.target.set(0, 0, 0);

    let pos = new THREE.Vector3();
    if (view === "front") {
      pos.set(-5.5, 3.5, -11);
    } else if (view === "back") {
      pos.set(7.5, 6, 12);
    } else if (view === "top") {
      pos.set(0, 13, -3);
    }
    
    camera.position.copy(pos);
    controlsRef.current.update();
  }, [view, camera]);

  return (
    <OrbitControls
      ref={controlsRef}
      enableDamping
      dampingFactor={0.05}
      enableZoom={true}
      enablePan={true}
      minDistance={3}
      maxDistance={25}
      maxPolarAngle={Math.PI / 2 - 0.05}
    />
  );
}

function ImageLogo({
  url,
  position,
  scale,
  rotation,
  type,
}: {
  url: string;
  position: [number, number, number];
  scale: number;
  rotation?: [number, number, number];
  type?: string;
}) {
  const [texture, setTexture] = React.useState<THREE.Texture | null>(null);
  const [aspect, setAspect] = React.useState(1);

  useEffect(() => {
    let isMounted = true;
    
    // Using Image to safely determine dimensions, especially for SVGs
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      if (!isMounted) return;
      const w = img.naturalWidth || img.width || 1024;
      const h = img.naturalHeight || img.height || 1024;
      setAspect(w / h);
      
      // Use TextureLoader for better color profile handling compared to Canvas 2D
      const loader = new THREE.TextureLoader();
      loader.load(url, (loadedTexture) => {
        if (!isMounted) return;
        loadedTexture.colorSpace = THREE.SRGBColorSpace;
        loadedTexture.anisotropy = 16;
        loadedTexture.minFilter = THREE.LinearMipmapLinearFilter;
        loadedTexture.magFilter = THREE.LinearFilter;
        loadedTexture.generateMipmaps = true;
        setTexture(loadedTexture);
      });
    };
    img.src = url;

    return () => {
      isMounted = false;
      if (texture) texture.dispose();
    }
  }, [url]);

  if (!texture) return null;

  const finalWidth = 1.5 * scale;
  const finalHeight = finalWidth / aspect;

  return (
    <group position={position} rotation={rotation || [0, 0, 0]} scale={[finalWidth, finalHeight, 1]}>
      {/* Dimensional shadow or thickness */}
      {type === "dimensional" && (
        <mesh position={[0, 0, -0.01]}>
          <planeGeometry args={[1, 1]} />
          <meshBasicMaterial
            color="#000000"
            transparent
            opacity={0.3}
            map={texture}
            alphaTest={0.01}
            side={THREE.DoubleSide}
          />
        </mesh>
      )}
      <mesh>
        <planeGeometry args={[1, 1]} />
        {type === "laser" ? (
          <meshStandardMaterial
            map={texture}
            transparent
            alphaTest={0.01}
            opacity={0.5}
            color="#333333"
            side={THREE.DoubleSide}
          />
        ) : (
          <meshBasicMaterial
            map={texture}
            transparent
            alphaTest={0.01}
            toneMapped={false}
            side={THREE.DoubleSide}
          />
        )}
      </mesh>
    </group>
  );
}

function LecternModel({ props }: { props: Lectern3DProps }) {
  // Materials
  const matteBlack = useMemo(() => new THREE.MeshStandardMaterial({
    color: "#18181b",
    roughness: 0.8,
    metalness: 0.2,
  }), []);

  const brushedAluminum = useMemo(() => new THREE.MeshStandardMaterial({
    color: "#d4d4d8",
    roughness: 0.3,
    metalness: 0.8,
  }), []);

  const clearAcrylic = useMemo(() => new THREE.MeshPhysicalMaterial({
    color: "#ffffff",
    transmission: 0.95,
    opacity: 1,
    metalness: 0.05,
    roughness: 0.05,
    ior: 1.5,
    thickness: 0.1,
    transparent: true,
  }), []);
  
  const frostedAcrylic = useMemo(() => new THREE.MeshPhysicalMaterial({
    color: "#f8fafc",
    transmission: 0.8,
    opacity: 1,
    metalness: 0.1,
    roughness: 0.4,
    ior: 1.5,
    thickness: 0.1,
    transparent: true,
  }), []);

  const getMaterial = () => {
    switch (props.material) {
      case "brushed-aluminum":
        return brushedAluminum;
      case "clear-acrylic":
        return clearAcrylic;
      case "frosted-acrylic":
        return frostedAcrylic;
      case "matte-black":
      default:
        return matteBlack;
    }
  };

  const panelMaterial = getMaterial();
  const frameMaterial = matteBlack; 
  const topMaterial = matteBlack; 

  // Custom Shapes for extrusion
  const baseShape = useMemo(() => {
    const shape = new THREE.Shape();
    const width = 2.8;
    const depth = 1.6;
    
    // Front edge (-Z, audience)
    shape.moveTo(-width/2, -depth/2);
    shape.quadraticCurveTo(0, -depth/2 - 0.1, width/2, -depth/2);
    // Right edge
    shape.lineTo(width/2, depth/2);
    // Back edge (+Z, presenter), concave cutout
    shape.quadraticCurveTo(0, depth/2 - 0.5, -width/2, depth/2);
    // Left edge
    shape.lineTo(-width/2, -depth/2);
    return shape;
  }, []);

  const topShape = useMemo(() => {
    const shape = new THREE.Shape();
    const topWidth = 3.4;
    const bottomWidth = 2.8;
    const depth = 2.2;
    
    // Presenter edge (+Z), straight
    shape.moveTo(-bottomWidth/2, depth/2);
    shape.lineTo(bottomWidth/2, depth/2);
    // Right edge
    shape.lineTo(topWidth/2, -depth/2);
    // Audience edge (-Z), convex curve
    shape.quadraticCurveTo(0, -depth/2 - 0.35, -topWidth/2, -depth/2);
    // Left edge
    shape.lineTo(-bottomWidth/2, depth/2);
    return shape;
  }, []);

  const shelfShape = useMemo(() => {
    const shape = new THREE.Shape();
    const width = 2.35; // fits between columns
    const depth = 1.0;
    
    // Front edge (near panel, -Z)
    shape.moveTo(-width/2, -0.1); 
    shape.lineTo(width/2, -0.1);
    // Right edge
    shape.lineTo(width/2, depth/2); 
    // Back edge cutout (+Z, presenter)
    shape.quadraticCurveTo(0, depth/2 - 0.3, -width/2, depth/2); 
    // Left edge
    shape.lineTo(-width/2, -0.1);
    return shape;
  }, []);

  const panelShape = useMemo(() => {
    const shape = new THREE.Shape();
    const width = 2.3;
    const curve = -0.25; // bow forward (-Z, audience)
    const thickness = 0.03;
    
    shape.moveTo(-width/2, 0);
    shape.quadraticCurveTo(0, curve, width/2, 0);
    shape.lineTo(width/2, thickness);
    shape.quadraticCurveTo(0, curve + thickness, -width/2, thickness);
    shape.lineTo(-width/2, 0);
    return shape;
  }, []);

  const valanceShape = useMemo(() => {
    const shape = new THREE.Shape();
    const width = 2.4;
    const curve = -0.25; // towards audience
    const thickness = 0.05;
    shape.moveTo(-width/2, 0);
    shape.quadraticCurveTo(0, curve, width/2, 0);
    shape.lineTo(width/2, thickness);
    shape.quadraticCurveTo(0, curve + thickness, -width/2, thickness);
    shape.lineTo(-width/2, 0);
    return shape;
  }, []);

  // Extrude settings
  const baseExtrude = { depth: 0.06, bevelEnabled: true, bevelSegments: 3, steps: 1, bevelSize: 0.01, bevelThickness: 0.01 };
  const topExtrude = { depth: 0.06, bevelEnabled: true, bevelSegments: 4, steps: 1, bevelSize: 0.01, bevelThickness: 0.01 };
  const shelfExtrude = { depth: 0.04, bevelEnabled: true, bevelSegments: 2, steps: 1, bevelSize: 0.005, bevelThickness: 0.005 };
  const panelExtrude = { depth: 4.9, bevelEnabled: false, curveSegments: 64 };
  const valanceExtrude = { depth: 0.35, bevelEnabled: false, curveSegments: 32 };

  // map 0-100 to y coordinate (approx -1.4 to 1.4 relative to center)
  const logoY = 1.4 - (props.logoPositionY / 100) * 2.8;

  return (
    <group position={[0, -2.4, 0]}>
      {/* Wheels (Speaker side / back, which is +Z) */}
      <group position={[-1.2, -0.04, 0.7]} rotation={[0, 0, Math.PI / 2]}>
        <mesh castShadow><cylinderGeometry args={[0.08, 0.08, 0.1]} /><meshStandardMaterial color="#666" roughness={0.6} /></mesh>
      </group>
      <group position={[1.2, -0.04, 0.7]} rotation={[0, 0, Math.PI / 2]}>
        <mesh castShadow><cylinderGeometry args={[0.08, 0.08, 0.1]} /><meshStandardMaterial color="#666" roughness={0.6} /></mesh>
      </group>
      
      {/* Front Feet (Audience side, which is -Z) */}
      <group position={[-1.2, -0.05, -0.7]}>
        <mesh castShadow><cylinderGeometry args={[0.04, 0.04, 0.05]} /><meshStandardMaterial color="#111" /></mesh>
      </group>
      <group position={[1.2, -0.05, -0.7]}>
        <mesh castShadow><cylinderGeometry args={[0.04, 0.04, 0.05]} /><meshStandardMaterial color="#111" /></mesh>
      </group>

      {/* Base Plate */}
      <mesh position={[0, 0.05, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow receiveShadow>
        <extrudeGeometry args={[baseShape, baseExtrude]} />
        <primitive object={matteBlack} attach="material" />
      </mesh>

      {/* Main Structural Columns */}
      {/* Front to back depth of columns is ~1.2, width is ~0.25 */}
      <RoundedBox args={[0.25, 4.85, 1.2]} radius={0.05} position={[-1.2, 2.425, 0.0]} castShadow receiveShadow material={matteBlack} />
      <RoundedBox args={[0.25, 4.85, 1.2]} radius={0.05} position={[1.2, 2.425, 0.0]} castShadow receiveShadow material={matteBlack} />

      {/* Presenter Shelf (Acrylic) */}
      <mesh position={[0, 2.9, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow receiveShadow>
        <extrudeGeometry args={[shelfShape, shelfExtrude]} />
        <primitive object={clearAcrylic} attach="material" />
      </mesh>

      {/* Front Panel (Customizable Material) */}
      {/* Positioned high (5.0) and extruded downwards (depth 4.9) */}
      <mesh position={[0, 5.0, -0.5]} rotation={[Math.PI / 2, 0, 0]} castShadow receiveShadow>
         <extrudeGeometry args={[panelShape, panelExtrude]} />
         <primitive object={panelMaterial} attach="material" />
      </mesh>

      {/* Top Speaking Surface (Slanted) */}
      <group position={[0, 5.0, 0.1]} rotation={[0.25, 0, 0]}>
        {/* Main top */}
        <mesh position={[0, 0.06, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow receiveShadow>
          <extrudeGeometry args={[topShape, topExtrude]} />
          <primitive object={matteBlack} attach="material" />
        </mesh>
        
        {/* Paper Stop (Aluminum tube) */}
        <mesh position={[0, 0.08, 1.05]} rotation={[0, 0, Math.PI / 2]} castShadow receiveShadow>
          <cylinderGeometry args={[0.03, 0.03, 2.4, 32]} />
          <primitive object={brushedAluminum} attach="material" />
        </mesh>

        {/* Valance (curved piece under the top lip on the audience side) */}
        <mesh position={[0, -0.05, -0.6]} rotation={[Math.PI / 2, 0, 0]} castShadow receiveShadow>
           <extrudeGeometry args={[valanceShape, valanceExtrude]} />
           <primitive object={matteBlack} attach="material" />
        </mesh>

        {/* Column Tops / Spacers to meet the slanted top */}
        <mesh position={[-1.2, -0.15, -0.1]} castShadow receiveShadow>
          <boxGeometry args={[0.24, 0.3, 1.15]} />
          <primitive object={matteBlack} attach="material" />
        </mesh>
        <mesh position={[1.2, -0.15, -0.1]} castShadow receiveShadow>
          <boxGeometry args={[0.24, 0.3, 1.15]} />
          <primitive object={matteBlack} attach="material" />
        </mesh>

        {/* Accessories attached to the top surface */}
        {props.accessories["led-light"] && (
          <group position={[0, 0.12, -0.8]}>
            <mesh position={[0, 0.2, 0]} material={matteBlack}>
              <cylinderGeometry args={[0.02, 0.02, 0.4]} />
            </mesh>
            <RoundedBox args={[1.2, 0.05, 0.1]} radius={0.01} position={[0, 0.4, 0.1]} rotation={[-1.0, 0, 0]} material={matteBlack} />
            <mesh position={[0, 0.38, 0.1]} rotation={[-1.0, 0, 0]}>
              <boxGeometry args={[1.1, 0.02, 0.08]} />
              <meshBasicMaterial color="#ffffff" />
            </mesh>
          </group>
        )}

        {(props.accessories["xlr-shock-1"] || props.accessories["xlr-shock-2"] || props.accessories["gooseneck-mic"]) && (
          <group position={[0, 0.12, -0.7]}>
            {(props.accessories["xlr-shock-1"] || (props.accessories["gooseneck-mic"] && !props.accessories["xlr-shock-2"])) ? (
               <group position={[0.8, 0, 0]}>
                 {props.accessories["gooseneck-mic"] ? (
                   <AudiotechnicaGooseneck />
                 ) : (
                   <XLRBaseOnly />
                 )}
               </group>
            ) : (
              <>
                <group position={[-0.8, 0, 0]}>
                   {props.accessories["gooseneck-mic"] ? (
                     <AudiotechnicaGooseneck />
                   ) : (
                     <XLRBaseOnly />
                   )}
                </group>
                <group position={[0.8, 0, 0]}>
                   {props.accessories["gooseneck-mic"] && props.accessories["gooseneck-mic"] > 1 ? (
                     <AudiotechnicaGooseneck />
                   ) : (
                     <XLRBaseOnly />
                   )}
                </group>
              </>
            )}
          </group>
        )}

        {props.accessories["wireless-mic"] && (
          <group position={[0.5, 0.12, 0.3]} rotation={[0, 0.5, 0]}>
             <group rotation={[0, 0, 1.57]}>
               <SennheiserMic />
             </group>
          </group>
        )}

        {props.accessories["wireless-mic"] && (
          <group position={[-0.6, 0.12, 0.4]} rotation={[0, 0.2, 0]}>
             <SennheiserReceiver />
          </group>
        )}

        {props.showHotspots && (
          <>
            {!props.accessories["wireless-mic"] && <Hotspot position={[0.5, 0.15, 0.3]} label="Wireless Mic" />}
            {!(props.accessories["xlr-shock-1"] || props.accessories["xlr-shock-2"] || props.accessories["gooseneck-mic"]) && (
              <>
                <Hotspot position={[0.8, 0.15, -0.7]} label="Mic/Shock Mount" />
                <Hotspot position={[-0.8, 0.15, -0.7]} label="Mic/Shock Mount" />
              </>
            )}
          </>
        )}
      </group>

      {/* Signage Backing Plate */}
      {(props.logoType === 'vinyl-magnetic' || props.logoType === 'vinyl-panel') && (
        <mesh position={[0, 2.6 + logoY, -0.76]} rotation={[0, Math.PI, 0]} receiveShadow castShadow>
          <boxGeometry args={[2.0, 1.2, 0.02]} />
          <meshStandardMaterial color="#ffffff" roughness={0.5} />
        </mesh>
      )}
      {props.logoType === 'vinyl-acrylic' && (
        <group position={[0, 2.6 + logoY, -0.76]} rotation={[0, Math.PI, 0]}>
          <mesh receiveShadow castShadow>
            <boxGeometry args={[2.0, 1.2, 0.03]} />
            <primitive object={clearAcrylic} attach="material" />
          </mesh>
          {/* Standoffs */}
          <mesh position={[-0.9, 0.5, 0.015]} receiveShadow castShadow rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.04, 0.04, 0.05, 16]} />
            <meshStandardMaterial color="#cccccc" metalness={0.8} roughness={0.2} />
          </mesh>
          <mesh position={[0.9, 0.5, 0.015]} receiveShadow castShadow rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.04, 0.04, 0.05, 16]} />
            <meshStandardMaterial color="#cccccc" metalness={0.8} roughness={0.2} />
          </mesh>
          <mesh position={[-0.9, -0.5, 0.015]} receiveShadow castShadow rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.04, 0.04, 0.05, 16]} />
            <meshStandardMaterial color="#cccccc" metalness={0.8} roughness={0.2} />
          </mesh>
          <mesh position={[0.9, -0.5, 0.015]} receiveShadow castShadow rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.04, 0.04, 0.05, 16]} />
            <meshStandardMaterial color="#cccccc" metalness={0.8} roughness={0.2} />
          </mesh>
        </group>
      )}
      
      {props.logoType === 'full-panel' && (
        <mesh position={[0, 2.6, -0.76]} rotation={[0, Math.PI, 0]} receiveShadow>
          <planeGeometry args={[2.2, 4.8]} />
          <meshStandardMaterial color="#f4f4f5" roughness={0.7} />
        </mesh>
      )}

      {/* Logo Area */}
      {(() => {
        let zOffset = -0.76;
        if (props.logoType === "dimensional") zOffset = -0.785;
        if (props.logoType === "vinyl-magnetic") zOffset = -0.775;
        if (props.logoType === "vinyl-panel") zOffset = -0.775;
        if (props.logoType === "vinyl-acrylic") zOffset = -0.78;
        if (props.logoType === "full-panel") zOffset = -0.765;

        return (
          <>
            {props.logoType !== "none" && props.logoText && !props.logoImage && (
              <Text
                position={[0, 2.6 + logoY, zOffset]}
                rotation={[0, Math.PI, 0]}
                fontSize={0.2 * props.logoScale}
                color={props.logoType === "laser" ? "#444444" : props.logoColor}
                fillOpacity={props.logoType === "laser" ? 0.7 : 1}
                anchorX="center"
                anchorY="middle"
                font="https://fonts.gstatic.com/s/inter/v12/UcCO3FwrK3iLTeHuS_fvQtMwCp50KnMw2boKoduKmMEVuLyfMZhrib2Bg-4.ttf"
                maxWidth={1.5}
                textAlign="center"
                outlineWidth={props.logoType === "dimensional" ? 0.02 : 0}
                outlineColor={props.logoType === "dimensional" ? "#222" : undefined}
                castShadow={props.logoType === "dimensional"}
              >
                {props.logoText}
              </Text>
            )}
            {props.logoType !== "none" && props.logoImage && (
              <ImageLogo
                url={props.logoImage}
                position={[0, 2.6 + logoY, zOffset]}
                rotation={[0, Math.PI, 0]}
                scale={props.logoScale}
                type={props.logoType}
              />
            )}
          </>
        );
      })()}
      
      {props.accessories["compartment-door"] && (
        <RoundedBox args={[2.15, 4.85, 0.04]} radius={0.01} position={[0, 2.425, 0.58]} material={matteBlack} />
      )}
      {props.showHotspots && !props.accessories["compartment-door"] && (
        <Hotspot position={[0, 2.425, 0.58]} label="Compartment Door" />
      )}
    </group>
  );
}

export default function Lectern3D(props: Lectern3DProps) {
  return (
    <div className="w-full h-full absolute inset-0 rounded-2xl overflow-hidden" style={{ backgroundColor: "#FAF9F7" }}>
      <Canvas shadows dpr={[1, 1.5]} camera={{ position: [7.5, 4.5, 16], fov: 40 }} performance={{ min: 0.5 }}>
        <color attach="background" args={["#FAF9F7"]} />
        <fog attach="fog" args={["#FAF9F7", 20, 60]} />
        
        {/* Studio Lighting */}
        <ambientLight intensity={0.5} />
        <directionalLight
          castShadow
          position={[5, 10, 5]}
          intensity={1.2}
          shadow-mapSize={[1024, 1024]}
          shadow-bias={-0.0001}
        >
          <orthographicCamera attach="shadow-camera" args={[-5, 5, 5, -5]} />
        </directionalLight>
        <directionalLight position={[-5, 5, -5]} intensity={0.4} color="#e0f2fe" />
        <spotLight position={[0, 10, 10]} intensity={0.6} angle={0.5} penumbra={1} castShadow shadow-mapSize={[512, 512]} />
        
        <React.Suspense fallback={null}>
          {/* Soft realistic reflections */}
          <Environment preset="studio" />

          <Float speed={1.5} rotationIntensity={0.1} floatIntensity={0.2}>
            <LecternModel props={props} />
          </Float>
        </React.Suspense>

        <ContactShadows
          position={[0, -2.0, 0]}
          opacity={0.7}
          scale={20}
          blur={2.5}
          far={10}
          color="#1e293b"
          resolution={512}
          frames={1}
        />
        
        <CameraController view={props.cameraView} />
      </Canvas>
    </div>
  );
}
