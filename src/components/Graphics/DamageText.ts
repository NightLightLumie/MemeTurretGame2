import { GameScene } from "@/scenes/GameScene";
import { Effect } from "./Effect";
import { BaseScene } from "@/scenes/BaseScene";

export class DamageText extends Effect{
    public scene: BaseScene;
    public timer: number = 0;
    public maxTimer: number = 0;
    public myText: Phaser.GameObjects.Text;
    private txt: string;
    public color1: string;
    public color2: string;
    public fadeTime: number = 500;
    public maxFadeTime: number = 500;
    public deleteFlag = false;
    private isFlashing: boolean = false;
    private flashTimer: number = 50;
    private maxFlashTimer: number = 50;
    private colors: string[];
    private index: number = 0;
    private phase: number = 1;
    private dmod: number;
    private amod: number;
    private negative: number = -1;
    private amp: number = 1;

    constructor(scene:BaseScene, x: number, y: number, txt: string, mode: string, dh: number = 1) {
        super(scene,x,y);
        this.scene = scene;
        let flash = false;
        let color1 = "yellow";
        let color2 = "yellow";
        let valence = 1;
        let amplitude = 0.5;
        let fadeTime = 500;
        let flashTime = 75;
        let size = 40;
        this.negative = valence;
        switch(mode){
            case "crit": {
                size = 60;
                color1 = "fuchsia";
                color2 = "aqua";
                flash = true;
                break;
            } case "onhit": {
                size = 30;
                color1 = "aqua";
                color2 = "white";
                flash = false;
                break;
            } case "explosion": {
                size = 50;
                color1 = "yellow";
                color2 = "white";
                flash = true;
                break;
            } case "repeat": {
                size = 40;
                color1 = "goldenrod";
                color2 = "white";
                this.negative *= -1;
                flash = true;
                break;
            } case "critrepeat": {
                size = 60;
                color1 = "darkmagenta";
                color2 = "navy";
                this.negative *= -1;
                flash = true;
                break;
            } case "onhitrepeat": {
                size = 30;
                color1 = "aqua";
                color2 = "white";
                this.negative *= -1;
                flash = true;
                break;
            } case "stack": {
                size = 60;
                color1 = "dodgerblue";
                color2 = "white";
                flash = true;
                break;
            } case "spell": {
                size = 60;
                color1 = "mediumturquoise";
                color2 = "mediumturquoise";
                flash = false;
                break;
            } case "spellcrit": {
                size = 70;
                color1 = "mediumturquoise";
                color2 = "red";
                flash = true;
                break;
            } case "execute": {
                size = 100;
                color1 = "orangered";
                color2 = "aqua";
                this.negative*= -2.5;
                fadeTime = 1000;
                flash = true;
                break;
            } case "smite": {
                size = 100;
                color1 = "orangered";
                color2 = "goldenrod";
                this.negative *= 2.5;
                fadeTime = 1000;
                flash = true;
                break;
            } case "heal":{
                size = 40;
                color1 = "lime";
                color2 = "lime";
                flash = false;
                break;
            } case "playerdmg": {
                size = 50;
                color1 = "crimson";
                color2 = "tomato";
                flash = true;
                fadeTime = 1000;
                break;
            } case "money": {
                size = 80;
                this.negative *= 2;
                color1 = "yellow";
                color2 = "yellow";
                flash = false;
                amplitude = 0;
                break;
            } case "moneyloss": {
                size = 80;
                this.negative *= 2.5;
                color1 = "red";
                color2 = "white";
                flash = true;
                amplitude = 0;
                break;
            } case "widgetgain": {
                size = 80;
                this.negative *= 2;
                color1 = "aqua";
                color2 = "white";
                flash = true;
                amplitude = 0;
                break;
            } case "widgetloss": {
                size = 80;
                this.negative *= -2.5;
                fadeTime = 1000;
                color1 = "red";
                color2 = "goldenrod";
                flash = true;
                amplitude = 0.25;
                break;
            } case "fire": {
                color1 = "orange";
                color2 = "orange";
                break;
            } default: {
                break;
            }
        }
        this.dmod = 75*Math.random();
        this.amod = 2*Math.random();

        if(dh > 1){
            size += Math.trunc(10*dh);
            valence *= 1.5;
        }

        this.myText = this.scene.addText({
			x: 0,
			y: 0,
			size: size,
			color: this.color1,
			text: txt,
		});
        this.flashTimer = flashTime;
        this.maxFlashTimer = flashTime;
        this.isFlashing = flash;
        this.fadeTime = fadeTime;
        this.maxFadeTime = fadeTime;
        this.phase = Math.random();
        if(this.phase > 0.5) {
            this.phase = -1;
        } else {
            this.phase = 1;
        }

        this.color1 = color1;
        this.color2 = color2;
        this.myText.setColor(color1);
        this.myText.setOrigin(0.5, 0.5);
        this.add(this.myText);
        this.myText.setPosition(0,0);

        this.amp = amplitude;
    }

    update(t: number, d: number) {
        
        this.y -= this.negative*(120*d/1000);
        this.x += this.phase*this.amp*(2+this.amod)*Math.sin(t/(125+this.dmod));
        
        if(this.isFlashing){
            if(this.flashTimer > 0) {
                this.flashTimer -= d;
            }
            if(this.flashTimer <= 0) {
                this.flashTimer = this.maxFlashTimer;
                this.flash();
            }
        }
        if(this.fadeTime > 0) {
            this.fadeTime -= d;
        }
        if(this.fadeTime <= 0){
            this.fadeTime = 0;
            this.deleteFlag = true;
        }
        this.myText.setAlpha(this.fadeTime/this.maxFadeTime);
        
    }

    flash(){
        if(this.index == 0) {
            this.index = 1;
            this.myText.setColor(this.color2);
        } else {
            this.index = 0;
            this.myText.setColor(this.color1);     
        }
    }
}