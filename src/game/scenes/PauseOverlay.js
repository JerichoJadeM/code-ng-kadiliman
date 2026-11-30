import Phaser from 'phaser';
export class PauseOverlay extends Phaser.Scene {
  constructor(){super('PauseOverlay');}
  create(){
    this.input.keyboard.once('keydown-P',()=>{this.scene.stop();this.scene.resume('Game');});
    this.input.keyboard.once('keydown-ESC',()=>{this.scene.stop();this.scene.resume('Game');});
    const w=this.scale.width,h=this.scale.height;this.add.rectangle(w/2,h/2,w,h,0x020914,.86).setInteractive();
    this.add.text(w/2,h/2-75,'PAUSED',{fontFamily:'monospace',fontSize:'36px',fontStyle:'bold',color:'#ffe28a'}).setOrigin(.5);
    const resume=this.add.text(w/2,h/2+5,'▶  RESUME',{fontFamily:'monospace',fontSize:'24px',color:'#ffffff',backgroundColor:'#17506a',padding:{x:24,y:13}}).setOrigin(.5).setInteractive({useHandCursor:true});
    resume.on('pointerover',()=>resume.setColor('#ffe28a')).on('pointerout',()=>resume.setColor('#ffffff')).on('pointerdown',()=>{this.scene.stop();this.scene.resume('Game');});
    this.add.text(w/2,h/2+100,'Press P or ESC to resume',{fontFamily:'monospace',fontSize:'14px',color:'#a9c7d9'}).setOrigin(.5);
  }
}
