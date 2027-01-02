import { GameScene } from "@/scenes/GameScene";
import { Missile } from "./Missile";
import { Weapon } from "./Weapon";
import { Target } from "../Target";
import { BasicEffect } from "../Graphics/BasicEffect";
import { randomSign } from "../TurretMath";
import { BlendModes } from "phaser";

export class Rocket extends Missile {
    public scene: GameScene;
    private owner: Weapon;
    private eScale: number = 1;
    public sfile: string = "";
    public blast: number = 0;
    private multiplier: number = 1;
    private cluster: boolean = false;
    private tdist: number = 140;
    private offset: Phaser.Math.Vector2;
    private onhit: number = 0;
    private dh: number = 1;
    private bonusdmg: number = 1;
    constructor(scene: GameScene, x: number, y: number, name: string, angle: number, owner: Weapon, vscale: number = 1, bonusdmg: number = 1){
        super(scene,x,y,name,angle, vscale);
        this.scene = scene;
        this.owner = owner;
        this.damage = this.owner.damage;
        this.onhit = this.owner.onHit;
        this.bonusdmg = bonusdmg;
        this.offset = new Phaser.Math.Vector2(this.tdist*Math.cos(this.vangle+Math.PI),this.tdist*Math.sin(this.vangle+Math.PI));
        //console.log("offset: " + this.offset.x + " " + this.offset.y);
        this.initiateParams();
    }

    initiateParams(){
        this.globalDamageScale = 1+this.scene.player.bonusGunDamage;
        let mlt = 1;
        mlt *= this.globalDamageScale;
        mlt *= this.owner.myBuffs.dmg;
        mlt *= this.bonusdmg;
        this.dh = this.owner.rollDirectHit();
        switch(this.owner.wp.type){
            case 6: {
                this.v[0] *= this.owner.wp.spd;
                this.v[1] *= this.owner.wp.spd;
                this.damage = mlt*this.owner.damage*this.dh;
                this.blast = this.owner.blast;
                this.radius = 18;
                this.eScale = 2*this.owner.blast/256;
                this.sfile = "meme_explosion";
                this.trail = this.scene.add.particles(0,0,"smoke_simple",{
                    frame: 0,
                    x: 0,
                    y: 0,
                    follow: this,
                    followOffset: this.offset,
                    angle: {min: -180, max: 180},
                    color: [0xFFF491, 0xB8B8B8],
                    speed: 120,
                    frequency: 20,
                    alpha: {start: 0.8, end: 0},
                    scale: {start: 0.75, end: 0.5},
                    rotate: {min: -180, max: 180},
                    lifespan: 300,
                    blendMode: BlendModes.ADD
                });
                this.scene.referForDelete(this.trail);
                break;
            } case 16: {
                this.v[0] *= this.owner.wp.spd;
                this.v[1] *= this.owner.wp.spd;
                this.damage = mlt*this.owner.damage*this.dh;
                this.blast = this.owner.blast;
                this.radius = 18;
                this.eScale = 2*this.owner.blast/256;
                this.sfile = "meme_explosion";
                this.cluster = true;
                this.trail = this.scene.add.particles(0,0,"smoke_simple",{
                    frame: 0,
                    x: 0,
                    y: 0,
                    follow: this,
                    followOffset: this.offset,
                    angle: {min: -180, max: 180},
                    color: [0xFFF491, 0xB8B8B8],
                    speed: 120,
                    frequency: 15,
                    alpha: {start: 0.8, end: 0},
                    scale: {start: 0.25, end: 0.75},
                    rotate: {min: -180, max: 180},
                    lifespan: 300,
                    blendMode: BlendModes.ADD
                });
                this.scene.referForDelete(this.trail);
                break;
            } case 21 : {
                this.v[0] *= this.owner.wp.spd;
                this.v[1] *= this.owner.wp.spd;
                this.damage = mlt*this.owner.damage*this.dh;
                this.blast = this.owner.blast;
                this.radius = 18;
                this.eScale = 2*this.owner.blast/256;
                
                if(this.owner.hasPassive("NTR Rage", true)){
                    if(this.bonusdmg > 1){
                        this.spr.setTexture("microrocket_p");
                    } else {
                        this.spr.setTexture("microrocket");
                    }
                    this.radius = 12;
                } else if (this.bonusdmg > 1){
                    this.spr.setTexture("missile_p");
                }
                this.sfile = "explosion_n";
                this.trail = this.scene.add.particles(0,0,"smoke_simple",{
                    frame: 0,
                    x: 0,
                    y: 0,
                    follow: this,
                    followOffset: this.offset,
                    angle: {min: -180, max: 180},
                    color: [0xFFF491, 0xB8B8B8],
                    speed: 120,
                    frequency: 15,
                    alpha: {start: 0.8, end: 0},
                    scale: {start: 0.15, end: 0.5},
                    rotate: {min: -180, max: 180},
                    lifespan: 300,
                    blendMode: BlendModes.ADD
                });
                this.scene.referForDelete(this.trail);
                break;  
            } default: {
                break;
            }
        }
    }

    damageBoost(n: number){
        this.damage *= n;
    }

    updateTrail(){
        this.trail.followOffset.set(this.tdist*Math.cos(this.vangle+Math.PI),this.tdist*Math.sin(this.vangle+Math.PI));
    }

    processHit(t: Target): void {
        if(!this.deleteFlag){
            this.deleteFlag = true;
            let flipx = randomSign();
            let flipy = randomSign();
            if(this.trail != null){
                this.trail.stop();
            }
            this.scene.playSound("meme_explosion",0.5);
            let dmgs = [{amt: this.damage, type: "gun", tags: ["gun", "rocket", "projectile", "aoe"]}];
            if(this.onhit > 0){
                if(this.owner.hasPassive("Big Sight", true)){
                    if(this.dh > 1){
                        this.onhit *= this.owner.pvalue[0];
                    }
                }
                dmgs.push({amt: this.onhit*(1+this.scene.player.bonusGunDamage), type: "onhit", tags: ["gun", "rocket", "projectile", "aoe", "onhit"]})
            }
            this.scene.gunExplosion(dmgs,this.x,this.y,this.blast,this.owner.arpen,this.owner.slay,this.dh);
            this.scene.addHitEffect(new BasicEffect(this.scene,"exp",this.x,this.y,24,25,false,2,Math.random()*360,[flipx*this.eScale,flipy*this.eScale]));
        }
    }
}