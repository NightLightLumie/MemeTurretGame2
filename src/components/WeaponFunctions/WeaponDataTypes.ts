import { Augment, PassiveAbility } from "../DataTypes";

export interface BurstTracker {
    amt: number;
    curCD: number;
    maxCD: number;
    special: boolean;
    ignoreAmmo: boolean;
    overflow: number;
    stored: number;
}

export interface BuffState {
    rof: number;
    dmg: number;
    dh: number;
    crit: number;
    pierce: number;
}

export interface Buff {
    name: string;
    type: string;
    duration: number[];
    cooldown: number[];
    amount: number;
    deleteMe: boolean;
}

export interface HitLog{
    cooldown: number;
    weaponID: number;
}

export interface DmgStack{
    type: number;
    damage: number;
    curhits: number;
    maxhits: number;
    image: Phaser.GameObjects.Image;
    arpen: [number,number];
    slay: number;
    drawsize: number;
    bop: boolean;
    alpha: number;
    sound: string;
    explode: string;
}

export interface HitEffectInfo{
    spr: string;
    flen: number;
    maxFrames: number;
    sound: string;
}

export interface WeaponParams{
    type: number; name: string; class: string; dmg: number; spd:number; rof: number; spcd: number[]; shots: number; pen: number, pcd: number; clip: number; load: number; width: number; rad: number;
    acc: number; arpen: [number, number]; crit: [number, number]; ele: string; btype: [string,number,number], onhit: number; weight: number; rarity: number; burst: [number, number]; dot: DotParams[]; 
    augs: number[]; augcost: number; customaug: Augment; passives: PassiveAbility[];
}

export interface DotParams{
    key: string;
    initTicks: number;
    maxTicks: number;
    
    initDamage: number;
    maxDamage: number;

    tickTime: number;

    tickInc: number;
    damageInc: number;

    tags: string[];
    sound: string;
    pen: [number, number];
    slay: number;
}