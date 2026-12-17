(() => {
  const cv = document.getElementById('gl');
  const hero = cv.parentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let ok = false;
  try {
    if (window.THREE) {
      const r = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, powerPreference: 'low-power' });
      r.setPixelRatio(Math.min(devicePixelRatio, 1.5));
      const scene = new THREE.Scene();
      const cam = new THREE.PerspectiveCamera(45, 1, .1, 50);
      cam.position.z = 5;
      const vs = `uniform float t,amp;varying vec3 vN,vV;
        float n(vec3 p){return sin(p.x*1.4+t)*sin(p.y*1.6+t*1.3)*sin(p.z*1.3+t*.7);}
        void main(){vec3 p=position+normal*amp*n(position*1.6);vN=normalize(normalMatrix*normal);
        vec4 mv=modelViewMatrix*vec4(p,1.);vV=-mv.xyz;gl_Position=projectionMatrix*mv;}`;
      const fs = `uniform vec3 c1,c2;uniform float a;varying vec3 vN,vV;
        void main(){float f=pow(1.-abs(dot(normalize(vN),normalize(vV))),2.);gl_FragColor=vec4(mix(c1,c2,f),a*(.15+f));}`;
      const group = new THREE.Group();
      const shells = [[1.6, .14, '#F3DED6', '#C97A88', .4], [1.18, .1, '#F6E6E0', '#E7B9A9', .45], [.72, .06, '#E9B44C', '#9FB3A1', .5]].map(([rad, amp, c1, c2, a]) => {
        const m = new THREE.ShaderMaterial({ vertexShader: vs, fragmentShader: fs, transparent: true, depthWrite: false,
          uniforms: { t: { value: 0 }, amp: { value: amp }, a: { value: a }, c1: { value: new THREE.Color(c1) }, c2: { value: new THREE.Color(c2) } } });
        const mesh = new THREE.Mesh(new THREE.IcosahedronGeometry(rad, 5), m);
        group.add(mesh);
        return mesh;
      });
      const pg = new THREE.BufferGeometry(), N = 220, pos = new Float32Array(N * 3);
      for (let i = 0; i < N; i++) { const a = Math.random() * 6.28, b = Math.acos(2 * Math.random() - 1), rr = 2 + Math.random() * 1.6; pos.set([rr * Math.sin(b) * Math.cos(a), rr * Math.sin(b) * Math.sin(a), rr * Math.cos(b)], i * 3); }
      pg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      const dot = document.createElement('canvas');
      dot.width = dot.height = 32;
      const dc = dot.getContext('2d');
      dc.beginPath(); dc.arc(16, 16, 15, 0, 6.28); dc.fillStyle = '#fff'; dc.fill();
      const dust = new THREE.Points(pg, new THREE.PointsMaterial({ color: 0x9C4556, size: .04, map: new THREE.CanvasTexture(dot), alphaTest: .5, transparent: true, opacity: .45, depthWrite: false }));
      group.add(dust);
      scene.add(group);
      let w = 0, h = 0, run = true, px = 0, py = 0, rx = 0, ry = 0, base = 1;
      const size = () => {
        w = hero.clientWidth; h = hero.clientHeight;
        r.setSize(w, h, false);
        cam.aspect = w / h; cam.updateProjectionMatrix();
        const mobile = w < 860;
        base = mobile ? .72 : 1;
        group.position.set(mobile ? 0 : -1.9 * Math.min(1.4, cam.aspect / 1.4), mobile ? 1.6 : 0, 0);
      };
      new ResizeObserver(size).observe(hero);
      size();
      addEventListener('pointermove', e => { px = e.clientX / innerWidth - .5; py = e.clientY / innerHeight - .5; }, { passive: true });
      const t0 = performance.now();
      const draw = now => {
        const t = (now - t0) / 1000;
        shells.forEach((s, i) => { s.material.uniforms.t.value = t * (.5 + i * .15); s.rotation.y = t * (.05 + i * .03); s.rotation.x = t * .03 * (i - 1); });
        dust.rotation.y = -t * .03;
        rx += (py * .5 - rx) * .04; ry += (px * .5 - ry) * .04;
        group.rotation.set(rx, ry, 0);
        group.scale.setScalar(base * (1 + Math.sin(t * Math.PI / 3) * .03));
        cam.position.z = 5 + Math.min(1.5, scrollY / 600);
        r.render(scene, cam);
        if (run && !reduce) requestAnimationFrame(draw);
      };
      // עוצרים את הציור כשהאזור לא במסך, חוסך סוללה בטלפון
      const glObs = new IntersectionObserver(([e]) => { const was = run; run = e.isIntersecting && !document.hidden; if (run && !was) requestAnimationFrame(draw); });
      glObs.observe(hero);
      document.addEventListener('visibilitychange', () => { const was = run; run = !document.hidden; if (run && !was) requestAnimationFrame(draw); });
      requestAnimationFrame(draw);
      ok = true;
    }
  } catch (err) { ok = false; }
  if (ok) document.querySelectorAll('.hero .fall').forEach(b => b.remove());
  else cv.remove();
})();
