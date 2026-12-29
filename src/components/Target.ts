import { DamageInstance, GameScene } from "@/scenes/GameScene";
import { DmgStack, HitEffectInfo, HitLog } from "./WeaponFunctions/WeaponDataTypes";
import { BasicEffect } from "./Graphics/BasicEffect";
import { DamageText } from "./Graphics/DamageText";
import { ScalingEffect } from "./Graphics/ScalingEffect";
import { DotTracker } from "./WeaponFunctions/DotTracker";
import { randomSign, smartRound } from "./TurretMath";
import { DotParams } from "./WeaponFunctions/WeaponDataTypes";
import { DotInstance } from "./WeaponFunctions/DotHandler";

export interface DamageBatch {
    key: string;
    amt: number;
    interval: number[];
    type: string;
    tags: string[];
    deleteFlag: boolean;
    params: string[];
    sprite: HitEffectInfo;
}

export interface ArmorType {

}

export class Target extends Phaser.GameObjects.Container{
    public scene: GameScene;
    public radius: number = 100;
    public deleteFlag: boolean;
    public hitStun: number = 0;
    public stackLog: Map<number,DmgStack>;
    public bLog: Map<number,HitLog>;
    public mychunk: [number,number] = [0,0];
    public unstack: number[] = [0,0];
    public overlap: boolean = false;
    public colrad: number = 75;
    public ghosting: boolean = false;
    public smited: boolean = false;
    public weight: number = 1;
    protected seeking: boolean = false;
    protected tpr: number[] = [];
    protected dots: DotInstance[];
    protected unstackFactor: number = 500;
    public hp: number = 500;
    public maxHP: number = 500;
    public difficulty: number = 0;
    public tID: number = 0;
    public invuln: boolean = false;
    protected tdisp: Phaser.GameObjects.Container;
    protected armor: number[] = [0,0];
    protected value: number = 20;
    protected money: number = 20;
    public damageScale: number = 1;
    public appliedExecute: number = 0;
    public debuffScale: number = 1;
    public debuff: number = 1;
    public buff: number = 1;
    public killTracked: boolean = false;
    public isBoss: boolean = false;
    public isElite: boolean = false;
    public batchedDamage: DamageBatch[] = [];
    public totalBatchedDamage: number = 0;
    public myTags: string[] = ["enemy"];
    //public pID: number = 0;


    constructor(scene:GameScene,x:number,y:number){
        super(scene,x,y);
        this.deleteFlag = false;
        this.scene = scene;
        this.bLog = new Map(); //log for pierce shots
        this.stackLog = new Map(); //logs of stacks for procs
        this.batchedDamage = [];
        this.totalBatchedDamage = 0;
        this.dots = [];
    }

    setStackDisplay(){
        this.tdisp = new Phaser.GameObjects.Container(this.scene,0,0);
        this.add(this.tdisp);
        this.tdisp.setDepth(10);
    }

    setDebuffDisplay(){

    }

    setDifficulty(n: number = -1){
        if(n != -1){
            this.difficulty = n;
        } else {
            this.difficulty = this.scene.difficulty;
        }
        this.hp = Math.trunc((1+(0.25*this.difficulty))*this.hp);
        this.maxHP = this.hp;
    }
    
    processBatchedDamage(t: number, d: number){
        if(this.batchedDamage.length <= 0){
            return;
        }
        for(let h = (this.batchedDamage.length-1); h >= 0; h--){
            if(this.batchedDamage[h].interval[0] < this.batchedDamage[h].interval[1]){
                this.batchedDamage[h].interval[0] += d;
                if(this.batchedDamage[h].interval[0] >= this.batchedDamage[h].interval[1]){
                    if(this.totalBatchedDamage > (this.hp-(((this.scene.player.execute*this.damageScale+this.appliedExecute)*this.maxHP)))){
                        this.forceBatchedDamage();
                        return;
                    } else {
                        if(this.takeTypedDamage({amt: this.batchedDamage[h].amt, type: this.batchedDamage[h].type, tags: this.batchedDamage[h].tags}, [20,20], [0,0], 1)){
                            let sp = this.batchedDamage[h].sprite
                            if(sp.spr != "default"){
                                this.scene.addHitEffect(new BasicEffect(this.scene,sp.spr,this.x,this.y,sp.maxFrames,sp.flen,false,0,Math.random()*360,[1,1]));
                            }
                            if(sp.sound != "default"){
                                this.scene.sound.play(sp.sound, {volume: 0.25});
                            }
                            this.totalBatchedDamage -= this.batchedDamage[h].amt;
                            if(this.totalBatchedDamage <= 0) {
                                this.totalBatchedDamage = 0;
                            }
                            this.batchedDamage[h].amt = 0;
                            this.batchedDamage[h].deleteFlag = true;
                        }
                        this.batchedDamage[h].interval[0] -= this.batchedDamage[h].interval[1];
                        if(this.batchedDamage[h].deleteFlag) {
                            this.batchedDamage.splice(h,1);
                        }
                    }

                }
            }
		}
    }

    forceBatchedDamage(){
        this.batchedDamage.forEach((b) => {
            if(this.takeTypedDamage({amt: b.amt, type: b.type, tags: b.tags}, [20,20])){
                let sp = b.sprite;
                if(sp.spr != "default"){
                    this.scene.addHitEffect(new BasicEffect(this.scene,sp.spr,this.x,this.y,sp.maxFrames,sp.flen,false,0,Math.random()*360,[randomSign(),randomSign()]));
                }
                if(sp.sound != "default"){
                    this.scene.sound.play(sp.sound, {volume: 0.25});
                }
            }
        });
        this.batchedDamage = [];
        this.totalBatchedDamage = 0;
    }

    updateLogs(t:number,d:number){
        this.processBatchedDamage(t,d);

		for(let dt = (this.dots.length-1); dt >= 0; dt--){
			this.dots[dt].update(t, d);
			if(this.dots[dt].deleteFlag) {
				this.dots.splice(dt,1);
			}
		}

        this.bLog.forEach((value: HitLog, key: number) => {
            if(value.cooldown > 0) {
                value.cooldown -= d;
                if(value.cooldown <= 0) {
                    value.cooldown = 0;
                }
                this.bLog.set(key, value);
            }
        });

        this.tpr = [];
        this.updateStacks();

        for(let nr = 0; nr < this.tpr.length; nr++) {
            //console.log("deleted stack: " + this.tpr[nr]);
            this.stackLog.delete(this.tpr[nr]);
        }
        this.tpr = [];
    }

    updateStacks(){
        let tmpr = 0;
        this.stackLog.forEach((value: DmgStack, key: number) => {
            if(value.bop) {
                value.image.setScale(value.drawsize*3);
                value.bop = false;
            } else {
                value.image.setScale(value.drawsize);
            }
            //console.log("hits: " + value.curhits);
            if(value.curhits >= value.maxhits) {
                tmpr = value.curhits-value.maxhits;
                value.image.setAlpha(1);
                this.takeTypedDamage({amt: value.damage*(1+this.scene.player.bonusGunDamage), type: "stack", tags: ["gun", "stack", "truedamage"]},[20,20], value.arpen, value.slay);
                //console.log("boom");
                this.scene.sound.play(value.sound,{volume: 1});
                this.scene.addHitEffect(new BasicEffect(this.scene,"hit_spark",this.x,this.y,3,100,false,0,Math.random()*360, [randomSign(),randomSign()]));
                if(tmpr >= 0){
                    value.curhits = tmpr;
                    value.bop = true;
                    value.drawsize = 0.8;
                } else {
                    this.tpr.push(key);
                    value.image.destroy();
                }
            } else {
                value.image.setAlpha(0.5+(0.5*(value.curhits/value.maxhits)));
                value.image.setTint(Phaser.Display.Color.GetColor(255*(value.curhits/value.maxhits),255*(value.curhits/value.maxhits),255));
            }
        });
    }

    getSlayFactor(s: number){
        if(this.isBoss || this.isElite){
            return s;
        } else {
            return 1;
        }
    }

    refactor(){
        let r = Math.sqrt(Math.pow(this.unstack[0],2)+Math.pow(this.unstack[1],2));
        if(this.unstack[0] != 0) {
            this.unstack[0] = Math.cos(r);
        }
        if(this.unstack[1] != 0) {
            this.unstack[1] = Math.sin(r);
        }
    }

    playerCollide(): boolean{
        let r  = this.playerDist();
        let ct = 0;
        if(r < (this.radius+this.scene.player.radius)){
            ct = Math.atan2(this.y-this.scene.player.y,this.x-this.scene.player.x);
            this.x = this.scene.player.x+((this.scene.player.radius+this.radius)*Math.cos(ct));
            this.y = this.scene.player.y+((this.scene.player.radius+this.radius)*Math.sin(ct));
            return true;   
        } else {
            return false;
        }

    }

    /*

    takeDamage(n: number): boolean{
        if(this.invuln || (this.hp<=0)){
            return false;
        }
        this.hp -= n;
        if(this.hp <= 0) {
            this.die();
        } else {
            if(this.hp < (this.scene.player.execute*this.maxHP)){
                this.die();
                this.scene.addHitEffect(new DamageText(this.scene,this.x,this.y,""+(Math.round(this.hp))+"!", "execute"));
                this.scene.sound.play("execute", {volume:0.5});
                this.scene.addHitEffect(new ScalingEffect(this.scene, this.x, this.y, "vibrator", 250, Math.random()*360,0,[0.01,2],[1,0]));
                this.hp = 0;
            }
        }
        return true;
    }

    */

    checkPlayerActions(dmg: DamageInstance){
        if(this.scene.player.sticky > 0){
            if(dmg.tags.includes("spell") && (dmg.tags.includes("projectile") || dmg.tags.includes("applysticky"))){
                this.scene.player.addSticky(this);
            }
        }

        if(dmg.tags.includes("gun")){
            if(this.scene.player.canResonate[1]){
                this.scene.player.resonate("gun");
            }

            if((this.scene.player.inhibitor > 0) && (this.debuff == 1)){
                this.debuff = 1-this.scene.player.inhibitor;
            }

            if(this.hp > 0){
                if(this.scene.player.smite > 0){
                    if(!this.smited){

                        this.scene.addHitEffect(new BasicEffect(this.scene,"bad_fire",this.x,this.y-128,6,75,false,0,0,[randomSign(),1]));
                        this.takeTypedDamage({amt: this.maxHP*this.scene.player.smite, type: "smite", tags: ["smite", "truedamage"]}, [40,40]);
                        this.scene.sound.play("bigfire", {volume:0.75});
                        this.smited = true;
                    }
                }
            }
        }

        if(dmg.tags.includes("spell")){
            if(this.scene.player.canResonate[0]){
                this.scene.player.resonate("spell");
            }
        }

    }

    takeTypedDamage(dmg: DamageInstance, offset: number[] = [0,0], penetration: number[] = [0,0], slay: number = 1, dh: number = 1): boolean{
        if(this.invuln || (this.hp <= 0) || this.deleteFlag){
            return false;
        }
        let fdmg = dmg.amt;
        if(this.myTags.includes("ufo") && dmg.tags.includes("flak")){
            fdmg *= 3;
        }
        if((!dmg.tags.includes("truedamage")) && (!dmg.tags.includes("smite"))){
            fdmg = this.adjustDamageAmt(fdmg, penetration, slay);
        }
        if(fdmg <= 0){
            return true;
        }
        this.hp -= fdmg;
        this.checkPlayerActions(dmg);

        let nx = "";
        if((dmg.type == "crit") || (dmg.type == "critrepeat") || (dmg.type=="spellcrit") || (dmg.type == "smite")){
            nx = "!";
        }
        this.scene.addHitText(new DamageText(this.scene,(this.x-offset[0])+(2*Math.random()*offset[0]),(this.y-offset[1])+(2*Math.random()*offset[1]),""+smartRound(fdmg)+nx, dmg.type, dh));
        if(dmg.tags.includes("bullet") || dmg.tags.includes("rocket")){
            this.hitStun = 20;
        }
        if(this.hp <= 0) {
            this.die();
        } else {
            if(this.hp < (((this.scene.player.execute*this.damageScale+this.appliedExecute)*this.maxHP))){
                this.die();
                this.scene.addHitText(new DamageText(this.scene,(this.x-40)+(2*Math.random()*40),(this.y-40)+(2*Math.random()*40),""+(smartRound(this.hp))+"!", "execute"));
                this.scene.sound.play("execute", {volume:0.5});
                this.scene.addHitEffect(new ScalingEffect(this.scene, this.x, this.y, "vibrator", 250, Math.random()*360,0,[0.01,2],[1,0]));
                this.hp = 0;
                this.scene.score += 10;

            }
        }
        if(!(dmg.tags.includes("batch"))){
            if(this.totalBatchedDamage > (this.hp-(((this.scene.player.execute*this.damageScale+this.appliedExecute)*this.maxHP)))){
                this.forceBatchedDamage();
            }
        }

        return true;
    }

    takeBatchedDamage(nkey: string, namt: number, dtype: string, mytags: string[], sp: HitEffectInfo, params: string[] = [], arpen: number[] = [0,0], slay: number = 1){
        let included = false;
        mytags.push("batch");
        this.batchedDamage.forEach((dt) => {
            if(dt.key == nkey){
                dt.amt += this.adjustDamageAmt(namt,arpen,slay, false);
                included = true;
                console.log("found batch");
            }
        });
        if(!included){
            this.batchedDamage.push({
                key: nkey,
                amt: this.adjustDamageAmt(namt,arpen,slay, false),
                interval: [0,250],
                type: dtype,
                tags: mytags,
                sprite: sp,
                deleteFlag: false,
                params: [],
            });
        }
        this.totalBatchedDamage += namt;
        
    }

    adjustDamageAmt(n: number, pen: number[], slay: number = 1, cap: boolean = true): number{
        if(n <= 0){
            return 0;
        }
        if(this.isBoss || this.isElite){
            n *= slay;
        }
        if((this.armor[0] == 0) && (this.armor[1] == 0)){
            return n;
        }
        let flat = this.armor[0];
        let per = this.armor[1];
        flat -= pen[0];
        if(flat < 0){
            flat = 0;
        }
        if(per > 0){
            per -= pen[0];
            if(per <= 0){
                per = 0;
            }
        }
        flat *= (1-pen[1]);
        let adj = 1;

        if(per > 0){
            per *= (1-pen[1]);
            adj = (100/(100+per));
        } else if (per < 0){
            per *= (1+pen[1]);
            adj = 1/(100/(100+Math.abs(per)));
        } else {
            adj = 1;
        }
        let final = (n-flat)*adj;
        if(cap){
            if(final < 0.1){
                final = 0.1;
            }
        } else if(final <= 0){
            final = 0;
        }

        return final;
    }



    updateUnstacking(t:number,d:number): boolean {
        this.x += (this.unstack[0]*this.unstackFactor*d/1000);
        this.y += (this.unstack[1]*this.unstackFactor*d/1000);
        if((this.unstack[0] != 0) || (this.unstack[1] != 0)){
            this.unstack = [0,0];
            return true;
        } else {
            return false;
        }

    }

    playerDist(): number{
        return Math.sqrt(Math.pow(this.scene.player.x-this.x,2)+Math.pow(this.scene.player.y-this.y,2));
    }

    distanceTo(x: number, y: number): number{
        return Math.sqrt(Math.pow(x-this.x,2)+Math.pow(y-this.y,2));
    }

    playerAngle(): number {
        return Math.atan2(this.scene.player.y-this.y,this.scene.player.x-this.x);
    }

    angleToPlayer(x: number, y: number): number {
        return Math.atan2(this.scene.player.y-y,this.scene.player.x-x);
    }

    update(t:number,d:number){
        if(this.deleteFlag != true){
            if(this.hp < (this.scene.player.execute*this.maxHP)){
                this.die();
                this.scene.addHitEffect(new DamageText(this.scene,this.x,this.y,""+(smartRound(this.hp))+"!", "execute"));
                this.scene.sound.play("execute", {volume:0.5});
                this.scene.addHitEffect(new ScalingEffect(this.scene, this.x, this.y, "vibrator", 250, Math.random()*360,0,[0.01,2],[1,0]));
                this.hp = 0;
            }
        }

        if(this.debuff < 1){
            this.debuff = 1-this.scene.player.inhibitor;
        }
    }

    addStack(pd: number, ap: DmgStack){
        this.tdisp.add(ap.image);
        this.stackLog.set(pd,ap);
    }

    addDot(n: DotParams): boolean[]{
        if(this.deleteFlag || this.invuln){
            return [false, false];
        }
        let found = false;
        this.dots.forEach((dt) => {
            if(dt.key == n.key){
                dt.increment(n);
                found = true;
            }
        });
        if(!found){
            this.dots.push(new DotInstance(this, n));
            return [true,false];
        } else {
            return [true, true];
        }

    }

    logBullet(bulletID: number, pcd: number, wid: number){
        this.bLog.set(bulletID,{cooldown: pcd, weaponID: wid});
    }

    takePierceDamage(d: DamageInstance, p: number, wID: number, arpen: number[] = [0,0], slay: number = 1, dh: number = 1): boolean{
        if((this.hp <= 0) || (this.deleteFlag == true)){
            return false;
        }
        if(this.bLog.has(p)){
            let tr = this.bLog.get(p);
            if(tr != null) {
                if((tr.cooldown > 0) || (tr.cooldown <= -999)){
                    return false;
                } else {
                    let mm = this.scene.handler.getParams(wID);
                    this.takeTypedDamage(d,[20,20], arpen, slay, dh);
                    tr.cooldown = mm.pcd;
                    this.bLog.set(p, tr);
                }
            }
        } else {
            let mx = this.scene.handler.getParams(wID);
            this.takeTypedDamage(d,[20,20], arpen, slay, dh);
            this.bLog.set(p,{cooldown: mx.pcd, weaponID: wID});
        }
        return true;
    }

    hasStack(n: number): boolean{
        if(this.stackLog.has(n)){
            if(this.stackLog.get(n) != null) {
                //console.log("CHECK SUCCESS");
                return true;
            } else {
                //console.log("NULL STACK");
                return false;
            }
        } else {
            //console.log("NO STACK PRESENT: "+ n);
            //console.log(this.stackLog);
            return false;
        }
    }

    checkSeek(n: number, limit: number){
        if(n < limit){
            this.seeking = true;
        }
    }

    die(){
        if(!this.deleteFlag){
            this.scene.sound.play("dead",{volume:0.25});
        }
        this.deleteFlag = true;
        //this.processOnKill();
    }

    delete(){
        this.deleteFlag = true;
    }

    processOnKill(){
        if(this.scene.player.leech[1] > 0){
            if((this.scene.player.leech[2]*this.maxHP) > this.scene.player.leech[0]){
                this.scene.player.leech[0] = (this.scene.player.leech[2]*this.maxHP);
            }
        }
        this.scene.score += this.money*this.scene.expScale;
        this.scene.player.addScore(this.value*this.scene.expScale);
        this.scene.logKill(this.myTags);
    }

    unSeek(){
        this.seeking = false;
    }

    checkBulletLog(n: number): boolean{
        if(this.bLog.has(n)){
            let r = this.bLog.get(n);
            if(r != null){
                if(r.cooldown == 0){
                    //console.log("CD IS ZERO");
                    return true; //prev hit and cd IS 0
                } else {
                    //console.log("CD TOO LONG: " + r.cooldown);
                    return false; //prev hit and cd is not 0
                }
            } else {
                //console.log("NULL VALUE");
                return true;
            }
        } else {
            //console.log("NOT HIT");
            return true; //not prev hit
        }

    }
}