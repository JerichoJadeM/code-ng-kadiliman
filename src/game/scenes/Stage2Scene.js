import Phaser from 'phaser';

export class Stage2Scene extends Phaser.Scene {
  constructor(){super('Stage2');}
  create(){
    this.background=this.add.image(0,0,'stage1Lake').setAlpha(.38).setTint(0x8391a4).setDepth(-2);
    this.shade=this.add.rectangle(0,0,1,1,0x020914,.78).setOrigin(0).setDepth(-1);
    this.header=this.add.text(0,0,'STAGE 02',{fontFamily:'Segoe UI, Arial, sans-serif',fontSize:'12px',fontStyle:'bold',color:'#78ddec',letterSpacing:2}).setOrigin(.5);
    this.title=this.add.text(0,0,'ABANDONED NURSERY',{fontFamily:'Segoe UI, Arial, sans-serif',fontSize:'36px',fontStyle:'bold',color:'#ffe3a0',letterSpacing:2,shadow:{offsetX:0,offsetY:3,color:'#020914',blur:14,fill:true}}).setOrigin(.5);
    this.message=this.add.text(0,0,'Stage 2 is in development...',{fontFamily:'Segoe UI, Arial, sans-serif',fontSize:'18px',color:'#f3f8ff'}).setOrigin(.5);
    this.menuButton=this.add.text(0,0,'MAIN MENU',{fontFamily:'Segoe UI, Arial, sans-serif',fontSize:'16px',fontStyle:'bold',color:'#ffe9b2',backgroundColor:'#12435a',padding:{x:26,y:14},letterSpacing:1}).setOrigin(.5).setInteractive({useHandCursor:true});
    this.menuButton.on('pointerover',()=>this.menuButton.setStyle({color:'#ffffff'}));
    this.menuButton.on('pointerout',()=>this.menuButton.setStyle({color:'#ffe9b2'}));
    this.menuButton.on('pointerdown',()=>this.scene.start('Menu'));
    this.onKey=event=>{
      if(event.key==='Enter'||event.key==='Escape'){
        this.scene.start('Menu');
        event.preventDefault();
      }
    };
    this.input.keyboard.on('keydown',this.onKey);
    this.layout();
    this.onResize=()=>this.layout();
    this.scale.on('resize',this.onResize);
    this.events.once('shutdown',()=>{
      this.input.keyboard.off('keydown',this.onKey);
      this.scale.off('resize',this.onResize);
    });
  }
  layout(){
    const width=this.scale.width,height=this.scale.height;
    const source=this.textures.get('stage1Lake').getSourceImage();
    const scale=Math.max(width/source.width,height/source.height);
    this.background.setPosition(width/2,height/2).setDisplaySize(source.width*scale,source.height*scale);
    this.shade.setSize(width,height);
    this.header.setPosition(width/2,height*.31);
    this.title.setPosition(width/2,height*.43);
    this.message.setPosition(width/2,height*.55);
    this.menuButton.setPosition(width/2,height*.68);
  }
}
