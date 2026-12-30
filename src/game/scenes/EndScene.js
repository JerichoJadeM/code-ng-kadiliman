import Phaser from 'phaser';

const COLORS={
  panel:0x081b2a,
  panelHover:0x103246,
  cyan:0x55dff2,
  gold:0xf4cb72,
  white:'#f3f8ff',
  muted:'#b6cbd9',
  red:'#ff8394'
};

export class EndScene extends Phaser.Scene {
  constructor(){super('End');}
  init(data){this.result=data;}
  create(){
    this.result=this.result||{};
    this.win=!!this.result.won;
    this.background=this.add.image(0,0,'stage1Lake').setAlpha(.3).setTint(this.win?0xc1dbce:0x8391a4).setDepth(-3);
    this.shade=this.add.rectangle(0,0,1,1,0x020914,.82).setOrigin(0).setDepth(-2);
    this.gradient=this.add.graphics().setDepth(-1);
    this.particles=[];
    for(let i=0;i<14;i++){
      const particle=this.add.circle(Phaser.Math.Between(0,this.scale.width),Phaser.Math.Between(0,this.scale.height),Phaser.Math.Between(1,2),this.win?0xf4d181:0x8db3c7,.3);
      this.particles.push(particle);
      this.tweens.add({targets:particle,alpha:.06,y:particle.y-12,duration:Phaser.Math.Between(1900,3400),yoyo:true,repeat:-1,ease:'Sine.easeInOut'});
    }

    this.header=this.add.text(0,0,'RUN SUMMARY',{fontFamily:'Segoe UI, Arial, sans-serif',fontSize:'12px',fontStyle:'bold',color:'#78ddec',letterSpacing:2}).setOrigin(.5);
    const stageNumber=String(this.result.stageNumber||1).padStart(2,'0');
    this.title=this.add.text(0,0,this.win?`STAGE ${stageNumber} COMPLETE`:'MISSION FAILED',{fontFamily:'Segoe UI, Arial, sans-serif',fontSize:this.win?'32px':'38px',fontStyle:'bold',color:this.win?'#ffe3a0':COLORS.red,letterSpacing:1,shadow:{offsetX:0,offsetY:3,color:'#020914',blur:14,fill:true}}).setOrigin(.5);
    this.stageTitle=this.add.text(0,0,this.result.stageTitle||'DROWNED VILLAGE',{fontFamily:'Segoe UI, Arial, sans-serif',fontSize:'15px',fontStyle:'bold',color:COLORS.white,letterSpacing:1}).setOrigin(.5);
    this.heroLine=this.add.text(0,0,`PILOT  /  ${this.result.heroName||'Gabriella Maningas'}`,{fontFamily:'Segoe UI, Arial, sans-serif',fontSize:'12px',fontStyle:'bold',color:COLORS.muted,letterSpacing:1}).setOrigin(.5);
    const outcomeDetails=this.win
      ?(this.result.lightShardAcquired?'UNDIN DEFEATED  /  LIGHT SHARD ACQUIRED':'UNDIN DEFEATED')
      :(this.result.bossEncountered?'UNDIN ENCOUNTERED':'');
    this.lightShardStatus=this.add.text(0,0,outcomeDetails,{fontFamily:'Segoe UI, Arial, sans-serif',fontSize:'12px',fontStyle:'bold',color:this.win?'#ffe49d':COLORS.muted,letterSpacing:1}).setOrigin(.5).setVisible(!!outcomeDetails);

    this.statCards=[];
    this.scoreBreakdown={base:0,hp:0,time:0};
    this.createStatCard('COMBAT & BARYA','0',COLORS.cyan,'Enemies, boss, and Gintong Barya');
    this.createStatCard('HP BONUS','0',COLORS.gold,`${Math.floor(this.result.hp||0)} HP × 50 points`);
    this.createStatCard('TIME BONUS','0',COLORS.gold,`${(this.result.timeRemaining||0).toFixed(1)}s under 220s target`);
    this.createStatCard('TOTAL SCORE','0',COLORS.gold,'Combat + HP + time bonuses');
    this.createStatCard('PERSONAL BEST',Math.max(window.CNK_HIGH_SCORE||0,this.result.score||0).toLocaleString(),COLORS.cyan);
    this.createStatCard('TIME SURVIVED',`${Math.floor(this.result.time||0)}s`,COLORS.cyan);

    this.newRecord=this.add.text(0,0,'✦  NEW PERSONAL BEST  ✦',{fontFamily:'Segoe UI, Arial, sans-serif',fontSize:'14px',fontStyle:'bold',color:'#ffe49d',letterSpacing:2}).setOrigin(.5).setVisible(!!this.result.isNewHighScore);
    if(this.result.isNewHighScore){
      this.tweens.add({targets:this.newRecord,alpha:.55,duration:650,yoyo:true,repeat:-1,ease:'Sine.easeInOut'});
    }

    this.playButton=this.win
      ?this.makeActionButton('NEXT STAGE',()=>this.scene.start('Stage2'),true)
      :this.makeActionButton('RETRY',()=>this.scene.start('Game',{heroName:this.result.heroName}),true);
    this.menuButton=this.makeActionButton('MAIN MENU',()=>this.scene.start('Menu'),false);
    this.actions=[this.playButton,this.menuButton];
    this.selectedAction=0;
    this.setSelectedAction(0);
    this.onSummaryKey=this.onSummaryKey.bind(this);
    this.input.keyboard.on('keydown',this.onSummaryKey);
    this.layout();
    this.onResize=()=>this.layout();
    this.scale.on('resize',this.onResize);
    this.events.once('shutdown',()=>{
      this.input.keyboard.off('keydown',this.onSummaryKey);
      this.scale.off('resize',this.onResize);
    });
    if(!this.win)this.cameras.main.fadeIn(1000,2,9,20);
    this.tweens.add({targets:[this.header,this.title,this.stageTitle,this.heroLine,this.lightShardStatus],alpha:1,y:'-=10',duration:420,ease:'Cubic.easeOut'});
    this.time.delayedCall(450,()=>this.animateScoreBreakdown());
  }
  createStatCard(label,value,accent,detail=''){
    const container=this.add.container(0,0).setAlpha(0);
    const panel=this.add.rectangle(0,0,168,88,COLORS.panel,.94).setStrokeStyle(1,0x4c879a,.74);
    const accentLine=this.add.rectangle(-80,0,3,82,accent,.95);
    const heading=this.add.text(-68,-29,label,{fontFamily:'Segoe UI, Arial, sans-serif',fontSize:'10px',fontStyle:'bold',color:COLORS.muted,letterSpacing:1});
    const valueText=this.add.text(-68,3,value,{fontFamily:'Segoe UI, Arial, sans-serif',fontSize:'20px',fontStyle:'bold',color:COLORS.white});
    const detailText=this.add.text(-68,27,detail,{fontFamily:'Segoe UI, Arial, sans-serif',fontSize:'9px',color:COLORS.muted});
    container.add([panel,accentLine,heading,valueText,detailText]);
    this.statCards.push({container,panel,accentLine,heading,value:valueText,detail:detailText,accent});
  }
  animateScoreBreakdown(){
    const [baseCard,hpCard,timeCard,totalCard]=this.statCards;
    if(!baseCard||!hpCard||!timeCard||!totalCard)return;
    const refresh=()=>{
      baseCard.value.setText(Math.floor(this.scoreBreakdown.base).toLocaleString());
      hpCard.value.setText(`+${Math.floor(this.scoreBreakdown.hp).toLocaleString()}`);
      timeCard.value.setText(`+${Math.floor(this.scoreBreakdown.time).toLocaleString()}`);
      totalCard.value.setText(Math.floor(this.scoreBreakdown.base+this.scoreBreakdown.hp+this.scoreBreakdown.time).toLocaleString());
    };
    const animatePart=(key,target,onComplete)=>{
      this.tweens.add({
        targets:this.scoreBreakdown,
        [key]:target,
        duration:650,
        ease:'Cubic.easeOut',
        onUpdate:refresh,
        onComplete
      });
    };
    animatePart('base',Number(this.result.baseScore)||0,()=>{
      animatePart('hp',Number(this.result.hpBonus)||0,()=>{
        animatePart('time',Number(this.result.timeBonus)||0,refresh);
      });
    });
  }
  makeActionButton(label,onClick,primary){
    const container=this.add.container(0,0);
    const plate=this.add.rectangle(0,0,210,54,primary?0x12435a:0x0b2637,.97)
      .setStrokeStyle(1,primary?COLORS.cyan:0x6a9aaa,.78)
      .setInteractive({useHandCursor:true});
    const accent=this.add.rectangle(-101,0,3,42,primary?COLORS.gold:COLORS.cyan,.95);
    const text=this.add.text(0,0,label,{fontFamily:'Segoe UI, Arial, sans-serif',fontSize:'15px',fontStyle:'bold',color:primary?'#ffe9b2':'#d7f2fa',letterSpacing:1}).setOrigin(.5);
    container.add([plate,accent,text]);
    const button={
      container,
      plate,
      text,
      primary,
      focused:false,
      activate:onClick,
      setFocused(value){
        this.focused=value;
        this.plate.setStrokeStyle(value?2:1,value?COLORS.gold:(this.primary?COLORS.cyan:0x6a9aaa),value?1:.78);
        this.plate.setFillStyle(value?COLORS.panelHover:(this.primary?0x12435a:0x0b2637),.98);
        this.container.setScale(value?1.025:1);
        this.text.setColor(value?'#ffffff':this.primary?'#ffe9b2':'#d7f2fa');
      }
    };
    plate.on('pointerover',()=>this.setSelectedAction(this.actions?.indexOf(button)??0));
    plate.on('pointerout',()=>{if(!button.focused)button.setFocused(false);});
    plate.on('pointerdown',onClick);
    return button;
  }
  createStatCardPosition(index,x,y,width,height){
    const card=this.statCards[index];
    card.container.setPosition(x,y);
    card.panel.setSize(width,height);
    card.accentLine.setPosition(-width/2+3,0).setSize(3,height-6);
    card.heading.setPosition(-width/2+14,-height*.3);
    card.value.setPosition(-width/2+14,-height*.02);
    card.detail.setPosition(-width/2+14,height*.29).setWordWrapWidth(width-28);
    card.container.setAlpha(0).setY(y+14);
    this.tweens.add({targets:card.container,y,duration:330,delay:index*75,alpha:1,ease:'Cubic.easeOut'});
  }
  layout(){
    const w=this.scale.width,h=this.scale.height;
    const source=this.textures.get('stage1Lake').getSourceImage();
    const bgScale=Math.max(w/source.width,h/source.height);
    this.background.setPosition(w/2,h/2).setDisplaySize(source.width*bgScale,source.height*bgScale);
    this.shade.setSize(w,h);
    this.gradient.clear().fillGradientStyle(0x020914,0x020914,0x06121f,0x06121f,.54).fillRect(0,0,w,h);
    this.header.setPosition(w/2,h*.075);
    this.title.setPosition(w/2,h*.16);
    this.stageTitle.setPosition(w/2,h*.225);
    this.heroLine.setPosition(w/2,h*.29);
    this.lightShardStatus.setPosition(w/2,h*.34);
    this.newRecord.setPosition(w/2,h*.385);

    const columns=w>=760?3:2;
    const gap=10;
    const maxCardWidth=columns===3?220:Math.min(260,w-44);
    const cardWidth=Math.min(maxCardWidth,(w-40-gap*(columns-1))/columns);
    const cardHeight=columns===3?88:76;
    const rowGap=8;
    const totalWidth=cardWidth*columns+gap*(columns-1);
    const startX=(w-totalWidth)/2+cardWidth/2;
    const startY=columns===3?h*.45:h*.41;
    this.statCards.forEach((card,index)=>{
      const col=index%columns,row=Math.floor(index/columns);
      const x=startX+col*(cardWidth+gap),y=startY+row*(cardHeight+rowGap);
      this.createStatCardPosition(index,x,y,cardWidth,cardHeight);
    });
    const actionY=columns===3?h*.85:h*.9;
    this.playButton.container.setPosition(w/2-116,actionY);
    this.menuButton.container.setPosition(w/2+116,actionY);
  }
  setSelectedAction(index){
    if(!this.actions)return;
    this.selectedAction=(index+this.actions.length)%this.actions.length;
    this.actions.forEach((button,i)=>button.setFocused(i===this.selectedAction));
  }
  onSummaryKey(event){
    if(event.key==='ArrowLeft'||event.key==='ArrowRight'||event.key==='Tab'){
      event.preventDefault();
      this.setSelectedAction(this.selectedAction+(event.key==='ArrowLeft'?-1:1));
    }else if(event.key==='Enter'){
      this.actions[this.selectedAction].activate();
      event.preventDefault();
    }else if(event.key==='Escape'){
      this.scene.start('Menu');
    }
  }
}
