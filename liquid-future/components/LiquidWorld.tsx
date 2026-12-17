"use client";

import { Canvas, useLoader, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import { RoundedBox } from "@react-three/drei";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

import Network, {positions as networkNodes} from "./Network";
import type {Experiment} from "./Lab";
import {cuts,transitionWidth} from "./timeline";

type Props = { model:Experiment; progress: number; reducedMotion: boolean; onReady:()=>void };

const step = THREE.MathUtils.smoothstep;


// The front faces carry a continuous source-code print across all three glyphs.
function codePrint() {
  const canvas = document.createElement("canvas");
  canvas.width = 1536;
  canvas.height = 1024;
  const ctx = canvas.getContext("2d")!;
  const lines = [
    "const build = async (input) => {",
    "  const data = await load(input);",
    "  return data.map(item => item.id);",
    "};",
    "export function predict(model, x) {",
    "  const result = model.run(x);",
    "  return result.values();",
    "}",
    "const queue = tickets.filter(t =>",
    "  t.status === 'open');",
    "await Promise.all(queue.map(resolve));",
  ];
  ctx.font = "bold 19px Consolas, monospace";
  for(let row=0;row<48;row++){
    for(let col=0;col<4;col++){
      ctx.fillStyle = ["#d5f7ff","#73ddff","#ffffff","#a2c4ff"][(row+col)%4];
      ctx.fillText(lines[(row+col*3)%lines.length],col*460-110,row*22);
    }
  }
  const map = new THREE.CanvasTexture(canvas);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(1/4.2,1/2.8);
  map.offset.set(.5,.5);
  return map;
}

function glyphShapes(){
  const left = [[-.72,.84],[-1.9,.1],[-1.9,-.1],[-.72,-.84],[-.72,-.45],[-1.47,0],[-.72,.45]];
  const slash = [[-.53,-1.15],[-.17,-1.15],[.53,1.15],[.17,1.15]];
  return [left,slash,left.map(([x,y])=>[-x,y])].map(points=>
    new THREE.Shape(points.map(([x,y])=>new THREE.Vector2(x,y))));
}


const blue = "#72caff";
const bridgeCount = 36;
const pinAngles = [0,Math.PI/2,Math.PI,Math.PI*1.5];

function Label({value,width,height}:{value:string;width:number;height:number}){
  const texture = useMemo(()=>{
    const c=document.createElement("canvas");
    c.width=512; c.height=Math.round(512*height/width);
    const ctx=c.getContext("2d")!;
    ctx.fillStyle="#def4ff";
    ctx.font="bold "+Math.round(c.height*.8)+"px Consolas, monospace";
    ctx.textAlign="center";ctx.textBaseline="middle";
    ctx.fillText(value,256,c.height*.52,506);
    return new THREE.CanvasTexture(c);
  },[value,width,height]);
  useEffect(()=>()=>texture.dispose(),[texture]);
  return <mesh><planeGeometry args={[width,height]}/><meshBasicMaterial map={texture} transparent depthWrite={false}/></mesh>;
}

function Chip(){
  return <>
    <RoundedBox args={[1.94,1.94,.26]} radius={.12}>
      <meshStandardMaterial color="#16365c" metalness={.8} roughness={.32}/>
    </RoundedBox>
    <RoundedBox args={[1.58,1.58,.1]} radius={.06} position-z={.16}>
      <meshStandardMaterial color="#83ceff" metalness={.78} roughness={.24}/>
    </RoundedBox>
    <RoundedBox args={[1.5,1.5,.12]} radius={.06} position-z={.2}>
      <meshStandardMaterial color="#0b244d" metalness={.58} roughness={.35}/>
    </RoundedBox>
    <group position-z={.27}><Label value="AI" width={1.24} height={1}/></group>
    {pinAngles.map(angle=><group key={angle} name="chip-pins" rotation-z={angle}>
      {Array.from({length:9},(_,i)=><group key={i} position-x={(i-4)*.18}>
        <mesh position-y={1.07}><boxGeometry args={[.085,.27,.075]}/><meshStandardMaterial color="#a1cbf4" metalness={.88} roughness={.21}/></mesh>
        <mesh position-y={1.4}><boxGeometry args={[.012,.44,.01]}/><meshBasicMaterial color="#4282bf"/></mesh>
      </group>)}
    </group>)}
    <group>{Array.from({length:12},(_,i)=><mesh key={i}>
      <sphereGeometry args={[.036,8,6]}/><meshBasicMaterial color="#aeedff"/>
    </mesh>)}</group>
  </>;
}

function History(){
  const branch = useMemo(()=>new THREE.CatmullRomCurve3([
    new THREE.Vector3(-.64,-1.24,0),new THREE.Vector3(.36,-.48,.32),
    new THREE.Vector3(.36,.45,.32),new THREE.Vector3(-.64,1.24,0)
  ]),[]);
  return <>
    <mesh position-x={-.64}><cylinderGeometry args={[.034,.034,2.48,12]}/><meshBasicMaterial color={blue}/></mesh>
    <mesh><tubeGeometry args={[branch,56,.036,10,false]}/><meshStandardMaterial color="#549fee" emissive="#1052ac"/></mesh>
    {["2021","2022","2023","2025"].map((year,i)=>{
      const inner=i===1||i===2;
      return <group key={year} position={[inner ? .36:-.64,[-1.24,-.48,.45,1.24][i],inner ? .32:0]}>
        <mesh><icosahedronGeometry args={[.154,2]}/><meshStandardMaterial color={inner?blue:"#d9eaff"} metalness={.55} roughness={.21}/></mesh>
        <group position-x={.75}><Label value={year} width={.94} height={.38}/></group>
      </group>;
    })}
    <mesh><sphereGeometry args={[.072,12,10]}/><meshBasicMaterial color="white"/></mesh>
  </>;
}

const previews=["webscope.png","deskflow-cover.webp","build-a-rescue-robot-cover.webp"];
function Screens(){
  const textures=useLoader(THREE.TextureLoader,previews.map(file=>(process.env.NEXT_PUBLIC_BASE_PATH||"")+"/projects/"+file));
  return <>{textures.map((map,i)=><group key={i}>
    <RoundedBox args={[2.54,1.58,.086]} radius={.042}>
      <meshStandardMaterial color="#739ed0" metalness={.86} roughness={.26}/>
    </RoundedBox>
    <mesh position={[0,-.05,.048]}><planeGeometry args={[2.44,1.36]}/>
      <meshBasicMaterial map={map} map-colorSpace={THREE.SRGBColorSpace} toneMapped={false}/>
    </mesh>
    {[0,1,2].map(j=><mesh key={j} position={[-1.12+j*.1,.706,.05]}>
      <circleGeometry args={[.025,10]}/><meshBasicMaterial color="#c7eaff"/>
    </mesh>)}
  </group>)}</>;
}

function Plane(){
  // Faces share the nose and the central crease. Fold each wing around the spine.
  return <>{[-1,1].map(sign=><group key={sign}>
    {[[0,0,0],[-1.26,sign*.35,.34]].map((edge,i)=>{
      const points=new Float32Array([1.78,0,0,...(i?edge:[-1.26,0,-.35]),
        ...(i?[-1.55,sign*1.27,0]:[-1.26,sign*.35,.34])]);
      return <mesh key={i}>
        <bufferGeometry onUpdate={geo=>geo.computeVertexNormals()}>
          <bufferAttribute attach="attributes-position" args={[points,3]}/>
        </bufferGeometry>
        <meshStandardMaterial side={THREE.DoubleSide} color={i?(sign===1?"#cce6ff":"#72baff"):"#245fba"} metalness={.55} roughness={.33}/>
      </mesh>;
    })}
  </group>)}</>;
}

function sceneAnchor(group:THREE.Object3D,scene:number,i:number,out:THREE.Vector3,sources:THREE.Vector2[][]){
  switch(scene){
    case 0:{
      const blade=i%3;
      const point=sources[blade][Math.floor(i/3)];
      return group.children[blade].localToWorld(out.set(point.x,point.y,.25));
    }
    case 1:
      return group.children[4+Math.floor(i/9)].children[i%9].localToWorld(out.set(0,1.07,0));
    case 2:{
      const branch=group.children[1] as THREE.Mesh<THREE.TubeGeometry>;
      branch.geometry.parameters.path.getPoint(i/(bridgeCount-1),out);
      return group.localToWorld(out);
    }
    case 3:
      return group.children[i%3].localToWorld(out.set(((i%4)-1.5)*.67,(Math.floor(i/12)-1)*.52,.055));
    case 4:
      return group.children[0].localToWorld(out.copy(networkNodes[i%networkNodes.length]));
    default:{
      const edge=(Math.floor(i/2)+1)/19;
      return group.children[i%2].localToWorld(out.set(1.78-3.33*edge,(i%2===1?1:-1)*1.27*edge,0));
    }
  }
}

function Journey({progress:p,model,onReady}:Props){
  const drawn=useRef(false);
  const rig=useRef<THREE.Group>(null!);
  const shapes=useMemo(glyphShapes,[]);
  const bridge=useRef<THREE.InstancedMesh>(null!);
  const fragments=useMemo(()=>{
    const sources=shapes.map(shape=>shape.getSpacedPoints(12));
    return {
      sources,
      start:new THREE.Vector3(),target:new THREE.Vector3(),
      heading:new THREE.Vector3(),forward:new THREE.Vector3(0,0,1),
      piece:new THREE.Object3D(),
    };
  },[shapes]);
  const print=useMemo(codePrint,[]);
  const gl=useThree(s=>s.gl);
  const scene=useThree(s=>s.scene);
  const aim=useRef(new THREE.Vector2());
  const cursor=useRef(new THREE.Vector2());
  useEffect(()=>{
    const room=new RoomEnvironment();
    const generator=new THREE.PMREMGenerator(gl);
    const target=generator.fromScene(room,.02);
    scene.environment=target.texture;
    room.dispose(); generator.dispose();
    function track(e:PointerEvent){
      if(e.pointerType==="mouse") aim.current.set(e.clientX/innerWidth-.5,.5-e.clientY/innerHeight);
    }
    window.addEventListener("pointermove",track);
    return ()=>{
      window.removeEventListener("pointermove",track);
      scene.environment=null;target.dispose();print.dispose();
    };
  },[scene,gl,print]);

  useFrame(({camera,size,clock},dt)=>{
    if(!drawn.current){
      drawn.current=true;
      requestAnimationFrame(onReady);
    }
    const t=clock.elapsedTime;
    const aspect=size.width/size.height;
    const mobile=size.width<=720;
    const mouse=cursor.current.lerp(aim.current,1-Math.exp(-dt*4));
    const groups=rig.current.children;
    const path=cuts.reduce((v,c)=>v+step(p,c-transitionWidth,c+transitionWidth),0);
    const bend=Math.sin(Math.PI*2*path);
    const crossing=Math.sin(Math.PI*path)**2;
    const side=Math.floor(path)%2===0?1:-1;
    camera.position.set(.15*mouse.x+(mobile ? .08:.22)*bend+side*(mobile ? .17:.57)*crossing,
      .12*mouse.y+.07*crossing,6-path*3.4-.37*crossing);
    camera.lookAt(.11*bend-side*.22*crossing,-.08*crossing,camera.position.z-6);
    camera.rotateZ(-bend*(mobile ? .012:.032));
    const crossingIndex=cuts.findIndex(cut=>Math.abs(p-cut)<transitionWidth*1.18);
    const cut=cuts[crossingIndex];
    const assembling=crossingIndex>=0;
    const first=assembling&&crossingIndex===0;
    const transfer=assembling?step(p,cut-transitionWidth*1.18,cut+transitionWidth*1.18):0;
    groups.forEach((g,i)=>{
      const d=i-path, distance=Math.abs(d);
      g.visible=distance<.999;
      const connected=assembling&&(i===crossingIndex||i===crossingIndex+1);
      if(!g.visible&&!connected)return;
      const fit=mobile?Math.min(.92*aspect,.56):Math.min(1.23,.59*aspect);
      const heroTravel=step(p,.025,.124);
      const x=mobile?0:aspect*[.94-.41*heroTravel,-.52,.51,.82,-.73,0][i];
      const y=mobile?1.3:[.58-.13*heroTravel,.14,.4,.12,.2,.52][i];
      g.position.set(x+d*2.25*fit,y+.05*Math.sin(t*1.23+i)+d*.9*fit,-3.4*i);
      g.scale.setScalar(fit*(1-step(distance,.24,.97))*(i===0 ? .66+.47*heroTravel:i===3 ? .88:1));
      g.rotation.set(.12+.09*Math.sin(t*.7)+mouse.y*.36,
        -.25+.17*Math.sin(t*.46)+mouse.x*.46+d*1.24,.06+d*.45);
    });
    const [code,chip,history,work,,plane]=groups;
    bridge.current.visible=assembling;
    if(code.visible||first){
      code.rotation.z -= .16;
      print.offset.y=.5-t*.026;
      code.children.forEach((part,i)=>{
        const spread=step(p,.085,.167);
        part.position.set((i-1)*(.5*(1-step(t,0,1.6))+.58*spread),.045*Math.sin(t+i)+spread*(i===1 ? .56:-.16),-.12+.85*spread);
        part.rotation.y=(i-1)*(.22+.115*Math.sin(t*.8)+1.05*spread);
      });
    }
    if(chip.visible||first){
      chip.rotation.x+=.23;
      chip.rotation.z+=.18*Math.sin(t*.6)+p*1.4;
      chip.children.slice(4,8).forEach(pins=>{pins.visible=!first||transfer>.93;});
      chip.children[8].children.forEach((dot,i)=>{
        const angle=Math.floor(i/3)*Math.PI/2;
        const u=((t*.62+i*.37)%1);
        const r=1.62-u*.43, lane=((i%3)-1)*.54;
        dot.position.set(Math.cos(angle)*lane-Math.sin(angle)*r,Math.sin(angle)*lane+Math.cos(angle)*r,.04);
        dot.scale.setScalar(Math.sin(u*Math.PI));
      });
    }
    if(history.visible){
      const line=history.children[1] as THREE.Mesh<THREE.TubeGeometry>;
      line.geometry.parameters.path.getPoint((t*.22+p*3)%1,history.children[6].position);
    }
    if(work.visible){
      work.rotation.y-=.26;
      work.children.forEach((screen,i)=>{
        const fan=step(p,.47,.61);
        screen.position.set((i-1)*(.42+fan*.29),(1-i)*(.51+fan*.28)+.05*Math.sin(t+i),(.52-i*.52));
        screen.rotation.z=(i-1)*.13;
      });
    }
    if(plane.visible){
      plane.rotation.z+=.53;
      plane.rotation.x+=.74;
      plane.rotation.y+=.32*Math.sin(t*.7);
      plane.children.forEach((wing,i)=>wing.rotation.x=(i?1:-1)*(.2+.95*(1-step(p,.81,.97))+.09*Math.sin(t*1.8)));
    }
    if(assembling){
      const from=groups[crossingIndex],to=groups[crossingIndex+1];
      from.updateWorldMatrix(true,true);
      to.updateWorldMatrix(true,true);
      const {start,target,heading,forward,piece}=fragments;
      for(let i=0;i<bridgeCount;i++){
        sceneAnchor(from,crossingIndex,i,start,fragments.sources);
        sceneAnchor(to,crossingIndex+1,i,target,fragments.sources);
        const flight=step(transfer,(i%9)*.013,.89+(i%9)*.012);
        const arc=Math.sin(Math.PI*flight);
        piece.position.lerpVectors(start,target,flight);
        piece.position.y+=arc*(.36+(i%4)*.14);
        piece.position.z+=arc*(1.05+(i%3)*.14);
        heading.subVectors(target,start).normalize();
        piece.quaternion.setFromUnitVectors(forward,heading);
        const envelope=step(transfer,0,.12)*(1-step(transfer,.91,1));
        piece.scale.set(.067,.044,.10+.29*arc).multiplyScalar(envelope);
        piece.updateMatrix();
        bridge.current.setMatrixAt(i,piece.matrix);
      }
      bridge.current.instanceMatrix.needsUpdate=true;
    }
  });
  return <>
    <directionalLight position={[2,4,5]} intensity={1.8} color="#cde8ff"/>
    <instancedMesh ref={bridge} args={[undefined,undefined,bridgeCount]} frustumCulled={false} visible={false}>
      <boxGeometry args={[1,1,1]}/>
      <meshStandardMaterial color="#b7e7ff" emissive="#57acd4" emissiveIntensity={.64} metalness={.66} roughness={.26}/>
    </instancedMesh>
    <group ref={rig}>
      <group>
        {shapes.map((shape,i)=><mesh key={i}>
          <extrudeGeometry args={[shape,{depth:.24,bevelThickness:.045,bevelSize:.038,bevelSegments:5}]}/>
          <meshStandardMaterial attach="material-0" color={i===1?"#1884cc":"#678ec3"} metalness={.65} roughness={.26}
            emissive={i===1?"#83e8ff":"#dcf4ff"} emissiveMap={print} emissiveIntensity={1.25}/>
          <meshStandardMaterial attach="material-1" color="#93ceff" metalness={.96} roughness={.14}/>
        </mesh>)}
      </group>
      <group><Chip/></group>
      <group><History/></group>
      <group><Screens/></group>
      <group><Network model={model}/></group>
      <group><Plane/></group>
    </group>
  </>;
}
export default function LiquidWorld(props: Props) {
  return (
    <Canvas camera={{ position: [0,0,6], fov: 42, near: .04, far: 55 }}
      gl={{ alpha: true, antialias: true }} dpr={[1,1.5]}
      frameloop={props.reducedMotion ? "demand" : "always"}>
      <Journey {...props} />
    </Canvas>
  );
}
