import * as z from "zod";
export const Augment = z.object({
    name: z.string(),
    index: z.number(),
    level: z.number(),
    maxlv: z.number(),
    lvcap: z.number(),
    desc: z.string()
});
export type Augment = z.infer<typeof Augment>;

export const PassiveAbility = z.object({
    name: z.string(),
    desc: z.string(),
    activated: z.boolean(),
});
export type PassiveAbility = z.infer<typeof PassiveAbility>;

export const NumberList = z.array(z.number());
export type NumberList = z.infer<typeof NumberList>;

export const WeaponEntry = z.object({
    gID: z.number(),
    wID: z.number(),
    augs: z.array(Augment),
    passives: z.array(PassiveAbility),
});
export type WeaponEntry = z.infer<typeof WeaponEntry>;

export const WeaponEntryList = z.array(WeaponEntry);
export type WeaponEntryList = z.infer<typeof WeaponEntryList>;

export const AchEntry = z.object({
    name: z.string(),
    unlocked: z.boolean(),
});
export type AchEntry = z.infer<typeof AchEntry>;

export const AchList = z.array(AchEntry);
export type AchList = z.infer<typeof AchList>;

export const TempSave = z.object({
    version: z.string(),
    curGunID: z.number(),
    boxCount: z.number(),
    lootBoxes: z.array(z.number()),
    widgets: z.number(),
    money: z.number(),
    defaultGunValues: z.array(WeaponEntry),
    gunListKeys: z.array(z.number()),
    gunListValues: z.array(WeaponEntry),
    soldGunKeys: z.array(z.number()),
    soldGunValues: z.array(WeaponEntry),
    achievements: z.array(AchEntry),
});
export type TempSave = z.infer<typeof TempSave>;


export function includesProperty<X extends {}, Y extends PropertyKey> (obj: X, prop: Y): 
obj is X & Record<Y, unknown>{
    return obj.hasOwnProperty(prop);
}
