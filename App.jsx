import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";

export default function App() {
  const mountRef = useRef(null);
  const [gameStarted, setGameStarted] = useState(false);
  const [playerPosition, setPlayerPosition] = useState(new THREE.Vector3(0, 1, 0));
  const [playerVelocity, setPlayerVelocity] = useState(new THREE.Vector3());
  const [trees, setTrees] = useState([]);

  useEffect(() => {
    if (!gameStarted) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x87ceeb);

    const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.set(0, 2, 5);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    mountRef.current.appendChild(renderer.domElement);

    // Plano
    const planeGeometry = new THREE.PlaneGeometry(100, 100);
    const planeMaterial = new THREE.MeshStandardMaterial({ color: 0x228B22 });
    const plane = new THREE.Mesh(planeGeometry, planeMaterial);
    plane.rotation.x = -Math.PI / 2;
    scene.add(plane);

    // Luz
    const light = new THREE.DirectionalLight(0xffffff, 1);
    light.position.set(5, 10, 7);
    scene.add(light);

    // Player esfera (não aparece na câmera)
    const player = new THREE.Mesh(
      new THREE.SphereGeometry(0.5, 16, 16),
      new THREE.MeshStandardMaterial({ color: 0xff0000 })
    );
    scene.add(player);

    // Criar árvores
    const createTree = (x, z) => {
      const trunk = new THREE.Mesh(
        new THREE.CylinderGeometry(0.2, 0.2, 2),
        new THREE.MeshStandardMaterial({ color: 0x8b4513 })
      );
      trunk.position.set(x, 1, z);

      const leaves = new THREE.Mesh(
        new THREE.ConeGeometry(1, 2, 8),
        new THREE.MeshStandardMaterial({ color: 0x00ff00 })
      );
      leaves.position.set(x, 3, z);

      scene.add(trunk);
      scene.add(leaves);
      return { trunk, leaves, position: new THREE.Vector3(x, 0, z) };
    };

    const initialTrees = [
      createTree(5, 5),
      createTree(-5, -3),
      createTree(8, -6)
    ];
    setTrees(initialTrees);

    // Teclas de movimento
    const keysPressed = {};

    const animate = function () {
      requestAnimationFrame(animate);

      // Movimento
      player.position.add(playerVelocity);
      camera.position.set(player.position.x, player.position.y + 2, player.position.z + 5);
      camera.lookAt(player.position);

      renderer.render(scene, camera);
    };

    animate();

    // Limpeza
    return () => mountRef.current.removeChild(renderer.domElement);
  }, [gameStarted]);

  const startGame = () => {
    setGameStarted(true);
  };

  const movePlayer = (dir) => {
    const speed = 0.1;
    let velocity = new THREE.Vector3();
    if (dir === "front") velocity.z = -speed;
    if (dir === "back") velocity.z = speed;
    if (dir === "left") velocity.x = -speed;
    if (dir === "right") velocity.x = speed;

    setPlayerVelocity(velocity);
    setTimeout(() => setPlayerVelocity(new THREE.Vector3()), 100);
  };

  const jumpPlayer = () => {
    const velocity = new THREE.Vector3(0, 0.2, 0);
    setPlayerVelocity(velocity);
    setTimeout(() => setPlayerVelocity(new THREE.Vector3()), 200);
  };

  const action = () => {
    alert("Você clicou perto de uma árvore!");
  };

  return (
    <div id="game-container" ref={mountRef}>
      {!gameStarted && (
        <div id="login-screen">
          <button onClick={startGame}>Entrar</button>
        </div>
      )}

      {gameStarted && (
        <>
          <div className="controls">
            <button className="control-btn" onMouseDown={() => movePlayer("front")}>↑</button>
            <button className="control-btn" onMouseDown={() => movePlayer("back")}>↓</button>
            <button className="control-btn" onMouseDown={() => movePlayer("left")}>←</button>
            <button className="control-btn" onMouseDown={() => movePlayer("right")}>→</button>
          </div>
          <button id="jumper-btn" onClick={jumpPlayer}>JUMP</button>
          <button id="action-btn" onClick={action}>Action</button>
        </>
      )}
    </div>
  );
}
