import React from 'react';
import { RoundedBox, Text } from '@react-three/drei';
import * as THREE from 'three';

export function SennheiserMic() {
  return (
    <group scale={2.5}>
      {/* Lower body with tapered bottom */}
      <mesh position={[0, -0.04, 0]}>
        <cylinderGeometry args={[0.018, 0.014, 0.14, 32]} />
        <meshStandardMaterial color="#222" roughness={0.7} metalness={0.2} />
      </mesh>
      
      {/* Screen area (middle section) */}
      <mesh position={[0, 0.04, 0]}>
        <cylinderGeometry args={[0.02, 0.018, 0.04, 32]} />
        <meshStandardMaterial color="#222" roughness={0.7} metalness={0.2} />
      </mesh>

      {/* Screen display recess */}
      <mesh position={[0, 0.04, 0.018]}>
        <boxGeometry args={[0.012, 0.02, 0.005]} />
        <meshStandardMaterial color="#0a0a0a" />
      </mesh>
      
      {/* LCD text/light */}
      <mesh position={[0, 0.04, 0.0206]}>
        <planeGeometry args={[0.008, 0.01]} />
        <meshBasicMaterial color="#a3e635" /> {/* Green-ish LCD color */}
      </mesh>

      {/* Power Button */}
      <mesh position={[0, 0.015, 0.018]}>
        <boxGeometry args={[0.008, 0.006, 0.004]} />
        <meshStandardMaterial color="#111" />
      </mesh>

      {/* Mic Head / Grille Base */}
      <mesh position={[0, 0.07, 0]}>
        <cylinderGeometry args={[0.026, 0.02, 0.02, 32]} />
        <meshStandardMaterial color="#111" roughness={0.8} metalness={0.2} />
      </mesh>
      
      {/* Mic Head / Grille Top */}
      <mesh position={[0, 0.1, 0]}>
        <sphereGeometry args={[0.026, 32, 32]} />
        <meshStandardMaterial color="#222" roughness={0.8} metalness={0.4} wireframe />
      </mesh>
      <mesh position={[0, 0.1, 0]}>
        <sphereGeometry args={[0.025, 32, 32]} />
        <meshStandardMaterial color="#111" roughness={1.0} />
      </mesh>
      
      {/* Ring around mic grille */}
      <mesh position={[0, 0.09, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.026, 0.001, 16, 32]} />
        <meshStandardMaterial color="#aaa" metalness={0.8} roughness={0.2} />
      </mesh>
    </group>
  );
}

export function SennheiserReceiver() {
  return (
    <group scale={2.5}>
      {/* Base Box */}
      <RoundedBox args={[0.3, 0.06, 0.18]} radius={0.005} position={[0, 0.03, 0]}>
        <meshStandardMaterial color="#111" roughness={0.7} metalness={0.3} />
      </RoundedBox>
      
      {/* Front Panel Elements */}
      {/* Screen Background */}
      <mesh position={[-0.02, 0.03, 0.091]}>
        <planeGeometry args={[0.08, 0.025]} />
        <meshBasicMaterial color="#000" />
      </mesh>
      
      {/* Green text simulated by a mesh to avoid Suspense jumps from loading fonts */}
      <mesh position={[-0.02, 0.03, 0.092]}>
        <planeGeometry args={[0.04, 0.015]} />
        <meshBasicMaterial color="#4ade80" />
      </mesh>

      {/* Circular button array (D-pad style) */}
      <mesh position={[0.06, 0.03, 0.091]} rotation={[Math.PI / 2, 0, 0]}>
         <cylinderGeometry args={[0.015, 0.015, 0.002, 32]} />
         <meshStandardMaterial color="#222" />
      </mesh>
      
      {/* Red power button */}
      <mesh position={[0.12, 0.03, 0.091]} rotation={[Math.PI / 2, 0, 0]}>
         <cylinderGeometry args={[0.004, 0.004, 0.002, 32]} />
         <meshStandardMaterial color="#ef4444" />
      </mesh>

      {/* Antennas */}
      <group position={[-0.13, 0.06, -0.07]} rotation={[0.5, 0, -0.3]}>
        <mesh position={[0, 0.06, 0]}>
          <cylinderGeometry args={[0.003, 0.004, 0.12, 16]} />
          <meshStandardMaterial color="#111" roughness={0.6} />
        </mesh>
      </group>
      <group position={[0.13, 0.06, -0.07]} rotation={[0.5, 0, 0.3]}>
        <mesh position={[0, 0.06, 0]}>
          <cylinderGeometry args={[0.003, 0.004, 0.12, 16]} />
          <meshStandardMaterial color="#111" roughness={0.6} />
        </mesh>
      </group>
    </group>
  );
}

export function XLRBaseOnly() {
  return (
    <group scale={2}>
      {/* Square Base */}
      <mesh position={[0, 0.005, 0]}>
        <boxGeometry args={[0.08, 0.01, 0.08]} />
        <meshStandardMaterial color="#222" roughness={0.8} />
      </mesh>
      
      {/* Inner Circular Recess */}
      <mesh position={[0, 0.011, 0]}>
        <cylinderGeometry args={[0.03, 0.03, 0.002, 32]} />
        <meshStandardMaterial color="#111" roughness={0.9} />
      </mesh>

      {/* Center XLR Block */}
      <mesh position={[0, 0.015, 0]}>
        <boxGeometry args={[0.018, 0.01, 0.028]} />
        <meshStandardMaterial color="#1a1a1a" roughness={0.7} />
      </mesh>

      {/* Silver release tab */}
      <mesh position={[0, 0.022, -0.012]} rotation={[0.2, 0, 0]}>
        <boxGeometry args={[0.006, 0.008, 0.002]} />
        <meshStandardMaterial color="#ddd" roughness={0.3} metalness={0.8} />
      </mesh>
      
      {/* Four corner screws */}
      {[-1, 1].map((x) =>
        [-1, 1].map((z) => (
          <mesh key={`${x}-${z}`} position={[x * 0.032, 0.011, z * 0.032]}>
            <cylinderGeometry args={[0.002, 0.002, 0.001, 16]} />
            <meshStandardMaterial color="#444" metalness={0.6} />
          </mesh>
        ))
      )}
    </group>
  );
}

export function AudiotechnicaGooseneck() {
  return (
    <group scale={2}>
      {/* Base Flange (XLR Shock Mount) */}
      {/* Square Base */}
      <mesh position={[0, 0.005, 0]}>
        <boxGeometry args={[0.08, 0.01, 0.08]} />
        <meshStandardMaterial color="#222" roughness={0.8} />
      </mesh>
      
      {/* Inner Circular Recess */}
      <mesh position={[0, 0.011, 0]}>
        <cylinderGeometry args={[0.03, 0.03, 0.002, 32]} />
        <meshStandardMaterial color="#111" roughness={0.9} />
      </mesh>

      {/* Center XLR Block */}
      <mesh position={[0, 0.015, 0]}>
        <boxGeometry args={[0.018, 0.01, 0.028]} />
        <meshStandardMaterial color="#1a1a1a" roughness={0.7} />
      </mesh>

      {/* Silver release tab */}
      <mesh position={[0, 0.022, -0.012]} rotation={[0.2, 0, 0]}>
        <boxGeometry args={[0.006, 0.008, 0.002]} />
        <meshStandardMaterial color="#ddd" roughness={0.3} metalness={0.8} />
      </mesh>
      
      {/* Four corner screws */}
      {[-1, 1].map((x) =>
        [-1, 1].map((z) => (
          <mesh key={`${x}-${z}`} position={[x * 0.032, 0.011, z * 0.032]}>
            <cylinderGeometry args={[0.002, 0.002, 0.001, 16]} />
            <meshStandardMaterial color="#444" metalness={0.6} />
          </mesh>
        ))
      )}

      {/* Lower rigid stem */}
      <mesh position={[0, 0.05, 0]}>
        <cylinderGeometry args={[0.006, 0.007, 0.06, 16]} />
        <meshStandardMaterial color="#111" roughness={0.9} />
      </mesh>
      
      {/* Lower Gooseneck flexible joint */}
      <mesh position={[0, 0.1, 0.01]} rotation={[0.2, 0, 0]}>
        <cylinderGeometry args={[0.007, 0.007, 0.06, 16]} />
        <meshStandardMaterial color="#222" roughness={0.9} />
      </mesh>

      {/* Middle rigid stem */}
      <mesh position={[0, 0.17, 0.025]} rotation={[0.2, 0, 0]}>
        <cylinderGeometry args={[0.005, 0.005, 0.09, 16]} />
        <meshStandardMaterial color="#111" roughness={0.9} />
      </mesh>
      
      {/* Upper Gooseneck flexible joint */}
      <mesh position={[0, 0.23, 0.045]} rotation={[0.4, 0, 0]}>
        <cylinderGeometry args={[0.006, 0.006, 0.04, 16]} />
        <meshStandardMaterial color="#222" roughness={0.9} />
      </mesh>

      {/* Capsule base */}
      <mesh position={[0, 0.26, 0.058]} rotation={[0.4, 0, 0]}>
        <cylinderGeometry args={[0.008, 0.006, 0.02, 16]} />
        <meshStandardMaterial color="#222" roughness={0.8} />
      </mesh>

      {/* Windscreen / Microphone Head */}
      <mesh position={[0, 0.29, 0.071]} rotation={[0.4, 0, 0]}>
        <capsuleGeometry args={[0.012, 0.03, 16, 16]} />
        <meshStandardMaterial color="#222" roughness={1.0} /> {/* Matte foam look */}
      </mesh>
    </group>
  );
}
