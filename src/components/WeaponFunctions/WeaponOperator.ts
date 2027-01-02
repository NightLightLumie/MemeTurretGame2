import { Player } from "../Player"
import { Target } from "../Target";
import { Augment,PassiveAbility } from "../DataTypes";
import { WeaponParams, DotParams } from "./WeaponDataTypes";
import { BonusCommand, Bullet } from "./Bullet";
import { Rocket } from "./Rocket";
import { Weapon } from "./Weapon";
import { Buff, BurstTracker } from "./WeaponDataTypes";
import { BulletSpawner } from "./BulletSpawner";
import { DamageInstance } from "@/scenes/GameScene";
import { BasicEffect } from "../Graphics/BasicEffect";
import { DelayedBlast } from "../Graphics/DelayedBlast";

export interface HitInfo {
    tg: Target;
    vt: Phaser.Math.Vector2;
}



//element: 0 = phys, 1 = fire, 2 = thunder, 3 = poison/acid, 4 = ice, 5 = plasma
// revamped: kinetic (neutral), thermal (2x to poison, ice), plasma (2x to ) 


export class WeaponOperator{
    public p: Player;
//stats: per-pellet damage, DoT damage, magazine capacity, movement penalty, pierce, splash, custom, fire rate, reload speed, accuracy cone, critical strike chance
//status damage, armor penetration, direct shot chance, ???recoil, onhit damage,

    public defaultParam: WeaponParams = {type:0,name:"Lutra",class:"pistol", dmg: 1, spd: 10000, rof: 5, spcd: [-1, 1000, 10], shots: 1, pen: 1, pcd: -999, clip: 18, load: 1.5, width: 1, rad: 1, acc: 0,
     arpen: [0,0], crit: [0,1], ele: "physical", btype: ["pbullet", 64, 32], onhit: 0, weight: 0, rarity: 1, burst:[1,1], dot: [], augcost: 0.25, augs: [0,1,1,1,1,0,1,0,0,1,0,0,0,0,0,0,0,0,0], customaug: {name: "default", index: 0, level: 0, maxlv: 10, lvcap: 10, desc: ""}, passives: []};
    //public database: Map<number,WeaponParams> = new Map;


    constructor(owner:Player){
        this.p=owner;
        //this.database = this.p.scene.masterData.gunList;                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         
    }

    getParams(n: number): WeaponParams{
        return this.p.scene.masterData.getParams(n);
        /*

        if(this.database.has(n)){
            let k = this.database.get(n);
            if(k != null) {
                return this.copyParam(k);
            } else {
                return this.copyParam(this.defaultParam);
            }
        } else {
            console.log("NO WEAPON PARAM OF: " + n);
            return this.copyParam(this.defaultParam);
        }
        */
    }

    copyParam(w: WeaponParams): WeaponParams {
        return structuredClone(w);
    }





    /*
        handleOverflow(){
        this.overflow = Math.abs(this.overflow);
        if(this.overflow > (this.maxCD*1000)){
            this.stored += Math.trunc(this.overflow/(this.maxCD*1000));
            this.overflow -= (this.stored*this.maxCD*1000);
            this.cooldown = (this.maxCD*1000) - this.overflow;
            if(this.cooldown < 0){
                this.cooldown = 0.0001;
            }
            this.overflow = 0;
        }
    }
    */

    fire(a:number, w: Weapon){
        if(w.burstData[0] > 1){
            this.shootBurst(a,w);
        } else {
            this.shoot(a,w,false,false,false);
        }

    }

    fireSpecial(a: number, w: Weapon){
        if(!w.canShootSpecial()){
            return;
        }
        w.updateSpCooldown();
        w.updateSpEnergy();
        this.fireSpecialShot(a,w,true,true);
    }

    checkBursts(t: number, d: number, a: number, w: Weapon){
        if(w.bursts.length <= 0){
            return;
        }

        for(let bb = (w.bursts.length-1); bb >= 0; bb--){
            if(w.bursts[bb].curCD > 0) {
                w.bursts[bb].curCD -= d;
                if(w.bursts[bb].curCD <= 0){
                    w.bursts[bb].overflow += Math.abs(w.bursts[bb].curCD);

                    //manage overflow
                    if(w.bursts[bb].overflow < w.bursts[bb].maxCD){
                        w.bursts[bb].curCD = (w.bursts[bb].maxCD - w.bursts[bb].overflow);
                    } else {
                        let cn = Math.trunc(w.bursts[bb].overflow/w.bursts[bb].maxCD);
                        w.bursts[bb].stored += cn;
                        w.bursts[bb].overflow -= (cn * w.bursts[bb].maxCD);
                        w.bursts[bb].curCD = w.bursts[bb].maxCD-w.bursts[bb].overflow;
                        if(w.bursts[bb].curCD <= 0){
                            w.bursts[bb].curCD = 1;
                        }
                    }
                    w.bursts[bb].overflow = 0;
                    this.burstFire(a,w,w.bursts[bb],false,false,w.bursts[bb].special);
                }
                //FIXME no safe check for if this actually fired a bullet
            }
            if(w.bursts[bb].amt <= 0){
                w.bursts.splice(bb,1);
            }
		}

    }

    recalculateBurst(){

    }

    burstFire(a: number, w: Weapon, b: BurstTracker, recur: boolean = false, unsafe: boolean = false, special: boolean = false){
        if(!b.ignoreAmmo){
            if(!unsafe){
                if(w.curAmmo < 1){
                    console.log("Attempted to effect burst with no ammo, this should not happen")
                    return;
                }
            }
            if((!recur)){ //take care of overflow shots, if the firing interval is lower than the tick rate of the computer
                if((w.curAmmo >= 2) && (b.amt >= 2) && (b.stored > 0)) {
                    let rr = b.stored;
                    for(let n = 0; n < rr; n++) {
                        if((w.curAmmo >= 2) && (b.amt >= 2)){
                            this.burstFire(a,w,b,true,true,special);
                        }
                    }
                }
                this.p.trackShots++; //Don't track overflow shots, avoid weirdness
            } else {
                b.stored -= 1;
            }
        } else {
            if((!recur)){ //take care of overflow shots, if the firing interval is lower than the tick rate of the computer
                if((b.amt >= 2) && (b.stored > 0)) {
                    let rr = b.stored;
                    for(let n = 0; n < rr; n++) {
                        if((b.amt >= 2)){
                            this.burstFire(a,w,b,true,true,special);
                        }
                    }
                }
                this.p.trackShots++; //Don't track overflow shots, avoid weirdness
            } else {
                b.stored -= 1;
            }
        }
        b.amt -= 1;
        this.fireBullet(a,w,special,b.ignoreAmmo);
    }

    shootBurst(a: number, w: Weapon, recur: boolean =  false, unsafe: boolean = false, special: boolean = false){
        if(!unsafe){
            if(!w.canShootBurst()){
                return;
            }
        }

        if(!recur){ //take care of overflow shots, if the firing interval is lower than the tick rate of the computer
            if((w.getUnallocatedAmmo() >= (2*w.burstData[0])) && (w.stored > 0)) {
                let rr = w.stored;
                for(let n = 0; n < rr; n++) {
                    if((w.getUnallocatedAmmo() >= 2*w.burstData[0])){
                        this.shootBurst(a,w,true,true,special);
                    }
                }
            }
            w.updateCooldown(); //DO NOT MOVE ME - here so it skips cooldown update for extra shots to not make them fail
        } else {
            w.stored -= 1;
        }
        let cb = w.createBurst(special);
        let ammo = w.getUnallocatedAmmo();
        if(ammo < w.burstData[0]){
            if(ammo > 0){
                cb.amt = ammo;
            } else {
                console.log("tried to fire zero length burst");
                return;
            }
        }
        cb.curCD = cb.maxCD;
        cb.amt -= 1;
        this.fireBullet(a,w,special);
        if(cb.amt > 0){
            w.addBurst(cb);
        }
    }

    shoot(a:number, w: Weapon, recur: boolean = false, unsafe: boolean = false, special: boolean = false){
        if(!unsafe){
            if(!w.canShoot()){
                return;
            }
        }
        if((!recur)){ //take care of overflow shots, if the firing interval is lower than the tick rate of the computer
            if((w.curAmmo >= 2) && (w.stored > 0)){
                let rr = w.stored;
                for(let n = 0; n < rr; n++) {
                    if((w.curAmmo >= 2)){
                        this.shoot(a,w,true,true,special);
                    }
                }
            }
            w.updateCooldown(); //DO NOT MOVE ME - here so it skips cooldown update for extra shots to not make them fail
            this.p.trackShots++; //Don't track overflow shots, avoid weirdness
        } else {
            w.stored -= 1;
        }
        this.fireBullet(a,w,special);
    }

    fireSpecialShot(a: number, w: Weapon, special: boolean, ignoreAmmo: boolean = false){
        switch(w.type){
            case 0: { //lutra
           } case 1: { //windmill
           } case 3: { //broadhead
           } case 8: { //NTR-141
           } case 5: { //windmill
           } case 2: { //ANTEK
           } case 9: { //Two-fanged wolf
           } case 6: { //LOSSNEN
           } case 10: { //WS-Crossfade SE
           } case 13: {  //NTR-67 PS
           } case 14: {  //Azuraeus
           } case 16: {  //Lawson 108
           } case 4: { //bjuron
            console.log("Error firing special on gun with no special shot");
            break;
           } case 7: { //ottertail
                let cb: BurstTracker;
                cb = {
                    amt: 7,
                    curCD: 0,
                    maxCD: 50,
                    special: true,
                    ignoreAmmo: true,
                    overflow: 0,
                    stored: 0,
                }
                cb.curCD = cb.maxCD;
                cb.amt -= 1;
                this.fireBullet(a,w,special,true);
                w.addBurst(cb);
               break; 
           } case 11: { //WS-Windmill-SE
                let cb: Buff;
                cb = {
                    name: "Beyond Tilt",
                    type: "rof",
                    duration: [6000,6000],
                    cooldown: [-1, -1],
                    amount: 0.4,
                    deleteMe: false
                }
                w.applyBuff(cb);
                this.p.scene.sound.play("activate_1", {volume: 0.25});
                break;
           } case 12: {
                let ofs = 0.01*Phaser.Math.DegToRad(-1*w.acc+(Math.random()*2*w.acc));
                let xamt = w.curAmmo;
                this.p.scene.sound.play("gun_12_multi", {volume: 0.9});
                w.updateAmmo(w.curAmmo);
                let bb = new Bullet(this.p.scene,this.p.x+(w.fRad*Math.cos(a)), this.p.y+(w.fRad*Math.sin(a)), w.wp.type, w.wp.spd/2, a+ofs,0,1, w, [{cmd: "burst", amt: 1}, {cmd: "pburst", amt: 1}], [a,xamt]);
                this.p.scene.addBullet(bb);
                break; 
           } case 15: { //NTR-141 ser.H
                let cb: Buff;
                cb = {
                    name: "Jealousy Burst_cr",
                    type: "crit",
                    duration: [5000,5000],
                    cooldown: [-1, -1],
                    amount: 1,
                    deleteMe: false
                }
                w.applyBuff(cb);
                let cb2: Buff;
                cb2 = {
                    name: "Jealousy Burst_pc",
                    type: "pierce",
                    duration: [5000,5000],
                    cooldown: [-1, -1],
                    amount: 2,
                    deleteMe: false
                }
                w.applyBuff(cb2);
                this.p.scene.sound.play("activate_1", {volume: 0.25});
                break;
           } default: {
               break;
           }
       }
    }

    fireBullet(a: number, w: Weapon, special: boolean, ignoreAmmo: boolean = false){
        switch(w.type){
            case 0: { //lutra
               let ofs = Phaser.Math.DegToRad(-1*w.acc+(Math.random()*2*w.acc));
               this.p.scene.sound.play("gun_0",{volume: 0.7});
               this.p.scene.addBullet(new Bullet(this.p.scene,this.p.x+(w.fRad*Math.cos(a)), this.p.y+(w.fRad*Math.sin(a)), w.wp.type, w.wp.spd,a+ofs,w.damage,w.pierce, w));
               break;
           } case 1: { //windmill
           } case 3: {} case 8: {} case 5: { //broadhead, NTR-141, WS-Cropper
           } case 11: {} case 4: {} case 13: { //windmill-SE, BJURON, NTR-67 PS
           } case 17: {} case 18: {} case 19: { //ELDIG, NTR-3000, Kushiyaki
               let ofs = Phaser.Math.DegToRad(-1*w.acc+(Math.random()*2*w.acc));
               this.p.scene.sound.play(("gun_"+w.type),{volume: 0.7});
               let b = new Bullet(this.p.scene,this.p.x+(w.fRad*Math.cos(a)), this.p.y+(w.fRad*Math.sin(a)), w.wp.type, w.wp.spd,a+ofs,w.damage,w.pierce, w);
               b.setSprite(w.bstring, w.bsize);
               this.p.scene.addBullet(b);
               break;
           } case 15: { // NTR-141 ser.H
                let ofs = Phaser.Math.DegToRad(-1*w.acc+(Math.random()*2*w.acc));
                this.p.scene.sound.play(("gun_"+w.type),{volume: 0.7});
                let bx = new Bullet(this.p.scene,this.p.x+(w.fRad*Math.cos(a)), this.p.y+(w.fRad*Math.sin(a)), w.wp.type, w.wp.spd,a+ofs,w.damage,w.pierce, w);
                bx.addTracker(w);
                this.p.scene.addBullet(bx);
                break;
           } case 14: { //Azuraeus
               let ofs = Phaser.Math.DegToRad(-1*w.acc+(Math.random()*2*w.acc));
               this.p.scene.sound.play(("gun_"+w.type),{volume: 0.7});
               let bx = new Bullet(this.p.scene,this.p.x+(w.fRad*Math.cos(a)), this.p.y+(w.fRad*Math.sin(a)), w.wp.type, w.wp.spd,a+ofs,w.damage,w.pierce, w);
               bx.setSprite("pbullet_b_big", [64,64])
               this.p.scene.addBullet(bx);
               break;
            } case 7: { //ottertail
               let ofs = Phaser.Math.DegToRad(-1*w.acc+(Math.random()*2*w.acc));

               let mult = 1;
               if(special){
                    mult = w.spDmg;
                    ofs *= 0.25;
                    this.p.scene.sound.play(("gun_"+w.type+"_low"),{volume: 0.9});
               } else {
                    this.p.scene.sound.play(("gun_"+w.type),{volume: 0.7});
               }
               let b = new Bullet(this.p.scene,this.p.x+(w.fRad*Math.cos(a)), this.p.y+(w.fRad*Math.sin(a)), w.wp.type, w.wp.spd,a+ofs,w.damage*mult,w.pierce, w);
               b.setSprite(w.bstring, w.bsize);
               this.p.scene.addBullet(b);
               break; 
           } case 12: {} case 2: { //ANTIK, Zazamushi
               let ofs = Phaser.Math.DegToRad(-1*w.acc+(Math.random()*2*w.acc));
               this.p.scene.sound.play("gun_"+w.type,{volume: 0.7});
               for(let r = 0; r < w.shots; r++) {
                   ofs = Phaser.Math.DegToRad(-1*w.acc+(Math.random()*2*w.acc));
                   this.p.scene.addBullet(new Bullet(this.p.scene,this.p.x+(w.fRad*Math.cos(a)), this.p.y+(w.fRad*Math.sin(a)), w.wp.type, w.wp.spd,a+ofs,w.damage,w.pierce, w));
               }
               break; 
           } case 9: { 
               //2-fanged wolf
               let ofs = Phaser.Math.DegToRad(-1*w.acc+(Math.random()*2*w.acc));
               this.p.scene.sound.play("gun_"+w.type,{volume: 0.7});
               let bx = this.p.x+(w.fRad*Math.cos(a));
               let by = this.p.y+(w.fRad*Math.sin(a));

               let aa = new Bullet(this.p.scene,bx+(10*Math.cos(a+(Math.PI/2))), by+(15*Math.sin(a+(Math.PI/2))), w.wp.type, w.wp.spd,a+ofs,w.damage,w.pierce, w, [{cmd: "holdcrit", amt: 1}]);
               let bb = new Bullet(this.p.scene,bx-(10*Math.cos(a+(Math.PI/2))), by-(15*Math.sin(a+(Math.PI/2))), w.wp.type, w.wp.spd,a+ofs,w.damage,w.pierce, w, [{cmd: "holdcrit", amt: 1}]);
               aa.addLinkedBullets(bb);
               bb.addLinkedBullets(aa);
               this.p.scene.addBullet(aa);
               this.p.scene.addBullet(bb);
               if(Math.random() < w.pvalue[0]){
                   ofs = Phaser.Math.DegToRad(-2*w.acc+(Math.random()*4*w.acc));
                   let cc = new Bullet(this.p.scene,bx, by, w.wp.type, w.wp.spd,a+ofs,w.damage,w.pierce, w, [{cmd: "holdcrit", amt: 1},{cmd: "bonuscrit", amt: w.pvalue[1]}]);
                   aa.addLinkedBullets(cc);
                   bb.addLinkedBullets(cc);
                   cc.addLinkedBullets(aa);
                   cc.addLinkedBullets(bb);
                   this.p.scene.addBullet(cc);
                   cc.recalculateCrit();
               }
               aa.recalculateCrit();
               bb.recalculateCrit();
               break;
           } case 6: {} case 16: {//LOSSNEN, LAW-108
               let ofs = Phaser.Math.DegToRad(-1*w.acc+(Math.random()*2*w.acc));
               this.p.scene.sound.play("gun_"+w.type,{volume: 0.7});
               this.p.scene.addPlayerProjectile(new Rocket(this.p.scene,this.p.x+(w.fRad*Math.cos(a)),this.p.y+(w.fRad*Math.sin(a)),"missile",a+ofs,w));
               //Bullet(this.p.scene,this.p.x+(w.fRad*Math.cos(a)), this.p.y+(w.fRad*Math.sin(a)), w.wp.type, w.wp.spd,a+ofs,w.damage,w.pierce, w));
               break; 
           } case 21: {//NTR-37c
               let ofs = Phaser.Math.DegToRad(-1*w.acc+(Math.random()*2*w.acc));
               let mult = 1;
               if(Math.abs(ofs) < Phaser.Math.DegToRad(5)){
                    if(w.hasPassive("Abnormal Physics Seminar", true)){
                        mult = w.pvalue[1];
                        if(Math.random() < w.pvalue[2]){
                            w.curAmmo += 1;
                        }
                    }
               }
               this.p.scene.sound.play("gun_"+w.type,{volume: 0.7});
               let r = new Rocket(this.p.scene,this.p.x+(w.fRad*Math.cos(a)),this.p.y+(w.fRad*Math.sin(a)),"missile",a+ofs,w,1,mult);
               this.p.scene.addPlayerProjectile(r);
               break; 
           } case 10: {// crossfade SE
               let ofsn = Phaser.Math.DegToRad(-1*w.acc+(Math.random()*2*w.acc));
               let rlt = [1,2,3];
               if(w.pvalue[0] >= 1){
                   rlt.push(4);
               }
               let st = Math.trunc(Math.random()*rlt.length);
               let ofs = Phaser.Math.DegToRad(-1*(w.acc/4)+(Math.random()*2*(w.acc/4)));
               for(let r = 0; r < rlt[st]; r++) {
                   ofs = ofsn+Phaser.Math.DegToRad(-1*(w.acc/4)+(Math.random()*2*(w.acc/4)));
                   this.p.scene.addBullet(new Bullet(this.p.scene,this.p.x+(w.fRad*Math.cos(a)), this.p.y+(w.fRad*Math.sin(a)), w.wp.type, w.wp.spd,a+ofs,w.damage,w.pierce+(0.2*w.specialStat), w));
               }
               this.p.scene.sound.play("gun_10",{volume: 0.7});
               break;
           } case 20: { //FISKO
               let ofs = Phaser.Math.DegToRad(-1*w.acc+(Math.random()*2*w.acc));
               this.p.scene.sound.play(("gun_"+w.type),{volume: 0.7});
               let cmd: BonusCommand[] = [];
               let pc: number = w.pierce;
               if(w.hasPassive("Catchment", true)){
                    if(w.curAmmo < (w.maxAmmo - 60)){
                        cmd.push({cmd: "bonusdmg", amt: w.pvalue[0]});
                        pc += 1;
                    }
               }

               let b = new Bullet(this.p.scene,this.p.x+(w.fRad*Math.cos(a)), this.p.y+(w.fRad*Math.sin(a)), w.wp.type, w.wp.spd,a+ofs,w.damage,pc, w, cmd);
               b.setSprite(w.bstring, w.bsize);
               this.p.scene.addBullet(b);
               break;
            } default: {
               break;
           }
        }
        if(!ignoreAmmo){
            w.updateAmmo(1);
        }
    }

    processSpecial(t: Target, wp: number, w: Weapon, b: Bullet, dmg: number, params: number[] = [], bLoc: number[] = [0,0]){
        let wr = this.getParams(wp);
        switch(wp){
            case 7: {
                if(t.deleteFlag == true){
                    return;
                }
                if(t.hasStack(wp)) {
                    let mm = t.stackLog.get(wp);
                    if(mm != null){
                        mm.curhits += w.pvalue[0];
                        mm.bop = true;
                        mm.drawsize+=0.15*w.pvalue[0];
                        if(mm.curhits >= 7){
                            if((!b.logged) && (w.pvalue[0] >= 2)){
                                w.curAmmo += 2;
                                b.logged = true;
                            }
                        }
                    }
                } else {
                    t.addStack(wp, {type: wp, damage: (wr.dmg*10)*(1+(0.25*w.specialStat)), curhits: w.pvalue[0], maxhits: 7, image: this.p.scene.add.image(0,0,"stackcircle"),drawsize: 0.8+(0.15*(w.pvalue[0]-1)), bop: true,
                    alpha: 1, sound: "stackexplode", explode:"hit_spark", arpen: w.arpen, slay: w.slay});
                    //console.log("ADD STACK: ");
                    //console.log(t.stackLog);
                }
                break;
            } case 12: {
                if(b.tags.includes("pburst")){
                    let a = params[0];
                    let amt = params[1];
                    let sp = new BulletSpawner(this.p.scene, bLoc[0], bLoc[1], amt, w.shots, 50, w.wp.type, a, w.damage, w.wp.spd, 4*w.acc, w.pierce+1, w, [{cmd: "bonusonhit", amt: (2+(3*w.specialStat))*(2)*(1+(0.1*w.augVars[7]))}],[],[],"multishrap","pbullet_r");
                    this.p.scene.addPlayerProjectile(sp);
                }
                break; 
            } case 13: {
                if(w.hasPassive("Against the Flow", true)){
                    w.applyBuff({
                        name: "Against the Flow",
                        type: "temp",
                        duration: [2000,2000],
                        cooldown: [50,1000],
                        amount: 0.25,
                        deleteMe: false,
                    })
                }
                break;
           } case 14: {
                if(!b.tags.includes("secondary")){
                    if(w.hasPassive("Radical no.212", true)){
                        if(Math.random() < 0.25){
                            let a = Math.random()*2*Math.PI;
                            let b1 = new Bullet(this.p.scene,bLoc[0], bLoc[1], w.wp.type, w.wp.spd,a,w.damage,w.pierce, w, [{cmd: "secondary", amt: 1}], []);
                            t.logBullet(b1.pID, w.wp.pcd, w.wp.type);
                            let b2 = new Bullet(this.p.scene,bLoc[0], bLoc[1], w.wp.type, w.wp.spd,a+(2*Math.PI/3),w.damage,w.pierce, w, [{cmd: "secondary", amt: 1}], []);
                            t.logBullet(b2.pID, w.wp.pcd, w.wp.type);
                            let b3 = new Bullet(this.p.scene,bLoc[0], bLoc[1], w.wp.type, w.wp.spd,a+(4*Math.PI/3),w.damage,w.pierce, w, [{cmd: "secondary", amt: 1}], []);
                            t.logBullet(b3.pID, w.wp.pcd, w.wp.type);
                            b1.setSprite("pbullet_b_big", [64,64]);
                            b2.setSprite("pbullet_b_big", [64,64]);
                            b3.setSprite("pbullet_b_big", [64,64]);
                            this.p.scene.addBullet(b1);
                            this.p.scene.addBullet(b2);
                            this.p.scene.addBullet(b3);
                        }
                    }
                    let dh0 = w.rollDirectHit();
                    let dmg: [DamageInstance] = [{
                        amt: w.damage*dh0*b.globalDamageScale,
                        type: "gun",
                        tags: ["gun", "projectile", "aoe"]
                    }];
                    if(w.onHit > 0) {
                        dmg.push({amt: w.onHit*b.globalDamageScale, type: "onhit", tags: ["onhit","gun", "projectile", "aoe"]})

                    }
                    this.p.scene.gunExplosion(dmg, bLoc[0], bLoc[1], w.blast,w.arpen,w.slay,dh0);
                    this.p.scene.sound.play("miniblast", {volume: 0.75});
                    this.p.scene.addHitEffect(new BasicEffect(this.p.scene,"blue_grav",bLoc[0], bLoc[1],18,15,false,0,Math.random()*360,[2*w.blast/120,2*w.blast/120]));
                    if(w.specialStat > 0){
                        let dh1 = w.rollDirectHit();
                        let dmg2: [DamageInstance] = [{
                            amt: w.damage*dh1*(0.4+(w.specialStat*0.1))*b.globalDamageScale,
                            type: "gun",
                            tags: ["gun", "projectile", "aoe"]
                        }]
                        if(w.onHit > 0) {
                            dmg2.push({amt: w.onHit*b.globalDamageScale, type: "onhit", tags: ["onhit","gun", "projectile", "aoe"]})

                        }
                        let ofs = 100*(1/(1+(0.1*w.augVars[10])));
                        let x1 = new DelayedBlast(this.p.scene,dmg2,w,w.blast,"miniblast",125+(Math.random()*75),"blue_grav",bLoc[0]+((-1*ofs)+(Math.random()*2*ofs)), bLoc[1]+((-1*ofs)+(Math.random()*2*ofs)),18,15,false,0,Math.random()*360,[2*w.blast/120,2*w.blast/120],dh1);
                        this.p.scene.addHitEffect(x1);
                        let dh2 = w.rollDirectHit();
                        let dmg3: [DamageInstance] = [{
                            amt: w.damage*dh2*(0.4+(w.specialStat*0.1))*b.globalDamageScale,
                            type: "gun",
                            tags: ["gun", "projectile", "aoe"]
                        }];
                        if(w.onHit > 0) {
                            dmg3.push({amt: w.onHit*b.globalDamageScale, type: "onhit", tags: ["onhit","gun", "projectile", "aoe"]})
                        }
                        let x2 = new DelayedBlast(this.p.scene,dmg3,w,w.blast,"miniblast",250+(Math.random()*150),"blue_grav",bLoc[0]+((-1*ofs)+(Math.random()*2*ofs)), bLoc[1]+((-1*ofs)+(Math.random()*2*ofs)),18,15,false,0,Math.random()*360,[2*w.blast/120,2*w.blast/120],dh2);
                        this.p.scene.addHitEffect(x2);
                    }
                }
                break;
           } case 17: {
                this.p.scene.addHitEffect(new BasicEffect(this.p.scene,"spellhitorange",bLoc[0], bLoc[1],3,100,false,0,Math.random()*360,[0.75,0.75]));
                if(t.deleteFlag == true){
                    return;
                }
                if(this.addDot(w, t, b)){
                    if(w.hasPassive("Piercing Flame", true)){
                        b.pierce += 1;
                    }
                }
                break;
           } case 19: {
                this.p.scene.addHitEffect(new BasicEffect(this.p.scene,"spellhitorange",bLoc[0], bLoc[1],3,100,false,0,Math.random()*360,[0.75,0.75]));
                if(b.crit > 1){
                    if(w.hasPassive("Yatai", true) && (!b.logged)){
                        w.curAmmo += 1;
                        b.logged = true;
                    }
                }
                if(t.deleteFlag == true){
                    return;
                }
                this.addDot(w, t, b);
                break;
           } default: {
                break;
            }
        }
    }

    addDot(w: Weapon, t: Target, b: Bullet): boolean {
        if(w.dotStats.key != "default"){
            let dst = structuredClone(w.dotStats);
            dst.maxDamage *= b.globalDamageScale;
            dst.damageInc *= b.globalDamageScale;
            dst.initDamage *= b.globalDamageScale;
            return(t.addDot(dst)[1]);
        } else {
            return false
        }
    }
}