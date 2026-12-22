import { GameScene } from "@/scenes/GameScene";
import { SpellProjectile } from "./SpellProjectile";
import { Target } from "../Target";
import { BasicEffect } from "../Graphics/BasicEffect";
import { Weapon } from "./Weapon";
import { Item } from "../GameFunctions/Items/Item";
import { Kunai } from "./Kunai";
import { randomSign, getDistance } from "../TurretMath";

export class Shuriken extends SpellProjectile{
    private rangle: number = 0;
    private vrad: number = 0;
    private spos: number[] = [0,0];
    constructor(scene: GameScene, x: number, y: number, name: string, angle: number, owner: Weapon, ref: Item, vscale: number = 1){
        super(scene,x,y,name,angle,owner,ref,vscale);
        this.rangle = Math.random()*2*Math.PI;
        this.spos = [this.x,this.y];
 
        this.v[0] = 600+Math.random()*400;
        this.v[1] = 0.5*randomSign()*((3*Math.PI/2)+(Math.random()*Math.PI/2));
        this.damage = this.ref.fetchItemData()[0];
        this.radius = 128;
        this.pierce = 2;
        this.spr.setScale(randomSign()*2, randomSign()*2);
        this.spr.setAngle(Math.random()*360);
        this.spin = randomSign()*(720+Math.random()*720);
        this.hitScale = [0.75,0.75];
        this.effectName = "spellhitshadow";
        this.boom = false; 
    }

    initiateParams(){

    }

    update(t: number, d: number){
        if(this.doAnim){
            this.updateAnim(t,d);
        }
        //v[0] = radial velocity, 
        //v[1] = angular velocity,
        this.vrad += this.v[0]*(d/1000);
        this.rangle += this.v[1]*(d/1000);
        this.x = this.scene.player.x+(this.vrad*Math.cos(this.rangle));
        this.y = this.scene.player.y+(this.vrad*Math.sin(this.rangle));
        this.spr.angle += this.spin*(d/1000);
        this.checkBounds();
    }

    checkBounds(){
        if(getDistance(this,this.scene.player) > (1.5*this.scene.getCameraDiag()+3*this.radius)){
            this.deleteFlag = true;
            if(this.trail != null){
                this.trail.stop();
            }
        }
    }

    processHit(t: Target): void {
        if(!this.deleteFlag){
            if(this.stored.includes(t.tID)){
                return;
            } else if(t.takeTypedDamage({amt: this.damage,type: this.damageType, tags: this.tags}, [20,20])){
                //add code for spawning daggers
                this.scene.addPlayerProjectile(new Kunai(this.scene,0,0,"kunai",0,this.owner,this.ref,0,t));
                this.scene.addPlayerProjectile(new Kunai(this.scene,0,0,"kunai",0,this.owner,this.ref,0,t));
                this.scene.addPlayerProjectile(new Kunai(this.scene,0,0,"kunai",0,this.owner,this.ref,0,t));
                if(this.pierce == 0){
                    this.deleteFlag = true;
                    if(this.trail != null){
                        this.trail.stop();
                    }
                } else {
                    if(this.pierce > 0){
                        this.pierce--;
                    }
                    this.stored.push(t.tID);
                }
                this.scene.playSound("sharp", 0.5);
                this.scene.addHitEffect(new BasicEffect(this.scene,this.effectName,t.x,t.y,3,100,false,0,Math.random()*360,this.hitScale));
                if(this.gunBonus > 0){
                    t.takeTypedDamage({amt: this.gunBonus, type: "gun", tags: ["gun", "projectile", "onhit"]}, [20,20]);
                }
            }

        }

    }
}
