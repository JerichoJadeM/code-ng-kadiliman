import Phaser from 'phaser';
import { AudioManager } from '../AudioManager.js';
import { DEFAULT_HERO_NAME, MAX_HERO_NAME_LENGTH } from '../GameConfig.js';
const BASIC_PROJECTILE_SPEED=460;
const PROJECTILE_SPEED_MULTIPLIER=1.15;
const BASE_SHOT_DAMAGE=10;
const MAX_PROJECTILE_SPEED_LEVEL=3;
const MAX_DAMAGE_LEVEL=3;
const MAX_UNIQUE_WEAPONS=3;
const MAX_MULTI_SHOT_UPGRADES=1;
const MAX_HOMING_UPGRADES=2;
const HOMING_FIRE_INTERVALS=[1.2,.8,.4];
const HOMING_EXPLOSION_RADIUS=72;
const MAX_PIERCE_UPGRADES=3;
const SHIELD_MAX_HP=25;
const BLAST_RADIUS=161.5;
const BOSS_ULTIMATE_TRIGGER_HP=.5;
const BOSS_ULTIMATE_LOW_HP=.25;
const BOSS_ULTIMATE_LOW_HP_CHANCE=.8;
const BOSS_ULTIMATE_RETRY_INTERVAL=12;
const BOSS_ULTIMATE_TEST_INTERVAL=6;
const BOSS_ULTIMATE_PREPARATION_MS=500;
const BOSS_ULTIMATE_WARNING_MS=900;
const BOSS_ULTIMATE_BEAM_DURATION_MS=3600;
const BOSS_ULTIMATE_BEAM_SPEED=560;
const BOSS_ULTIMATE_AXIAL_SPIN_SPEED=Math.PI*4;
const BOSS_ULTIMATE_HELIX_CYCLES=5;
const BOSS_ULTIMATE_DAMAGE=9.1;
const BOSS_ULTIMATE_DAMAGE_INTERVAL_MS=260;
const BOSS_ULTIMATE_INVULNERABILITY_SECONDS=.24;
const HERO_MAX_HP=100;
const HP_CLEAR_BONUS_PER_POINT=50;
const CLEAR_TIME_TARGET_SECONDS=220;
const CLEAR_TIME_BONUS_PER_SECOND=50;
const ENEMY_DAMAGE={fish:8,frog:14,octopus:11};
const BOSS_DAMAGE_BY_PHASE={1:10,2:12,3:15};
const ENEMY_NAMES={fish:'Wicked Fish',frog:'Demon Frog',octopus:'Corrupted Octopus',boss:'Undin'};
const BOSS_ULTIMATE_RECOVERY_MS=300;
const BOSS_ULTIMATE_BEAM_HEIGHT=320;
const BOSS_ULTIMATE_BEAM_HIT_HALF_HEIGHT=78;
const BOSS_APPEARANCE_TIME=150;
const BOSS_TEST_APPEARANCE_TIME=60;
const ENEMY_HP={fish:18,frog:25,octopus:35};
const BOSS_WARNING_DURATION_MS=2400;
const INTRO_DIALOGUE=[
  ['HERO','What happened here?'],
  ['HERO','Hello? Is anybody here? Are you alive?'],
  ['SANTELMO','H... help...'],
  ['HERO','Hold on! What happened to you?'],
  ['SANTELMO','The water... it turned against us...'],
  ['HERO','Who did this? Was it another creature?'],
  ['SANTELMO','No... not at first...'],
  ['SANTELMO','Something... came from beneath the river... an endless darkness...'],
  ['HERO','Darkness? What do you mean?'],
  ['SANTELMO','It whispered... it promised power... and then it took everything...'],
  ['SANTELMO','The Undin... our guardian... it tried to fight...'],
  ['SANTELMO','But it was swallowed... by the shadow...'],
  ['HERO','Where is it now?'],
  ['SANTELMO','It... is coming...'],
  ['SANTELMO','Do not let it touch you...'],
  ['SANTELMO','The shadow... spreads through everything it devours...']
];
const POWERUPS = [
  {id:'multi',name:'MULTI SHOT',desc:'Fire three shots; one upgrade increases the volley to five',texture:'anting-multi',kind:'weapon'},
  {id:'blast',name:'ALAB NG AGIMAT',desc:'Explosive shot; does not stack',texture:'anting-blast',kind:'weapon'},
  {id:'homing',name:'SINAG NA TAGASUNOD',desc:'Two missiles every 1.2s; upgrades speed up volleys to 0.8s, then 0.4s',texture:'anting-homing',kind:'weapon'},
  {id:'damage',name:'DIWANG LAKAS',desc:'Increase shot damage · stacks to 3',texture:'anting-damage',kind:'stack'},
  {id:'speed',name:'HANGIN NG IBON',desc:'Increase projectile speed · stacks to 3',texture:'anting-speed',kind:'stack'},
  {id:'pierce',name:'TALIM NG LIWANAG',desc:'Pierce through two enemies; duplicates add targets',texture:'anting-pierce',kind:'weapon'},
  {id:'shield',name:'KALASAG NA LIWANAG',desc:'Absorbs one hit',texture:'anting-shield',kind:'instant'},
  {id:'heart',name:'PUSO NG NUNO',desc:'Restore one heart · max 5',texture:'anting-heart',kind:'instant'},
  {id:'score',name:'GINTONG BIYAYA',desc:'Bonus points',texture:'anting-score',kind:'instant'}
];
export class GameScene extends Phaser.Scene {
  constructor(){super('Game');}
  init(data={}){
    const heroName=typeof data.heroName==='string'?data.heroName.trim().slice(0,MAX_HERO_NAME_LENGTH):'';
    this.heroName=heroName||DEFAULT_HERO_NAME;
  }
  create(){
    this.devTesting=window.CNK_GAME_CONFIG?.devtesting===true;
    this.introStartTime=this.devTesting?BOSS_TEST_APPEARANCE_TIME:BOSS_APPEARANCE_TIME;
    this.score=0;this.elapsed=0;this.playerInv=0;this.maxHp=HERO_MAX_HP;this.hp=HERO_MAX_HP;this.weapons=[];this.weaponLevels={multi:0,homing:0,pierce:0};this.damageLevel=0;this.speedLevel=0;this.shield=0;this.ultimateUses=3;this.ultimateActive=false;this.fireTimer=0;this.homingTimer=HOMING_FIRE_INTERVALS[0];this.spawnTimer=0;this.pickupTimer=8;this.boss=null;this.bossWarning=false;this.paused=false;this.finished=false;this.defeatCinematicStarted=false;this.lastHitEnemy=undefined;
    this.bossUltimateEvents=[];
    this.introActive=false;
    this.introTriggered=false;
    this.introBackgroundElapsed=0;
    this.introLineIndex=-1;
    this.introPhase='inactive';
    this.audio=new AudioManager();
    this.enemies=[];this.bullets=[];this.enemyBullets=[];this.pickups=[];this.effects=[];this.bg=[];
    this.makeBackground();
    const startMusic=()=>this.audio?.startMusic();
    this.input.once('pointerdown',startMusic);
    this.input.keyboard.once('keydown',startMusic);
    this.events.once('shutdown',()=>{this.clearBossUltimateEvents();this.clearBossUltimateVisuals();this.audio?.dispose();this.audio=undefined;});
    this.playerAction='tagabantay-idle';this.playerActionUntil=0;
    const playerTexture=this.textures.exists('tagabantayActions')?'tagabantayActions':'tagabantay';
    this.player=this.add.sprite(115,this.scale.height*.5,playerTexture).setDisplaySize(198.72,149.04).setOrigin(.5).setDepth(6);
    this.player.setFrame(0);this.physics.add.existing(this.player);this.player.body.setCircle(22,42,22);this.player.body.setCollideWorldBounds(true);
    this.shieldAura=undefined;
    this.keys=this.input.keyboard.addKeys('W,A,S,D,UP,DOWN,LEFT,RIGHT,SPACE,SHIFT,E,P,ESC');
    this.createCombatHud();
    this.scoreHud=this.add.text(16,5,'',{fontFamily:'monospace',fontSize:'13px',fontStyle:'bold',color:'#eaf8ff'}).setScrollFactor(0).setDepth(105);
    this.timeHud=this.add.text(this.scale.width/2,1,'',{fontFamily:'monospace',fontSize:'26px',fontStyle:'bold',color:'#ffffff'}).setOrigin(.5,0).setScrollFactor(0).setDepth(105);
    this.stageHud=this.add.text(this.scale.width/2,34,'STAGE 1: DROWNED VILLAGE',{fontFamily:'monospace',fontSize:'10px',fontStyle:'bold',color:'#73e5f1',letterSpacing:1}).setOrigin(.5,0).setScrollFactor(0).setDepth(105);
    this.createPauseButton();
    this.tipPanel=this.add.container(this.scale.width/2,170).setDepth(110).setAlpha(0).setScale(.9);
    this.tipPanel.add(this.add.rectangle(0,0,410,58,0x071725,.94).setStrokeStyle(2,0xe6b85d,.95));
    this.tipPanel.add(this.add.rectangle(-201,0,5,50,0x42dbef,.95));
    this.tipIcon=this.add.image(-174,0,'anting-shield').setDisplaySize(42,42);
    this.tipText=this.add.text(-145,0,'',{fontFamily:'monospace',fontSize:'14px',fontStyle:'bold',color:'#fff0c4',wordWrap:{width:270},align:'left'}).setOrigin(0,.5);
    this.tipPanel.add([this.tipIcon,this.tipText]);
    this.tip=this.tipText;
    this.bossBarBg=this.add.rectangle(0,0,520,22,0x251323).setStrokeStyle(2,0xff6687).setDepth(100).setVisible(false);
    this.bossBar=this.add.rectangle(0,0,512,14,0x61eaff).setOrigin(0,.5).setDepth(101).setVisible(false);
    this.bossHudArt=this.textures.exists('bossHudNormal')?this.add.image(0,0,'bossHudNormal').setDepth(99).setVisible(false):undefined;
    this.bossHudAngryArt=this.textures.exists('bossHudAngry')?this.add.image(0,0,'bossHudAngry').setDepth(99).setVisible(false):undefined;
    this.bossTitle=this.add.text(0,0,'UNDIN',{fontFamily:'monospace',fontSize:'14px',fontStyle:'bold',color:'#ff9ba9'}).setDepth(102).setVisible(false);
    this.bossHealth=this.add.text(0,0,'',{fontFamily:'monospace',fontSize:'12px',fontStyle:'bold',color:'#ffffff'}).setOrigin(1,.5).setDepth(102).setVisible(false);
    this.layoutBossBar(this.scale.width);
    this.input.keyboard.on('keydown-P',()=>this.togglePause());this.input.keyboard.on('keydown-ESC',()=>this.togglePause());
    this.scale.on('resize',s=>{this.physics.world.setBounds(0,0,s.width,s.height);this.layoutHud(s.width);this.layoutCombatHud(s.width,s.height);this.layoutBossBar(s.width);this.tipPanel?.setPosition(s.width/2,170);this.resizeBackground(s.width,s.height);this.layoutIntroCinematic(s.width,s.height);});
    this.cameras.main.setBounds(0,0,this.scale.width,this.scale.height);
  }
  makeBackground(){
    const w=this.scale.width,h=this.scale.height;

    this.bgVillage=this.add.image(0,0,'stage1Village').setOrigin(0,0).setDepth(-30);
    this.bgSwamp=this.add.image(0,0,'stage1Swamp').setOrigin(0,0).setDepth(-30);
    this.bgLake=this.add.image(0,0,'stage1Lake').setOrigin(0,0).setDepth(-30);
    this.grassOverlay=this.add.image(0,0,'stage1ForegroundGrass').setOrigin(0,0).setDepth(7);
    this.scaleBackgroundLayers(w,h);
  }
  
  scaleBackgroundLayers(width,height){
      const scale=height/724;
      this.bgScale=scale;

      const segmentWidth=2172*scale;
      const segmentHeight=724*scale;
      const overlap=2;

      this.bgVillage?.setDisplaySize(segmentWidth,segmentHeight).setPosition(0,0);
      this.bgSwamp?.setDisplaySize(segmentWidth,segmentHeight).setPosition(segmentWidth-overlap,0);
      this.bgLake?.setDisplaySize(segmentWidth,segmentHeight).setPosition(segmentWidth*2-overlap*2,0);
      const foregroundHeight=Math.min(724,height);
      const foregroundSourceHeight=foregroundHeight/scale;
      this.grassOverlay
        ?.setCrop(0,724-foregroundSourceHeight,6516,foregroundSourceHeight)
        .setDisplaySize(segmentWidth*3,foregroundHeight)
        .setPosition(0,height-foregroundHeight);
  }

  resizeBackground(width,height){
      this.scaleBackgroundLayers(width,height);
  }
  
  createPauseButton(){
    this.pauseButton=this.add.container(0,0).setScrollFactor(0).setDepth(120);
    const plate=this.add.rectangle(0,0,42,38,0x081827,.96).setStrokeStyle(2,0xe2b45d,.95).setInteractive({useHandCursor:true});
    const leftBar=this.add.rectangle(-4,0,4,15,0xffe6a1,.98);
    const rightBar=this.add.rectangle(4,0,4,15,0xffe6a1,.98);
    this.pauseButton.add([plate,leftBar,rightBar]);
    plate.on('pointerover',()=>plate.setFillStyle(0x17465b,.98));
    plate.on('pointerout',()=>plate.setFillStyle(0x081827,.96));
    plate.on('pointerdown',()=>this.togglePause());
    this.layoutHud(this.scale.width);
  }
  createCombatHud(){
    const makePanel=()=>this.add.container(0,0).setScrollFactor(0).setDepth(105);
    const width=280,height=68,barWidth=width-24;
    this.heroHudPanel=makePanel(width,height);
    this.heroHudName=this.add.text(14,8,this.heroName,{fontFamily:'monospace',fontSize:'14px',fontStyle:'bold',color:'#eaf8ff'}).setScrollFactor(0);
    this.heroHudValue=this.add.text(width-14,8,`${this.hp}/${this.maxHp}`,{fontFamily:'monospace',fontSize:'13px',fontStyle:'bold',color:'#ffffff'}).setOrigin(1,0).setScrollFactor(0);
    this.heroHpBarBg=this.add.rectangle(14,43,barWidth,14,0x172b38).setOrigin(0,.5).setScrollFactor(0);
    this.heroHpBar=this.add.rectangle(14,43,barWidth,14,0x55df83).setOrigin(0,.5).setScrollFactor(0);
    this.heroHudPanel.add([this.heroHudName,this.heroHudValue,this.heroHpBarBg,this.heroHpBar]);

    this.enemyHudPanel=makePanel(width,height).setVisible(false);
    this.enemyHudName=this.add.text(14,8,'',{fontFamily:'monospace',fontSize:'14px',fontStyle:'bold',color:'#ffe9bd'}).setScrollFactor(0);
    this.enemyHudValue=this.add.text(width-14,8,'',{fontFamily:'monospace',fontSize:'13px',fontStyle:'bold',color:'#ffffff'}).setOrigin(1,0).setScrollFactor(0);
    this.enemyHpBarBg=this.add.rectangle(14,43,barWidth,14,0x30222b).setOrigin(0,.5).setScrollFactor(0);
    this.enemyHpBar=this.add.rectangle(14,43,barWidth,14,0x55df83).setOrigin(0,.5).setScrollFactor(0);
    this.enemyHudPanel.add([this.enemyHudName,this.enemyHudValue,this.enemyHpBarBg,this.enemyHpBar]);
    this.layoutCombatHud(this.scale.width,this.scale.height);
    this.updateHeroHud();
  }
  layoutCombatHud(width,height){
    const panelWidth=280;
    const sideMargin=16;
    const scale=Math.min(1,(width-2*sideMargin-44)/(panelWidth*2));
    this.heroHudPanel?.setPosition(sideMargin,32).setScale(scale);
    this.enemyHudPanel?.setPosition(width-60-panelWidth*scale,32).setScale(scale);
  }
  layoutHud(width){
    this.pauseButton?.setPosition(width-30,34);
    this.scoreHud?.setPosition(16,5);
    this.timeHud?.setPosition(width/2,1);
    this.stageHud?.setPosition(width/2,34);
  }
  hpColor(ratio){return ratio>.6?0x55df83:ratio>.3?0xffd34e:0xff566b;}
  updateHeroHud(){
    if(!this.heroHpBar)return;
    const ratio=Phaser.Math.Clamp(this.hp/this.maxHp,0,1);
    this.heroHudValue.setText(`${Math.max(0,Math.ceil(this.hp))}/${this.maxHp}`);
    this.heroHpBar.setFillStyle(this.hpColor(ratio));
    this.tweens.killTweensOf(this.heroHpBar);
    this.tweens.add({targets:this.heroHpBar,scaleX:ratio,duration:180,ease:'Sine.easeOut'});
  }
  updateEnemyHud(enemy){
    if(enemy===this.boss)return;
    const name=ENEMY_NAMES[enemy.kind];
    if(!name)return;
    this.lastHitEnemy=enemy;
    const ratio=Phaser.Math.Clamp(enemy.hp/enemy.maxHp,0,1);
    this.enemyHudName.setText(name);
    this.enemyHudValue.setText(`${Math.max(0,Math.ceil(enemy.hp))}/${enemy.maxHp}`);
    this.enemyHpBar.setFillStyle(this.hpColor(ratio));
    this.enemyHudPanel.setVisible(true);
    this.tweens.killTweensOf(this.enemyHpBar);
    this.tweens.add({targets:this.enemyHpBar,scaleX:ratio,duration:180,ease:'Sine.easeOut'});
  }
  hideEnemyHud(enemy){
    if(this.lastHitEnemy!==enemy)return;
    this.lastHitEnemy=undefined;
    this.enemyHudPanel?.setVisible(false);
  }
  
  updateBackground(dt){
    const progress=Phaser.Math.Clamp((this.introBackgroundElapsed+this.elapsed)/this.introStartTime,0,1);
    const totalWidth=2172*3*this.bgScale;
    const scrollDistance=totalWidth-this.scale.width;
    const offset=scrollDistance*progress;

    this.bgVillage?.setX(-offset);
    this.bgSwamp?.setX(2172*this.bgScale-offset);
    this.bgLake?.setX(2172*2*this.bgScale-offset);
    this.grassOverlay?.setX(-offset);
  }

  startIntroCinematic(){
    if(this.introActive||this.introTriggered||this.boss)return;
    this.introTriggered=true;
    this.introActive=true;
    this.introPhase='arrival';
    this.audio?.startMusic('cinematic');
    const width=this.scale.width,height=this.scale.height;
    this.player.body?.setEnable(false);
    for(const bullet of [...this.bullets])this.removeBullet(bullet);
    for(const bullet of this.enemyBullets){bullet.trail?.destroy();bullet.destroy();}
    this.enemyBullets=[];
    for(const enemy of [...this.enemies])this.destroyEnemy(enemy);
    for(const pickup of this.pickups){
      pickup.sprite.destroy();
      pickup.glow?.destroy();
      pickup.ring?.destroy();
    }
    this.pickups=[];
    this.shieldAura?.setVisible(false);
    this.tipHideEvent?.remove(false);
    this.tweens.killTweensOf(this.tipPanel);
    this.tipPanel?.setVisible(false);
    this.heroHudPanel?.setVisible(false);
    this.scoreHud?.setVisible(false);
    this.timeHud?.setVisible(false);
    this.stageHud?.setVisible(false);
    this.pauseButton?.setVisible(false);
    this.player.setPosition(-this.player.displayWidth*.7,height*.56);
    if(this.anims.exists('tagabantay-idle'))this.player.anims.play('tagabantay-idle',true);
    else if(this.anims.exists('fly'))this.player.anims.play('fly',true);
    this.introRain=Array.from({length:34},()=>this.add.rectangle(
      Phaser.Math.Between(0,width),
      Phaser.Math.Between(0,height),
      1,
      Phaser.Math.Between(8,17),
      0x9bcbd5,
      Phaser.Math.FloatBetween(.12,.28)
    ).setRotation(-.16).setDepth(8));
    this.introDialoguePanel=this.add.container(width/2,height-93).setDepth(145).setAlpha(0);
    this.introDialoguePlate=this.add.rectangle(0,0,Math.max(180,Math.min(760,width-36)),104,0x061521,.94).setStrokeStyle(2,0x56cddd,.82);
    this.introDialoguePanel.add(this.introDialoguePlate);
    this.introPortrait=this.createDialoguePortrait('HERO').setPosition(-Math.max(180,Math.min(760,width-36))/2+47,-3);
    this.introSpeaker=this.add.text(-Math.max(180,Math.min(760,width-36))/2+84,-34,'',{
      fontFamily:'Segoe UI, Arial, sans-serif',fontSize:'12px',fontStyle:'bold',color:'#7be5f2',letterSpacing:2
    });
    this.introDialogue=this.add.text(-Math.max(180,Math.min(760,width-36))/2+84,-7,'',{
      fontFamily:'Segoe UI, Arial, sans-serif',fontSize:'16px',color:'#f2f7f8',wordWrap:{width:Math.max(100,Math.min(610,width-145))}
    });
    this.introContinue=this.add.text(Math.max(180,Math.min(760,width-36))/2-18,39,'ENTER / CLICK  ·  ESC TO SKIP',{
      fontFamily:'monospace',fontSize:'10px',fontStyle:'bold',color:'#a8cbd1'
    }).setOrigin(1,.5);
    this.introDialoguePanel.add([this.introPortrait,this.introSpeaker,this.introDialogue,this.introContinue]);
    this.introSurvivor=this.createSantelmo(width*.75,height*.77).setVisible(false);
    this.introCorruption=[];
    for(let index=0;index<4;index++){
      const mote=this.add.circle(width*.75+Phaser.Math.Between(-38,38),height*.75+Phaser.Math.Between(-6,24),Phaser.Math.Between(5,10),0x172d2b,.36).setDepth(5).setVisible(false);
      this.introCorruption.push(mote);
    }
    this.introKeyHandler=event=>{
      if(event.key==='Escape'){
        event.preventDefault();
        this.skipIntroCinematic();
      }else if(event.key==='Enter'||event.key===' '){
        event.preventDefault();
        this.advanceIntroDialogue();
      }
    };
    this.introPointerHandler=()=>this.advanceIntroDialogue();
    this.input.keyboard.on('keydown',this.introKeyHandler);
    this.input.on('pointerdown',this.introPointerHandler);
    this.events.once('shutdown',()=>this.clearIntroCinematic());
    this.tweens.add({
      targets:this.player,
      x:145,
      duration:2100,
      ease:'Sine.easeOut',
      onComplete:()=>{
        this.introPhase='dialogue';
        this.advanceIntroDialogue();
      }
    });
  }
  layoutIntroCinematic(width,height){
    if(!this.introDialoguePanel)return;
    const panelWidth=Math.max(180,Math.min(760,width-36));
    this.introDialoguePanel.setPosition(width/2,height-99);
    this.introDialoguePlate?.setSize(panelWidth,104);
    this.introPortrait?.setPosition(-panelWidth/2+47,-3);
    this.introSpeaker?.setPosition(-panelWidth/2+84,-34);
    this.introDialogue?.setPosition(-panelWidth/2+84,-7).setWordWrapWidth(Math.max(100,panelWidth-145));
    this.introContinue?.setPosition(panelWidth/2-18,39);
    this.introSurvivor?.setPosition(width*.75,height*.77);
    this.introRain?.forEach(drop=>{
      if(drop.x>width)drop.x=Phaser.Math.Between(0,width);
      if(drop.y>height)drop.y=Phaser.Math.Between(-20,0);
    });
    this.introBossTitle?.setPosition(width/2,height*.24);
  }
  createDialoguePortrait(speaker){
    const portrait=this.add.container(0,0);
    const santelmo=speaker==='SANTELMO';
    const colors=santelmo
      ?{background:0x123843,ring:0x8efff5,glow:0x49dce5,detail:0xd1ffff}
      :{background:0x18384b,ring:0x78e8f2,glow:0x6ad6e2,detail:0xffd77a};
    const art=this.add.graphics();
    art.fillStyle(colors.background,.98).fillCircle(0,0,28);
    art.lineStyle(2.5,colors.ring,.96).strokeCircle(0,0,28);
    portrait.add(art);
    if(santelmo){
      art.fillStyle(0x47dce3,.18).fillCircle(0,0,23);
      art.fillStyle(0x2fbac8,.9);
      art.fillPoints([
        new Phaser.Geom.Point(0,-23),new Phaser.Geom.Point(14,-7),
        new Phaser.Geom.Point(12,8),new Phaser.Geom.Point(5,18),
        new Phaser.Geom.Point(-5,19),new Phaser.Geom.Point(-14,7),
        new Phaser.Geom.Point(-12,-8)
      ],true);
      art.fillStyle(0xc3ffff,.95);
      art.fillPoints([
        new Phaser.Geom.Point(0,-14),new Phaser.Geom.Point(7,-3),
        new Phaser.Geom.Point(5,8),new Phaser.Geom.Point(0,14),
        new Phaser.Geom.Point(-6,7),new Phaser.Geom.Point(-6,-3)
      ],true);
      art.fillStyle(0x17414c,1).fillCircle(-3,-1,1.7).fillCircle(4,-1,1.7);
      art.lineStyle(1.6,0x17414c,.9).beginPath().arc(.5,3,3,Math.PI*.18,Math.PI*.82,false).strokePath();
      art.fillStyle(colors.detail,.9).fillCircle(-16,10,2).fillCircle(15,-12,1.7);
    }else{
      const hero=this.add.image(0,0,'tagabantay-dialogue').setDisplaySize(54,54);
      portrait.add(hero);
    }
    const rim=this.add.circle(0,0,30,0xffffff,0).setStrokeStyle(1,colors.detail,.7);
    portrait.add(rim);
    portrait.setData('speaker',speaker);
    return portrait;
  }
  createSantelmo(x,y){
    const spirit=this.add.container(x,y).setDepth(5);
    const glow=this.add.circle(0,0,40,0x54e8ef,.12);
    const halo=this.add.ellipse(0,19,76,20,0x35dce5,.08).setStrokeStyle(2,0x9bffff,.54);
    const outerFlame=this.add.graphics();
    outerFlame.fillStyle(0x35cbd5,.86);
    outerFlame.fillPoints([
      new Phaser.Geom.Point(0,-38),new Phaser.Geom.Point(20,-12),
      new Phaser.Geom.Point(18,10),new Phaser.Geom.Point(9,25),
      new Phaser.Geom.Point(0,30),new Phaser.Geom.Point(-12,21),
      new Phaser.Geom.Point(-19,6),new Phaser.Geom.Point(-16,-13)
    ],true);
    outerFlame.lineStyle(2,0xb9ffff,.85).strokePoints([
      new Phaser.Geom.Point(0,-38),new Phaser.Geom.Point(20,-12),
      new Phaser.Geom.Point(18,10),new Phaser.Geom.Point(9,25),
      new Phaser.Geom.Point(0,30),new Phaser.Geom.Point(-12,21),
      new Phaser.Geom.Point(-19,6),new Phaser.Geom.Point(-16,-13)
    ],true);
    const core=this.add.graphics();
    core.fillStyle(0xa2ffff,.92);
    core.fillPoints([
      new Phaser.Geom.Point(0,-21),new Phaser.Geom.Point(10,-5),
      new Phaser.Geom.Point(7,10),new Phaser.Geom.Point(0,19),
      new Phaser.Geom.Point(-8,9),new Phaser.Geom.Point(-9,-5)
    ],true);
    core.fillStyle(0x143d4d,.9).fillCircle(-4,-3,2.4).fillCircle(5,-3,2.4);
    const wispLeft=this.add.ellipse(-20,2,10,28,0x64f5f1,.7).setRotation(-.48);
    const wispRight=this.add.ellipse(19,-7,9,23,0x87ffff,.62).setRotation(.52);
    spirit.add([glow,halo,outerFlame,core,wispLeft,wispRight]);
    spirit.glow=glow;
    spirit.halo=halo;
    spirit.wisps=[wispLeft,wispRight];
    const orbit=this.add.container();
    const sparks=[0,1,2].map(index=>
      this.add.star(0,0,4,index===1?2:1.4,index===1?5:3,index===1?0xd5ffff:0x74f9f2)
        .setPosition(Math.cos(index*Math.PI*2/3)*29,Math.sin(index*Math.PI*2/3)*23)
        .setAlpha(index===1?.95:.68)
    );
    orbit.add(sparks);
    spirit.add(orbit);
    spirit.orbit=orbit;
    this.tweens.add({targets:spirit,y:y-9,angle:3,duration:720,yoyo:true,repeat:-1,ease:'Sine.easeInOut'});
    this.tweens.add({targets:glow,scale:1.38,alpha:.28,duration:520,yoyo:true,repeat:-1,ease:'Sine.easeInOut'});
    this.tweens.add({targets:halo,scaleX:1.18,alpha:.22,duration:620,yoyo:true,repeat:-1,ease:'Sine.easeInOut'});
    this.tweens.add({targets:[wispLeft,wispRight],scaleY:1.2,duration:260,yoyo:true,repeat:-1,ease:'Sine.easeInOut'});
    this.tweens.add({targets:orbit,angle:360,duration:4200,repeat:-1,ease:'Linear'});
    return spirit;
  }
  advanceIntroDialogue(){
    if(!this.introActive||this.introPhase!=='dialogue')return;
    this.introDialogueEvent?.remove(false);
    this.introDialogueEvent=undefined;
    this.introLineIndex++;
    if(this.introLineIndex>=INTRO_DIALOGUE.length){
      this.beginUndinReveal();
      return;
    }
    const [speaker,line]=INTRO_DIALOGUE[this.introLineIndex];
    this.introPortrait?.destroy();
    const panelWidth=Math.max(180,Math.min(760,this.scale.width-36));
    this.introPortrait=this.createDialoguePortrait(speaker).setPosition(-panelWidth/2+47,-3);
    this.introDialoguePanel.add(this.introPortrait);
    this.introSpeaker.setText(speaker);
    this.introSpeaker.setColor(speaker==='HERO'?'#7be5f2':'#a8ffff');
    this.introDialogue.setText(line);
    this.introDialoguePanel.setAlpha(1);
    if(this.introLineIndex===2){
      this.introSurvivor.setVisible(true).setAlpha(0);
      this.tweens.add({targets:this.introSurvivor,alpha:1,duration:550,ease:'Sine.easeOut'});
      for(const mote of this.introCorruption){
        mote.setVisible(true);
        this.tweens.add({targets:mote,alpha:.12,scale:1.6,duration:900,yoyo:true,repeat:-1,ease:'Sine.easeInOut'});
      }
      this.startIntroWaterRipples();
    }
    if(this.introLineIndex===13){
      this.cameras.main.shake(320,.002);
      this.audio?.playEffect('warning');
      this.introRipples?.forEach(ripple=>{
        this.tweens.killTweensOf(ripple);
        this.tweens.add({targets:ripple,scaleX:2.5,scaleY:1.5,duration:420,yoyo:true,repeat:2,ease:'Sine.easeInOut'});
      });
    }
    this.introDialogueEvent=this.time.delayedCall(2600,()=>this.advanceIntroDialogue());
  }
  startIntroWaterRipples(){
    const x=this.scale.width*.75,y=this.scale.height*.8;
    this.introRipples=[];
    for(let index=0;index<3;index++){
      const ripple=this.add.ellipse(x,y,54+index*20,12+index*3,0x163b42,0)
        .setStrokeStyle(2,index===1?0x46777a:0x345f64,.62)
        .setDepth(6);
      this.introRipples.push(ripple);
      this.tweens.add({targets:ripple,scaleX:1.8,alpha:0,duration:1550,delay:index*470,repeat:-1,ease:'Sine.easeOut'});
    }
  }
  beginUndinReveal(){
    if(!this.introActive||this.introPhase==='reveal')return;
    this.introPhase='reveal';
    this.tweens.killTweensOf(this.player);
    this.player.setX(145);
    this.introDialogueEvent?.remove(false);
    this.introDialoguePanel.setAlpha(0);
    this.introSurvivor?.setAlpha(1);
    this.tweens.add({targets:this.introSurvivor,alpha:0,duration:950,ease:'Sine.easeIn'});
    for(const mote of this.introCorruption||[])this.tweens.add({targets:mote,alpha:0,duration:700,onComplete:()=>mote.destroy()});
    this.tweens.add({targets:this.introRipples||[],alpha:0,duration:700});
    this.cameras.main.shake(620,.008);
    this.audio?.playEffect('surge');
    this.playWaterBurst(this.scale.width*.78,this.scale.height*.63,260,12,0x3a9dae);
    const panel=this.add.container(this.scale.width/2,this.scale.height*.2).setDepth(150).setAlpha(0);
    panel.add(this.add.rectangle(0,0,430,78,0x061521,.9).setStrokeStyle(2,0x59d9e9,.9));
    panel.add(this.add.text(0,-14,'THE WATER STIRS',{fontFamily:'Segoe UI, Arial, sans-serif',fontSize:'25px',fontStyle:'bold',color:'#ff8794',letterSpacing:2}).setOrigin(.5));
    panel.add(this.add.text(0,20,'Something moves beneath the lake',{fontFamily:'Segoe UI, Arial, sans-serif',fontSize:'14px',fontStyle:'italic',color:'#d0e9ed'}).setOrigin(.5));
    this.introBossTitle=panel;
    this.tweens.add({targets:panel,alpha:1,y:this.scale.height*.24,duration:420,ease:'Cubic.easeOut'});
    this.time.delayedCall(2500,()=>{
      if(!this.introActive)return;
      this.tweens.add({
        targets:panel,
        alpha:0,
        duration:700,
        ease:'Sine.easeIn',
        onComplete:()=>this.startGameplayAfterIntro()
      });
    });
  }
  skipIntroCinematic(){
    if(!this.introActive)return;
    if(this.introPhase==='reveal')this.startGameplayAfterIntro();
    else this.beginUndinReveal();
  }
  startGameplayAfterIntro(){
    if(!this.introActive)return;
    this.introActive=false;
    this.spawnTimer=0;
    this.heroHudPanel?.setVisible(true);
    this.scoreHud?.setVisible(true);
    this.timeHud?.setVisible(true);
    this.stageHud?.setVisible(true);
    this.pauseButton?.setVisible(true);
    this.player.body?.setEnable(true);
    this.shieldAura?.setVisible(this.shield>0);
    this.tipPanel?.setVisible(true).setAlpha(0);
    this.tweens.add({targets:this.introBossTitle,alpha:0,duration:300,onComplete:()=>this.introBossTitle?.destroy()});
    this.clearIntroCinematic();
    this.startBossWarning();
  }
  clearIntroCinematic(){
    this.introDialogueEvent?.remove(false);
    if(this.introKeyHandler)this.input?.keyboard?.off('keydown',this.introKeyHandler);
    if(this.introPointerHandler)this.input?.off('pointerdown',this.introPointerHandler);
    for(const rain of this.introRain||[])rain.destroy();
    for(const mote of this.introCorruption||[])mote.destroy();
    for(const ripple of this.introRipples||[])ripple.destroy();
    this.introRain=[];
    this.introCorruption=[];
    this.introRipples=[];
    this.introDialoguePanel?.destroy();
    this.introSurvivor?.destroy();
  }
  updateIntroCinematic(dt){
    this.introBackgroundElapsed+=dt*.2;
    this.updateBackground(dt);
    for(const rain of this.introRain||[]){
      rain.y+=dt*300;
      rain.x-=dt*35;
      if(rain.y>this.scale.height+12){
        rain.y=-12;
        rain.x=Phaser.Math.Between(0,this.scale.width);
      }
    }
  }

  showTip(text,texture='anting-shield'){this.tip.setText(text);if(this.textures.exists(texture))this.tipIcon.setTexture(texture);if(this.tipHideEvent)this.tipHideEvent.remove(false);this.tipPanel.setAlpha(1).setScale(.88).setY(182);this.tweens.killTweensOf(this.tipPanel);this.tweens.add({targets:this.tipPanel,y:170,scale:1,duration:260,ease:'Back.Out'});this.tipHideEvent=this.time.delayedCall(1900,()=>this.tweens.add({targets:this.tipPanel,alpha:0,y:154,duration:300,ease:'Cubic.easeIn'}));}
  
  activateUltimate(){
    if(this.ultimateActive)return;
    if(this.ultimateUses<=0){this.showTip('AGIMAT EXHAUSTED — NO USES REMAINING');return;}
    this.ultimateActive=true;
    this.ultimateUses--;
    this.audio?.playEffect('agimat');

    const bossAtCast = this.boss?.hp > 0 ? this.boss : undefined;
    const ultimateSprite = bossAtCast && this.bossUltimateSprite?.active
      ? this.bossUltimateSprite
      : undefined;
    let ultimateSigil;
    const restoreBossAppearance = ()=>{
      if(ultimateSigil?.active){
        this.tweens.killTweensOf(ultimateSigil);
        ultimateSigil.destroy();
      }
      if(ultimateSprite?.active){
        ultimateSprite.setAlpha(0);
        if(bossAtCast&&this.boss===bossAtCast&&bossAtCast.hp>0){
          this.bossSprite?.setAlpha(this.bossIsAngry ? .25 : 1);
          this.bossAngrySprite?.setAlpha(this.bossIsAngry ? 1 : 0);
        }
      }
      this.ultimateActive=false;
    };

    if (bossAtCast && ultimateSprite) {
      this.bossSprite?.setAlpha(0);
      this.bossAngrySprite?.setAlpha(0);
      ultimateSprite
        .setPosition(this.bossSprite?.x ?? bossAtCast.x,this.bossSprite?.y ?? bossAtCast.y)
        .setAlpha(1);
    }

    const width=this.scale.width,height=this.scale.height;
    const charge=this.add.image(this.player.x,this.player.y,'impact-spark').setDisplaySize(36,36).setTint(0xffe28a).setDepth(90);
    const ring=this.add.circle(width/2,height/2,2,0x8beeff,0).setStrokeStyle(5,0xb6f8ff,.85).setDepth(89);
    ultimateSigil=this.add.container(width/2,height/2).setDepth(91).setAlpha(.2).setScale(.55);
    const sigilRing=this.add.ellipse(0,0,124,84,0x54dced,.06).setStrokeStyle(3,0xa9f5ff,.9);
    const innerRing=this.add.ellipse(0,0,94,58,0xffd77b,.04).setStrokeStyle(2,0xffe9aa,.86);
    const outerRing=this.add.ellipse(0,0,158,110,0x54dced,0).setStrokeStyle(1,0x71e9ff,.55);
    const sigilMarks=Array.from({length:12},(_,index)=>{
      const angle=Math.PI*2*index/12;
      const radius=index%2?72:58;
      return this.add.star(Math.cos(angle)*radius,Math.sin(angle)*radius*.66,4,3,8,index%2?0x7beeff:0xffe08a);
    });
    ultimateSigil.add([outerRing,sigilRing,innerRing,...sigilMarks]);
    this.tweens.add({targets:charge,scale:2.5,angle:90,alpha:.35,duration:250,ease:'Cubic.easeOut'});
    this.tweens.add({targets:ring,scale:2.5,alpha:.3,duration:250,ease:'Cubic.easeOut'});
    this.tweens.add({targets:ultimateSigil,scale:1.15,alpha:1,duration:260,ease:'Back.Out'});
    this.tweens.add({targets:ultimateSigil,angle:360,duration:900,repeat:-1,ease:'Linear'});
    this.time.delayedCall(260,()=>{
      if(this.finished){charge.destroy();ring.destroy();restoreBossAppearance();return;}
      charge.destroy();
      this.flash(0xb9f5ff);
      this.cameras.main.shake(260,.008);

      this.playWaterBurst(width/2,height/2,Math.max(width,height)*.7,85,0x8beeff);

      const release=this.add.rectangle(width/2,height/2,width,height,0xb9f5ff,.42).setDepth(80);
      this.tweens.add({targets:release,alpha:0,duration:360,onComplete:()=>release.destroy()});
      this.tweens.add({targets:ring,scale:Math.max(width,height)*.75,alpha:0,duration:420,ease:'Cubic.easeOut',onComplete:()=>ring.destroy()});
      this.tweens.add({targets:ultimateSigil,scale:1.8,alpha:0,duration:420,ease:'Cubic.easeOut',onComplete:()=>ultimateSigil.destroy()});
      for(let waveIndex=0;waveIndex<3;waveIndex++){
        const wave=this.add.circle(width/2,height/2,18,0x8beeff,0)
          .setStrokeStyle(waveIndex===1?4:8,waveIndex===1?0xffe08a:0xc5fbff,.85)
          .setDepth(88+waveIndex);
        this.tweens.add({
          targets:wave,
          scale:Math.max(width,height)/18,
          alpha:0,
          delay:waveIndex*90,
          duration:500,
          ease:'Cubic.easeOut',
          onComplete:()=>wave.destroy()
        });
      }
      for(let sparkIndex=0;sparkIndex<32;sparkIndex++){
        const angle=Math.PI*2*sparkIndex/32+Phaser.Math.FloatBetween(-.08,.08);
        const distance=Phaser.Math.Between(Math.min(width,height)*.24,Math.max(width,height)*.62);
        const spark=this.add.star(width/2,height/2,4,2,Phaser.Math.Between(5,9),sparkIndex%3?0x9af4ff:0xffe08a)
          .setDepth(93)
          .setAlpha(.95);
        this.tweens.add({
          targets:spark,
          x:width/2+Math.cos(angle)*distance,
          y:height/2+Math.sin(angle)*distance,
          angle:Phaser.Math.Between(-180,180),
          scale:.15,
          alpha:0,
          duration:Phaser.Math.Between(420,680),
          ease:'Cubic.easeOut',
          onComplete:()=>spark.destroy()
        });
      }
      for(const enemy of [...this.enemies]){
        if(enemy.active&&enemy.x>=0&&enemy.x<=width&&enemy.y>=0&&enemy.y<=height){
          this.audio?.playEffect('ultimateImpact',enemy.kind);
          this.hitEnemy(enemy,enemy.hp);
        }
      }
      this.showTip(this.ultimateUses?`AGIMAT ULTIMATE — ${this.ultimateUses}/3 USES LEFT`:'AGIMAT ULTIMATE — FINAL USE SPENT');
      this.time.delayedCall(520,restoreBossAppearance);

    });
  }

  togglePause(){if(this.finished||this.introActive)return;this.paused=!this.paused;if(this.paused){this.audio?.pauseMusic();this.physics.world.pause();this.scene.pause();this.scene.launch('PauseOverlay');}else{this.scene.stop('PauseOverlay');this.physics.world.resume();this.scene.resume();this.audio?.startMusic();}}
  
  scheduleBossUltimateEvent(delay,callback){
    const event=this.time.delayedCall(delay,()=>{
      this.bossUltimateEvents=this.bossUltimateEvents.filter(activeEvent=>activeEvent!==event);
      callback();
    });
    this.bossUltimateEvents.push(event);
    return event;
  }

  clearBossUltimateEvents(){
    for(const event of this.bossUltimateEvents||[])event.remove(false);
    this.bossUltimateEvents=[];
  }

  clearBossUltimateVisuals(){
    const warning=this.bossUltimateWarning;
    if(warning){
      this.tweens.killTweensOf(warning);
      warning.destroy();
      this.bossUltimateWarning=undefined;
    }
    const charge=this.bossUltimateCharge;
    if(charge){
      this.tweens.killTweensOf(charge);
      charge.destroy();
      this.bossUltimateCharge=undefined;
    }
    const attack=this.bossUltimateWave;
    if(attack){
      this.tweens.killTweensOf(attack.sprite);
      attack.sprite.destroy();
      attack.spinVisual.destroy();
      this.clearBossUltimateImpactEffects(attack);
      this.bossUltimateWave=undefined;
    }
  }

  clearBossUltimateImpactEffects(attack){
    for(const impact of attack.impactBursts){
      this.tweens.killTweensOf(impact.container);
      impact.container.destroy();
    }
    attack.impactBursts=[];
  }

  createBossUltimateImpact(attack,x,y){
    const container=this.add.container(x,y).setDepth(92).setScale(.55);
    const ring=this.add.ellipse(0,0,48,22,0x55dff2,0).setStrokeStyle(4,0xc4faff,.95);
    const splash=[];
    for(let i=0;i<6;i++){
      const angle=Math.PI*2*i/6;
      const distance=Phaser.Math.Between(15,23);
      splash.push(
        this.add.ellipse(
          Math.cos(angle)*distance,
          Math.sin(angle)*distance,
          8,
          15,
          i%2?0x55dff2:0xb6f8ff,
          .95
        ).setRotation(angle)
      );
    }
    container.add([ring,...splash]);
    const impact={container};
    attack.impactBursts.push(impact);
    impact.tween=this.tweens.add({
      targets:container,
      scale:1.55,
      alpha:0,
      duration:360,
      ease:'Cubic.easeOut',
      onComplete:()=>{
        container.destroy();
        attack.impactBursts=attack.impactBursts.filter(activeImpact=>activeImpact!==impact);
      }
    });
  }

  drawBossUltimateAxialSpin(attack,dt){
    attack.spinPhase=(attack.spinPhase+BOSS_ULTIMATE_AXIAL_SPIN_SPEED*dt)%(Math.PI*2);
    const graphics=attack.spinVisual;
    const halfWidth=attack.width/2;
    const halfHeight=attack.height/2;
    const amplitude=halfHeight*.92;
    const cycles=BOSS_ULTIMATE_HELIX_CYCLES*Math.PI*2;
    graphics.clear();

    graphics.lineStyle(20,0x2adcf2,.2);
    graphics.beginPath();
    for(let point=0;point<=100;point++){
      const progress=point/100;
      const x=-halfWidth+attack.width*progress;
      const y=Math.sin(progress*cycles-attack.spinPhase)*amplitude;
      if(point===0)graphics.moveTo(x,y);
      else graphics.lineTo(x,y);
    }
    graphics.strokePath();

    for(const front of [false,true]){
      graphics.lineStyle(front?6:3,front?0xcafaff:0x43bbd5,front ? 0.98 : 0.56);
      graphics.beginPath();
      for(let segment=0;segment<100;segment++){
        const progress=(segment+.5)/100;
        if((Math.cos(progress*cycles-attack.spinPhase)>0)!==front)continue;
        const x1=-halfWidth+attack.width*segment/100;
        const x2=-halfWidth+attack.width*(segment+1)/100;
        const y1=Math.sin((segment/100)*cycles-attack.spinPhase)*amplitude;
        const y2=Math.sin(((segment+1)/100)*cycles-attack.spinPhase)*amplitude;
        graphics.moveTo(x1,y1);
        graphics.lineTo(x2,y2);
      }
      graphics.strokePath();
    }

    const highlightX=-halfWidth+attack.width*((attack.spinPhase/(Math.PI*2))%1);
    const highlightY=Math.sin(attack.spinPhase)*amplitude;
    graphics.fillStyle(0xe4fdff,.95);
    graphics.fillEllipse(highlightX,highlightY,Math.max(18,attack.height*.12),Math.max(7,attack.height*.045));
    graphics.fillStyle(0x62eaff,.88);
    graphics.fillEllipse(-highlightX,-highlightY,Math.max(14,attack.height*.085),Math.max(6,attack.height*.035));
  }

  castUndinUltimate(){
    const boss=this.boss;
    if(!boss||boss.hp<=0||this.finished||boss.ultimateState)return;
    boss.ultimateState='preparation';

    this.bossStateEvent?.remove(false);
    this.bossStateEvent=undefined;
    this.tweens.killTweensOf(this.bossSprite);
    this.tweens.killTweensOf(this.bossAngrySprite);
    this.tweens.killTweensOf(this.bossTransitionSprite);
    this.bossTransitionSprite?.setAlpha(0);
    this.showTip('UNDIN — WRATH OF THE DEEP!');
    this.audio?.playEffect('undinCast');
    this.playBossAction('attack');
    this.cameras.main.shake(350,.006);

    const targetY=this.player.y;
    const ultimateSprite=this.add.image(
      this.bossSprite?.x??boss.x,
      this.bossSprite?.y??boss.y,
      'undinUltimateArt'
    ).setDisplaySize(this.bossArtworkWidth,this.bossArtworkHeight).setAlpha(0).setDepth(6);
    this.bossCastSprite=ultimateSprite;
    this.tweens.add({targets:[this.bossSprite,this.bossAngrySprite],alpha:0,duration:180});
    this.tweens.add({targets:ultimateSprite,alpha:1,duration:180});

    const charge=this.add.circle(
      boss.x-this.bossArtworkWidth*.38,
      boss.y,
      24,
      0x54dced,
      .22
    ).setStrokeStyle(4,0xb6f8ff,.9).setDepth(72);
    this.bossUltimateCharge=charge;
    this.tweens.add({targets:charge,scale:2.4,alpha:.05,duration:520,yoyo:true,repeat:-1,ease:'Sine.easeInOut'});

    this.scheduleBossUltimateEvent(BOSS_ULTIMATE_PREPARATION_MS,()=>{
      if(this.finished||this.boss!==boss||boss.hp<=0){
        this.finishUndinUltimate(boss);
        return;
      }

      boss.ultimateState='warning';
      const warningEndX=Math.min(this.scale.width,boss.x+this.bossArtworkWidth*.35);
      const warningGap=32;
      const warning=this.add.graphics().setDepth(80);
      warning.lineStyle(7,0x38bfff,.38);
      warning.beginPath();
      warning.moveTo(0,targetY-warningGap);
      warning.lineTo(warningEndX,targetY-warningGap);
      warning.moveTo(0,targetY+warningGap);
      warning.lineTo(warningEndX,targetY+warningGap);
      warning.strokePath();
      warning.lineStyle(2,0xb6f8ff,.95);
      warning.beginPath();
      warning.moveTo(0,targetY-warningGap);
      warning.lineTo(warningEndX,targetY-warningGap);
      warning.moveTo(0,targetY+warningGap);
      warning.lineTo(warningEndX,targetY+warningGap);
      warning.strokePath();
      this.bossUltimateWarning=warning;
      this.tweens.add({targets:warning,alpha:.2,duration:180,yoyo:true,repeat:3});

      this.scheduleBossUltimateEvent(BOSS_ULTIMATE_WARNING_MS,()=>{
        if(this.finished||this.boss!==boss||boss.hp<=0){
          this.finishUndinUltimate(boss);
          return;
        }

        this.clearBossUltimateVisuals();
        this.flash(0x65dfff);
        this.cameras.main.shake(300,.009);
        this.audio?.playEffect('undinFire');
        const beamY=Phaser.Math.Clamp(targetY,45,this.scale.height-45);
        const beamSourceX=Math.max(1,boss.x-this.bossArtworkWidth*.38);
        const baseBeamWidth=Math.min(beamSourceX,this.scale.width);
        const baseBeamHeight=Math.min(BOSS_ULTIMATE_BEAM_HEIGHT,baseBeamWidth/3);
        const beamWidth=baseBeamWidth*.575;
        const beamHeight=baseBeamHeight*.575;
        this.playWaterBurst(beamSourceX,beamY,Math.max(100,beamHeight*.65),85,0x57d8ef);
        boss.ultimateState='release';
        const beam=this.add.image(beamSourceX-beamWidth/2,beamY,'undinUltimateBeam')
          .setOrigin(.5,.5)
          .setDisplaySize(beamWidth,beamHeight)
          .setDepth(84);
        const spinVisual=this.add.graphics().setPosition(beam.x,beam.y).setDepth(85).setBlendMode(Phaser.BlendModes.ADD);
        this.bossUltimateWave={
          boss,
          sprite:beam,
          spinVisual,
          width:beamWidth,
          height:beamHeight,
          speed:BOSS_ULTIMATE_BEAM_SPEED,
          spinPhase:0,
          collisionHalfHeight:BOSS_ULTIMATE_BEAM_HIT_HALF_HEIGHT,
          impactBursts:[],
          y:beamY,
          endAt:this.time.now+BOSS_ULTIMATE_BEAM_DURATION_MS,
          nextDamageAt:this.time.now,
        };
      });
    });
  }

  updateBossUltimateWave(dt){
    const attack=this.bossUltimateWave;
    if(!attack)return;
    if(!attack.sprite.active||this.boss!==attack.boss||attack.boss.hp<=0||this.finished){
      this.clearBossUltimateVisuals();
      return;
    }

    attack.sprite.x-=attack.speed*dt;
    attack.spinVisual.setPosition(attack.sprite.x,attack.sprite.y);
    this.drawBossUltimateAxialSpin(attack,dt);
    attack.sprite.setAlpha(.88+.12*Math.sin(this.time.now*.025));
    if(this.time.now>=attack.endAt||attack.sprite.x+attack.width/2<0){
      this.finishUndinUltimate(attack.boss);
      return;
    }

    const overlapsPlayer=
      Math.abs(this.player.x-attack.sprite.x)<=attack.width/2+22&&
      Math.abs(this.player.y-attack.sprite.y)<=attack.collisionHalfHeight+22;
    if(!overlapsPlayer){
      this.clearBossUltimateImpactEffects(attack);
      return;
    }
    if(this.playerInv<=0&&this.time.now>=attack.nextDamageAt){
      this.createBossUltimateImpact(attack,this.player.x,this.player.y);
      this.audio?.playEffect('explosion');
      this.damagePlayer(BOSS_ULTIMATE_DAMAGE,BOSS_ULTIMATE_INVULNERABILITY_SECONDS);
      attack.nextDamageAt=this.time.now+BOSS_ULTIMATE_DAMAGE_INTERVAL_MS;
    }
  }

  finishUndinUltimate(boss){
    this.clearBossUltimateVisuals();
    const transition=this.bossCastSprite;
    if(transition?.active){
      this.tweens.add({targets:transition,alpha:0,duration:220,onComplete:()=>{
        transition.destroy();
        if(this.bossCastSprite===transition)this.bossCastSprite=undefined;
      }});
    }else this.bossCastSprite=undefined;
    if(this.boss!==boss||boss.hp<=0||this.finished)return;
    boss.ultimateState='recovery';
    this.scheduleBossUltimateEvent(BOSS_ULTIMATE_RECOVERY_MS,()=>{
      if(this.boss!==boss||boss.hp<=0||this.finished)return;
      this.bossSprite?.setAlpha(this.bossIsAngry ? .25 : 1);
      this.bossAngrySprite?.setAlpha(this.bossIsAngry ? 1 : 0);
      boss.ultimateState=undefined;
      if(this.bossAngerPending){
        this.bossAngerPending=false;
        this.showBossAnger();
      }
    });
  }
  
  update(time,delta){if(this.paused||this.finished)return;const dt=Math.min(delta/1000,.04);if(this.introActive){this.updateIntroCinematic(dt);return;}this.elapsed+=dt;
    if(!this.introTriggered&&this.elapsed>=this.introStartTime&&!this.boss){
      this.elapsed=this.introStartTime;
      this.timeHud.setText(`${String(Math.floor(this.elapsed/60)).padStart(2,'0')}:${String(Math.floor(this.elapsed%60)).padStart(2,'0')}`);
      this.startIntroCinematic();
      return;
    }
    this.updateBackground(dt);
    this.playerInv=Math.max(0,this.playerInv-dt);
    if(this.anims.exists('tagabantay-idle')){
      this.player.anims.play(this.elapsed<this.playerActionUntil?this.playerAction:'tagabantay-idle',true);
    }else if(this.anims.exists('fly'))this.player.anims.play('fly',true);
    let vx=(this.keys.D.isDown||this.keys.RIGHT.isDown?1:0)-(this.keys.A.isDown||this.keys.LEFT.isDown?1:0);let vy=(this.keys.S.isDown||this.keys.DOWN.isDown?1:0)-(this.keys.W.isDown||this.keys.UP.isDown?1:0);const len=Math.hypot(vx,vy)||1;
    const projectileSpeed=BASIC_PROJECTILE_SPEED*Math.pow(PROJECTILE_SPEED_MULTIPLIER,this.speedLevel);
    const movementSpeed=Math.min(250*Math.pow(PROJECTILE_SPEED_MULTIPLIER,this.speedLevel),projectileSpeed*.85);
    this.player.x=Phaser.Math.Clamp(this.player.x+vx/len*movementSpeed*dt,45,this.scale.width-55);this.player.y=Phaser.Math.Clamp(this.player.y+vy/len*movementSpeed*dt,65,this.scale.height-65);
    if(Phaser.Input.Keyboard.JustDown(this.keys.SHIFT)){
      const startX=this.player.x,startY=this.player.y;
      if(vx===0&&vy===0)vx=1;
      this.playerAction='tagabantay-dash';
      this.playerActionUntil=this.elapsed+.28;
      this.player.x=Phaser.Math.Clamp(startX+vx/len*105,45,this.scale.width-55);
      this.player.y=Phaser.Math.Clamp(startY+vy/len*105,65,this.scale.height-65);
      this.createDashVisual(startX,startY,this.player.x,this.player.y);
    }
    this.fireTimer=Math.max(0,this.fireTimer-dt);
    if(Phaser.Input.Keyboard.JustDown(this.keys.E))this.activateUltimate();
    if(Phaser.Input.Keyboard.JustDown(this.keys.SPACE)){this.fireVolley();this.fireTimer=.5;}
    else if(this.keys.SPACE.isDown&&this.fireTimer<=0){this.fireVolley();this.fireTimer=.5;}
    else if(!this.keys.SPACE.isDown)this.fireTimer=0;
    this.updateHomingWeapon(dt);
    this.spawnTimer-=dt;
    if(this.elapsed<this.introStartTime&&this.spawnTimer<=0){this.spawnTimer=Math.max(.55,1.5-this.elapsed/190);this.spawnEnemy();}
    this.pickupTimer-=dt;if(this.pickupTimer<=0){this.pickupTimer=Phaser.Math.Between(9,14);this.spawnPickup();}
    if(this.introTriggered&&this.elapsed>=this.introStartTime&&!this.bossWarning&&!this.boss){this.startBossWarning();}
    this.updateObjects(dt);
    this.shieldAura?.setPosition(this.player.x,this.player.y);
    const clock=`${String(Math.floor(this.elapsed/60)).padStart(2,'0')}:${String(Math.floor(this.elapsed%60)).padStart(2,'0')}`;
    this.scoreHud.setText(`SCORE ${String(this.score).padStart(7,'0')}   HI ${String(window.CNK_HIGH_SCORE||0).padStart(7,'0')}`);
    this.timeHud.setText(clock);
  }
  createDashVisual(startX,startY,endX,endY){
    const trail=this.add.graphics().setDepth(9);
    trail.lineStyle(24,0x2ccff0,.3);
    trail.lineBetween(startX,startY,endX,endY);
    trail.lineStyle(5,0xc3faff,.8);
    trail.lineBetween(startX,startY,endX,endY);
    this.tweens.add({targets:trail,alpha:0,duration:260,ease:'Cubic.easeOut',onComplete:()=>trail.destroy()});
    for(let i=1;i<=3;i++){
      const progress=i/4;
      const echo=this.add.sprite(
        Phaser.Math.Linear(endX,startX,progress),
        Phaser.Math.Linear(endY,startY,progress),
        this.player.texture.key,
        this.player.frame.name
      ).setDisplaySize(this.player.displayWidth,this.player.displayHeight).setTint(i===1?0xffe38b:0x63eaff).setAlpha(.38).setDepth(8);
      this.tweens.add({targets:echo,alpha:0,scale:.72,duration:300,ease:'Cubic.easeOut',onComplete:()=>echo.destroy()});
    }
    const burst=this.add.circle(startX,startY,8,0x7deeff,.75).setDepth(10);
    this.tweens.add({targets:burst,scale:3,alpha:0,duration:200,ease:'Cubic.easeOut',onComplete:()=>burst.destroy()});
  }
  layoutBossBar(width){if(!this.bossBarBg)return;const barWidth=Math.min(560,Math.max(260,width-40));const left=(width-barWidth)/2;this.bossBarBg.setPosition(width/2,75).setSize(barWidth,22);this.bossBar.setPosition(left+4,75).setSize(barWidth-8,14);this.bossHudArt?.setPosition(width/2,75).setDisplaySize(barWidth+42,68);this.bossHudAngryArt?.setPosition(width/2,75).setDisplaySize(barWidth+42,68);this.bossTitle.setPosition(left,51);this.bossHealth.setPosition(left+barWidth,51);}
  fireVolley(){
    this.audio?.playEffect('shot');
    const x=this.player.x+52,y=this.player.y;
    if(this.anims.exists('tagabantay-fire')){this.playerAction='tagabantay-fire';this.playerActionUntil=this.elapsed+.2;}
    const directions=this.weapons.includes('multi')?3+2*this.weaponLevels.multi:1;
    const damage=(BASE_SHOT_DAMAGE+this.damageLevel)/directions;
    const spread=.42;
    const angles=Array.from({length:directions},(_,index)=>
      directions===1?0:(index/(directions-1)-.5)*spread
    );
    const blast=this.weapons.includes('blast');
    const speed=BASIC_PROJECTILE_SPEED*Math.pow(PROJECTILE_SPEED_MULTIPLIER,this.speedLevel);
    const pierce=this.weapons.includes('pierce')?1+this.weaponLevels.pierce:0;
    for(const a of angles){
      const projectileScale=.22*(1+this.damageLevel/3);
      const b=this.add.sprite(x,y,'playerBoltSheet').setScale(projectileScale).setRotation(a).setDepth(5);
      b.play('player-projectile-flight');
      const trail=this.add.image(x-14,y,'impact-spark').setTint(blast?0xffa15c:0x6eeaff).setDisplaySize(18,9).setAlpha(.54).setDepth(4);
      this.bullets.push({sprite:b,trail,vx:speed*Math.cos(a),vy:speed*Math.sin(a),damage,blastDamage:damage*1.5,blastRadius:BLAST_RADIUS,pierce,blast,hitTargets:new Set()});
      const muzzle=this.add.circle(x,y,3,blast?0xffbd70:0x9deeff,.8).setDepth(6);
      this.tweens.add({targets:muzzle,scale:2.4,alpha:0,duration:120,onComplete:()=>muzzle.destroy()});
    }
  }
  updateHomingWeapon(dt){
    this.homingTimer-=dt;
    if(!this.weapons.includes('homing')||this.homingTimer>0.000001)return;
    const level=this.weaponLevels.homing;
    this.launchHomingMissiles(BASE_SHOT_DAMAGE+this.damageLevel,2);
    this.homingTimer+=HOMING_FIRE_INTERVALS[level];
  }
  launchHomingMissiles(damage,count){
    for(let i=0;i<count;i++){
      const offset=(i-(count-1)/2)*16;
      const y=this.player.y+offset;
      const sprite=this.add.image(this.player.x+34,y,'homing-missile').setDisplaySize(72,48).setDepth(5);
      const speed=390*Math.pow(PROJECTILE_SPEED_MULTIPLIER,this.speedLevel);
      this.bullets.push({sprite,vx:speed*.77,vy:offset*1.5,damage,radius:20,pierce:0,homing:true,turnRate:4.5,speed,hitTargets:new Set()});
    }
  }
  
  spawnEnemy(type=Phaser.Utils.Array.GetRandom(['fish','frog','octopus']),x=this.scale.width+55,y=Phaser.Math.Between(85,this.scale.height-95)){
    if(this.enemies.filter(enemy=>enemy.active).length>=8)return undefined;
    if(type==='frog'){
      const lowerBand=Math.min(this.scale.height-95,this.scale.height*.64);
      y=Phaser.Math.Clamp(y,lowerBand,this.scale.height-95);
    }
    const size=type==='fish'?74:type==='frog'?68:84;
    const texture={fish:'fishSheet',frog:'frogSheet',octopus:'octopusSheet'}[type];
    const e=this.add.sprite(x,y,texture).setScale(size/108).setDepth(4);
    const swimAnimation=`${type}-swim`;if(this.anims.exists(swimAnimation))e.play(swimAnimation);
    if(type==='fish')e.setFlipX(true);
    e.kind=type;e.hp=ENEMY_HP[type];e.maxHp=e.hp;e.value={fish:50,frog:100,octopus:180}[type];
    e.vx=type==='fish'?-380:type==='frog'?-145:-110;
    e.baseY=y;
    e.age=0;
    if(type==='octopus')e.shootCooldown=2;
    this.audio?.playEffect('enemyCall',type);
    this.enemies.push(e);
    return e;
  }

  spawnPickup(){
    const power=Phaser.Utils.Array.GetRandom(POWERUPS);
    const x=this.scale.width+30,y=Phaser.Math.Between(100,this.scale.height-100);
    const colors={multi:0x42dbef,blast:0xff9a53,homing:0x62ddff,damage:0xffcf58,speed:0x62e7a5,pierce:0x55ddec,shield:0x60c9ff,heart:0xff668a,score:0xffd05c};
    const color=colors[power.id]||0x62ddff;
    const glow=this.add.circle(x,y,38,color,.13).setDepth(3).setBlendMode(Phaser.BlendModes.ADD);
    const ring=this.add.circle(x,y,29,0,0).setStrokeStyle(2,color,.72).setDepth(3);
    const sprite=this.add.image(x,y,power.texture).setDisplaySize(58,58).setDepth(4);
    this.tweens.add({targets:[glow,ring],scale:1.24,alpha:.025,duration:900,yoyo:true,repeat:-1,ease:'Sine.easeInOut'});
    this.tweens.add({targets:sprite,y:y+Phaser.Math.Between(-70,70),angle:Phaser.Math.Between(-8,8),duration:1200,yoyo:true,repeat:-1,ease:'Sine.easeInOut'});
    this.pickups.push({sprite,glow,ring,power,vx:-Phaser.Math.Between(75,115),phase:Math.random()*6});
  }
  applyWeaponPickup(power){
    const {id}=power;
    if(this.weapons.includes(id)){
      if(id==='blast'){
        this.showTip('BOMB ALREADY EQUIPPED — IT DOES NOT STACK',power.texture);
        return;
      }
      const upgradeCaps={multi:MAX_MULTI_SHOT_UPGRADES,homing:MAX_HOMING_UPGRADES,pierce:MAX_PIERCE_UPGRADES};
      const cap=upgradeCaps[id];
      if(this.weaponLevels[id]>=cap){
        this.showTip(`${power.name} MAXED — ${this.weaponLevels[id]}/${cap} UPGRADES`,power.texture);
        return;
      }
      this.weaponLevels[id]++;
      if(id==='homing'){
        const interval=HOMING_FIRE_INTERVALS[this.weaponLevels[id]];
        this.homingTimer=this.homingTimer>0?Math.min(this.homingTimer,interval):interval;
      }
      const description=id==='multi'?`${3+2*this.weaponLevels[id]} shots`:
        id==='homing'?`2 missiles every ${HOMING_FIRE_INTERVALS[this.weaponLevels[id]].toFixed(1)}s`:
        `pierces through ${2+this.weaponLevels[id]} enemies`;
      this.showTip(`${power.name} UPGRADED — ${description}`,power.texture);
      return;
    }

    let replaced;
    if(this.weapons.length>=MAX_UNIQUE_WEAPONS){
      replaced=this.weapons.pop();
      if(Object.prototype.hasOwnProperty.call(this.weaponLevels,replaced))this.weaponLevels[replaced]=0;
    }
    this.weapons.push(id);
    if(Object.prototype.hasOwnProperty.call(this.weaponLevels,id))this.weaponLevels[id]=0;
    if(id==='homing')this.homingTimer=0;
    this.showTip(
      `${power.name} EQUIPPED${replaced?` — REPLACED ${replaced.toUpperCase()}`:''} · ${this.weapons.length}/${MAX_UNIQUE_WEAPONS} WEAPONS`,
      power.texture
    );
  }
  applyPower(power){
    if(power.kind==='weapon'){
      this.applyWeaponPickup(power);
      return;
    }
    if(power.id==='damage'){
      if(this.damageLevel>=MAX_DAMAGE_LEVEL){
        this.showTip(`DAMAGE UPGRADE MAXED — LEVEL ${MAX_DAMAGE_LEVEL}/${MAX_DAMAGE_LEVEL}`,power.texture);
        return;
      }
      this.damageLevel++;
      this.showTip(`${power.name} · DAMAGE LEVEL ${this.damageLevel}/${MAX_DAMAGE_LEVEL}`,power.texture);
    }else if(power.id==='speed'){
      if(this.speedLevel>=MAX_PROJECTILE_SPEED_LEVEL){
        this.showTip(`SPEED MAXED — LEVEL ${MAX_PROJECTILE_SPEED_LEVEL}/${MAX_PROJECTILE_SPEED_LEVEL}`,power.texture);
        return;
      }
      this.speedLevel++;
      this.showTip(`${power.name} · PROJECTILE AND MOVEMENT SPEED +15% · LEVEL ${this.speedLevel}/${MAX_PROJECTILE_SPEED_LEVEL}`,power.texture);
    }else if(power.id==='shield'){
      if(this.shield>=SHIELD_MAX_HP){
        this.showTip('SHIELD ALREADY FULL — 25/25 HP',power.texture);
        return;
      }
      this.shield=SHIELD_MAX_HP;
      this.createShieldAura();
      this.showTip(`KALASAG NA LIWANAG — ${this.shield}/${SHIELD_MAX_HP} SHIELD HP`,power.texture);
    }else if(power.id==='heart'){
      this.hp=Math.min(this.maxHp,this.hp+25);
      this.updateHeroHud();
      this.showTip('PUSO NG NUNO — +25 HP',power.texture);
    }else if(power.id==='score'){
      this.score+=500;
      this.showTip('GINTONG BIYAYA — +500',power.texture);
    }
  }
    
  updateObjects(dt){
    this.updateBossUltimateWave(dt);
    for(const b of [...this.bullets]){
      if(b.homing)this.steerMissile(b,dt);
      b.sprite.x+=b.vx*dt;b.sprite.y+=b.vy*dt;
      b.trail?.setPosition(b.sprite.x-Math.cos(Math.atan2(b.vy,b.vx))*14,b.sprite.y-Math.sin(Math.atan2(b.vy,b.vx))*14).setRotation(Math.atan2(b.vy,b.vx));
      if(b.sprite.x>this.scale.width+50||b.sprite.y<-50||b.sprite.y>this.scale.height+50){this.removeBullet(b);continue;}
      
      for(const e of [...this.enemies]){
        if(!e.active)continue;
        if(b.hitTargets?.has(e))continue;
        if(
            Math.abs(b.sprite.x-e.x)<=e.displayWidth/2 &&
            Math.abs(b.sprite.y-e.y)<=e.displayHeight/2
          ){
          b.hitTargets?.add(e);
          if(b.homing){
            this.resolveHomingMissileImpact(b,e.x,e.y,e);
            this.removeBullet(b);
          }else{
            this.hitEnemy(e,b.damage);this.resolveWeaponImpact(b,e.x,e.y,e);
            if(b.pierce>0)b.pierce--;else this.removeBullet(b);
          }
          break;
        }
      }

      if(this.bullets.includes(b)&&this.boss&&!b.hitTargets?.has(this.boss)&&Phaser.Math.Distance.Between(b.sprite.x,b.sprite.y,this.boss.x,this.boss.y)<this.bossHitRadius){
        b.hitTargets?.add(this.boss);
        if(b.homing){
          this.resolveHomingMissileImpact(b,b.sprite.x,b.sprite.y,this.boss);
          this.removeBullet(b);
        }else{
          this.hitBoss(this.boss,b.damage);
          this.resolveWeaponImpact(b,b.sprite.x,b.sprite.y);
          if(b.pierce>0)b.pierce--;else this.removeBullet(b);
        }
      }
    }

    for(const e of [...this.enemies]){
      if(!e.active)continue;
      e.age+=dt;

      e.x+=e.vx*dt;
      const swimY=e.baseY+Math.sin(e.age*(e.kind==='frog'?5:2.5))*(e.kind==='frog'?48:e.kind==='octopus'?34:22);
      e.y=e.kind==='frog'?Math.max(this.scale.height*.52,swimY):swimY;
      
      e.setRotation(Math.sin(e.age*(e.kind==='fish'?4:2.5))*.035);

      if(e.kind==='octopus'){
        e.shootCooldown-=dt;
        if(e.shootCooldown<=0){
            const bullet=this.makeEnemyBullet(e.x-e.displayWidth*.35,e.y,0x76eaff,ENEMY_DAMAGE.octopus);
            this.enemyBullets.push(bullet);
            this.audio?.playEffect('enemyCall','octopus');
            e.shootCooldown=2;
        }
      }
        
      if(Phaser.Math.Distance.Between(e.x,e.y,this.player.x,this.player.y)<36){this.damagePlayer(ENEMY_DAMAGE[e.kind]||10);this.destroyEnemy(e);}if(e.x<-60)this.destroyEnemy(e);}
    
    for(const b of [...this.enemyBullets]){b.x+=b.vx*dt;b.y+=b.vy*dt;b.trail?.setPosition(b.x-Math.cos(Math.atan2(b.vy,b.vx))*12,b.y-Math.sin(Math.atan2(b.vy,b.vx))*12).setRotation(Math.atan2(b.vy,b.vx));if(Phaser.Math.Distance.Between(b.x,b.y,this.player.x,this.player.y)<27){this.damagePlayer(b.damage||10);b.trail?.destroy();b.destroy();this.enemyBullets.splice(this.enemyBullets.indexOf(b),1);}else if(b.x<-20||b.x>this.scale.width+20||b.y<-20||b.y>this.scale.height+20){b.trail?.destroy();b.destroy();this.enemyBullets.splice(this.enemyBullets.indexOf(b),1);}}
    for(const p of [...this.pickups]){
      p.sprite.x+=p.vx*dt;p.phase+=dt;
      p.glow?.setPosition(p.sprite.x,p.sprite.y);p.ring?.setPosition(p.sprite.x,p.sprite.y);
      if(Phaser.Math.Distance.Between(p.sprite.x,p.sprite.y,this.player.x,this.player.y)<58){
        const x=p.sprite.x,y=p.sprite.y;
        this.audio?.playEffect('pickup');this.applyPower(p.power);this.pickupEffect(x,y);
        p.sprite.destroy();p.glow?.destroy();p.ring?.destroy();
        this.pickups.splice(this.pickups.indexOf(p),1);
      }else if(p.sprite.x<-40){
        p.sprite.destroy();p.glow?.destroy();p.ring?.destroy();
        this.pickups.splice(this.pickups.indexOf(p),1);
      }
    }
    if(this.boss){
      this.boss.age+=dt;this.boss.phase=this.boss.hp/this.boss.maxHp<=.33?3:this.boss.hp/this.boss.maxHp<=.66?2:1;
      this.boss.attackCooldown-=dt;this.boss.summonCooldown-=dt;
      if(!this.boss.ultimateState){this.boss.x=this.scale.width-150+Math.sin(this.boss.age*1.25)*(28+this.boss.phase*7);this.boss.y=this.scale.height*.48+Math.sin(this.boss.age*(1.55+this.boss.phase*.2))*90;}
      if(!this.boss.ultimateState){
        if(this.boss.attackCooldown<=0)this.fireBossPattern();
        if(this.boss.summonCooldown<=0)this.summonBossMinions();
      }

      this.boss.ultimateAttemptCooldown=Math.max(0,this.boss.ultimateAttemptCooldown-dt);
      const hpRatio=this.boss.hp/this.boss.maxHp;

      if(this.boss.hp>0&&!this.boss.ultimateState&&this.boss.ultimateAttemptCooldown<=0){
          if(this.devTesting){
            this.castUndinUltimate();
            this.boss.ultimateAttemptCooldown=BOSS_ULTIMATE_TEST_INTERVAL;
          } else if(this.boss.ultimateCasts<3&&hpRatio<=BOSS_ULTIMATE_TRIGGER_HP&&this.boss.ultimateCasts===0){
            this.boss.ultimateCasts++;
            this.castUndinUltimate();
            this.boss.ultimateAttemptCooldown=BOSS_ULTIMATE_RETRY_INTERVAL;
          } else if(this.boss.ultimateCasts<3&&hpRatio<=BOSS_ULTIMATE_LOW_HP&&this.boss.ultimateCasts>0){
            if(Math.random()<BOSS_ULTIMATE_LOW_HP_CHANCE){
              this.boss.ultimateCasts++;
              this.castUndinUltimate();
            }
            this.boss.ultimateAttemptCooldown=BOSS_ULTIMATE_RETRY_INTERVAL;
          }
      }

      const idleBob=Math.sin(this.boss.age*2.7)*7;
      this.bossSprite?.setPosition(this.boss.x,this.boss.y+idleBob).setDisplaySize(this.bossArtworkWidth,this.bossArtworkHeight);
      this.bossAngrySprite?.setPosition(this.boss.x,this.boss.y+idleBob).setDisplaySize(this.bossArtworkWidth,this.bossArtworkHeight);
      this.bossUltimateSprite?.setPosition(this.boss.x,this.boss.y+idleBob).setDisplaySize(this.bossArtworkWidth,this.bossArtworkHeight);
      this.bossCastSprite?.setPosition(this.boss.x,this.boss.y+idleBob).setDisplaySize(this.bossArtworkWidth,this.bossArtworkHeight);
      this.bossTransitionSprite?.setPosition(this.boss.x,this.boss.y+idleBob).setDisplaySize(this.bossArtworkWidth,this.bossArtworkHeight);
      this.bossRiverBlend?.setPosition(this.boss.x,this.boss.y+idleBob+108);
      this.bossUltimateCharge?.setPosition(this.boss.x-this.bossArtworkWidth*.38,this.boss.y+idleBob);
      this.bossAura?.setPosition(this.boss.x,this.boss.y+idleBob);
      this.bossBarBg.setVisible(true);this.bossBar.setVisible(true);this.bossTitle.setVisible(true).setText(`UNDIN  ·  PHASE ${this.boss.phase}`);
      this.bossHealth.setVisible(true).setText(`${Math.ceil(this.boss.hp)} / ${this.boss.maxHp}`);
      this.bossBar.width=(this.bossBarBg.width-8)*Math.max(0,this.boss.hp/this.boss.maxHp);
      this.bossBar.setFillStyle(this.boss.phase===3?0xff526f:this.boss.phase===2?0xffa34f:0x61eaff);
      this.bossHudArt?.setVisible(this.boss.phase<3&&!this.bossIsAngry);
      this.bossHudAngryArt?.setVisible(this.boss.phase===3||this.bossIsAngry);
      if(this.boss.hp<=0){this.score+=2000;this.finish(true);}
    }
  }

  removeBullet(b){b.trail?.destroy();b.sprite.destroy();const index=this.bullets.indexOf(b);if(index>=0)this.bullets.splice(index,1);}
  steerMissile(b,dt){
    let target;
    let nearest=Infinity;
    for(const enemy of this.enemies){if(!enemy.active)continue;const distance=Phaser.Math.Distance.Between(b.sprite.x,b.sprite.y,enemy.x,enemy.y);if(distance<nearest){nearest=distance;target=enemy;}}
    if(this.boss&&this.boss.hp>0){const distance=Phaser.Math.Distance.Between(b.sprite.x,b.sprite.y,this.boss.x,this.boss.y);if(distance<nearest)target=this.boss;}
    if(!target)return;
    const current=Math.atan2(b.vy,b.vx);
    const desired=Phaser.Math.Angle.Between(b.sprite.x,b.sprite.y,target.x,target.y);
    const angle=current+Phaser.Math.Clamp(Phaser.Math.Angle.Wrap(desired-current),-b.turnRate*dt,b.turnRate*dt);
    b.vx=Math.cos(angle)*b.speed;b.vy=Math.sin(angle)*b.speed;b.sprite.setRotation(angle);
  }
  resolveHomingMissileImpact(b,x,y,directTarget){
    this.homingExplosionEffect(x,y);
    if(directTarget?.kind==='boss')this.hitBoss(directTarget,b.damage);
    else if(directTarget?.active)this.hitEnemy(directTarget,b.damage);
    for(const enemy of this.enemies){
      if(enemy!==directTarget&&enemy.active&&Phaser.Math.Distance.Between(x,y,enemy.x,enemy.y)<=HOMING_EXPLOSION_RADIUS){
        this.hitEnemy(enemy,b.damage);
      }
    }
    if(this.boss&&this.boss!==directTarget&&this.boss.hp>0&&Phaser.Math.Distance.Between(x,y,this.boss.x,this.boss.y)<=HOMING_EXPLOSION_RADIUS){
      this.hitBoss(this.boss,b.damage);
    }
  }
  homingExplosionEffect(x,y){
    this.audio?.playEffect('explosion');
    const ring=this.add.circle(x,y,8,0x62dfff,.12).setStrokeStyle(3,0xb7f5ff,.95).setDepth(10);
    const core=this.add.circle(x,y,9,0xffd27a,.8).setDepth(11);
    this.tweens.add({targets:ring,scale:HOMING_EXPLOSION_RADIUS/8,alpha:0,duration:270,ease:'Cubic.easeOut',onComplete:()=>ring.destroy()});
    this.tweens.add({targets:core,scale:2.4,alpha:0,duration:170,ease:'Cubic.easeOut',onComplete:()=>core.destroy()});
  }
  resolveWeaponImpact(b,x,y,target){if(b.blast){for(const other of this.enemies){if(other!==target&&other.active&&Phaser.Math.Distance.Between(x,y,other.x,other.y)<b.blastRadius)this.hitEnemy(other,b.blastDamage);}this.blastEffect(x,y,b.blastRadius);}}
  blastEffect(x,y,radius){this.audio?.playEffect('explosion');const ring=this.add.circle(x,y,1,0xffa15c,.12).setStrokeStyle(2,0xffd18a,.85).setDepth(10);this.tweens.add({targets:ring,scale:radius,alpha:0,duration:420,ease:'Cubic.easeOut',onComplete:()=>ring.destroy()});this.playWaterBurst(x,y,radius*2,11,0xffa15c);}
  pickupEffect(x,y){const ring=this.add.circle(x,y,5,0xffd16b,.3).setStrokeStyle(2,0xffedb5,.9).setDepth(12);this.tweens.add({targets:ring,scale:4,alpha:0,duration:280,onComplete:()=>ring.destroy()});for(let i=0;i<6;i++){const angle=i*Math.PI/3;const spark=this.add.star(x,y,4,2,5,0xffe6a1).setDepth(13);this.tweens.add({targets:spark,x:x+Math.cos(angle)*30,y:y+Math.sin(angle)*30,scale:.1,alpha:0,duration:300,onComplete:()=>spark.destroy()});}}
  impactFeedback(enemy){
    enemy.setTint(0xffffff);
    this.tweens.add({targets:enemy,scaleX:enemy.scaleX*1.12,scaleY:enemy.scaleY*.88,duration:55,yoyo:true});
    this.time.delayedCall(90,()=>{if(enemy.active)enemy.clearTint();});

    for(let i=0;i<4;i++){const angle=Math.PI/4+i*Math.PI/2;const shard=this.add.star(enemy.x,enemy.y,4,2,6,0x9ceeff).setDepth(11);this.tweens.add({targets:shard,x:enemy.x+Math.cos(angle)*22,y:enemy.y+Math.sin(angle)*22,scale:.1,alpha:0,duration:180,onComplete:()=>shard.destroy()});}
  }
  createShieldAura(){
    this.shieldAura?.destroy();
    const aura=this.add.container(this.player.x,this.player.y).setDepth(20);
    const strength=Phaser.Math.Clamp(this.shield/SHIELD_MAX_HP,0,1);
    const outer=this.add.ellipse(0,0,148,108,0x27bfff,.08+.08*strength).setStrokeStyle(3,0x72eaff,.45+.5*strength);
    const inner=this.add.ellipse(0,0,136,98,0x7cecff,.04).setStrokeStyle(1,0xc3f9ff,.75);
    const sigils=[this.add.star(0,-49,4,3,8,0xe2fcff),this.add.star(68,0,4,3,8,0x76eaff),this.add.star(0,49,4,3,8,0xe2fcff),this.add.star(-68,0,4,3,8,0x76eaff)];
    aura.add([outer,inner,...sigils]);this.shieldAura=aura;
    this.tweens.add({targets:aura,angle:360,duration:4200,repeat:-1});
    this.tweens.add({targets:aura,scaleX:1.06,scaleY:1.06,duration:650,yoyo:true,repeat:-1,ease:'Sine.easeInOut'});
  }
  breakShield(){
    const x=this.player.x,y=this.player.y;
    this.shieldAura?.destroy();this.shieldAura=undefined;
    this.burstEffect(x,y,0x72eaff);
    for(let i=0;i<14;i++){const angle=Math.PI*2*i/14;const shard=this.add.star(x,y,4,3,9,i%2?0xa9f4ff:0x42c8ff).setDepth(25);this.tweens.add({targets:shard,x:x+Math.cos(angle)*Phaser.Math.Between(45,82),y:y+Math.sin(angle)*Phaser.Math.Between(38,70),angle:Phaser.Math.Between(-180,180),scale:.1,alpha:0,duration:420,ease:'Cubic.easeOut',onComplete:()=>shard.destroy()});}
  }

  bossHitEffect(){
    if(!this.bossSprite)return;
    this.showBossAnger();

    const spark=this.add.image(
        this.boss.x-this.bossArtworkWidth*.34,
        this.boss.y,
        'impact-spark'
    ).setDisplaySize(38,38).setDepth(12);

    this.tweens.add({
        targets:spark,
        scale:2,
        angle:45,
        alpha:0,
        duration:220,
        onComplete:()=>spark.destroy()
    });
  }

  showBossAnger(){
    if(this.boss?.ultimateState){
      this.bossAngerPending=true;
      this.cameras.main.shake(100,.0015);
      return;
    }
    if(!this.boss)return;
    this.bossStateEvent?.remove(false);
    if(this.bossAngrySprite){
      this.transitionBossMood(true);
      this.playBossAction('hit');
      this.bossStateEvent=this.time.delayedCall(1350,()=>this.transitionBossMood(false));
    }else{
      this.bossSprite.setTint(0xff929b);
      this.tweens.add({targets:this.bossSprite,scaleX:this.bossSprite.scaleX*1.08,scaleY:this.bossSprite.scaleY*.94,duration:90,yoyo:true,repeat:1,ease:'Sine.easeInOut'});
      this.bossStateEvent=this.time.delayedCall(260,()=>this.bossSprite?.clearTint());
    }
    this.cameras.main.shake(100,.0015);
  }
  transitionBossMood(angry){
    if(this.boss?.ultimateState)return;
    if(!this.bossAngrySprite||this.bossIsAngry===angry)return;
    this.bossIsAngry=angry;
    this.tweens.killTweensOf(this.bossSprite);this.tweens.killTweensOf(this.bossAngrySprite);
    if(this.anims.exists('undin-normal-idle'))this.bossSprite.play('undin-normal-idle');
    if(this.anims.exists('undin-angry-idle'))this.bossAngrySprite.play('undin-angry-idle');
    this.tweens.add({targets:this.bossSprite,alpha:angry ? .25 : 1,duration:240,ease:'Sine.easeInOut'});
    this.tweens.add({targets:this.bossAngrySprite,alpha:angry ? 1 : 0,duration:240,ease:'Sine.easeInOut'});
    const transitionKey=angry?'undin-transition':'undin-transition-reverse';
    if(this.bossTransitionSprite&&this.anims.exists(transitionKey)){
      this.bossTransitionSprite.setAlpha(.9).play(transitionKey);
      this.bossTransitionSprite.once('animationcomplete',animation=>{
        if(animation.key===transitionKey)this.bossTransitionSprite?.setAlpha(0);
      });
    }
  }
  makeEnemyBullet(x,y,color=0x76eaff,damage=10){
    const b=this.add.sprite(x,y,'enemyBoltSheet').setScale(.22).setTint(color).setDepth(5);
    b.damage=damage;
    b.play('enemy-projectile-flight');
    const trail=this.add.image(x,y,'impact-spark').setTint(color).setDisplaySize(15,10).setAlpha(.38).setDepth(4);
    b.trail=trail;
    const angle=Phaser.Math.Angle.Between(x,y,this.player.x,this.player.y);b.vx=Math.cos(angle)*185;b.vy=Math.sin(angle)*185;b.setRotation(angle);return b;
  }
  hitEnemy(e,damage){
    if(!e.active)return;
    this.impactFeedback(e);
    e.hp=Math.max(0,e.hp-Math.max(0,damage));
    this.updateEnemyHud(e);
    if(e.hp<=0){this.score+=e.value||100;this.audio?.playEffect('enemyDeath',e.kind);this.burstEffect(e.x,e.y,0x8ceaff);this.destroyEnemy(e);}
  }
  hitBoss(boss,damage){
    if(!boss||boss.hp<=0)return;
    boss.hp=Math.max(0,boss.hp-Math.max(0,damage));
    this.updateEnemyHud(boss);
    this.bossHitEffect();
  }
  destroyEnemy(e){if(!e.active)return;this.hideEnemyHud(e);e.destroy();}
  damagePlayer(damage=10,invulnerabilitySeconds=1.1){
    if(this.introActive||this.playerInv>0||this.finished)return false;
    this.audio?.playEffect('hit');
    this.playerInv=invulnerabilitySeconds;
    const appliedDamage=Math.max(0,damage);
    const absorbedDamage=Math.min(this.shield,appliedDamage);
    if(absorbedDamage>0){
      this.shield-=absorbedDamage;
      if(this.shield<=0){
        this.shield=0;
        this.breakShield();
        this.showTip(`SHIELD BROKE — ${appliedDamage-absorbedDamage} HP DAMAGE`);
      }else{
        this.createShieldAura();
        this.showTip(`SHIELD ABSORBED ${absorbedDamage} — ${this.shield} SHIELD HP LEFT`);
      }
    }
    const remainingDamage=appliedDamage-absorbedDamage;
    if(remainingDamage>0){
      this.hp=Math.max(0,this.hp-remainingDamage);
      this.showTip(`HIT! -${remainingDamage} HP`);
      this.updateHeroHud();
    }
    if(this.anims.exists('tagabantay-hit')){this.playerAction='tagabantay-hit';this.playerActionUntil=this.elapsed+.4;}
    this.player.setTint(0xff8293);
    this.cameras.main.shake(120,.002);
    this.time.delayedCall(220,()=>{if(this.player&&!this.defeatCinematicStarted)this.player.clearTint();});
    if(this.hp<=0)this.finish(false);
    return true;
  }
  startHeroDefeatCinematic(){
    if(this.defeatCinematicStarted||this.hp>0||this.finished)return;
    this.defeatCinematicStarted=true;
    this.finished=true;
    this.audio?.startMusic('defeat');
    this.audio?.playEffect('heroDeath');
    this.bossWarningEvent?.remove(false);
    this.bossStateEvent?.remove(false);
    this.bossStateEvent=undefined;
    this.bossActionSprite?.off('animationcomplete',this.bossActionHandler);
    this.bossActionSprite=undefined;
    this.bossActionHandler=undefined;
    this.clearBossUltimateEvents();
    this.clearBossUltimateVisuals();
    for(const bullet of [...this.bullets])this.removeBullet(bullet);
    for(const bullet of this.enemyBullets){bullet.trail?.destroy();bullet.destroy();}
    this.enemyBullets=[];
    for(const pickup of this.pickups){
      pickup.sprite.destroy();
      pickup.glow?.destroy();
      pickup.ring?.destroy();
    }
    this.pickups=[];
    this.player.body?.setEnable(false);
    this.pauseButton?.setVisible(false);
    this.warningText?.destroy();
    this.bossBarBg?.setVisible(false);
    this.bossBar?.setVisible(false);
    this.bossHudArt?.setVisible(false);
    this.bossHudAngryArt?.setVisible(false);
    this.bossTitle?.setVisible(false);
    this.bossHealth?.setVisible(false);
    this.heroHudPanel?.setVisible(false);
    this.scoreHud?.setVisible(false);
    this.timeHud?.setVisible(false);
    this.stageHud?.setVisible(false);
    this.tipHideEvent?.remove(false);
    this.tipPanel?.setVisible(false);

    const player=this.player;
    const width=this.scale.width,height=this.scale.height;
    if(this.anims.exists('tagabantay-hit'))player.anims.play('tagabantay-hit',true);
    else player.anims.stop();
    player.setTint(0xa9b6b4);
    this.cameras.main.shake(280,.004);
    this.playWaterBurst(player.x,player.y+42,100,12,0x748f91);
    this.tweens.add({
      targets:player,
      y:Math.min(height*.68,player.y+34),
      angle:-14,
      scaleX:.94,
      scaleY:.94,
      duration:650,
      ease:'Sine.easeOut',
      onComplete:()=>{
        if(!player.active)return;
        if(!this.anims.exists('tagabantay-hit')&&this.anims.exists('fly'))player.anims.play('fly',true);
        const impactY=Math.min(height*.88,height-48);
        this.tweens.add({
          targets:player,
          x:Math.max(80,player.x-54),
          y:impactY,
          angle:34,
          scaleX:.78,
          scaleY:.78,
          duration:1700,
          ease:'Cubic.easeIn',
          onComplete:()=>{
            this.playWaterBurst(player.x,impactY+18,150,12,0x526c70);
            this.cameras.main.shake(360,.006);
            const shade=this.add.rectangle(0,0,width,height,0x020914,0).setOrigin(0).setDepth(140);
            this.tweens.add({
              targets:shade,
              alpha:.84,
              duration:1100,
              ease:'Sine.easeInOut',
              onComplete:()=>this.finishRun(false)
            });
          }
        });
      }
    });
  }
  burstEffect(x,y,color){
    this.playWaterBurst(x,y,76,11,color);
    const ring=this.add.circle(x,y,7,color,.22).setStrokeStyle(3,color,.95).setDepth(10);
    this.tweens.add({targets:ring,scale:4.5,alpha:0,duration:300,ease:'Cubic.easeOut',onComplete:()=>ring.destroy()});
    const flare=this.add.image(x,y,'impact-spark').setTint(color).setDisplaySize(30,30).setDepth(11);
    this.tweens.add({targets:flare,scale:2.6,angle:45,alpha:0,duration:260,onComplete:()=>flare.destroy()});
    for(let i=0;i<6;i++){
      const angle=(Math.PI*2*i)/6+Phaser.Math.FloatBetween(-.18,.18);
      const shard=this.add.star(x,y,4,2,6,color).setDepth(11);
      this.tweens.add({targets:shard,x:x+Math.cos(angle)*Phaser.Math.Between(24,42),y:y+Math.sin(angle)*Phaser.Math.Between(24,42),scale:.15,alpha:0,duration:260,ease:'Cubic.easeOut',onComplete:()=>shard.destroy()});
    }
  }
  playWaterBurst(x,y,size,depth,color=0x40cce8){
    const ring=this.add.ellipse(x,y,size*.18,size*.1,color,.5).setDepth(depth);
    this.tweens.add({targets:ring,scaleX:size/Math.max(1,ring.width),scaleY:size*.55/Math.max(1,ring.height),alpha:0,duration:420,ease:'Cubic.easeOut',onComplete:()=>ring.destroy()});
    for(let i=0;i<6;i++){
      const angle=(Math.PI*2*i)/6+Phaser.Math.FloatBetween(-.2,.2);
      const distance=size*Phaser.Math.FloatBetween(.28,.5);
      const drop=this.add.ellipse(x,y,Math.max(4,size*.045),Math.max(7,size*.09),color,.9).setDepth(depth+1).setRotation(angle);
      this.tweens.add({targets:drop,x:x+Math.cos(angle)*distance,y:y+Math.sin(angle)*distance,scale:.1,alpha:0,duration:320+Phaser.Math.Between(0,100),ease:'Cubic.easeOut',onComplete:()=>drop.destroy()});
    }
    return ring;
  }
  flash(color){this.cameras.main.flash(180,color>>>16&255,color>>>8&255,color&255);}
  startBossWarning(){
    if(this.bossWarning||this.finished)return;
    this.bossWarning=true;
    this.audio?.startMusic('warning');
    this.audio?.playEffect('warning');
    this.showTip('BABALA — PAPARATING SI UNDIN!');
    this.cameras.main.shake(450,.006);
    this.warningText=this.add.text(this.scale.width/2,this.scale.height/2,'WARNING — UNDIN APPROACHES',{fontFamily:'monospace',fontSize:'28px',fontStyle:'bold',color:'#ff667c',backgroundColor:'#071526dd',padding:{x:18,y:12}}).setOrigin(.5).setDepth(150);
    this.bossWarningEvent=this.time.delayedCall(BOSS_WARNING_DURATION_MS,()=>{
      this.warningText?.destroy();
      this.spawnBoss();
    });
  }
  spawnBoss(cinematic=false){
    if(this.finished||this.defeatCinematicStarted)return;
    if(!cinematic)this.audio?.startMusic('battle');
    this.bossIsAngry=false;
    this.bossAngerPending=false;
    this.boss={kind:'boss',x:this.scale.width-150,y:this.scale.height*.48,hp:720,maxHp:720,age:0,phase:1,attackCooldown:1.4,summonCooldown:7,ultimateCasts:0,ultimateAttemptCooldown:0,ultimateState:undefined};
    this.bossArtworkWidth=450;this.bossArtworkHeight=300;this.bossHitRadius=104;
    this.bossAura=this.add.ellipse(this.boss.x,this.boss.y+45,270,300,0x29799a,.1).setStrokeStyle(3,0x63d9eb,.28).setDepth(2);
    
    // River surface blending beneath Undin's lower body
    this.bossRiverBlend=this.add.container(this.boss.x,this.boss.y+108).setDepth(3.5);

    const riverSurface=this.add.graphics();
    riverSurface.fillStyle(0x174b68,.30);
    riverSurface.fillEllipse(0,0,390,104);

    riverSurface.lineStyle(4,0x65d9e8,.28);
    riverSurface.strokeEllipse(-8,-4,370,84);

    riverSurface.lineStyle(2,0xb0f5ff,.18);
    riverSurface.strokeEllipse(10,5,330,62);

    riverSurface.lineStyle(3,0x3aa9c5,.22);
    riverSurface.strokeEllipse(-110,8,120,22);
    riverSurface.strokeEllipse(105,8,120,22);

    this.bossRiverBlend.add(riverSurface);

    this.tweens.add({
      targets:this.bossRiverBlend,
      scaleX:1.035,
      scaleY:.96,
      duration:1100,
      yoyo:true,
      repeat:-1,
      ease:'Sine.easeInOut'
    });

    this.tweens.add({targets:this.bossAura,scaleX:1.08,scaleY:.94,alpha:.16,duration:800,yoyo:true,repeat:-1,ease:'Sine.easeInOut'});
    this.bossSprite=this.add.sprite(this.boss.x,this.boss.y,'undinNormalArt')
      .setDisplaySize(this.bossArtworkWidth,this.bossArtworkHeight)
      .setAlpha(cinematic?1:0)
      .setDepth(4);
    if(!cinematic){
      this.playWaterBurst(this.boss.x,this.boss.y+75,240,12,0x3a9dae);
      this.tweens.add({targets:this.bossSprite,alpha:1,duration:850,ease:'Cubic.easeOut'});
    }
    if(this.anims.exists('undin-normal-idle'))this.bossSprite.play('undin-normal-idle');
    this.bossAngrySprite=this.add.sprite(this.boss.x,this.boss.y,'undinAngryArt')
      .setDisplaySize(this.bossArtworkWidth,this.bossArtworkHeight)
      .setAlpha(0)
      .setDepth(5);
    
    this.bossUltimateSprite=this.add.sprite(
    this.boss.x,
    this.boss.y,
    'undinUltimateArt'
    )
    .setDisplaySize(this.bossArtworkWidth,this.bossArtworkHeight)
    .setAlpha(0)
    .setDepth(6);
    
    if(this.bossAngrySprite)this.bossAngrySprite.play('undin-angry-idle');
    this.bossTransitionSprite=undefined;
    this.bossHudArt?.setVisible(true);this.bossHudAngryArt?.setVisible(false);
    this.boss.sprite=this.bossSprite;
    this.bossBarBg.setVisible(!cinematic);this.bossBar.setVisible(!cinematic);this.bossTitle.setVisible(!cinematic);this.bossHealth.setVisible(!cinematic);
    this.bossHudArt?.setVisible(!cinematic);
    this.bossHudAngryArt?.setVisible(false);
    if(!cinematic)this.showTip('UNDIN — SPIRIT OF THE DROWNED');
  }
  summonBossMinions(){
    const boss=this.boss;if(!boss)return;
    this.playBossAction('summon');
    this.audio?.playEffect('summon');
    const active=this.enemies.filter(enemy=>enemy.active).length;
    const summonCount=boss.phase===1?1:2;
    for(let i=0;i<summonCount&&this.enemies.filter(enemy=>enemy.active).length<8;i++){
      const type=Phaser.Utils.Array.GetRandom(['fish','frog','octopus']);
      const y=Phaser.Math.Clamp(boss.y+Phaser.Math.Between(-100,100),85,this.scale.height-95);
      this.spawnEnemy(type,boss.x-100-i*42,y);
    }
    boss.summonCooldown=boss.phase===1?11:boss.phase===2?9.5:8.5;
    if(this.enemies.filter(enemy=>enemy.active).length>active){
      this.playWaterBurst(boss.x-100,boss.y+70,112,9,0x6ed9e9);
      this.showTip('UNDIN SUMMONS THE DROWNED!');
    }
  }
  playBossAction(action){
    const angry=Boolean(this.bossIsAngry&&this.bossAngrySprite),sprite=angry?this.bossAngrySprite:this.bossSprite;
    const idleKey=angry?'undin-angry-idle':'undin-normal-idle';
    const actionKey=`undin-${angry?'angry':'normal'}-${action}`;
    if(!sprite)return;
    if(!this.anims.exists(actionKey)){
      if(action==='attack')this.tweens.add({targets:sprite,angle:angry?4:-4,duration:130,yoyo:true,repeat:1,ease:'Sine.easeInOut'});
      else if(action==='summon')this.tweens.add({targets:sprite,angle:angry?-3:3,duration:220,yoyo:true,repeat:1,ease:'Sine.easeInOut'});
      return;
    }
    if(this.bossActionSprite&&this.bossActionHandler)this.bossActionSprite.off('animationcomplete',this.bossActionHandler);
    sprite.play(actionKey,true);
    const handler=animation=>{
      if(animation.key!==actionKey||!this.boss||this.finished)return;
      this.bossActionSprite=undefined;this.bossActionHandler=undefined;
      if(this.anims.exists(idleKey))sprite.play(idleKey,true);
    };
    this.bossActionSprite=sprite;this.bossActionHandler=handler;
    sprite.once('animationcomplete',handler);
  }
  makeBossBullet(x,y,phase,angry,color){
    const bullet=this.makeEnemyBullet(x,y,color,BOSS_DAMAGE_BY_PHASE[phase]||10);
    if(phase===1)bullet.setScale(.22);
    else if(phase===3&&angry)bullet.setScale(.38);
    else bullet.setScale(.3);
    return bullet;
  }
  fireBossPattern(){
    const boss=this.boss;if(!boss)return;
    const phase=boss.phase,angry=Boolean(this.bossIsAngry||phase===3);
    boss.attackCooldown=phase===1?1.7:phase===2?1.5:1.3;
    this.playBossAction('attack');
    const originX=boss.x-this.bossArtworkWidth*.38,originY=boss.y,speed=phase===1?190:phase===2?215:240;
    const color=angry?0xff526f:phase===2?0xffa34f:0x76eaff;
    const fire=(angle)=>{
      const bullet=this.makeBossBullet(originX,originY,phase,angry,color);
      bullet.vx=Math.cos(angle)*speed;bullet.vy=Math.sin(angle)*speed;
      bullet.setRotation(angle);this.enemyBullets.push(bullet);
    };
    if(phase<3){
      const aim=Phaser.Math.Angle.Between(originX,originY,this.player.x,this.player.y);
      const spread=phase===1?[-.17,0,.17]:[-.3,0,.3];
      for(const offset of spread)fire(aim+offset);
      return;
    }
    for(let i=0;i<8;i++)fire((Math.PI*2*i)/8+boss.age*.2);
    fire(Phaser.Math.Angle.Between(originX,originY,this.player.x,this.player.y));
  }
  finish(won){
    if(this.finished)return;
    if(won){
      if(!this.boss||this.boss.hp>0)return;
      this.startVictoryCinematic();
      return;
    }
    this.startHeroDefeatCinematic();
  }
  startVictoryCinematic(){
    if(this.finished||!this.boss||this.boss.hp>0||this.victoryCinematicStarted)return;
    this.finished=true;
    this.victoryCinematicStarted=true;
    this.lightShardAcquired=false;
    this.audio?.startMusic('victory');
    this.bossStateEvent?.remove(false);
    this.bossStateEvent=undefined;
    if(this.bossActionSprite&&this.bossActionHandler){
      this.bossActionSprite.off('animationcomplete',this.bossActionHandler);
      this.bossActionSprite=undefined;
      this.bossActionHandler=undefined;
    }
    this.clearBossUltimateEvents();
    this.clearBossUltimateVisuals();
    for(const bullet of [...this.bullets])this.removeBullet(bullet);
    for(const bullet of this.enemyBullets){bullet.trail?.destroy();bullet.destroy();}
    this.enemyBullets=[];
    for(const enemy of this.enemies){this.hideEnemyHud(enemy);enemy.destroy();}
    this.enemies=[];
    for(const pickup of this.pickups){
      pickup.sprite.destroy();
      pickup.glow?.destroy();
      pickup.ring?.destroy();
    }
    this.pickups=[];
    this.player.body?.setEnable(false);
    this.pauseButton?.setVisible(false);
    this.bossBarBg?.setVisible(false);
    this.bossBar?.setVisible(false);
    this.bossHudArt?.setVisible(false);
    this.bossHudAngryArt?.setVisible(false);
    this.bossTitle?.setVisible(false);
    this.bossHealth?.setVisible(false);

    const defeatedSprite=this.bossIsAngry&&this.bossAngrySprite?.active?this.bossAngrySprite:this.bossSprite;
    for(const sprite of [this.bossSprite,this.bossAngrySprite,this.bossUltimateSprite,this.bossCastSprite,this.bossTransitionSprite]){
      if(!sprite?.active)continue;
      this.tweens.killTweensOf(sprite);
      if(sprite!==defeatedSprite)sprite.setVisible(false);
    }
    defeatedSprite?.setVisible(true).setAlpha(1).clearTint().setTint(0x829b9b).setAngle(0);
    this.bossAura?.setVisible(false);
    if(this.bossRiverBlend)this.tweens.killTweensOf(this.bossRiverBlend);
    this.cinematicSkipText=this.add.text(this.scale.width-16,this.scale.height-14,'ESC  ·  SKIP CINEMATIC',{
      fontFamily:'monospace',fontSize:'11px',fontStyle:'bold',color:'#d5eaf0',
      backgroundColor:'#071526bb',padding:{x:8,y:5}
    }).setOrigin(1,1).setScrollFactor(0).setDepth(150);
    this.onVictoryCinematicKey=event=>{
      if(event.key==='Escape'){
        event.preventDefault();
        this.completeVictoryCinematic(true);
      }
    };
    this.input.keyboard.on('keydown',this.onVictoryCinematicKey);
    this.victoryCinematicEvents=[];
    this.scheduleVictoryStep(700,()=>this.sinkUndin(defeatedSprite));
  }
  scheduleVictoryStep(delay,callback){
    const event=this.time.delayedCall(delay,()=>{
      this.victoryCinematicEvents=this.victoryCinematicEvents.filter(activeEvent=>activeEvent!==event);
      if(!this.summaryTransitionStarted)callback();
    });
    this.victoryCinematicEvents.push(event);
  }
  sinkUndin(defeatedSprite){
    if(this.summaryTransitionStarted)return;
    const width=this.scale.width,height=this.scale.height;
    const x=this.boss.x,y=this.boss.y+this.bossArtworkHeight*.34;
    const ripple=this.add.ellipse(x,y,100,24,0x062b35,0).setStrokeStyle(5,0x164b4e,.75).setDepth(3.8);
    this.tweens.add({targets:ripple,scaleX:3.8,scaleY:1.6,alpha:0,duration:2100,ease:'Sine.easeOut',onComplete:()=>ripple.destroy()});
    for(let index=0;index<12;index++){
      const bubble=this.add.circle(
        x+Phaser.Math.Between(-this.bossArtworkWidth*.35,this.bossArtworkWidth*.35),
        y+Phaser.Math.Between(-10,28),
        Phaser.Math.Between(2,6),
        index%3?0x173c3e:0x345557,
        .6
      ).setDepth(4);
      this.tweens.add({
        targets:bubble,
        y:bubble.y-Phaser.Math.Between(25,80),
        scale:.3,
        alpha:0,
        delay:Phaser.Math.Between(0,800),
        duration:Phaser.Math.Between(700,1400),
        ease:'Sine.easeOut',
        onComplete:()=>bubble.destroy()
      });
    }
    if(defeatedSprite?.active){
      this.tweens.add({
        targets:defeatedSprite,
        y:Math.min(height+this.bossArtworkHeight*.4,y+135),
        alpha:0,
        angle:8,
        scaleX:.88,
        scaleY:.72,
        duration:2100,
        ease:'Sine.easeIn',
        onComplete:()=>{
          defeatedSprite.setVisible(false);
          this.bossSprite?.setVisible(false);
          this.bossAngrySprite?.setVisible(false);
          this.showLightShard(x,y);
        }
      });
    }else{
      this.scheduleVictoryStep(2100,()=>this.showLightShard(x,y));
    }
  }
  showLightShard(x,y){
    if(this.summaryTransitionStarted)return;
    const glow=this.add.circle(0,0,28,0xffdc72,.14);
    const crystal=this.add.graphics();
    const points=[
      new Phaser.Geom.Point(0,-24),
      new Phaser.Geom.Point(11,-5),
      new Phaser.Geom.Point(7,12),
      new Phaser.Geom.Point(0,23),
      new Phaser.Geom.Point(-8,10),
      new Phaser.Geom.Point(-10,-6)
    ];
    crystal.fillStyle(0xffe994,.98).fillPoints(points,true);
    crystal.lineStyle(2,0xffffff,.95).strokePoints(points,true);
    crystal.lineStyle(1,0xfff9d3,.9).lineBetween(-5,-5,2,10).lineBetween(2,10,0,20);
    const shard=this.add.container(x,y-12,[glow,crystal]).setDepth(9);
    this.lightShard=shard;
    this.lightShardGlow=glow;
    this.tweens.add({targets:glow,scale:1.6,alpha:.35,duration:560,yoyo:true,repeat:-1,ease:'Sine.easeInOut'});
    this.tweens.add({targets:shard,y:y-25,duration:850,yoyo:true,repeat:-1,ease:'Sine.easeInOut'});
    this.scheduleVictoryStep(950,()=>this.collectLightShard(shard));
  }
  collectLightShard(shard){
    if(this.summaryTransitionStarted||!shard.active)return;
    this.tweens.killTweensOf(shard);
    this.tweens.add({
      targets:shard,
      x:this.player.x,
      y:this.player.y,
      scale:.2,
      alpha:0,
      duration:750,
      ease:'Cubic.easeIn',
      onComplete:()=>{
        shard.destroy();
        this.lightShardAcquired=true;
        this.audio?.playEffect('agimat');
        this.flash(0xfff0a6);
        this.burstEffect(this.player.x,this.player.y,0xffe08a);
        this.showTip('LIGHT SHARD ACQUIRED','anting-score');
        this.scheduleVictoryStep(1150,()=>this.flyHeroForward());
      }
    });
  }
  flyHeroForward(){
    if(this.summaryTransitionStarted)return;
    if(this.anims.exists('tagabantay-idle'))this.player.anims.play('tagabantay-idle',true);
    else if(this.anims.exists('fly'))this.player.anims.play('fly',true);
    this.tweens.add({
      targets:this.player,
      x:this.scale.width+this.player.displayWidth,
      y:this.player.y-18,
      angle:5,
      duration:2100,
      ease:'Sine.easeIn',
      onComplete:()=>this.completeVictoryCinematic()
    });
  }
  completeVictoryCinematic(skipped=false){
    if(this.summaryTransitionStarted)return;
    this.summaryTransitionStarted=true;
    if(skipped)this.lightShardAcquired=true;
    for(const event of this.victoryCinematicEvents||[])event.remove(false);
    this.victoryCinematicEvents=[];
    if(this.bossSprite)this.tweens.killTweensOf(this.bossSprite);
    if(this.bossAngrySprite)this.tweens.killTweensOf(this.bossAngrySprite);
    if(this.lightShard)this.tweens.killTweensOf(this.lightShard);
    if(this.lightShardGlow)this.tweens.killTweensOf(this.lightShardGlow);
    if(this.player)this.tweens.killTweensOf(this.player);
    this.lightShard?.destroy();
    this.lightShardGlow=undefined;
    this.cinematicSkipText?.destroy();
    if(this.onVictoryCinematicKey)this.input.keyboard.off('keydown',this.onVictoryCinematicKey);
    this.finishRun(true);
  }
  finishRun(won){
    if(this.runSummaryStarted)return;
    this.runSummaryStarted=true;
    const previousHighScore=window.CNK_HIGH_SCORE||0;
    const baseScore=this.score;
    const hpBonus=won?Math.max(0,Math.floor(this.hp))*HP_CLEAR_BONUS_PER_POINT:0;
    const timeRemaining=won?Math.max(0,CLEAR_TIME_TARGET_SECONDS-this.elapsed):0;
    const timeBonus=Math.floor(timeRemaining*CLEAR_TIME_BONUS_PER_SECOND);
    const finalScore=baseScore+hpBonus+timeBonus;
    this.finished=true;this.audio?.stopMusic();this.bossStateEvent?.remove(false);
    if(this.onVictoryCinematicKey)this.input.keyboard.off('keydown',this.onVictoryCinematicKey);
    this.clearBossUltimateEvents();
    this.clearBossUltimateVisuals();
    if(!won){
      this.bossSprite?.destroy();this.bossAngrySprite?.destroy();
    }
    this.bossTransitionSprite?.destroy();
    this.bossUltimateSprite?.destroy();
    this.bossCastSprite?.destroy();
    this.bossAura?.destroy();
    this.bossRiverBlend?.destroy();
    this.bossBarBg?.setVisible(false);this.bossBar?.setVisible(false);this.bossHudArt?.setVisible(false);this.bossHudAngryArt?.setVisible(false);this.bossTitle?.setVisible(false);this.bossHealth?.setVisible(false);
    window.CNK_VSCODE?.postMessage({type:'score',score:finalScore,heroName:this.heroName});
    window.CNK_HIGH_SCORE=Math.max(previousHighScore,finalScore);
    const result={
      won,
      score:finalScore,
      baseScore,
      hpBonus,
      timeBonus,
      timeRemaining,
      time:this.elapsed,
      heroName:this.heroName,
      hp:this.hp,
      maxHp:this.maxHp,
      bossDefeated:won,
      bossEncountered:!!this.boss,
      stageNumber:1,
      stageTitle:'DROWNED VILLAGE',
      lightShardAcquired:!!this.lightShardAcquired,
      isNewHighScore:finalScore>previousHighScore
    };
    if(won){
      this.cameras.main.once('camerafadeoutcomplete',()=>this.scene.start('End',result));
      this.cameras.main.fadeOut(450,2,9,20);
    }else{
      this.cameras.main.once('camerafadeoutcomplete',()=>this.scene.start('End',result));
      this.cameras.main.fadeOut(350,2,9,20);
    }
  }
}
