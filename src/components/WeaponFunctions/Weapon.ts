import { GameScene } from "@/scenes/GameScene";
import { WeaponParams, DotParams} from "./WeaponDataTypes";
import { Augment } from "../DataTypes";
import { Notifiable } from "./Receiver";
import { BaseScene } from "@/scenes/BaseScene";
import { includes } from "zod";
import { BurstTracker } from "./WeaponDataTypes";
import { Buff } from "./WeaponDataTypes";
import { BuffState } from "./WeaponDataTypes";
//10 upgrade slots
//up to 3, +1 for augmentation
//level goes to 10, + 13 for augmentation



export class Weapon extends Phaser.Events.EventEmitter 
implements Notifiable {

    public scene: BaseScene;
    public active: boolean = false;
    public bursts: BurstTracker[];
    public type: number;
    public sprite: string;

    public damage: number;
    public dmod: number = 1;

    public cooldown: number = 0;
    public maxCD: number = 100;

    public pierce: number = -1;
    public pcd: number = -999;
    public pmod: number = 1;

    //public augmentTable: Map<string,number> = new Map([]);
    //public augmentCaps: number[] = [0,0]//1,3,5,8,10
    public augs: Augment[] = [];

    public wp: WeaponParams;
//

    public data: WeaponParams;

    public fRad: number = 144;
    //public parser: WeaponOperator;
    public muzzleDist: number;

    public img: string;
    public overflow: number = 0;
    public stored: number = 0;

    public loadTime: number = 0;
    public maxLoad: number = 0;
    public loading: boolean = false;

    public curAmmo: number = 0;
    public maxAmmo: number = 10;

    public spDmg: number = 1;

    public onHit: number = 0;

    public augVars: number[];
    public augModifier: number[];

    public arpen: [number, number] = [0,0];
    public acc: number = 0;

    public specialStat: number = 0;

    public crit: [number, number] = [0,0];
    public hitTracker: number[] = [0,0];
    public killTracker: number[] = [0,0];
    public conv: number = 0;
    public pvalue: number[] = [0,0,0,0,0,0];
    public width: number = 0;
    public blast: number = 0;
    public burstData: [number, number] = [1,1];

    public rof: number = 0;

    public speed: number = 1;
    public repeats: number[] = [];
    public dh: number = 0;
    public shots: number = 1;
    public lastAmmoReloaded = 0;
    public updaters: string[] = [];

    public curSp: number = 1000;
    public spCost: number = -1;
    public spRegen: number = 10;
    public spCap: number = 1000;
    public spCD: number[] = [0,10000];
    public spAccel: number = 1;
    public slay: number = 1;

    public dtype: string = "physical";
    public bstring: string = "pbullet";
    public bsize: [number, number] = [64,32];

    public myBuffs: BuffState;
    public baseBuffState: BuffState;
    public buffList: Buff[];
    public reqAmmoForSpecial: boolean = false;

    private multiplier: number = 0.25;
    private activePassives: string[] = [];
    private buffResetConditions: string[] = [];
    private myOwner: Notifiable | null;

    public dotStats: DotParams = {
        key: "default",
        initTicks: 1,
        maxTicks: 1,
        
        initDamage: 1,
        maxDamage: 1,
    
        tickTime: 1,
    
        tickInc: 1,
        damageInc: 1,
        
        tags: ["gun", "dot"],
        sound: "oof",
        pen: [0,0],
        slay: 1,
    };

    constructor(scene: BaseScene, wp: WeaponParams, augments: Augment[] = []){
        super();
        this.scene = scene;
        this.wp = wp;
        this.augs = augments;
        this.myBuffs = {
            rof: 1,
            dmg: 1,
            dh: 0,
            crit: 0,
            pierce: 0,
        }
        this.baseBuffState = {
            rof: 1,
            dmg: 1,
            dh: 0,
            crit: 0,
            pierce: 0,
        }
        
        this.buffList = [];
        this.augVars = [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0];
        this.augModifier = [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0];
        this.bursts = [];
        this.burstData = wp.burst;
        this.loadAugment();
        //console.log("augments: " + this.augVars);
        this.loadGunValues();
        this.loadPassives();


    }

    /*
        {name: "default", index: 0, level: 0, maxlv: 10, lvcap: 10, desc: ""},
        {name: "Impact", index: 1, level: 0, maxlv: 10, lvcap: 10, desc: "Increased base damage."}, //base damage, +10% each
        {name: "Barrage", index: 2, level: 0, maxlv: 10, lvcap: 10, desc: "Increased rate of fire."}, //RoF, +10% each
        {name: "Magazine", index: 3, level: 0, maxlv: 10, lvcap: 10, desc: "Additional magazine capacity."}, //Capacity, +10% each
        {name: "Swiftload", index: 4, level: 0, maxlv: 10, lvcap: 10, desc: "Reduced reload speed."}, //Reload, -5% each
        {name: "Melter", index: 5, level: 0, maxlv: 10, lvcap: 10, desc: "Additional damage over time."}, //DoT damage, +10% each
        {name: "Flaying", index: 6, level: 0, maxlv: 10, lvcap: 10, desc: "Ignores a portion of resistances."}, //Armor pen, +5% each
        {name: "Razor Shot", index: 7, level: 0, maxlv: 10, lvcap: 10, desc: "Increased on-hit damage."}, //On hit damage, +10% each
        {name: "Demolition", index: 8, level: 0, maxlv: 10, lvcap: 10, desc: "Enlarged blast radius."}, //Blast radius, +5% each
        {name: "Penetrator", index: 9, level: 0, maxlv: 10, lvcap: 10, desc: "Increases penetration capability."}, //Pierce, +10% each
        {name: "Concentration", index: 10, level: 0, maxlv: 10, lvcap: 10, desc: "Narrowed accuracy cone."}, //Accuracy cone, -5% each
        {name: "Critical Eye", index: 11, level: 0, maxlv: 10, lvcap: 10, desc: "Additional base critical hit chance."}, //Crit chance, +2.5% each
        {name: "Merciless", index: 12, level: 0, maxlv: 10, lvcap: 10, desc: "Increased critical hit damage."}, //Crit damage, +10% each
        {name: "Trickshot", index: 13, level: 0, maxlv: 10, lvcap: 10, desc: "Additional direct hit chance."}, //Direct shot (+50% dmg) chance, +5% each
        {name: "Focus", index: 14, level: 0, maxlv: 10, lvcap: 10, desc: "Increased special shot recharge and rate of fire."}, //Special ammo recharge rate and RoF, +10% each
        {name: "Tactician", index: 15, level: 0, maxlv: 10, lvcap: 10, desc: "Increased special shot damage."}, //Special ammo damage, +10% each
        {name: "Power Assist", index: 16, level: 0, maxlv: 10, lvcap: 10, desc: "Reduced movement penalty."}, //reduces movement penalty, -5% each
        {name: "Slayer", index: 17, level: 0, maxlv: 10, lvcap: 10, desc: "Increased damage to bosses and elite enemies."}, //Boss and elite damage, +2.5% each
        {name: "CUSTOM", index: 18, level: 0, maxlv: 10, lvcap: 10, desc: ""},
*/
    setOwner(n: Notifiable){
        this.myOwner = n;
    }
    loadPassives(){
        if(this.wp.passives.length <= 0){
            return;
        } else {
            this.wp.passives.forEach((p) => {
                //console.log("initiating passive: " + p.name + ", " + p.activated);
                if(p.activated) {
                    this.activePassives.push(p.name);
                    this.initiatePassive(p.name);
                }
            })
        }
    }

    loadGunValues(){
        this.type = this.wp.type;
        this.dtype = this.wp.ele;
        this.bstring = this.wp.btype[0];
        this.bsize = [this.wp.btype[1], this.wp.btype[2]];
        this.damage = this.wp.dmg*(1+(0.1*this.augVars[1]));
        this.rof = (this.wp.rof*(1+(0.1*this.augVars[2])));
        if(this.burstData[0] > 1){
            this.burstData[1] *= (1+(0.1*this.augVars[2]));
        }
        this.maxCD = 1000/this.rof;
        this.pierce = this.wp.pen*(1+(0.1*this.augVars[9]));
        this.pcd = this.wp.pcd;
        this.shots = this.wp.shots;
        this.img = ("gun_"+this.wp.type);
        this.maxAmmo = Math.trunc(Math.round(this.wp.clip*((1+(0.1*this.augVars[3])))));
        this.curAmmo = this.maxAmmo;
        this.spDmg = 1+(0.15*this.augVars[15]);
        this.spCost = this.wp.spcd[0];
        this.spCap = this.wp.spcd[1];
        this.curSp = this.spCap;
        this.spAccel = 1+(0.1*this.augVars[14]);
        this.spRegen = this.wp.spcd[2]*this.spAccel;
        this.spCD = [0,this.wp.spcd[3]*(1/this.spAccel)];
        this.maxLoad = (1/(1+(0.1*this.augVars[4])))*this.wp.load*1000;
        this.onHit = (this.wp.onhit*(1+(0.1*this.augVars[7])))+(3*this.augVars[7]);
        this.arpen = [this.wp.arpen[0]+(this.augVars[6]), this.wp.arpen[1]+(this.augVars[6]*0.05)];
        this.acc = this.wp.acc*(1/(1+(0.1*this.augVars[10])));
        this.crit[0] = this.wp.crit[0]+(0.025*this.augVars[11]);
        this.crit[1] = this.wp.crit[1]*(1+(0.06*this.augVars[12]));
        this.blast = this.wp.rad*(1+(0.05*this.augVars[8]));
        this.speed = (1-this.wp.weight)+(0.05*this.augVars[16]);
        this.dh += 0.1*this.augVars[13];
        this.slay += 0.1*this.augVars[17];
        if(this.wp.dot.length > 0){
            this.dotStats = structuredClone(this.wp.dot[0]);
            this.dotStats.maxDamage *= (1+(0.1*this.augVars[5]));
            this.dotStats.initDamage *= (1+(0.1*this.augVars[5]));
            this.dotStats.damageInc *= (1+(0.1*this.augVars[5]));
            this.dotStats.pen = this.arpen;
            this.dotStats.slay = this.slay;
        }
        this.specialStat = this.augVars[18];
        if(this.specialStat > 0){
            this.parseSpecialStat();
        }

    }

    parseSpecialStat(){
        switch(this.type){
            case 10: {
                this.pierce += 0.2*this.specialStat;
                this.onHit += 2*this.specialStat;
                break;
            } case 12: {
                this.onHit += (3*this.specialStat*(this.pierce-this.wp.pen))*(1+(0.1*this.augVars[7]));
                break;
            } case 15: {
                this.maxAmmo = Math.trunc(Math.round(this.wp.clip*((1+(0.1*this.augVars[3])))));
                this.maxAmmo += Math.trunc(Math.round((0.15*this.specialStat)*this.rof));
                this.curAmmo = this.maxAmmo;
                break;
            } default: {
                break;
            }
        }
    }

    hasPassive(name: string, activated: boolean = true){
        let check = false;
        this.wp.passives.forEach((w) => {
            if(w.name == name){
                if(w.activated && activated){
                    check = true;
                } else if (!activated) {
                    check = true;
                }
            }
        });
        //console.log("Passive: " + name + " , " + "activated: " + activated + " , " + "Check: " + check);
        if(check){
            return true;
        } else {
            return false;
        }
    }

    initiatePassive(name: string){
        switch(name){
            case "Shear": {} case "Quality and Quantity": {} case "Wholesale": {}  case "Long Bolts": {}
            case "Hi-Point": {} case "Nimble": {} case "Hibachi": {} case "Blueshift": case "Teamchat": {} case "NTR Dogma": {} case "Force Multiplier": {}
            case "Bodega Blast": {} case "Prepackaged": {} case "Slow Burn": case "Piercing Flame": {} case "Lamia": {} case "Ananta Ammo": {}
            case "Deconstruction": {} case "Horumon": {} case "NTR Rage": {
                this.parseBasePassives(name);
                break;
            } case "Timeless": {
                this.rof += 1;
                this.maxCD = 1000/this.rof;
                this.shots += 2;
                break;
            } case "Full Tilt": {
                this.maxAmmo = Math.trunc(Math.round(this.maxAmmo *= 1.25));
                this.curAmmo = this.maxAmmo;
                this.hitTracker = [0,10];
                this.conv = 0.04;
                this.maxCD = 1000/(this.rof*(1+0.1+(this.conv*this.hitTracker[0])));
                this.updaters.push(name);
                this.buffResetConditions = ["reload", "switch"];
                break;
            } case "Snaggletooth": {
                this.pvalue[0] += 0.5
                this.pvalue[1] += 0.35;
                break;
            } case "Domination": {
                this.pvalue[0] += 0.35;
                this.pvalue[1] += 0.35;
                break;
            } case "Romp": {
                this.pvalue[0] += 1;
                break;
            } case "Otter Space": {
                this.pvalue[0] += 1;
                break;
            } case "Clearance": {
                this.repeats.push(0.3);
                break;
            } case "Flail": {
                break;
            } case "Havoc": {
                this.pvalue[0] = 1;
                break;
            } case "Penetrating Blast": {
                this.reqAmmoForSpecial = true;
                break;
            } case "Against the Flow": {
                this.buffResetConditions = ["switch"];
                break;
            } case "Indecency": {
                this.killTracker = [0,100];
                this.buffResetConditions = ["switch"];
                break;
            } case "Yatai": {
                this.pvalue[0] = 1;
                break;
            } case "Catchment": {
                this.pvalue[0] = 1.6;
                break;
            } case "Big Sight": {
                this.pvalue[0] = 20;
                break;
            } case "Abnormal Physics Seminar": {
                this.pvalue[1] = 1.25;
                this.pvalue[2] = 0.75;
                break;
            } default: {
                break;
            }
        }
    }

    parseBasePassives(name: string){
        switch(name){
            case "Hi-Point": {
                this.damage*=1.3;
                this.pierce += 1*(1+(0.1*this.augVars[9]));
                break;
            } case "Quality and Quantity": {
                this.onHit += 32;
                break;
            } case "Shear": {
                this.rof += 2;
                this.maxCD = 1000/(this.rof);
                this.pierce += 1;
                break;
            } case "Long Bolts": {
                this.crit[0] += 0.4;
                break;
            } case "Wholesale": {
                this.damage *= 1.6;
                break;
            } case "Nimble": {
                this.maxLoad *= 0.6;
                break;
            } case "Teamchat": {
                this.onHit = (this.wp.onhit*(1+(0.1*this.augVars[7]))*(1+(0.1*this.augVars[1])))+(3*this.augVars[7]);
                break;
            } case "Hibachi": {
                this.maxAmmo += 4;
                this.curAmmo = this.maxAmmo;
                break;
            } case "Blueshift": {
                this.multiplier *= 2;
                this.dh += 1;
                break;
            } case "NTR Dogma": {
                this.rof = (this.wp.rof*(1+(0.2*this.augVars[2])));
                this.maxCD = 1000/this.rof;
                if(this.specialStat > 0){
                    this.parseSpecialStat();
                }
                break;
            } case "Force Multiplier": {
                this.dh += 0.2*this.augVars[13];
                break;
            } case "Bodega Blast": {
                this.blast += 150;
                this.damage *= (1+(this.blast*0.0005));
                break;
            } case "Slow Burn": {
                this.rof = (this.wp.rof*(1+(0.05*this.augVars[2])));
                this.maxCD = 1000/this.rof;
                this.damage = this.wp.dmg*(1+(0.15*this.augVars[1]));
                this.damage += 200;
                break;
            } case "Piercing Flame": {
                this.burstData = [2, 1000/100];
                this.burstData[1] *= (1+(0.1*this.augVars[2]));
                break;
            } case "Lamia": {
                this.pierce += this.augVars[2]*0.05;
                break;
            } case "Ananta Ammo": {
                this.onHit += this.maxAmmo;
                break;
            } case "Deconstruction": {
                this.damage = 2*this.wp.dmg*(1+(0.1*this.augVars[1]));
                this.pierce = 2*this.wp.pen*(1+(0.1*this.augVars[9]));
                this.rof = (2*this.wp.rof*(1+(0.1*this.augVars[2])));
                if(this.burstData[0] > 1){
                    this.burstData[1] *= (1+(0.1*this.augVars[2]));
                }
                this.maxCD = 1000/this.rof;
                this.maxAmmo = Math.trunc(Math.round(2*this.wp.clip*((1+(0.1*this.augVars[3])))));
                this.curAmmo = this.maxAmmo;
                this.onHit = (this.wp.onhit*(1+(0.1*this.augVars[7])))+(3*this.augVars[7]);
                this.maxLoad = (1/(1+(0.1*this.augVars[4])))*0.5*this.wp.load*1000;
                this.bstring = "pbullet_teal_sm";
                this.bsize = [64,40];
                break;
            } case "Horumon": {
                this.crit[0] += 0.2;
                this.damage *= (1+(0.01*this.augVars[12]));
                break;
            } case "NTR Rage": {
                this.blast = (this.wp.rad-50)*(1+(0.05*this.augVars[8]));
                this.rof += 6;
                this.maxCD = 1000/this.rof;
                this.maxLoad = (1/(1+(0.1*this.augVars[4])))*(this.wp.load-1)*1000;
                break;
            } default: {
                break;
            }
        }
    }

    canShootSpecial(): boolean{
        if(this.spCost < 0){
            return false;
        }

        if(this.reqAmmoForSpecial){
            if((this.curAmmo < 1) || this.loading){
                return false;
            }
        }
        
        if(this.curSp < this.spCost){
            return false;
        } else if ((this.spCD[0] > 0)){
            return false;
        } else {
            return true;
        }
    }

    canShoot(): boolean{
        if((this.loading) || (this.cooldown > 0)) {
            return false;
        } else if (this.curAmmo < 1) {
            return false;
        } else {
            return true;
        }
    }

    canShootBurst(): boolean{
        if((this.loading) || (this.cooldown > 0)) {
            return false;
        } else if (this.getUnallocatedAmmo() < 1) {
            return false;
        } else {
            return true;
        }
    }

    createBurst(sp: boolean): BurstTracker{
        let bb: BurstTracker;
        bb = {
            amt: this.burstData[0],
            curCD: 0,
            maxCD: 1000/this.burstData[1],
            special: sp,
            ignoreAmmo: false,
            overflow: 0,
            stored: 0,
        }
        return bb;
    }
    addBurst(b: BurstTracker){
        this.bursts.push(b);
    }

    getUnallocatedAmmo(): number{
        if(this.bursts.length > 0){
            let ct = 0;
            this.bursts.forEach((b) => {
                if(!b.ignoreAmmo){
                    ct += b.amt;
                }
            })
            let rm = this.curAmmo - ct;
            if(rm <= 0){ 
                rm = 0;
            }
            return rm;
        } else {
            return this.curAmmo;
        }
    }

    rollDirectHit(): number{
        let r = 1;
        let dhh = this.dh + this.myBuffs.dh;
        let nm = Math.trunc(dhh);
        let res = dhh-nm;
        if(nm > 0){
            for(let ii = 0; ii < nm; ii++){
                r*=(1+this.multiplier);
            }
        }
        if(Math.random() < res){
            r*=(1+this.multiplier);
        }
        return r;
    }

    loadAmmo(){

    }

    reload(){

    }

    loadAugment(){
        this.augs.forEach((a)=> {
            if((a.index < this.augVars.length) && (a.index >= 0)){
                this.augVars[a.index] += a.level;
            } else {
                console.log("Augment out of bounds for Weapon.");
            }
        });
    }

    update(t:number, d:number){
        if(this.cooldown > 0) { //fixme better overflow tracking, if it gets too close this will gradually just converge to zero
            this.cooldown -= d;
            if(this.cooldown <= 0){
                this.overflow += Math.abs(this.cooldown);
            }
        }

        this.updateBuffs(t, d);

        if(this.spCD[0] > 0){
            this.spCD[0] -= d;
            if(this.spCD[0] <= 0){
                this.spCD[0] = 0;
            }
        }
        if(this.curSp < this.spCap){
            this.curSp += (this.spRegen*d/1000);
            if(this.curSp > this.spCap){
                this.curSp = this.spCap;
            }
        }

        if(this.loading){
            if(this.loadTime > 0){
                this.loadTime -= d;
                this.hitTracker[0] = 0;
                if(this.loadTime <= 0){
                    this.endReload();
                }
            }
        }

        if(this.updaters.length > 0){
            this.updatePassives();
        }

    }

    updatePassives(){
        this.updaters.forEach((u) => {
            switch(u){
                case "Full Tilt": {
                    this.cooldown = this.cooldown/(this.maxCD*(1/this.myBuffs.rof));
                    this.maxCD = (1/this.myBuffs.rof)*1000/(this.rof*(1+0.1+(this.conv*this.hitTracker[0])));
                    this.cooldown *= (this.maxCD*(1/this.myBuffs.rof));
                    break;
                } default: {
                    break;
                }
            }
        })
    }

    updateBuffs(t: number, d: number){
        let str = "";
        for(let b = (this.buffList.length-1); b >= 0; b--){
            //console.log("updating buff: " + this.buffList[b].name)
            str += this.buffList[b].name + " ,";
            if(this.buffList[b].cooldown[0] > 0){
                this.buffList[b].cooldown[0] -= d;
                if(this.buffList[b].cooldown[0] <= 0){
                    this.buffList[b].cooldown[0] = 0;
                }
            }
			if(this.buffList[b].duration[0] > 0){
                this.buffList[b].duration[0] -= d;
                if(this.buffList[b].duration[0] <= 0){
                    this.buffList[b].deleteMe = true;
                }
            } else {
                this.buffList[b].deleteMe = true;
            }
			if(this.buffList[b].deleteMe) {
                this.removeBuff(this.buffList[b]);
				this.buffList.splice(b,1);
			} else {
                if(this.buffList[b].type == "temp"){
                    this.updateTempBuff(this.buffList[b]);
                }
            }
		}
        //console.log("buffs: "+ str);
    }

    updateTempBuff(b: Buff){
        switch(b.name){
            case "Against the Flow": {
                if(b.cooldown[0] <= 0){
                    this.curAmmo += Math.trunc(b.amount*this.maxAmmo);
                    if(this.curAmmo > this.maxAmmo){
                        this.curAmmo = this.maxAmmo;
                    }
                    b.cooldown[0] = b.cooldown[1];
                    //console.log("cur cooldown" + b.cooldown);
                    this.scene.sound.play("end_reload", {volume:0.35});
                }
                break;
            } default: {
                break;
            }
        }
    }

    applyBuff(b: Buff){
        let curbuff = this.findBuff(b.name);
        if(curbuff.name != "default"){
            if(curbuff.name == b.name){
                if(curbuff.duration[0] < b.duration[0]){
                    curbuff.duration[0] = b.duration[0];
                }
                if(b.amount > curbuff.amount){
                    let difference = b.amount-curbuff.amount;
                    curbuff.amount += difference;
                    b.amount = difference;
                    this.parseBuff(b);
                }
                curbuff.deleteMe = false;
            }
        } else {;
            this.buffList.push(b);
            this.parseBuff(b);
        }
    }

    parseBuff(b: Buff){
        switch(b.type){
            case "rof": {
                this.myBuffs.rof += b.amount;
                break;
            } case "dmg": {
                this.myBuffs.dmg += b.amount;
                break;
            } case "dh": {
                this.myBuffs.dh += b.amount;
                break;
            } case "crit": {
                this.myBuffs.crit += b.amount;
                break;
            } case "pierce": {
                this.myBuffs.pierce += b.amount;
                break;
            } default: {
                break;
            }
        }
    }

    removeBuff(b: Buff){
        let ref = structuredClone(this.baseBuffState);
        switch(b.type){
            case "rof": {
                this.myBuffs.rof -= b.amount;
                if(this.myBuffs.rof <= ref.rof){ this.myBuffs.rof = ref.rof }
                break;
            } case "dmg": {
                this.myBuffs.dmg -= b.amount;
                if(this.myBuffs.dmg <= ref.dmg){ this.myBuffs.dmg = ref.dmg }
                break;
            } case "dh": {
                this.myBuffs.dh -= b.amount;
                if(this.myBuffs.dh <= ref.dh){ this.myBuffs.dh = ref.dh }
                break;
            } case "crit": {
                this.myBuffs.crit -= b.amount;
                if(this.myBuffs.crit <= ref.crit){ this.myBuffs.crit = ref.crit }
                break;
            } case "pierce": {
                this.myBuffs.pierce -= b.amount;
                if(this.myBuffs.pierce <= ref.pierce){ this.myBuffs.pierce = ref.pierce }
                break;
            } default: {
                break;
            }
        }
    }

    findBuff(index: string): Buff{
        let bx = {
            name: "default",
            type: "default",
            duration: [1,1],
            cooldown: [1,1],
            amount: 0,
            deleteMe: true,
        };

        this.buffList.forEach((b)=> {
            if(b.name == index){
                bx = b;
            }
        })
        return bx;
    }

    updateCooldown(){
        if(this.overflow < (this.maxCD*(1/this.myBuffs.rof))){
            this.cooldown = (this.maxCD*(1/this.myBuffs.rof))-this.overflow;
            this.overflow = 0;
        } else {
            this.handleOverflow();
        }
    }

    updateSpCooldown(){
        this.spCD[0] = this.spCD[1];
    }

    updateSpEnergy(){
        this.curSp -= this.spCost;
        if(this.curSp < 0){
            console.log("Special Shot Energy error");
        }
    }

    updateBurstCD(b: BurstTracker){
        
    }

    updateAmmo(n: number){
        this.curAmmo -= n;
        if(this.curAmmo <= 0){
            this.startReload();
        }
    }

    startReload(){
        if((!this.loading) && (this.curAmmo < this.maxAmmo)){
            this.scene.sound.play("start_reload", {volume:0.75});
            this.loadTime = this.maxLoad;
            this.loading = true;
            this.lastAmmoReloaded = this.maxAmmo-this.curAmmo;
            if(this.scene instanceof GameScene){
                this.scene.player.emit("startReload");
                this.loadTime = Math.trunc(this.loadTime*(1/(1+this.scene.player.reloadHaste)));
            }
            if(this.buffResetConditions.includes("reload")){
                this.purgeBuffs();
            }

        }
    }

    endReload(){
        this.scene.sound.play("end_reload", {volume:0.75});
        this.loadTime = 0;
        this.loading = false;
        this.curAmmo = this.maxAmmo;
        if(this.scene instanceof GameScene){
            this.scene.player.emit("finishReload");
        }
        this.lastAmmoReloaded = 0;
    }

    instantLoad(){
        this.hitTracker[0] = 0;
        this.scene.sound.play("end_reload", {volume:0.75});
        this.loadTime = 0;
        this.loading = false;
        this.curAmmo = this.maxAmmo;
        if(this.buffResetConditions.includes("reload")){
            this.purgeBuffs();
        }
        this.lastAmmoReloaded = 0;
    }

    handleOverflow(){
        if(this.overflow > (this.maxCD*(1/this.myBuffs.rof))){
            let cn = Math.trunc(this.overflow/(this.maxCD*(1/this.myBuffs.rof)))
            this.stored += cn;
            this.overflow -= (cn*(this.maxCD*(1/this.myBuffs.rof)));
            this.cooldown = (this.maxCD*(1/this.myBuffs.rof)) - this.overflow;
            if(this.cooldown < 0){
                this.cooldown = 1;
            }
            this.overflow = 0;
        }
    }

    reset(){
        this.bursts = [];
        if(this.buffResetConditions.includes("switch")){
            this.purgeBuffs();
        }
        if(this.loadTime > 0) {
            this.loadTime = this.maxLoad;
            if(this.scene instanceof GameScene){
                this.loadTime = Math.trunc(this.loadTime*(1/(1+this.scene.player.reloadHaste)));
            }
        }
        this.handleSwapAway();
    }

    switchTo(){
        this.handleSwapTowards();
    }

    handleSwapTowards(){
        if(this.hasPassive("Prepackaged", true)){
            if(this.myOwner != null){
                this.myOwner.notify("dmgres", 0.1);
            }
        }
    }

    handleSwapAway(){
        if(this.hasPassive("Prepackaged", true)){
            if(this.myOwner != null){
                this.myOwner.notify("dmgres", -0.1);
            }
        }
    }

	notify(type: string, amt: number){
        if(type == "kill"){
            this.updateKillPassives(amt);
        }
	}

    updateKillPassives(n: number){
        if(this.activePassives.includes("Indecency")){
            let start = this.killTracker[0];
            this.killTracker[0] += n;
            if(this.killTracker[0] > this.killTracker[1]){
                this.killTracker[0] = this.killTracker[1];
            }
            let diff = this.killTracker[0] - start;
            if(diff > 0){
                this.myBuffs.pierce += (0.02)*diff;
            }
        }
    }

    purgeBuffs(){
        this.myBuffs = structuredClone(this.baseBuffState);
        this.buffList = [];
        this.killTracker[0] = 0;
        this.hitTracker[0] = 0;
    }

    fire(){

    }

    upgrade(){

    }

    processAugments(){

    }

}