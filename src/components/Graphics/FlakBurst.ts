import { GameScene } from "@/scenes/GameScene";
import { Effect } from "./Effect";
import { Item } from "../GameFunctions/Items/Item";
import { BasicEffect } from "./BasicEffect";
import { DamageInstance } from "@/scenes/GameScene";
import { randomSign } from "../TurretMath";
import { LingerProjectile } from "../WeaponFunctions/LingerProjectile";

export class FlakBurst extends Effect {
    public scene: GameScene;
    private dmg: number;
    private gdmg: number;
    private ref: Item;
    private cd: number[];
    private initamt: number;
    private amt: number;
    private rad: number = 180;
    private flakwidth: number = 180;

    constructor(scene: GameScene, x: number, y: number, ref: Item, amt: number = 2){
        super(scene,x,y);
        this.scene = scene;
        this.ref = ref;
        this.cd = [0,0];
        this.initamt = amt;
        this.amt = amt;
        this.init();
    }

    init(){
        this.dmg = this.ref.fetchItemData()[0];
        this.gdmg = this.ref.fetchItemData()[1];
        this.cd[1] = 600/this.amt;
        if(this.cd[1] > 200){
            this.cd[1] = 200;
        }
        this.cd[0] = this.cd[1];
        let sc = 2*this.flakwidth/128;
        this.scene.sound.play("flakthump", {volume:3.5-(0.15*this.initamt)});
        this.scene.addHitEffect(new BasicEffect(this.scene,"hit_purple",this.x, this.y, 3, 100, false, 0, Math.random()*360, [sc,sc]));
        this.scene.addPlayerProjectile(new LingerProjectile(this.scene,this.x,this.y, 200, this.flakwidth, this.dmg, "spell", ["spell", "projectile", "aoe", "flak"], this.gdmg));
        
    }

    update(t: number, d: number){
        if(this.cd[0] > 0){
            this.cd[0] -= d;
            if(this.cd[0] <= 0){
                if(this.amt > 0){
                    this.shoot();
                    this.cd[0] = this.cd[1];
                } else {
                    this.deleteFlag = true;
                }
            }
        }
    }

    shoot(){
        this.amt -= 1;
        let rr = Math.random()*(this.rad*(1+(0.1*(this.initamt-this.amt))));
        let th = Math.random()*2*Math.PI;
        let xx = this.scene.player.trackedCursor[0]+(rr*Math.cos(th));
        let yy = this.scene.player.trackedCursor[1]+(rr*Math.sin(th));
        let flipx = randomSign();
        let flipy = randomSign();
        let sc = (2*this.flakwidth)/256;
        this.scene.sound.play("flakthump", {volume:3-(0.15*this.initamt)});
        this.scene.addHitEffect(new BasicEffect(this.scene,"flak_expl",xx, yy, 8, 50, false, 0, Math.random()*360, [flipx*sc,flipy*sc]));
        this.scene.addPlayerProjectile(new LingerProjectile(this.scene,xx,yy, 300, this.flakwidth, this.dmg, "gun", ["gun", "aoe", "flak"], 0));
        if(this.amt <= 0){
            this.deleteFlag = true;
        }
    }
}