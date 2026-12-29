import { DamageInstance } from "@/scenes/GameScene";
import { Target } from "../Target";
import { DotParams } from "./WeaponDataTypes";
import { BasicEffect } from "../Graphics/BasicEffect";
import { randomSign } from "../TurretMath";

export class DotInstance {
    public key: string = "default";
    public gID: number;
    public tags: string[];
    private wID: number;
    private ticks: number = 0;
    private maxTicks: number = 25;
    private tickTime: number = 250;
    private timer: number = 250;
    private maxDmg: number = 100;
    private inc: number = 10;
    private tickInc: number = 1;
    private dmgInc: number = 0;
    private curTickDmg: number = 0;
    private curDmg: number = 0;
    private owner: Target;
    public deleteFlag: boolean = false;

    private pen: [number, number] = [0,0]
    private slay: number = 0;
    private sfile: string;

    constructor(owner: Target, parameters: DotParams){
        this.owner = owner;
        this.timer = 10;

        this.key = parameters.key;
        this.ticks = parameters.initTicks;
        this.maxTicks = parameters.maxTicks;
        this.tickTime = parameters.tickTime;
        this.tickInc = parameters.tickInc;

        this.curDmg = parameters.initDamage;
        this.maxDmg = parameters.maxDamage;
        this.dmgInc = parameters.damageInc;

        this.tags = parameters.tags;

        this.curTickDmg = this.curDmg/this.ticks;

        this.pen = parameters.pen;
        this.slay = parameters.slay;
        this.sfile = parameters.sound;
    }

    increment(dt: DotParams){
        if(this.maxDmg != dt.maxDamage){
            this.maxDmg = dt.maxDamage;
        }
        if(this.maxTicks != dt.maxTicks){
            this.maxDmg = dt.maxTicks;
        }
        this.curDmg += this.dmgInc;
        this.ticks += this.tickInc;
        if(this.maxTicks > 0){
            if(this.ticks > this.maxTicks){
                this.ticks = this.maxTicks;
            }
        }
        if(this.maxDmg > 0){
            if(this.curDmg > this.maxDmg){
                this.curDmg = this.maxDmg;
            }
        }
        this.curTickDmg = this.curDmg/this.ticks;
    }

    update(t: number, d: number){
        if(this.timer > 0){
            this.timer -= d;
            if(this.timer <= 0){
                this.timer += this.tickTime;
                if((this.ticks > 0) && (this.curDmg > 0)){
                    this.dealDamage();
                    this.readjustDamage();
                } else {
                    this.deleteFlag = true;
                }

                if(this.timer <= 0){
                    this.timer = 1;
                }
            }
        }
    }

    readjustDamage(){
        this.ticks -= 1;
        if(this.ticks <= 0){
            this.deleteFlag = true;
            this.curTickDmg = 0;
            this.curDmg = 0;
        } else {
            this.curDmg -= this.curTickDmg;
            this.curTickDmg = this.curDmg/this.ticks;
        }

    }

    dealDamage(){
        if(this.owner != null){
            let dmg: DamageInstance = {
                amt: this.curTickDmg,
                type: this.tags[0],
                tags: structuredClone(this.tags),
            };
            let rscale = randomSign()*(0.4+(Math.random()*0.5));
            let adj = (this.owner.radius/100);
            if(adj < 0.75){
                adj = 0.75;
            }
            rscale *= adj;
            if(this.owner.takeTypedDamage(dmg, [20,20], this.pen, this.slay)){
                this.owner.scene.addHitEffect(new BasicEffect(this.owner.scene,"spellhitorange",this.owner.x-(0.25*this.owner.radius)+(Math.random()*(0.25*this.owner.radius)),
                    this.owner.y-(0.25*this.owner.radius)+(Math.random()*(0.25*this.owner.radius)),3,100,false,0,Math.random()*360,[randomSign()*rscale,randomSign()*rscale]));
                this.owner.scene.playSound(this.sfile, 0.4);
            }
        }
    }


}