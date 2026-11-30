import Phaser from 'phaser';
export class MenuScene extends Phaser.Scene {
  constructor(){super('Menu');}
  create(){
    const w=this.scale.width,h=this.scale.height;
    this.add.rectangle(w/2,h/2,w,h,0x071526);
    for(let i=0;i<24;i++){const s=this.add.circle(Phaser.Math.Between(0,w),Phaser.Math.Between(0,h),Phaser.Math.Between(1,3),0x9bdcff,.45);this.tweens.add({targets:s,alpha:.1,duration:Phaser.Math.Between(900,2200),yoyo:true,repeat:-1});}
    this.add.text(w/2,95,'CODE NG KADILIMAN',{fontFamily:'monospace',fontSize:'38px',fontStyle:'bold',color:'#f6d782'}).setOrigin(.5);
    this.add.text(w/2,145,'THE DROWNED VILLAGE',{fontFamily:'monospace',fontSize:'18px',color:'#8feaff'}).setOrigin(.5);
    this.add.text(w/2,220,'Ride the sacred bird. Recover the Selyo ng Liwanag.',{fontFamily:'monospace',fontSize:'15px',color:'#dce9f7'}).setOrigin(.5);
    const start=this.add.text(w/2,300,'▶  START GAME',{fontFamily:'monospace',fontSize:'24px',color:'#ffe49a',backgroundColor:'#173b50',padding:{x:24,y:14}}).setOrigin(.5).setInteractive({useHandCursor:true});
    start.on('pointerover',()=>start.setColor('#ffffff')).on('pointerout',()=>start.setColor('#ffe49a')).on('pointerdown',()=>this.scene.start('Game'));
    this.add.text(w/2,390,'WASD / ARROWS MOVE  •  SPACE FIRE  •  SHIFT DASH  •  E AGIMAT ULTIMATE (3)  •  P / ESC PAUSE',{fontFamily:'monospace',fontSize:'13px',color:'#a9c7d9'}).setOrigin(.5);
    this.add.text(w/2,425,'Collect ANTING-ANTING to awaken powerful blessings. Damage resets your upgrades.',{fontFamily:'monospace',fontSize:'13px',color:'#f1c875'}).setOrigin(.5);
    this.add.text(w/2,475,`HIGH SCORE  ${window.CNK_HIGH_SCORE||0}`,{fontFamily:'monospace',fontSize:'16px',color:'#ffffff'}).setOrigin(.5);
  }
}
