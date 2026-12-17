"use client";

import {useMemo,useRef} from "react";
import {useFrame} from "@react-three/fiber";
import * as THREE from "three";
import {colors,samples,type Experiment} from "./Lab";

// Depth is decorative. Neighbor selection uses the same two inputs as the plot.
export const positions=samples.map(([x,y],i)=>new THREE.Vector3((x-50)*.036,(y-5)*.35,.65*Math.sin(i*2.4)));
const edges=positions.flatMap((start,i)=>positions.map((end,j)=>({end,j,d:start.distanceTo(end)}))
  .filter(({j})=>i!==j).sort((a,b)=>a.d-b.d).slice(0,3)
  .flatMap(({end})=>[...start.toArray(),...end.toArray()]));
const background=new Float32Array(edges);

export default function Network({model}:{model:Experiment}){
  const root=useRef<THREE.Group>(null!);
  const hub=useRef<THREE.Group>(null!);
  const rays=useRef<THREE.Group>(null!);
  const target=useMemo(()=>new THREE.Vector3((model.users-50)*.036,(model.impact-5)*.35,.8),[model.users,model.impact]);
  const axis=useMemo(()=>new THREE.Vector3(0,1,0),[]);
  const delta=useMemo(()=>new THREE.Vector3(),[]);
  useFrame(({clock},dt)=>{
    if(!root.current.parent?.visible)return;
    const t=clock.elapsedTime;
    root.current.rotation.y=.28*Math.sin(t*.5);
    root.current.rotation.x=.16*Math.cos(t*.7);
    const center=hub.current.position;
    center.lerp(target,1-Math.exp(-dt*9));
    hub.current.scale.setScalar(1+.1*Math.sin(t*4));
    rays.current.children.forEach((ray,i)=>{
      const from=positions[model.near[i].index];
      const length=delta.subVectors(center,from).length();
      ray.position.copy(from);
      ray.quaternion.setFromUnitVectors(axis,delta.normalize());
      ray.children[0].scale.y=length;
      ray.children[0].position.y=length/2;
      ray.children[1].position.y=length*((t*.68+i*.23)%1);
    });
  });
  return <group ref={root}>
    <lineSegments>
      <bufferGeometry><bufferAttribute attach="attributes-position" args={[background,3]}/></bufferGeometry>
      <lineBasicMaterial color="#72bbff" transparent opacity={.26}/>
    </lineSegments>
    {positions.map((point,i)=>{
      const selected=model.near.some(n=>n.index===i);
      const color=colors[samples[i][2]];
      return <mesh key={i} position={point} scale={selected ? .11:.064}>
        <icosahedronGeometry args={[1,1]}/>
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={selected ? .9:.24} metalness={.48} roughness={.25}/>
      </mesh>;
    })}
    <group ref={rays}>{model.near.map(n=><group key={n.index}>
      <mesh><cylinderGeometry args={[.012,.012,1,6]}/><meshBasicMaterial color={colors[n.type]}/></mesh>
      <mesh><sphereGeometry args={[.046,10,8]}/><meshBasicMaterial color="white"/></mesh>
    </group>)}</group>
    <group ref={hub}>
      <mesh><octahedronGeometry args={[.17]}/><meshBasicMaterial color="white"/></mesh>
      <mesh><icosahedronGeometry args={[.245,0]}/><meshBasicMaterial color={colors[model.winner]} wireframe/></mesh>
    </group>
  </group>;
}
