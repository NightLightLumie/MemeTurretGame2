import { BaseScene } from "@/scenes/BaseScene";
import { Button } from "../WeaponFunctions/Button";
import { ModeSelectScene } from "@/scenes/ModeSelectScene";

export class AchievementDisplayPanel extends Phaser.GameObjects.Container {
    private achImage: Phaser.GameObjects.Image;
    private achOver: Phaser.GameObjects.Image;
    private fadeTimer: [number, number] = [0,0];

    private fwButton: Button;
    private backButton: Button;

    private achList: [string, string, boolean, string, string][] = [];
    private index: number = 0;

    private curImage: string = "locked_achievement";
    private desc: Phaser.GameObjects.Text;
    private panel: Phaser.GameObjects.Rectangle;

    private pos: number = 0;
    public scene: ModeSelectScene;
    constructor(scene: ModeSelectScene, x: number, y: number){
        super(scene,x,y);
        this.scene = scene;
        this.achList = structuredClone(this.scene.masterData.achievements);
        console.log ("achievements: " + this.achList.length);
        let st = "locked_achievement";
        if(this.achList[0][2]){
            st = this.achList[0][1];
        }
        this.achImage = this.scene.add.image(960,300,st);
        this.achOver = this.scene.add.image(960,300,st);
        this.curImage = st;
        this.add(this.achImage);
        this.add(this.achOver);
        this.achOver.setVisible(false);
        this.achOver.setAlpha(0);
        this.achImage.setScale(1.5);
        this.achOver.setScale(1.5);
        this.fadeTimer = [500,500];

        this.panel = this.scene.add.rectangle(960-425,600,810+40,420);
        this.panel.setOrigin(0,0);
        this.panel.setFillStyle(0x000000,0.6);
        this.add(this.panel);

        this.desc = this.scene.addText({
            x: 960-405,
            y: 600+20,
            size: 32,
            color: "white",
            text: "",
        });
        this.desc.setWordWrapWidth(810);
        this.add(this.desc);
        if(this.achList[0][2]){
            this.desc.setText(this.achList[0][4]);
        } else {
            this.desc.setText(this.achList[0][3]);
        }
    }

    update(t: number, d: number){
        if(this.fadeTimer[0] > 0){
            this.fadeTimer[0] -= d;
            if(this.fadeTimer[0] <= 0){
                this.fadeTimer[0] = 0;
                this.achOver.setVisible(false);
                this.achOver.setAlpha(0);
            } else {
                this.achOver.setAlpha(0.5*(this.fadeTimer[0]/this.fadeTimer[1])); 
            }
        }
    }

    refresh(){
        this.achList = structuredClone(this.scene.masterData.achievements);
    }

    forward(){
        this.pos++;
        if(this.pos >= this.achList.length){
            this.pos = 0;
        }
        this.swapImage();
        
    }

    back(){
        this.pos--;
        if(this.pos < 0){
            this.pos = this.achList.length-1;
        }
        this.swapImage();
    }

    swapImage(){
        this.achOver.setTexture(this.curImage);
        this.achOver.setVisible(true);
        this.achOver.setAlpha(0.5);
        this.fadeTimer[0] = this.fadeTimer[1];

        if(this.achList[this.pos][2] != true){
            this.achImage.setTexture("locked_achievement");
            this.curImage = "locked_achievement";
            this.desc.setText(this.achList[this.pos][3]);
        } else {
            this.achImage.setTexture(this.achList[this.pos][1]);
            this.curImage = this.achList[this.pos][1];
            this.desc.setText(this.achList[this.pos][4]);
        }
    }


}