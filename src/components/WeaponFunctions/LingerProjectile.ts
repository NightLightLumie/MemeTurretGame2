import { GameScene } from "@/scenes/GameScene";
import { PlayerObject } from "../PlayerObject";
import { Target } from "../Target";
import { getDistance } from "../TurretMath";

export class LingerProjectile extends PlayerObject {
    public scene: GameScene;
    public stored: number[];
    public dmg: number = 1;
    public gdmg: number = 0;
    public duration: number = 1000;
    public dmgtype: string = "default";
    public tags: string[] = ["default"];
    public hitEffect: string = "default";
    public radius: number = 10;
    constructor(scene: GameScene, x: number, y: number, duration: number, radius: number, dmg: number, dtype: string, tags: string[], gdmg: number = 0, hiteffect = "default"){
        super(scene,x,y);
        this.scene = scene;
        this.stored = [];
        this.dmg = dmg;
        this.dmgtype = dtype;
        this.tags = tags;
        this.gdmg = gdmg;
        this.radius = radius;
        this.duration = duration;
        this.hitEffect = hiteffect;
    }

    update(t: number, d: number){
        if(this.duration > 0){
            this.duration -= d;
            if(this.duration <= 0){
                this.deleteFlag = true;
            }
        }
    }

    hitCheck(t: Target){
        let r = getDistance(this,t);
        if(r < (this.radius+t.radius)){
            this.processHit(t);
        }
    }

    processHit(t: Target){
        if(this.deleteFlag || t.deleteFlag){
            return;
        } else if(this.stored.includes(t.tID)){
            return;
        } else {
            if(t.takeTypedDamage({amt: this.dmg, type: this.dmgtype, tags: this.tags}, [20,20])){
                this.stored.push(t.tID);
                if(this.dmgtype == "spell"){
                    if(this.gdmg > 0){
                        t.takeTypedDamage({amt: this.gdmg, type: "gun", tags: ["gun", "aoe", "onhit"]}, [20,20]);
                    }
                }
            }
        }
    }
}