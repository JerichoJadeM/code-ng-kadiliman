import Phaser from 'phaser';
export class BootScene extends Phaser.Scene {
  constructor(){ super('Boot'); }
  preload(){
    const urls = this.registry.get('spriteUrls');
    for (const key of ['tagabantay','stage1Village','stage1Swamp','stage1Lake','stage1ForegroundGrass','undinNormalArt','undinAngryArt','undinUltimateArt','undinUltimateBeam']) {
      if (!urls[key]) throw new Error(`Missing Webview resource URL for sprite "${key}".`);
      if (key === 'tagabantay') this.load.spritesheet(key, urls[key], { frameWidth: 160, frameHeight: 120 });
      else this.load.image(key, urls[key]);
    }
    if (urls.tagabantayActions) this.load.spritesheet('tagabantayActions', urls.tagabantayActions, { frameWidth: 160, frameHeight: 120 });
    for (const key of ['fishSheet','frogSheet','octopusSheet']) {
      if (!urls[key]) throw new Error(`Missing Webview resource URL for sprite sheet "${key}".`);
      this.load.spritesheet(key, urls[key], { frameWidth: 108, frameHeight: 144 });
    }
    for (const key of ['playerBoltSheet','enemyBoltSheet']) {
      if (!urls[key]) throw new Error(`Missing Webview resource URL for sprite sheet "${key}".`);
      this.load.spritesheet(key, urls[key], { frameWidth: 144, frameHeight: 288 });
    }
    for(const key of ['bossHudNormal','bossHudAngry'])if(urls[key])this.load.image(key,urls[key]);
    this.load.on('loaderror', file => console.error(`Could not load game sprite "${file.key}" from ${file.src}.`));
  }
  create(){
    if(this.textures.exists('tagabantay')&&!this.textures.exists('tagabantay-dialogue')){
      const source=this.textures.get('tagabantay').getSourceImage();
      const portrait=this.textures.createCanvas('tagabantay-dialogue',64,64);
      const context=portrait.getContext();
      context.clearRect(0,0,64,64);
      context.save();
      context.beginPath();
      context.arc(32,32,31,0,Math.PI*2);
      context.clip();
      context.drawImage(source,48,0,76,76,0,0,64,64);
      context.restore();
      portrait.refresh();
    }
    if (this.textures.exists('tagabantay')) {
      this.anims.create({key:'fly',frames:this.anims.generateFrameNumbers('tagabantay',{start:0,end:3}),frameRate:9,repeat:-1});
    }
    const makeLoop=(key,texture,end,frameRate,start=0)=>this.anims.create({key,frames:this.anims.generateFrameNumbers(texture,{start,end}),frameRate,repeat:-1});
    if(this.textures.exists('tagabantayActions')){
      makeLoop('tagabantay-idle','tagabantayActions',3,8);
      this.anims.create({key:'tagabantay-fire',frames:this.anims.generateFrameNumbers('tagabantayActions',{start:4,end:7}),frameRate:14,repeat:0});
      this.anims.create({key:'tagabantay-hit',frames:this.anims.generateFrameNumbers('tagabantayActions',{start:8,end:11}),frameRate:12,repeat:0});
      makeLoop('tagabantay-dash','tagabantayActions',15,18,12);
    }
    const makeRange=(key,texture,start,end,frameRate,repeat=0)=>this.anims.create({key,frames:this.anims.generateFrameNumbers(texture,{start,end}),frameRate,repeat});
    for(const [texture,key] of [['fishSheet','fish-swim'],['frogSheet','frog-swim'],['octopusSheet','octopus-swim']]){
      if(this.textures.exists(texture))makeLoop(key,texture,7,9);
    }
    for(const [texture,key] of [['playerBoltSheet','player-projectile-flight'],['enemyBoltSheet','enemy-projectile-flight']]){
      if(this.textures.exists(texture))makeLoop(key,texture,5,12);
    }
    const g=this.make.graphics({x:0,y:0,add:false});
    const make=(key,draw,width=64,height=64)=>{g.clear();draw(g);g.generateTexture(key,width,height);};
    const point=(x,y)=>new Phaser.Geom.Point(x,y);
    const pendant=(key,gem,icon,shape='diamond')=>make(key,x=>{
      x.lineStyle(4,0x8c4c1c,1);x.strokeCircle(32,8,5);x.lineBetween(32,13,32,18);
      x.fillStyle(0xe4a844,1);x.fillTriangle(32,14,27,20,37,20);
      const outlines={
        diamond:[point(32,17),point(47,30),point(42,49),point(32,58),point(22,49),point(17,30)],
        teardrop:[point(32,17),point(46,31),point(42,46),point(32,58),point(22,46),point(18,31)],
        shield:[point(32,17),point(47,24),point(44,43),point(32,57),point(20,43),point(17,24)],
        heart:[point(32,22),point(43,19),point(49,29),point(45,42),point(32,57),point(19,42),point(15,29),point(21,19)],
        sun:[point(32,16),point(38,25),point(48,22),point(43,32),point(49,41),point(38,40),point(32,51),point(26,40),point(15,41),point(21,32),point(16,22),point(26,25)]
      };
      const frame=outlines[shape];
      x.fillStyle(0x79451f,1);x.fillPoints(frame,true);x.lineStyle(3,0xffce68,1);x.strokePoints(frame,true);
      const jewel=frame.map(p=>point(32+(p.x-32)*.68,37+(p.y-37)*.68));
      x.fillStyle(gem,1);x.fillPoints(jewel,true);x.lineStyle(2,0xffefb0,.95);x.strokePoints(jewel,true);
      x.lineStyle(2,0xffdf8b,.9);x.lineBetween(22,29,27,23);x.lineBetween(42,29,37,23);
      x.fillStyle(0xffe9ad,1);x.fillCircle(21,31,2);x.fillCircle(43,31,2);
      icon(x);
    });
    const ray=(x,cx,cy,dx,dy)=>x.lineBetween(cx,cy,cx+dx,cy+dy);
    pendant('anting-multi',0x1bbce8,x=>{x.lineStyle(3,0xffffff,1);x.lineBetween(18,37,48,37);x.lineBetween(19,30,44,22);x.lineBetween(19,44,44,52);x.fillStyle(0xfff2bf,1);x.fillCircle(19,37,4);},'sun');
    pendant('anting-blast',0xff722d,x=>{x.fillStyle(0xffd361,1);x.fillTriangle(32,26,25,40,32,37);x.fillTriangle(32,26,39,40,32,37);x.fillStyle(0xfff1af,1);x.fillCircle(32,38,5);},'teardrop');
    pendant('anting-homing',0x47d7ff,x=>{x.lineStyle(3,0xffffff,1);ray(x,32,37,10,-10);ray(x,32,37,10,10);x.fillStyle(0xffe18b,1);x.fillTriangle(44,37,34,31,34,43);x.fillStyle(0xc9f8ff,1);x.fillCircle(32,37,4);},'diamond');
    pendant('anting-damage',0xffc342,x=>{x.lineStyle(4,0x71351c,1);x.lineBetween(25,31,38,31);x.lineBetween(38,31,29,38);x.lineBetween(29,38,38,38);x.lineBetween(38,38,26,46);x.fillStyle(0xfff2ae,1);x.fillCircle(23,31,2);},'sun');
    pendant('anting-speed',0x62dea3,x=>{x.fillStyle(0xd7fff0,1);x.fillTriangle(24,43,41,30,37,43);x.fillTriangle(24,43,38,43,33,49);x.lineStyle(2,0xffffff,1);x.lineBetween(22,43,41,28);},'teardrop');
    pendant('anting-pierce',0x46d5ee,x=>{x.fillStyle(0xe9fdff,1);x.fillTriangle(32,27,26,39,32,37);x.fillTriangle(32,27,38,39,32,37);x.fillRect(30,37,4,13);},'diamond');
    pendant('anting-shield',0x35b9ff,x=>{const p=[point(32,29),point(39,33),point(38,42),point(32,48),point(26,42),point(25,33)];x.fillStyle(0xdaf8ff,1);x.fillPoints(p,true);x.lineStyle(2,0xffffff,1);x.strokePoints(p,true);},'shield');
    pendant('anting-heart',0xff5578,x=>{x.fillStyle(0xffdce7,1);x.fillCircle(28,35,4);x.fillCircle(36,35,4);x.fillTriangle(24,36,40,36,32,47);},'heart');
    pendant('anting-score',0xffc343,x=>{x.lineStyle(3,0x704316,1);x.strokeCircle(32,37,8);x.fillStyle(0xfff0a4,1);x.fillCircle(32,37,3);x.lineStyle(2,0xfff0a4,1);ray(x,32,37,0,-12);},'sun');
    make('octopus',x=>{
      const tentacles=[
        [[25,40],[14,43],[10,51],[15,55]],[[30,43],[23,52],[22,61],[28,62]],
        [[36,43],[42,52],[40,60],[35,62]],[[40,39],[51,42],[56,50],[51,55]],
        [[25,39],[13,36],[10,29],[15,26]],[[30,38],[23,30],[23,22],[29,20]],
        [[36,38],[43,30],[42,22],[37,20]],[[40,39],[51,36],[55,29],[50,25]]
      ];
      for(const path of tentacles){x.lineStyle(9,0x61358f,1);x.beginPath();x.moveTo(path[0][0],path[0][1]);for(let i=1;i<path.length;i++)x.lineTo(path[i][0],path[i][1]);x.strokePath();x.lineStyle(3,0xf2a4ff,.9);x.beginPath();x.moveTo(path[0][0],path[0][1]);for(let i=1;i<path.length;i++)x.lineTo(path[i][0],path[i][1]);x.strokePath();for(let i=1;i<path.length-1;i++)x.fillCircle(path[i][0],path[i][1],2);}
      x.fillStyle(0x7541b6,1);x.fillEllipse(32,34,34,29);x.lineStyle(3,0xe3aaff,1);x.strokeEllipse(32,34,34,29);
      x.fillStyle(0xffe879,1);x.fillCircle(25,33,5);x.fillCircle(39,33,5);x.fillStyle(0x24153c,1);x.fillCircle(26,33,2);x.fillCircle(40,33,2);
      x.lineStyle(2,0xf5c4ff,1);x.lineBetween(27,42,37,42);
    });
    make('impact-spark',x=>{x.fillStyle(0xfff4b0,1);x.fillTriangle(32,5,27,28,37,28);x.fillTriangle(59,32,36,27,36,37);x.fillTriangle(32,59,27,36,37,36);x.fillTriangle(5,32,28,27,28,37);x.fillStyle(0x54ddff,1);x.fillCircle(32,32,8);});
    make('homing-missile',x=>{x.fillStyle(0x28bff0,1);x.fillTriangle(56,32,17,20,22,32);x.fillTriangle(56,32,17,44,22,32);x.fillStyle(0xe7fbff,1);x.fillTriangle(57,32,31,27,31,37);x.fillStyle(0xffb944,1);x.fillTriangle(18,22,6,16,11,30);x.fillTriangle(18,42,6,48,11,34);x.fillStyle(0x6deaff,.9);x.fillTriangle(12,27,0,32,12,37);});
    this.scene.start('Menu');
  }
}
