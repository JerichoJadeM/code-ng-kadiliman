import Phaser from 'phaser';
export class EndScene extends Phaser.Scene {
  constructor(){super('End');}
  init(data){this.result=data;}
  create(){
    const w=this.scale.width,h=this.scale.height;this.add.rectangle(w/2,h/2,w,h,0x061321,.96);
    const win=this.result.won;this.add.text(w/2,125,win?'TAGUMPAY!':'ANG PAGLALAKBAY AY NATAPOS',{fontFamily:'monospace',fontSize:'30px',fontStyle:'bold',color:win?'#ffe28a':'#ff8293'}).setOrigin(.5);
    this.add.text(w/2,205,`FINAL SCORE  ${this.result.score}\nBEST SCORE  ${Math.max(window.CNK_HIGH_SCORE||0,this.result.score)}\nTIME  ${Math.floor(this.result.time)}s`,{fontFamily:'monospace',fontSize:'20px',color:'#e6f5ff',align:'center',lineSpacing:14}).setOrigin(.5);
    const again=this.add.text(w/2,340,'↻  PLAY AGAIN',{fontFamily:'monospace',fontSize:'23px',color:'#ffe49a',backgroundColor:'#173b50',padding:{x:22,y:12}}).setOrigin(.5).setInteractive({useHandCursor:true});again.on('pointerdown',()=>this.scene.start('Game'));
    const menu=this.add.text(w/2,410,'RETURN TO MENU',{fontFamily:'monospace',fontSize:'17px',color:'#9bdcff'}).setOrigin(.5).setInteractive({useHandCursor:true});menu.on('pointerdown',()=>this.scene.start('Menu'));
  }
}
