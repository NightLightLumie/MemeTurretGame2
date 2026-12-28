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