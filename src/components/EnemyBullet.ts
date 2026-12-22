import { GameScene } from "@/scenes/GameScene";
import { Player } from "./Player";
import { BasicEffect } from "./Graphics/BasicEffect";
import { getDistance, randomSign } from "./TurretMath";

export class EnemyBullet extends Phaser.GameObjects.Container{
    private spr: Phaser.GameObjects.Sprite;
    public scene: GameScene;
    private key: string = "";
    private diff: number = 0;
    public damage: number = 10;
    public v: number[] = [0,0];
    public radius: number = 10;
    private hitAnim: string = "hit_spark";
    private hitAnimFrames: number = 3;
    public deleteFlag: boolean = false; 
    public vangle: number = 0;
    private mod: number = 1;
    private sprInfo: {
        amtFrames: number;
        curFrame: number;
        timer: number[];
        loop: boolean;
    }
    constructor(scene: GameScene, x: number, y: number, name: string, difficulty: number, angle: number, mod: number = 1){
        super(scene,x,y);
        this.scene = scene;
        this.spr = this.scene.add.sprite(0,0,name);
        this.add(this.spr);
        this.key = name;
        this.diff = difficulty;
        this.v = [Math.cos(angle),Math.sin(angle)];
        this.vangle = angle;
        //console.log("BULLET ANGLE: " + this.angle);
        this.setAngle(this.vangle*(180/Math.PI));
        this.mod = mod;
        this.sprInfo = {
            amtFrames: 1,
            curFrame: 0,
            timer: [0,1000],
            loop: true,
        }
        this.initiateParams();
    }

    initiateParams(){
        switch(this.key){
            case "ufobullet": {
                this.damage = 50 * Math.trunc(1+(0.05*this.diff)) * this.mod;
                this.hitAnim = "hit_purple";
                this.spr.setScale(2,2);
                this.v[0] *= 1000;
                this.v[1] *= 1000;
                this.radius = 16;
                break;
            } case "uforocket": {
                this.damage = 250 * Math.trunc(1+(0.05*this.diff)) * this.mod;
                this.hitAnim = "meme_exp";
                this.hitAnimFrames = 18;
                this.spr.setScale(2,2);
                this.v[0] *= 1600;
                this.v[1] *= 1600;
                this.radius = 24;
                this.sprInfo = {
                    amtFrames: 2,
                    curFrame: 0,
                    timer: [0,150],
                    loop: true,
                }
                break;
            } default: {
                break;
            }
        }
    }

    update(t: number, d: number){
        this.x += this.v[0]*(d/1000);
        this.y += this.v[1]*(d/1000);
        this.adjustSprite(t,d);
        this.checkBounds();
    }

    adjustSprite(t: number, d: number){
        if(this.sprInfo.amtFrames > 1){
            if(this.sprInfo.timer[0] > 0){
                this.sprInfo.timer[0] -= d;
                if(this.sprInfo.timer[0] <= 0){
                    this.sprInfo.curFrame++;
                    this.sprInfo.timer[0] = 0;
                    if(this.sprInfo.curFrame >= this.sprInfo.amtFrames){
                        if(this.sprInfo.loop){
                            this.sprInfo.curFrame = 0;
                            this.sprInfo.timer[0] = this.sprInfo.timer[1];
                        } else {
                            this.spr.setVisible(false);
                        }
                    }

                }
            }
        }
    }

    checkBounds(){
        if(getDistance(this,this.scene.player) > (this.scene.getCameraDiag()+ 3*this.radius)){
            this.deleteFlag = true;
        }
    }

    hitCheck(){
        if(this.deleteFlag){
            return;
        }
        let r = getDistance(this,this.scene.player);
        if(r < (this.radius+(this.scene.player.hitsize*(1-this.scene.player.shrink)))){
            if(Math.random() > this.scene.player.dodge){
                this.scene.playSound("turret_hit", 0.5);
                this.spawnHitAnim();
                this.scene.player.takeHit(this.damage);

            } else {
                this.scene.playSound("negate", 0.5);
                this.scene.addPlayerEffect(new BasicEffect(this.scene,"blue_sparkle",this.x,this.y,15,50,false,0,0,[randomSign(),randomSign()]));
            }
            this.deleteFlag = true;

        }
    }

    spawnHitAnim(){
        switch(this.key){
            case "ufobullet": {
                this.scene.addPlayerEffect(new BasicEffect(this.scene,this.hitAnim,this.x,this.y,this.hitAnimFrames,150,false,0,Math.random()*360,[randomSign(),randomSign()]));
                break;
            } case "uforocket": {
                this.scene.sound.play("meme_explosion", {volume: 0.75});
                this.scene.addPlayerEffect(new BasicEffect(this.scene,this.hitAnim,this.x,this.y,this.hitAnimFrames,20,false,0,Math.random()*360,[randomSign()*1.5,randomSign()*1.5]));
                break;
            } default: {
                break;
            }
        }
    }
}