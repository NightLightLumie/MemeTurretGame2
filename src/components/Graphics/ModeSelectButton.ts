import { BaseScene } from "@/scenes/BaseScene";
import { Button } from "../WeaponFunctions/Button";

export class ModeSelectButton extends Button{
    public spr: Phaser.GameObjects.Sprite;
    public txt: Phaser.GameObjects.Sprite;

    constructor(scene: BaseScene, x: number, y :number, mode: string){
        super(scene,x,y);
        switch(mode){
            case "endless": {
                this.spr = this.scene.add.sprite(0,0,"endlessmode");
                this.txt = this.scene.add.sprite(0,0,"endlessmodetext");
                break;
            } case "story": {
                this.spr = this.scene.add.sprite(0,0,"storymode");
                this.txt = this.scene.add.sprite(0,0,"storymodetext");
                break;
            } default: {
                this.spr = this.scene.add.sprite(0,0,"storymodelocked");
                this.txt = this.scene.add.sprite(0,0,"storymodetext");
                break;
            }
        }
        this.add(this.spr);
        this.add(this.txt);
        this.spr.setOrigin(0.5,0.5);
        this.txt.setScale(2,2);
        this.txt.setOrigin(0.25,0.5);
        this.bindInteractive(this.spr);
        this.spr.setInteractive();
    }

    onOver(pointer: Phaser.Input.Pointer, localX: number, localY: number, event: Phaser.Types.Input.EventData): void {
        this.setScale(1.25);
        this.spr.setFrame(1);
        this.txt.setFrame(1);
    }

    onOut(pointer: Phaser.Input.Pointer, event: Phaser.Types.Input.EventData): void {
        this.setScale(1);
        this.spr.setFrame(0);
        this.txt.setFrame(0);
    }
}