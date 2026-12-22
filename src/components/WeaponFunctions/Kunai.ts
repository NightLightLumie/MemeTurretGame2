import { GameScene } from "@/scenes/GameScene";
import { SpellProjectile } from "./SpellProjectile";
import { Target } from "../Target";
import { BasicEffect } from "../Graphics/BasicEffect";
import { Weapon } from "./Weapon";
import { Item } from "../GameFunctions/Items/Item";
import { getAngleToward, getDistance, randomSign } from "../TurretMath";

export class Kunai extends SpellProjectile{
    private relx: number = 0;
    private rely: number = 0;
    private rPos: number[] = [0,0];
    private wait: number = 400;
    private travelTime: number = 0.1;
    private tLock: Target;
    private lockon: boolean = true;
    constructor(scene: GameScene, x: number, y: number, name: string, angle: number, owner: Weapon, ref: Item, vscale: number = 1, tlock: Target){
        super(scene,x,y,name,angle,owner,ref,vscale);
        this.tLock = tlock;
        this.rPos = [this.tLock.x, this.tLock.y];
        this.radius = 18;
        let theta = Math.random()*2*Math.PI;
        let rr = this.tLock.radius+this.radius+120;
        this.relx = rr*Math.cos(theta);
        this.rely = rr*Math.sin(theta);
        this.x = this.tLock.x + this.relx;
        this.y = this.tLock.y + this.rely;

        this.vangle = (theta+Math.PI);
        this.setAngle((theta+Math.PI)*(180/Math.PI));
        this.v[0] = (rr/this.travelTime)*Math.cos(this.vangle);
        this.v[1] = (rr/this.travelTime)*Math.sin(this.vangle);
        this.damage = this.ref.fetchItemData()[0];
        this.pierce = 0;
        this.setAlpha(0.2);

        this.spr.setScale(randomSign(), randomSign());
        this.spin = 0;
        this.effectName = "splash";
        this.boom = false;
    }

    initiateParams(){

    }

    update(t: number, d: number){
        if(this.doAnim){
            this.updateAnim(t,d);
        }
        if(this.wait > 0){
            this.wait -= d;
            this.spr.setX(-10+(Math.random()*20));
            this.spr.setY(-10+(Math.random()*20));
            if(this.wait <= 0){
                this.spr.setPosition(0,0);
                this.scene.playSound("kunailaunch", 1);
                this.setAlpha(1);
            } else {
                this.setAlpha(0.2+(0.8*(1-(this.wait/400))));
            }
        } else {
            this.relx += this.v[0]*(d/1000);
            this.rely += this.v[1]*(d/1000);
        }
        if(this.lockon){
            if((this.tLock != null) && (this.tLock.deleteFlag != true)){
                this.rPos = [this.tLock.x, this.tLock.y];
                this.x = this.rPos[0] + this.relx;
                this.y = this.rPos[1] + this.rely;
            } else {
                this.lockon = false;
                this.v[0] = 3200*Math.cos(this.vangle);
                this.v[1] = 3200*Math.sin(this.vangle);
            }
        } else {
            this.x += this.v[0]*(d/1000);
            this.y += this.v[1]*(d/1000);
        }


        //this.spr.angle += this.spin*(d/1000);
        this.checkBounds();
    }

    hitCheck(t: Target){
        let r = 0;
        if(this.lockon){
            if((this.tLock != null) && (this.tLock.deleteFlag != true)){
                r = getDistance(this,this.tLock);
                if(r < (this.radius+this.tLock.radius)){
                    this.processHit(this.tLock);
                }
            }
        } else {
            r = getDistance(this,t);
            if(r < (this.radius+t.radius)){
                this.processHit(t);
            }
        }
    }

    checkBounds(){
        if(this.lockon){
            return;
        } else if(getDistance(this,this.scene.player) > (this.scene.getCameraDiag()+ 3*this.radius)){
            this.deleteFlag = true;
            if(this.trail != null){
                this.trail.stop();
            }
        }
    }

    processHit(t: Target): void {
        if(!this.deleteFlag){
            if(t.takeTypedDamage({amt: this.damage,type: this.damageType, tags: this.tags}, [20,20])){
                //add code for spawning daggers
                this.deleteFlag = true;
                this.lockon = false;
                if(this.trail != null){
                    this.trail.stop();
                }
                let aa = getAngleToward(t,this);
                this.scene.playSound("stab", 0.5);
                this.scene.addHitEffect(new BasicEffect(this.scene,"splash",t.x+(t.radius*Math.cos(aa)),t.y+(t.radius*Math.sin(aa)),4,100,false,0,aa+Math.PI,[1.75+Math.random()*2.5,randomSign()*(1.25+Math.random()*1.25)]));
                if(this.gunBonus > 0){
                    t.takeTypedDamage({amt: this.gunBonus, type: "gun", tags: ["gun", "projectile", "onhit"]}, [20,20]);
                }
            }
        }
    }
}