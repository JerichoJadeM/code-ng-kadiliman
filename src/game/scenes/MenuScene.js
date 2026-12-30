import Phaser from 'phaser';
import { DEFAULT_HERO_NAME, MAX_HERO_NAME_LENGTH } from '../GameConfig.js';

const COLORS={
  navy:0x06121f,
  panel:0x081b2a,
  panelHover:0x103246,
  cyan:0x55dff2,
  gold:0xf4cb72,
  white:'#f3f8ff',
  muted:'#b6cbd9'
};

export class MenuScene extends Phaser.Scene {
  constructor(){super('Menu');}
  create(){
    this.heroNameInput='';
    this.nameDialogOpen=false;
    this.nameDialogFocus='input';
    this.background=this.add.image(0,0,'stage1Village').setAlpha(.58).setDepth(-4);
    this.backgroundShade=this.add.rectangle(0,0,1,1,0x020914,.64).setOrigin(0).setDepth(-3);
    this.backgroundGradient=this.add.graphics().setDepth(-2);
    this.particles=[];
    for(let i=0;i<22;i++){
      const particle=this.add.circle(
        Phaser.Math.Between(0,this.scale.width),
        Phaser.Math.Between(0,this.scale.height),
        Phaser.Math.Between(1,2),
        0x9deaff,
        Phaser.Math.FloatBetween(.18,.42)
      ).setDepth(-1);
      this.particles.push(particle);
      this.tweens.add({
        targets:particle,
        alpha:.08,
        y:particle.y-Phaser.Math.Between(8,28),
        duration:Phaser.Math.Between(1800,3600),
        yoyo:true,
        repeat:-1,
        ease:'Sine.easeInOut'
      });
    }

    this.menuUi=this.add.container(0,0).setDepth(2);
    this.eyebrow=this.add.text(0,0,'A PHILIPPINE MYTHOLOGY ARCADE',{fontFamily:'Segoe UI, Arial, sans-serif',fontSize:'13px',fontStyle:'bold',color:'#77dff0',letterSpacing:2});
    this.titleCode=this.add.text(0,0,'CODE NG',{fontFamily:'Segoe UI, Arial, sans-serif',fontSize:'25px',fontStyle:'bold',color:'#d7f5ff',letterSpacing:4});
    this.titleName=this.add.text(0,0,'KADILIMAN',{fontFamily:'Segoe UI, Arial, sans-serif',fontSize:'52px',fontStyle:'bold',color:'#ffe3a0',letterSpacing:1,shadow:{offsetX:0,offsetY:3,color:'#020914',blur:12,fill:true}});
    this.stageTitle=this.add.text(0,0,'THE DROWNED VILLAGE  /  STAGE 01',{fontFamily:'Segoe UI, Arial, sans-serif',fontSize:'15px',fontStyle:'bold',color:'#73e5f1',letterSpacing:1});
    this.tagline=this.add.text(0,0,'Ride the sacred bird. Recover the Selyo ng Liwanag.',{fontFamily:'Segoe UI, Arial, sans-serif',fontSize:'16px',color:COLORS.white});
    this.story=this.add.text(0,0,'A night run through a village claimed by the deep.',{fontFamily:'Segoe UI, Arial, sans-serif',fontSize:'14px',color:COLORS.muted});
    this.highScore=this.add.text(0,0,'',{fontFamily:'Segoe UI, Arial, sans-serif',fontSize:'14px',fontStyle:'bold',color:'#f2d284'});
    this.menuUi.add([this.eyebrow,this.titleCode,this.titleName,this.stageTitle,this.tagline,this.story,this.highScore]);
    this.startButton=this.makeButton(this.menuUi,0,0,270,58,'START GAME',()=>this.openNameEntry(),true);
    this.startButton.setFocused(true);
    this.highScoresButton=this.makeButton(this.menuUi,0,0,220,48,'HIGH SCORES',()=>this.openHighScores());

    this.guidePanel=this.add.container(0,0).setDepth(2);
    this.guidePanel.add(this.add.rectangle(0,0,284,250,COLORS.panel,.88).setStrokeStyle(1,COLORS.cyan,.6));
    this.guidePanel.add(this.add.rectangle(-139,0,4,248,COLORS.cyan,.9));
    this.guideTitle=this.add.text(0,0,'FIELD CONTROLS',{fontFamily:'Segoe UI, Arial, sans-serif',fontSize:'13px',fontStyle:'bold',color:'#70e2f0',letterSpacing:2});
    this.guideMove=this.add.text(0,0,'MOVE     WASD  /  ARROWS',{fontFamily:'Segoe UI, Arial, sans-serif',fontSize:'13px',color:COLORS.white});
    this.guideFire=this.add.text(0,0,'FIRE        SPACE',{fontFamily:'Segoe UI, Arial, sans-serif',fontSize:'13px',color:COLORS.white});
    this.guideDash=this.add.text(0,0,'DASH       SHIFT',{fontFamily:'Segoe UI, Arial, sans-serif',fontSize:'13px',color:COLORS.white});
    this.guideUltimate=this.add.text(0,0,'AGIMAT   E  ·  3 USES',{fontFamily:'Segoe UI, Arial, sans-serif',fontSize:'13px',color:COLORS.white});
    this.guidePause=this.add.text(0,0,'PAUSE     P  /  ESC',{fontFamily:'Segoe UI, Arial, sans-serif',fontSize:'13px',color:COLORS.white});
    this.guidePanel.add([this.guideTitle,this.guideMove,this.guideFire,this.guideDash,this.guideUltimate,this.guidePause]);

    this.createNameDialog();
    this.createHighScoresDialog();
    this.updateHighScores(window.CNK_HIGH_SCORES||[]);
    this.onMenuKey=this.onMenuKey.bind(this);
    this.input.keyboard.on('keydown',this.onMenuKey);
    this.onHighScores=this.onHighScores.bind(this);
    window.addEventListener('cnk-high-scores',this.onHighScores);
    this.layout();
    this.onResize=()=>this.layout();
    this.scale.on('resize',this.onResize);
    this.events.once('shutdown',()=>{
      this.input.keyboard.off('keydown',this.onMenuKey);
      window.removeEventListener('cnk-high-scores',this.onHighScores);
      this.scale.off('resize',this.onResize);
    });
  }
  makeButton(parent,x,y,width,height,label,onClick,primary=false){
    const container=this.add.container(x,y);
    const plate=this.add.rectangle(0,0,width,height,primary?0x12435a:0x0b2637,.96)
      .setStrokeStyle(1,primary?COLORS.cyan:0x6a9aaa,.78)
      .setInteractive({useHandCursor:true});
    const accent=this.add.rectangle(-width/2+4,0,3,height-12,primary?COLORS.gold:COLORS.cyan,.95);
    const text=this.add.text(0,0,label,{fontFamily:'Segoe UI, Arial, sans-serif',fontSize:primary?'17px':'14px',fontStyle:'bold',color:primary?'#ffe9b2':'#d7f2fa',letterSpacing:1}).setOrigin(.5);
    container.add([plate,accent,text]);
    parent.add(container);
    const button={
      container,
      plate,
      text,
      focused:false,
      hovered:false,
      setFocused(value){
        this.focused=value;
        this.plate.setStrokeStyle(value?2:1,value?COLORS.gold:(primary?COLORS.cyan:0x6a9aaa),value?1:.78);
        setState(value?'hover':'default');
      }
    };
    const setState=state=>{
      plate.setFillStyle(state==='pressed'?0x1b5b70:state==='hover'||button.focused?COLORS.panelHover:(primary?0x12435a:0x0b2637),.98);
      if(state==='pressed')container.setScale(.98);
      else container.setScale(state==='hover'||button.focused?1.025:1);
      text.setColor(state==='hover'||state==='pressed'||button.focused?'#ffffff':primary?'#ffe9b2':'#d7f2fa');
    };
    plate.on('pointerover',()=>{button.hovered=true;setState('hover');});
    plate.on('pointerout',()=>{button.hovered=false;setState(button.focused?'hover':'default');});
    plate.on('pointerdown',()=>{setState('pressed');onClick();});
    button.setState=setState;
    return button;
  }
  createNameDialog(){
    this.dialogOverlay=this.add.rectangle(0,0,1,1,0x020914,.78).setOrigin(0).setDepth(10).setVisible(false).setInteractive();
    this.nameDialog=this.add.container(0,0).setDepth(11).setVisible(false);
    this.dialogPanel=this.add.rectangle(0,0,500,250,0x071725,.98).setStrokeStyle(1,COLORS.cyan,.8);
    this.dialogAccent=this.add.rectangle(-247,0,4,246,COLORS.gold,.95);
    this.dialogTitle=this.add.text(0,-78,'NAME YOUR HERO',{fontFamily:'Segoe UI, Arial, sans-serif',fontSize:'22px',fontStyle:'bold',color:'#f4d184',letterSpacing:1}).setOrigin(.5);
    this.nameField=this.add.rectangle(0,-8,420,54,0x0b2232,.98).setStrokeStyle(2,COLORS.cyan,.9).setInteractive({useHandCursor:true});
    this.nameField.on('pointerdown',()=>{this.nameDialogFocus='input';this.updateNameDialogFocus();});
    this.nameInputText=this.add.text(-190,-8,'Enter name',{fontFamily:'Segoe UI, Arial, sans-serif',fontSize:'18px',color:'#91a9b7'}).setOrigin(0,.5);
    this.nameInputHint=this.add.text(0,34,'MAX 24 CHARACTERS  ·  BACKSPACE TO EDIT',{fontFamily:'Segoe UI, Arial, sans-serif',fontSize:'11px',color:'#91a9b7',letterSpacing:1}).setOrigin(.5);
    this.nameDialog.add([this.dialogPanel,this.dialogAccent,this.dialogTitle,this.nameField,this.nameInputText,this.nameInputHint]);
    this.startRunButton=this.makeButton(this.nameDialog,-105,84,190,52,'START RUN',()=>this.beginRun(),true);
    this.backButton=this.makeButton(this.nameDialog,105,84,160,52,'BACK',()=>this.closeNameEntry());
    this.updateNameDialogFocus();
  }
  createHighScoresDialog(){
    this.highScoresOverlay=this.add.rectangle(0,0,1,1,0x020914,.82).setOrigin(0).setDepth(12).setVisible(false).setInteractive();
    this.highScoresDialog=this.add.container(0,0).setDepth(13).setVisible(false);
    this.highScoresDialog.add(this.add.rectangle(0,0,620,450,0x071725,.98).setStrokeStyle(1,COLORS.cyan,.8));
    this.highScoresDialog.add(this.add.rectangle(-307,0,4,446,COLORS.gold,.95));
    this.highScoresTitle=this.add.text(0,-190,'HIGH SCORES',{fontFamily:'Segoe UI, Arial, sans-serif',fontSize:'24px',fontStyle:'bold',color:'#f4d184',letterSpacing:2}).setOrigin(.5);
    this.highScoresDialog.add(this.highScoresTitle);
    this.highScoresDialog.add(this.add.text(-276,-157,'RANK',{fontFamily:'monospace',fontSize:'11px',fontStyle:'bold',color:'#73e5f1'}));
    this.highScoresDialog.add(this.add.text(-220,-157,'HERO',{fontFamily:'monospace',fontSize:'11px',fontStyle:'bold',color:'#73e5f1'}));
    this.highScoresDialog.add(this.add.text(276,-157,'SCORE',{fontFamily:'monospace',fontSize:'11px',fontStyle:'bold',color:'#73e5f1'}).setOrigin(1,0));
    this.highScoreRows=Array.from({length:10},(_,index)=>{
      const y=-130+index*27;
      const rank=this.add.text(-276,y,String(index+1).padStart(2,'0'),{fontFamily:'monospace',fontSize:'13px',fontStyle:'bold',color:index<3?'#ffe3a0':COLORS.muted});
      const name=this.add.text(-220,y,'—',{fontFamily:'Segoe UI, Arial, sans-serif',fontSize:'13px',color:COLORS.white});
      const score=this.add.text(276,y,'—',{fontFamily:'monospace',fontSize:'13px',fontStyle:'bold',color:COLORS.white}).setOrigin(1,0);
      this.highScoresDialog.add([rank,name,score]);
      return {name,score};
    });
    this.highScoresBackButton=this.makeButton(this.highScoresDialog,0,188,180,44,'BACK',()=>this.closeHighScores());
    this.highScoresOverlay.on('pointerdown',(_pointer,_x,_y,event)=>event.stopPropagation());
  }
  onHighScores(event){this.updateHighScores(event.detail);}
  updateHighScores(scores){
    this.highScores=(Array.isArray(scores)?scores:[])
      .filter(entry=>entry&&typeof entry.name==='string'&&Number.isFinite(entry.score)&&entry.score>=0)
      .sort((a,b)=>b.score-a.score)
      .slice(0,10);
    this.highScoreRows?.forEach((row,index)=>{
      const entry=this.highScores[index];
      row.name.setText(entry?.name||'—');
      row.score.setText(entry?Math.floor(entry.score).toLocaleString():'—');
    });
  }
  openHighScores(){
    this.highScoresOverlay.setSize(this.scale.width,this.scale.height).setVisible(true);
    this.highScoresDialog.setVisible(true);
    const scale=Math.min(1,(this.scale.width-28)/620,(this.scale.height-28)/450);
    this.highScoresDialog.setScale(Math.max(.1,scale));
  }
  closeHighScores(){
    this.highScoresOverlay.setVisible(false);
    this.highScoresDialog.setVisible(false);
  }
  layout(){
    const w=this.scale.width,h=this.scale.height;
    const source=this.textures.get('stage1Village').getSourceImage();
    const scale=Math.max(w/source.width,h/source.height);
    this.background.setPosition(w/2,h/2).setDisplaySize(source.width*scale,source.height*scale);
    this.backgroundShade.setSize(w,h);
    this.backgroundGradient.clear().fillGradientStyle(0x020914,0x020914,0x06121f,0x06121f,.55).fillRect(0,0,w,h);
    const left=Math.max(28,w*.075);
    this.eyebrow.setPosition(left,h*.17);
    this.titleCode.setPosition(left,h*.225);
    this.titleName.setPosition(left-2,h*.275);
    this.stageTitle.setPosition(left,h*.385);
    this.tagline.setPosition(left,h*.455);
    this.story.setPosition(left,h*.495);
    this.startButton.container.setPosition(left+135,h*.625);
    this.highScoresButton.container.setPosition(left+110,h*.76);
    this.highScore.setPosition(left,h*.86).setText(`PERSONAL BEST  ${String(window.CNK_HIGH_SCORE||0).padStart(7,'0')}`);
    this.guidePanel.setPosition(w-166,h*.535);
    this.guideTitle.setPosition(-118,-93);
    this.guideMove.setPosition(-118,-48);
    this.guideFire.setPosition(-118,-10);
    this.guideDash.setPosition(-118,28);
    this.guideUltimate.setPosition(-118,66);
    this.guidePause.setPosition(-118,104);
    this.dialogOverlay.setSize(w,h);
    this.nameDialog.setPosition(w/2,h/2);
    this.highScoresOverlay.setSize(w,h);
    this.highScoresDialog.setPosition(w/2,h/2);
    if(this.highScoresDialog.visible){
      const scale=Math.min(1,(w-28)/620,(h-28)/450);
      this.highScoresDialog.setScale(Math.max(.1,scale));
    }
  }
  openNameEntry(){
    this.nameDialogOpen=true;
    this.heroNameInput='';
    this.nameDialogFocus='input';
    this.dialogOverlay.setVisible(true);
    this.nameDialog.setVisible(true).setScale(.96).setAlpha(0);
    this.menuUi.setAlpha(.38);
    this.guidePanel.setAlpha(.38);
    this.updateNameInput();
    this.updateNameDialogFocus();
    this.tweens.add({targets:this.nameDialog,scale:1,alpha:1,duration:180,ease:'Cubic.easeOut'});
  }
  closeNameEntry(){
    this.nameDialogOpen=false;
    this.dialogOverlay.setVisible(false);
    this.nameDialog.setVisible(false);
    this.menuUi.setAlpha(1);
    this.guidePanel.setAlpha(1);
    this.startButton.setFocused(true);
  }
  updateNameInput(){
    const hasName=this.heroNameInput.length>0;
    this.nameInputText.setText(hasName?this.heroNameInput:'Enter name').setColor(hasName?'#f3f8ff':'#91a9b7');
  }
  updateNameDialogFocus(){
    const fieldFocused=this.nameDialogFocus==='input';
    this.nameField.setStrokeStyle(fieldFocused?2:1,fieldFocused?COLORS.cyan:0x547487,fieldFocused?.95:.65);
    this.startRunButton?.setFocused(this.nameDialogFocus==='start');
    this.backButton?.setFocused(this.nameDialogFocus==='back');
  }
  beginRun(){
    const heroName=this.heroNameInput.trim().slice(0,MAX_HERO_NAME_LENGTH)||DEFAULT_HERO_NAME;
    this.scene.start('Game',{heroName});
  }
  onMenuKey(event){
    if(this.highScoresDialog.visible){
      if(event.key==='Escape'){this.closeHighScores();event.preventDefault();}
      return;
    }
    if(this.nameDialogOpen){
      if(event.key==='Escape'){this.closeNameEntry();return;}
      if(event.key==='Tab'){
        event.preventDefault();
        const order=['input','start','back'];
        this.nameDialogFocus=order[(order.indexOf(this.nameDialogFocus)+1)%order.length];
        this.updateNameDialogFocus();
        return;
      }
      if(event.key==='Enter'){
        if(this.nameDialogFocus==='back')this.closeNameEntry();
        else this.beginRun();
        return;
      }
      if(event.key==='ArrowRight'||event.key==='ArrowLeft'){
        if(this.nameDialogFocus!=='input'){
          this.nameDialogFocus=this.nameDialogFocus==='start'?'back':'start';
          this.updateNameDialogFocus();
        }
        return;
      }
      if(this.nameDialogFocus!=='input')return;
      if(event.key==='Backspace'){
        this.heroNameInput=this.heroNameInput.slice(0,-1);
        this.updateNameInput();
        event.preventDefault();
      }else if(event.key.length===1&&!event.ctrlKey&&!event.metaKey&&this.heroNameInput.length<MAX_HERO_NAME_LENGTH){
        this.heroNameInput+=event.key;
        this.updateNameInput();
      }
      return;
    }
    if(event.key==='h'||event.key==='H'){this.openHighScores();event.preventDefault();}
    else if(event.key==='Enter'||event.key===' '){this.openNameEntry();event.preventDefault();}
  }
}
