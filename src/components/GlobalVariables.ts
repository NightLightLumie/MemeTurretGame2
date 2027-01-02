import { WeaponParams } from "./WeaponFunctions/WeaponDataTypes";
import { WeaponButton } from "./WeaponFunctions/WeaponButton";
import { Armory, GUN_ID_MIN } from "./WeaponFunctions/Armory";
import { WeaponEntry, Augment, PassiveAbility, TempSave, includesProperty, WeaponEntryList, NumberList, AchEntry, AchList } from "./DataTypes";
import { maxFrom } from "./TurretMath";
import { string } from "zod";

export interface ItemParams{
    id: number;
    name: string;
    spr: string[];
    curLevel: number;
    maxLevel: number;
    desc: string;
    upgradeDesc: string;
}

export class GlobalVariables {

    public version: string = "alpha_0.1.3";
    public curGunID: number = -999999999;
    public inv: Armory;
    public maxAugOverLevel: number = 13;
    public maxAugLevel: number = 10;
    public boxCount: number = 0;
    public money: number = 10000;
    public widgets: number = 10;
    public skipcutscenes: boolean;
    public quickplay: boolean;

    public earnedAchievements: string[] = [];

    public achievementQueue: string[] = [];

    public globalTotals: {
        kills: number;
        totalwidgets: number;
        moneyspent: number;
        revives: number;
        damagedealt: number;

        magicCrits: number;

    } = {
        kills: 0,
        totalwidgets: 0,
        moneyspent: 0,
        revives: 0,
        damagedealt: 0,

        magicCrits: 0,
    }

    public expTable:{
        pistol: number,
        smg: number,
        shotgun: number,
        assault: number,
        lmg: number,
        sniper: number,
        blaster: number,
        rocket: number,
        jet: number,
        special: number,
    } = {
        pistol: 0,
        smg: 0,
        shotgun: 0,
        assault: 0,
        lmg: 0,
        sniper: 0,
        blaster: 0,
        rocket: 0,
        jet: 0,
        special: 0,
    }

    public defaultItem: ItemParams = {id: -999, name: "default", spr: ["itemtile", "itemtile"], curLevel:0, maxLevel:10, desc:"DEFAULT", upgradeDesc: "DEFAULT"};

    public infItemList: ItemParams[] = [
        {id: -1, name: "Medkit", curLevel:-1, spr: ["item_gr", "medkit"], maxLevel:-1, desc:"Restore 50% of your max HP.", upgradeDesc: ""},
        {id: -2, name: "Spinach", spr: ["item_gr", "spinach"], curLevel:-1, maxLevel:-1, desc:"Increases max HP by 2.5%. Can be stacked indefinitely and does not occupy an item slot. Get two stacks if your items are fully upgraded.", upgradeDesc: ""},
        {id: -3, name: "Huge Rod", spr: ["item_rd", "hugerod"], curLevel:-1, maxLevel:-1, desc:"Increases spell power by 3.25%. Can be stacked indefinitely and does not consume an item slot. Get two stacks if all your items are fully upgraded.", upgradeDesc: ""},
        {id: -4, name: "Hi-Power Rounds", spr: ["item_rd", "hipowerrounds"], curLevel:-1, maxLevel:-1, desc:"Increases gun damage by 2.5%. Can be stacked indefinitely and does not consume an item slot. Get two stacks if if all your items are fully upgraded.", upgradeDesc: ""},

    ];

    public spellItems: string[] =
    ["Ultrasonic Shield", "Reactive Barrier", "Gun-Fu", "Explosive Magazine", "Rune Circle", "Ratflakker", "Fidget Spin", "Prism of Stars", "Cast Gun", "Kobold Mini-Nova",
    "Sticky Bomb", "Arrow Raid", "Basic Attack Magic", "Arcane Missile", "Danmaku Charm"];

    public itemList: ItemParams[] = [
        {id: 0, name: "Cancel Death", spr: ["item_gr", "canceldeath"], curLevel:0, maxLevel:10, desc:"Press ''x'' immediately after being hit to negate fatal damage (250 ms window). If activated, become invulnerable for 5s. 60s cd. Activating too early grants 0.25s of invulnerability and places this ability on full cooldown.", upgradeDesc: "+50 ms window. -1.5s cd."},
        {id: 1, name: "Mandrake", spr: ["item_gr", "mandrake"], curLevel:0, maxLevel:10, desc:"Defeating an enemy heals you for 1% of its max hp rounded down, up to a cap of 10 per enemy. 1s cd.", upgradeDesc: "-0.05s cd. +1.5 healing cap."},
        {id: 2, name: "Aspect of the Worm", spr: ["item_gr", "wormaspect"], curLevel:0, maxLevel:10, desc:"Heal for 1% max HP per second.", upgradeDesc: "+0.01% max HP regen per second."},
        {id: 3, name: "Ultrasonic Shield", spr: ["item_gr", "ultrasonicbarrier"], curLevel:0, maxLevel:10, desc:"Gain a slowly recharging shield equal to 25% of your max HP. The shield regenerates at a rate equal to 1% max HP per second. Benefits from spell power boosts. Regen is disabled for 3s on taking damage.", upgradeDesc: "+3.5% max HP shielding. +0.3% max HP shield regen rate."},
        {id: 4, name: "Reactive Barrier", spr: ["item_gr", "reactivebarrier"], curLevel:0, maxLevel:10, desc:"Negates one hit every 60s, retaliating for 5x the damage negated in a moderate radius around you.", upgradeDesc: "+1x damage multiplier. -5s cd. "},
        {id: 5, name: "Yin-Yang Orb", spr: ["item_gr", "yinyangorb"], curLevel:0, maxLevel:10, desc:"Shrink your hitbox against projectiles by 25%. Projectiles that hit you have a 10% chance to be negated.", upgradeDesc: "Shrink hitbox by an additional 5%. +1% negation chance."},
        {id: 6, name: "Zoomies", spr: ["item_gr", "zoomies"], curLevel:0, maxLevel:10, desc:"Gain 30% movement speed and 15% reload haste.", upgradeDesc: "+9% additional movement speed and 4.5% reload haste."},
        {id: 7, name: "Fortify", spr: ["item_gr", "fortify"], curLevel:0, maxLevel:10, desc:"Reduce incoming damage by 10%.", upgradeDesc: "+2% additional damage resistance."},
        {id: 8, name: "Phoenix's Tail", spr: ["item_gr", "phoenixtail"], curLevel:0, maxLevel:0, desc:"Grants 3 extra lives. The last life grants 1% regen per second if under 25% HP.", upgradeDesc: "+2.5% emergency regeneration HP threshold."},
        {id: 9, name: "Light Dragon's Blessing", spr: ["item_gr", "lightdragon"], curLevel:0, maxLevel:10, desc:"Take +100% extra damage, but damage can't exceed 25% of your hp per hit.", upgradeDesc: "Extra damage taken reduced by 8%. HP damage cap decreased by 1.25%."},
        {id: 10, name: "Binding Shots", spr: ["item_gr", "bindingshots"], curLevel:0, maxLevel:10, desc:"Injured enemies deal 15% less damage.", upgradeDesc: "+2% additional damage reduction."},
        {id: 11, name: "Gun-Fu", spr: ["item_gr", "gunfu"], curLevel:0, maxLevel:10, desc:"Gain a shield after reloading. The more ammo reloaded, the larger the shield, starting at 50 + 2 shield points per ammo (max 650). Benefits from spell power boosts. 30s cd.", upgradeDesc: "+0.2 shield per ammo. -1.75s cd."},
        {id: 12, name: "Focus Sash", spr: ["item_gr", "focussash"], curLevel:0, maxLevel:10, desc:"The next lethal hit is negated if you are above 25% hp. Heal for 25% max HP and gain 1s invulnerability on activation. 180s cd.", upgradeDesc: "-2.5% hp required to be active. -6s cd."},
        {id: 13, name: "Eat Cement", spr: ["item_gr", "eatcement"], curLevel:0, maxLevel:10, desc:"Every 10 spell casts stores a stack, 15s cd. On hit, consume a stack to brace the attack and receive -50% damage.", upgradeDesc: "+3% damage mitigation. -1s cd."},
        {id: 14, name: "Vaccine", spr: ["item_gr", "vaccine"], curLevel:0, maxLevel:10, desc:"Grants invulnerability frames upon being hit by an enemy attack, 150 ms duration.", upgradeDesc: "+20 ms duration."},
        {id: 15, name: "Disproportionation", spr: ["item_gr", "disproportionation"], curLevel:0, maxLevel:10, desc:"20% of damage taken to HP is converted to red health. Red health regenerates at 2.5% max HP per second. If more damage is taken, an additional 25% is also dealt to remaining red health.", upgradeDesc: "+6% damage converted to red health."},
        
        {id: 16, name: "Explosive Magazine", spr: ["item_rd", "fireball"], curLevel:0, maxLevel:10, desc:"Release a random spread of 6 fireballs when reloading, dealing 750 damage each.", upgradeDesc: "+250 damage per fireball."},
        {id: 17, name: "Rune Circle", spr: ["item_rd", "runecircle"], curLevel:0, maxLevel:10, desc:"Deals damage equal to 200% of your current health every 5 seconds in a moderate radius around you.", upgradeDesc: "+80% current health as damage. -0.3s cd."},
        {id: 18, name: "Ratflakker", spr: ["item_rd", "ratflakker"], curLevel:0, maxLevel:10, desc:"Detonates a shrapnel burst at the cursor, dealing 85 spell damage, and two follow-up bursts each dealing the same amount as gun damage. Triple damage against UFOs. 0.75s cd.", upgradeDesc: "-0.05s cd. +2 damage per burst. +1 additional burst."},
        {id: 19, name: "Fidget Spin", spr: ["item_rd", "fidgeter"], curLevel:0, maxLevel:10, desc:"Release two rotating shuriken dealing 150 damage and piercing up to 3 enemies. 4s cd. Release an additional shuriken whenever you take damage equal to 15% max HP. Enemies hit by shuriken are also stabbed by 3 kunai after a 0.5s delay, each doing the same damage.", upgradeDesc: "+30 damage. -0.3s cd."},
        {id: 20, name: "Void Dragon's Blessing", spr: ["item_rd", "voiddragon"], curLevel:0, maxLevel:10, desc:"The first instance of weapon damage on an enemy smites it for 15% of its max health, ignoring resistances. Deals 50% damage to bosses.", upgradeDesc: "+1% max HP damage."},
        {id: 21, name: "Prism of Stars", curLevel:0, spr: ["item_rd", "starprism"], maxLevel:10, desc:"Fire stars in cardinal, then intercardinal directions every 5 gun shots, up once every 0.5s. Each star does 350 damage and pierces through enemies.", upgradeDesc: "+80 damage per star. -0.015s cd."},
        {id: 22, name: "Cast Gun", spr: ["item_rd", "castgun"], curLevel:0, maxLevel:10, desc:"Spell projectiles deal additional gun damage equivalent to 100 + 50% of your current weapon's damage (up to 350).", upgradeDesc: "+10 damage, +5% current weapon damage."},
        {id: 23, name: "Kobold Mini-Nova", spr: ["item_rd", "koboldmininova"], curLevel:0, maxLevel:10, desc:"Deal 20 damage per second to all enemies on the field. Ignores resistances.", upgradeDesc: "+8 damage per second."},
        {id: 24, name: "Sticky Bomb", spr: ["item_rd", "stickybomb"], curLevel:0, maxLevel:10, desc:"Enemies struck by your spell projectiles explode after 2s for 100 additional damage in a small area.", upgradeDesc: "+20 damage."},
        {id: 25, name: "Echolocator", spr: ["item_rd", "echolocator"], curLevel:0, maxLevel:10, desc:"Gun damage increases spell damage by 10%, stacking up to 10 times. Spell damage increases gun damage by 5%, stacking up to 10 times. 1s cd per stack. Stacks last 10s.", upgradeDesc: "+1% spell damage and +0.5% gun damage per stack. +1s duration of stacks."},
        {id: 26, name: "Arrow Raid", spr: ["item_rd", "arrowraid"], curLevel:0, maxLevel:10, desc:"Fires a spread of 3 arrows from your gun every 1200 pixels moved, up to once per second. Each arrow deals 495 damage and penetrates up to 3 enemies. Every other arrow deals gun damage.", upgradeDesc: "+50% chance for an additional arrow."},
        {id: 27, name: "Basic Attack Magic", spr: ["item_rd", "basicmagic"], curLevel:0, maxLevel:10, desc:"Fires a vertical or horizontal magic blast through cursor every 5s, dealing 550 damage and piercing enemies. 20% chance to critically strike for double damage.", upgradeDesc: "+100 dmg per blast. -0.46s cd. +3% crit chance."},
        {id: 28, name: "Lava Bucket", spr: ["item_rd", "lavabucket"], curLevel:0, maxLevel:10, desc:"Randomly spawns a lava puddle within a moderate radius every 15 seconds. The puddle deals 1000 damage per second to enemies touching it.", upgradeDesc: "+475 damage per second. -1s cd."},
        {id: 29, name: "Ultravibration", spr: ["item_rd", "ultravibration"], curLevel:0, maxLevel:10, desc:"Enemies under 10% hp are executed upon taking damage and grant extra gold. Bosses have half the execute threshold.", upgradeDesc: "+1% execute threshold."},
        {id: 30, name: "Arcane Missile", spr: ["item_rd", "arcanemissile"], curLevel:0, maxLevel:10, desc:"Automatically attack the closest enemy in range with magic missiles. Each missile deals 750 damage. 3s cd.", upgradeDesc: "+60 damage. -0.25s cd."},
        {id: 31, name: "Danmaku Charm", curLevel:0, spr: ["item_rd", "danmakucharm"], maxLevel:10, desc:"Empowers your next gunshot to explode in a ring of 16 random bullets. The enemy directly struck can only be hit by 50% of the bullets. Each bullet does 280 damage. 8s cd.", upgradeDesc: "+1 bullets fired. -0.675s cd."},

    ];

    public achievements: [string,string,boolean,string,string][] = [
        ["Challenger Deep", "a1_panel", false, "No. 1: Rewarded for being stalwart enough to see the end.", "No. 1: A dedication for someone strong enough to brave the the hellish depths. Did you find it satisfying?"], // get to wave 10
        ["Baby Steps", "a2_panel", false, "No. 2: Rewarded for breaking ground on your journey.", "No. 2: Honestly, it's impressive to even play past the tutorial."], // see a new wave for the first time
        ["Having a Bad Time", "a3_panel", false, "No. 3: Rewarded for tasting the dirt of utter defeat.", "No. 3: It's a beautiful day outside. Birds are singing, flowers are blooming..."], // die on the first wave
        ["Unionized", "a4_panel", false, "No. 4: Rewarded for overcoming a bigger obstacle.", "No. 4: Bosses are a despised type of person these days, but are villainous bosses better or worse than normal ones? "], // defeat a boss for the first time
        ["Skeptic", "a5_panel", false, "No. 5: Rewarded for becoming a scourge of the skies.", "No. 5: Obviously, UFOs don't exist. These are just disguised debris, but they don't have any life or bomb pieces this time..."], // kill 100 UFOs in a single run
        ["Atlas of Catalan", "a6_panel", false, "No. 6: Rewarded for working towards your true goal (and fantastic wealth).", "No. 6: Surely this is enough to advance the story...? I wonder how many dragons and kobolds it took to make all of these."], // carry over 999 widgets
        ["Skinner Box", "a7_panel", false, "No. 7: Rewarded for indulging in a precious bounty.", "No. 7: The most dangerous part of the game. Hopefully your temptations were rewarded. Don't gamble, kids."], // open a super mega loot box
        ["Power Creep", "a8_panel", false, "No. 8: Rewarded for holding an instrument of destruction.", "No. 8: Well, the enemies also power creep you back so it's only fair right?"], // unlock all of a gun's passive and augment slots
        ["Beehive Barrier", "a9_panel", false, "No. 9: Rewarded for a defense that would never break, even if the world were turned upside down.", "No. 9: Shields are pretty strong in this game, but if only it also reduced incoming damage to 10, then you'd be...?"], // shield over 100% max HP
        ["Otterly Cursed", "a10_panel", false, "No. 10: Rewarded for incredibly bad luck.", "No. 10: Yes, it's actually pseudo-RNG, so you can just blame the algorithm if it makes you feel better."], // explode more than 100 widgets in one attempt
        ["Just a Flesh Wound", "a11_panel", false, "No. 11: Rewarded for patching up many injuries.", "No. 11: After all, your health comes first (even at the cost of levels)."], // buy 10 or more medkits in a single run
        ["% HP Damage is OP", "a12_panel", false, "No. 12: Rewarded for gaining the power to slay even the healthiest enemies.", "No. 12: The culmination of 300 years of balancing."], // max level void dragon's blessing and ultravibrator
        ["Suzaku", "a13_panel", false, "No. 13: Rewarded for expertise in the art of revival.", "No. 13: Word out there is that phoenixes are pretty hot."], // revive with phoenix's tail 13 times
        ["Questionable Choice", "a14_panel", false, "No. 14: Rewarded for embracing an unconventional item set.", "No. 14: Who reads all this text anyway? Just buy what looks the most fun."], // buy echolocator without any damage spells
        ["Touhou Reflexes", "a15_panel", false, "No. 15: Rewarded for a show of impressive reflexes in the face of danger.", "No. 15: You've seen some danmaku before, haven't you...?"], // cancel death 3 times in a row
        ["Zoltraak", "a16_panel", false, "No. 16: Rewarded for mastery of basic spells.", "No. 16: Basic attacks are enough for the goons of this era."], // crit 1000 times with Basic Attack Magic
        ["Punish Me", "a17_panel", false, "No. 17: Rewarded for one who has eaten countless hits to the face.", "No. 17: I suppose it -does- look somewhat like a tank..."], // take 20000 damage in a single run
        ["Minimalist", "a18_panel", false, "No. 18: Rewarded for making do with absolutely nothing.", "No. 18: Oh, you're that type of player. Remember to take a shower and hydrate."], // defeat a boss without carrying any items
        ["Broken Keyboard", "a19_panel", false, "No. 19: Rewarded for a warrior who only needs one weapon.", "No. 19: No, but really, why would you do this...? Just go play the first game at this point."], // defeat a boss without switching guns
        ["Biblical Greed", "a20_panel", false, "No. 20: Rewarded for taking home an immense amount of plunder.", "No. 20: Greed may not be good, but it's not so bad either."], // exit a run with over 20 lootboxes
        ["Repeat Customer", "a21_panel", false, "No. 21: Rewarded to someone who has taken a shine to the game.", "No. 21: Now, you have something to lose if it ever becomes back-incompatible. Just imagine, all those hours grinding, surely the dev would be careful, right...?"], // load the game
        ["Time Traveler", "a22_panel", false, "No. 22: Rewarded to someone who takes a leap into modernity.", "No. 22: Gambling with your save file is brave. Don't make a habit of it (but thanks for sticking around)! At least it's not sacrificing the save data for a complete stranger, surely no one would do that..."], // load the game from an old version
        ["Vanity", "a23_panel", false, "No. 23: Rewarded for keeping track of your progress.", "No. 23: It's not actually that vain to keep an eye on your progress. Well, unless you checked this without really playing yet, then that'd be a little cringe, like pretending to be an animal on the internet, or watching anime, or something like that."], // check your achievements

    ]

    public augmentWeights: number[][] = [
        [0, 2], // default
        [1, 2], // impact
        [2, 3], // barrage
        [3, 4], // magazine
        [4, 3], // swiftload
        [5, 2], // melter
        [6, 3], // flaying
        [7, 2], // razor shot
        [8, 3], // demolition
        [9, 3], // penetrator
        [10, 4], // concentration
        [11, 2], // critical eye
        [12, 4], // merciless
        [13, 2], // trickshot
        [14, 3], // focus
        [15, 3], // tactician
        [16, 4], // power assist
        [17, 3], // slayer
        [18, 2], // special augment
    ];

    public lootBoxes: number[] = [0];

    public lootTable: number[][] = [

    ]



    public defaultParam: WeaponParams = {type:0,name:"Lutra",class:"pistol", dmg: 1, spd: 10000, rof: 5, spcd: [-1, 1000, 10, 10000], shots: 1, pen: 1, pcd: -999, clip: 18, load: 1.5, width: 1, rad: 1, acc: 0,
     arpen: [0,0], crit: [0,1], ele: "physical", btype: ["pbullet", 64, 32], onhit:0, weight: 0, rarity: 1, burst:[1,1], dot: [], augcost: 0.25, augs: [0,1,1,1,1,0,1,0,0,1,0,0,0,0,0,0,0,0,0], customaug: {name: "default", index: 0, level: 0, maxlv: 10, lvcap: 10, desc: ""}, passives: []};


    public augCosts: Map<string,number[]> = new Map([
        ["default", [0,0]],
        ["Impact", [7500,7500]],
        ["Barrage", [7500,7500]],
        ["Magazine", [5000,6500]],
        ["Swiftload", [5000,6500]],
        ["Melter", [7500,7500]],
        ["Flaying", [3500,5000]],
        ["Razor Shot", [5000,6500]],
        ["Demolition", [5000,6500]],
        ["Penetrator", [7500,7500]],
        ["Concentration", [1500,2500]],
        ["Critical Eye", [7500,7500]],
        ["Merciless", [7500,7500]],
        ["Trickshot", [5000,6500]],
        ["Focus", [5000,6500]],
        ["Tactician", [5000,6500]],
        ["Power Assist", [1500,2500]],
        ["Slayer", [3500,5000]],
    ]); 

    public augList: Augment[] = [
        {name: "default", index: 0, level: 0, maxlv: 10, lvcap: 10, desc: ""},
        {name: "Impact", index: 1, level: 0, maxlv: 10, lvcap: 10, desc: "Increased base damage. +10% per upgrade."}, //base damage, +10% each
        {name: "Barrage", index: 2, level: 0, maxlv: 10, lvcap: 10, desc: "Increased rate of fire. +10% per upgrade."}, //RoF, +10% each
        {name: "Magazine", index: 3, level: 0, maxlv: 10, lvcap: 10, desc: "Additional magazine capacity. +10% per upgrade."}, //Capacity, +10% each
        
        {name: "Swiftload", index: 4, level: 0, maxlv: 10, lvcap: 10, desc: "Faster reload speed. +10% per upgrade"}, //Reload, -5% each
        {name: "Melter", index: 5, level: 0, maxlv: 10, lvcap: 10, desc: "Additional damage over time. +10% per upgrade"}, //DoT damage, +10% each
        {name: "Flaying", index: 6, level: 0, maxlv: 10, lvcap: 10, desc: "Ignores a portion of resistances. +1 flat armor ignore and +5% armor ignore per upgrade."}, //Armor pen, +5% each
        {name: "Razor Shot", index: 7, level: 0, maxlv: 10, lvcap: 10, desc: "Increased on-hit damage. +10% and +3 flat damage per upgrade."}, //On hit damage, +10% each
        
        {name: "Demolition", index: 8, level: 0, maxlv: 10, lvcap: 10, desc: "Enlarged blast radius. +5% per upgrade."}, //Blast radius, +5% each
        {name: "Penetrator", index: 9, level: 0, maxlv: 10, lvcap: 10, desc: "Increases penetration capability. +10% per upgrade."}, //Pierce, +10% each
        {name: "Concentration", index: 10, level: 0, maxlv: 10, lvcap: 10, desc: "Increased accuracy. +10% per upgrade."}, //Accuracy cone, -5% each
        {name: "Critical Eye", index: 11, level: 0, maxlv: 10, lvcap: 10, desc: "Additional base critical hit chance. +2.5% per upgrade."}, //Crit chance, +2.5% each
        
        {name: "Merciless", index: 12, level: 0, maxlv: 10, lvcap: 10, desc: "Increased total critical hit damage. +6% per upgrade."}, //Crit damage, +10% each
        {name: "Trickshot", index: 13, level: 0, maxlv: 10, lvcap: 10, desc: "Additional direct hit (+25% dmg) chance. +10% per upgrade"}, //Direct shot (+25% dmg) chance, +1% each
        {name: "Focus", index: 14, level: 0, maxlv: 10, lvcap: 10, desc: "Increased special shot recharge rate and cooldown. +10% per upgrade."}, //Special ammo recharge rate and RoF, +10% each
        {name: "Tactician", index: 15, level: 0, maxlv: 10, lvcap: 10, desc: "Increased special shot damage. + 15% per upgrade."}, //Special ammo damage, +10% each
        
        {name: "Power Assist", index: 16, level: 0, maxlv: 10, lvcap: 10, desc: "Increased movement speed while holding weapon. Stacks additively with movement penalties. +5% per upgrade."}, //reduces movement penalty, -5% each
        {name: "Slayer", index: 17, level: 0, maxlv: 10, lvcap: 10, desc: "Increased damage to bosses and elite enemies. +10% per upgrade."}, //Boss and elite damage, +2.5% each
        {name: "CUSTOM", index: 18, level: 0, maxlv: 10, lvcap: 10, desc: "Unlock a custom feature of the gun."},
    ];


    /*
        augs for: 
        generic anything -      [0,1,1,1, 1,0,1,1, 0,1,1,1, 1,1,0,0, 1,1,0]
        dot weapons -           [0,1,1,1, 1,1,1,1, 0,1,1,1, 1,1,0,0, 1,1,0]
        blast weapons(nocrit) - [0,1,1,1, 1,0,1,1, 1,1,1,0, 0,1,0,0, 1,1,0]
        blast weapons(crit)   - [0,1,1,1, 1,0,1,1, 1,1,1,0, 0,1,0,0, 1,1,0]
        snipers -               [0,1,1,1, 1,0,1,1, 0,1,0,1, 1,1,0,0, 1,1,0]  
    */
    public gunList: Map<number,WeaponParams> = new Map([
        //starting weps
        [0, {type:0,name:"WS-Lontra",class:"pistol", dmg: 115, spd: 20000, rof: 5, spcd: [-1, 1000, 10, 10000], shots: 1, pen: 1, pcd: 20, clip: 18, load: 1.25, width: 1, rad: 1,
         acc: 2, arpen: [0,0], crit: [0.001,2.75], ele: "kinetic", btype: ["pbullet", 64, 32], onhit: 0, weight: 0, rarity: 1, burst:[1,1], dot: [], augcost: 0.25, augs: [0,1,1,1, 1,0,1,1, 0,1,1,1, 1,1,0,0, 1,1,0], customaug: {name: "default", index: 18, level: 0, maxlv: 10, lvcap: 10, desc: ""}, 
         passives: [{name: "Hi-Point", desc: "Base damage increased by 30%. Base pierce increased by 1.", activated: false}]}],
        [1, {type:1,name:"WS-Windmill",class:"smg", dmg: 95, spd: 20000, rof: 8, spcd: [-1, 1000, 10, 10000], shots: 1, pen: 1.5, pcd: -999, clip: 32, load: 1.25, width: 1, rad: 1,
         acc: 6.5, arpen: [0,0], crit: [0.001,1.75], ele: "kinetic", btype: ["pbullet", 64, 32], onhit: 0, weight: 0.025, rarity: 1, burst:[1,1], dot: [], augcost: 0.5, augs: [0,1,1,1, 1,0,1,1, 0,1,1,1, 1,1,0,0, 1,1,0], customaug: {name: "default", index: 18, level: 0, maxlv: 10, lvcap: 10, desc: ""}, 
         passives: [{name: "Full Tilt", desc: "Magazine size increased by 25% and rate-of-fire increased by 10%. Hits further increase the rate-of-fire by 4% each, up to 40%. Bonus resets on switch or reload.", activated: false}]}],
        [2, {type:2,name:"ANTIK",class:"shotgun", dmg: 115, spd: 20000, rof: 2.5, spcd: [-1, 1000, 10, 10000], shots: 6, pen: 1.5, pcd: -999, clip: 6, load: 2.5, width: 1, rad: 1,
         acc: 17.5, arpen: [0,0], crit: [0.001,1.5], ele: "kinetic", btype: ["pbullet", 64, 32], onhit: 0, weight: 0.125, rarity: 1, burst:[1,1], dot: [], augcost: 1, augs: [0,1,1,1, 1,0,1,1, 0,1,1,1, 1,1,0,0, 1,1,0], customaug: {name: "default", index: 18, level: 0, maxlv: 10, lvcap: 10, desc: ""}, 
         passives: [{name: "Timeless", desc: "+2 pellets and +1 flat rate of fire",activated:false}]}],
        [3, {type:3,name:"WS-Broadhead",class:"sniper", dmg: 730, spd: 50000, rof: 1.75, spcd: [-1, 1000, 10, 10000], shots: 1, pen: 3.25, pcd: -999, clip: 7, load: 2.65, width: 1, rad: 1,
         acc: 0, arpen: [5,0], crit: [0.001,3], ele: "kinetic", btype: ["pbullet", 64, 32], onhit: 0, weight: 0.225, rarity: 1, burst:[1,1], dot: [], augcost: 1, augs: [0,1,1,1, 1,0,1,1, 0,1,0,1, 1,1,0,0, 1,1,0], customaug: {name: "default", index: 18, level: 0, maxlv: 10, lvcap: 10, desc: ""}, passives: [
            {name: "Long Bolts", desc: "+40% crit chance",activated:false}]}],
        [4, {type:4,name:"BJURÖN",class:"assault", dmg: 175, spd: 28000, rof: 6, spcd: [-1, 1000, 10, 10000], shots: 1, pen: 2.5, pcd: -999, clip: 40, load: 2, width: 1, rad: 1,
         acc: 2.5, arpen: [2,0], crit: [0.001,2.5], ele: "kinetic", btype: ["pbullet", 64, 32], onhit: 0, weight: 0.125, rarity: 1, burst:[1,1], dot: [], augcost: 1, augs: [0,1,1,1, 1,0,1,1, 0,1,1,1, 1,1,0,0, 1,1,0], customaug: {name: "default", index: 18, level: 0, maxlv: 10, lvcap: 10, desc: ""}, 
         passives: [{name: "Clearance", desc: "Hits from this weapon have a 30% chance to deal damage twice.", activated: false}]}],
        [5, {type:5,name:"WS-Cropper",class:"lmg", dmg: 190, spd: 28000, rof: 6, spcd: [-1, 1000, 10, 10000], shots: 1, pen: 2.5, pcd: -999, clip: 75, load: 2.75, rad: 1,
         width: 1, acc: 7, arpen: [3,0], crit: [0.001,2.75], ele: "kinetic", btype: ["pbullet", 64, 32], onhit: 0, weight: 0.275, rarity: 1, burst:[1,1], dot: [], augcost: 0.75, augs: [0,1,1,1, 1,0,1,1, 0,1,1,1, 1,1,0,0, 1,1,0], customaug: {name: "default", index: 18, level: 0, maxlv: 10, lvcap: 10, desc: ""}, 
         passives: [{name: "Shear", desc: "+2 flat rate of fire, +1 flat pierce.",activated:false}]}],
        [6, {type:6,name:"LOSSNEN",class:"rocket", dmg: 1655, spd: 4500, rof: 1, spcd: [-1, 1000, 10, 10000], shots: 1, pen: 1, pcd: -999, clip: 2, load: 2.5, width: 1, rad: 320,
         acc: 0.05, arpen: [20,0.15], crit: [0,1], ele: "kinetic", btype: ["pbullet", 64, 32], onhit: 0, weight: 0.3, rarity: 2, burst:[1,1], dot: [], augcost: 1, augs: [0,1,1,1, 1,0,1,1, 1,0,1,0, 0,1,0,0, 1,1,0], customaug: {name: "default", index: 0, level: 18, maxlv: 10, lvcap: 10, desc: ""}, passives: [
            {name: "Wholesale", desc: "+60% total damage",activated:false}]}],
        [7, {type:7,name:"Ottertail",class:"smg", dmg: 235, spd: 22000, rof: 11, spcd: [500, 1000, 25, 10000], shots: 1, pen: 1, pcd: -999, clip: 42, load: 1.75, width: 1, rad: 1,
         acc: 7.5, arpen: [5,0.20], crit: [0.001,1.75], ele: "plasma", btype: ["pbullet_teal_sm", 64, 40], onhit: 0, weight: 0.15, rarity: 7, burst:[1,1], dot: [], augcost: 3.5, augs: [0,1,1,1, 1,0,1,1, 0,1,1,1, 1,1,1,1, 1,1,1], customaug: {name: "Rambunctious", index: 18, level: 0, maxlv: 10, lvcap: 10, desc: "Increased damage when triggering Romp. +25% per upgrade."},
        passives: [{name: "Romp", desc: "Hits from this weapon apply a stack of Romp. At 7 stacks, trigger to deal ", activated: true},
            {name: "Screwdriver", desc: "Alt-fire to shoot a rapid burst of 7 accurate shots.", activated: true},
            {name: "Otter Space", desc: "Each shot inflicts an additional stack of Romp. Triggering Romp restores 2 ammo to the magazine.", activated: false}
        ]}],
        [8, {type:8,name:"NTR-141",class:"pistol", dmg: 60, spd: 20000, rof: 16, spcd: [-1, 1000, 10, 10000], shots: 1, pen: 1, pcd: -999, clip: 21, load: 1, width: 1, rad: 1,
         acc: 2.5, arpen: [0,0], crit: [0.001,2.75], ele: "kinetic", btype: ["pbullet", 64, 32], onhit: 0, weight: 0.05, rarity: 2, burst:[1,1], dot: [], augcost: 0.75, augs: [0,1,1,1, 1,0,1,1, 0,1,1,1, 1,1,0,0, 1,1,0], customaug: {name: "default", index: 18, level: 0, maxlv: 10, lvcap: 10, desc: ""}, 
         passives: [{name: "Quality and Quantity", desc: "+32 flat on-hit damage", activated: false}]}],

        [9, {type:9,name:"Two-Fanged Wolf",class:"lmg", dmg: 192.5, spd: 20000, rof: 7, spcd: [-1, 1000, 10, 10000], shots: 2, pen: 2, pcd: -999, clip: 70, load: 1.65, width: 1, rad: 1,
         acc: 1.5, arpen: [5,0.15], crit: [0.001,2.75], ele: "kinetic", btype: ["pbullet", 64, 32], onhit: 0, weight: 0.2, rarity: 6, burst:[1,1], dot: [], augcost: 3, augs: [0,1,1,1, 1,0,1,1, 0,1,1,1, 1,1,0,0, 1,1,0], customaug: {name: "default", index: 18, level: 0, maxlv: 10, lvcap: 10, desc: ""}, 
         passives: [{name: "Snaggletooth", desc: "50% chance to fire a third, inaccurate shot with 35% increased critical strike chance.", activated: true},
            {name: "Pack Tactics", desc: "All shots will critically strike if any shot rolls a critical strike.", activated: true},
            {name: "Domination", desc: "Third shot fire chance and critical strike chance increased by 35% each.", activated: false},
         ]}],
        [10, {type:10,name:"WS-Crossfade SE",class:"pistol", dmg: 75, spd: 20000, rof: 9, spcd: [-1, 1000, 10, 10000], shots: 1, pen: 1, pcd: -999, clip: 13, load: 1.15, width: 1, rad: 1,
        acc: 8, arpen: [0,0], crit: [0.001,1.5], ele: "kinetic", btype: ["pbullet", 64, 32], onhit: 10, weight: 0.05, rarity: 3, burst:[1,1], dot: [], augcost: 1.5, augs: [0,1,1,1, 1,0,1,1, 0,0,1,1, 1,1,0,0, 1,1,1], customaug: {name: "Split Shot", index: 18, level: 0, maxlv: 10, lvcap: 10, desc: "Additional flat pierce and onhit damage. +0.2 / +2 per level."}, 
        passives: [{name: "Flail", desc: "Randomly fire 1, 2 or 3 projectiles per shot.", activated: true},
            {name: "Havoc", desc: "Can also fire 4 projectiles per shot.", activated: false}
        ]}],
        [11, {type:11,name:"WS-Windmill SE",class:"smg", dmg: 98, spd: 20000, rof: 9, spcd: [500, 1000, 25, 15000], shots: 1, pen: 2.25, pcd: -999, clip: 40, load: 1.5, width: 1, rad: 1,
         acc: 5.5, arpen: [0,0], crit: [0.001,2], ele: "kinetic", btype: ["pbullet", 64, 32], onhit: 0, weight: 0.025, rarity: 2, burst:[1,1], dot: [], augcost: 0.5, augs: [0,1,1,1, 1,0,1,1, 0,1,1,1, 1,1,1,0, 1,1,0], customaug: {name: "default", index: 18, level: 0, maxlv: 10, lvcap: 10, desc: ""}, 
         passives: [{name: "Beyond Tilt", desc: "Alt-fire to gain 40% fire rate for 6s.", activated: true}, {name: "Nimble", desc: "Base reload time decreased by 40%.", activated: false}]}
        ],
        [12, {type:12,name:"TJi v33 'Zazamushi'",class:"shotgun", dmg: 162, spd: 15000, rof: 1.5, spcd: [300, 1000, 50, 5000], shots: 11, pen: 2, pcd: -999, clip: 3, load: 1.05, width: 1, rad: 1,
        acc: 22.5, arpen: [2,0], crit: [0.001,1.5], ele: "kinetic", btype: ["pbullet", 64, 32], onhit: 0, weight: 0.2, rarity: 3, burst:[1,1], dot: [], augcost: 1.5, augs: [0,1,0,0, 0,0,1,1, 0,1,1,1, 1,1,1,0, 1,1,1], customaug: {name: "Stinger", index: 18, level: 0, maxlv: 10, lvcap: 10, desc: "Gain 3 on-hit damage per bonus pierce."}, 
        passives: [{name: "Penetrating Blast", desc: "Alt-fire to consume all current ammo and fire a slug shot that explodes into an equivalent amount of shrapnel. Shrapnel has 1 bonus pierce and instantly refills the magazine after 5 kills.", activated: true}, 
            {name: "Hibachi", desc: "+4 flat clip size.", activated: false}]}
        ],
        [13, {type:13,name:"NTR-67 PS",class:"assault", dmg: 131, spd: 15000, rof: 12.5, spcd: [-1, 1000, 10, 10000], shots: 1, pen: 2, pcd: -999, clip: 50, load: 2.25, width: 1, rad: 1,
        acc: 2.25, arpen: [0,0], crit: [0.001,2], ele: "kinetic", btype: ["pbullet", 64, 32], onhit: 41, weight: 0.15, rarity: 3, burst:[1,1], dot: [], augcost: 1.75, augs: [0,1,1,1, 1,0,1,1, 0,1,1,1, 1,1,1,0, 1,1,0], customaug: {name: "default", index: 18, level: 0, maxlv: 10, lvcap: 10, desc: ""}, 
        passives: [{name: "Teamchat", desc: "On-hit damage also benefits from base damage upgrades.", activated: true}, 
            {name: "Against the Flow", desc: "Hitting an enemy restores 25% of the magazine ammo (rounded down) per second for 2 seconds.", activated: false}]}
        ],
        [14, {type:14,name:"Azuraeus", class:"assault", dmg: 345, spd: 10000, rof: 6, spcd: [-1, 1000, 10, 10000], shots: 1, pen: 2.5, pcd: -999, clip: 70, load: 2.35, width: 1, rad: 220,
        acc: 2.25, arpen: [10,0.15], crit: [0.001,2], ele: "plasma", btype: ["pbullet", 64, 32], onhit: 0, weight: 0.375, rarity: 12, burst:[1,1], dot: [], augcost: 5, augs: [0,1,1,1, 1,0,1,1, 1,1,1,1, 1,1,1,0, 1,1,1], customaug: {name: "Draconic Force", index: 18, level: 0, maxlv: 10, lvcap: 10, desc: "Bullets create cluster explosions dealing 40% of the original damage. +10% additional damage per upgrade."}, 
        passives: [{name: "Blastblight", desc: "Hits with this weapon explode to deal the same damage again.", activated: true},
            {name: "Radical no.212", desc: "Bullets have a 25% chance to split into 3 upon hit.", activated: false}, 
            {name: "Blueshift", desc: "Direct hit damage multiplier doubled. Gain 100% direct hit chance.", activated: false}]}
        ],
        [15, {type:15,name:"NTR-141 ser.H",class:"smg", dmg: 60, spd: 20000, rof: 11.5, spcd: [500, 1000, 50, 10000], shots: 1, pen: 1, pcd: -999, clip: 24, load: 1, width: 1, rad: 1,
         acc: 4.25, arpen: [0,0], crit: [0.001,2.75], ele: "kinetic", btype: ["pbullet", 64, 32], onhit: 52, weight: 0.06, rarity: 2, burst:[1,1], dot: [], augcost: 1.5, augs: [0,1,1,1, 1,0,1,1, 0,1,1,1, 0,1,1,0, 1,1,1], customaug: {name: "Plasteel Magazine", index: 18, level: 0, maxlv: 10, lvcap: 10, desc: "Gain clip size equal to 15% of your firerate (in shots/second). +15% conversion per upgrade."}, 
         passives: [{name: "Jealousy Burst", desc: "Alt-fire to gain 100% critical chance and 2 flat pierce for 5s.", activated: true}, 
            {name: "NTR Dogma", desc: "Firerate upgrades are twice as effective.", activated: false}, 
            {name: "Indecency", desc: "Gain +0.02 flat pierce per enemy killed, up to +2 total. Resets on weapon switch.", activated: false}]}],
        [16, {type:16,name:"Lawson 108",class:"rocket", dmg: 2265, spd: 6000, rof: 0.8, spcd: [-1, 1000, 10, 10000], shots: 1, pen: 1, pcd: -999, clip: 6, load: 1.75, width: 1, rad: 360,
         acc: 0.065, arpen: [25,0.15], crit: [0,1], ele: "kinetic", btype: ["pbullet", 64, 32], onhit: 0, weight: 0.4, rarity: 4, burst:[1,1], dot: [], augcost: 2, augs: [0,1,0,1, 1,0,1,1, 1,0,1,0, 0,1,0,0, 1,1,0], customaug: {name: "default", index: 0, level: 18, maxlv: 10, lvcap: 10, desc: ""}, passives: [
            {name: "Force Multiplier", desc: "Direct hit upgrades are three times as effective.",activated:true},
            {name: "Bodega Blast", desc: "+150 flat blast radius. Gain +0.05% damage per 1 blast radius.",activated:false},
            {name: "Prepackaged", desc: "+10% damage resistance while deployed.",activated:false}]}],
        [17, {type:17,name:"ELDIG",class:"assault", dmg: 425, spd: 15000, rof: 3.25, spcd: [-1, 1000, 10, 10000], shots: 1, pen: 2.5, pcd: -999, clip: 32, load: 1.8, width: 1, rad: 1,
         acc: 3.25, arpen: [5,0], crit: [0.001,2], ele: "fire", btype: ["pbullet_r_med", 64, 52], onhit: 0, weight: 0.225, rarity: 4, burst:[1,1], dot: [{
            key: "ELDIG", initTicks: 3*4, maxTicks: 6*4, initDamage: 165*3, maxDamage: -1, tickTime: 250, tickInc: 1*4, damageInc: 165*3, tags: ["fire", "gun", "dot"], sound: "smallburn", pen: [0,0], slay: 1}], 
            augcost: 1.75, augs: [0,1,1,0, 1,1,1,1, 0,1,1,1, 1,1,0,0, 1,1,0], customaug: {name: "default", index: 18, level: 0, maxlv: 10, lvcap: 10, desc: ""}, 
         passives: [{name: "Slow Burn", desc: "Firerate upgrades are half as effective, but damage upgrades are 50% more effective. +200 flat damage.", activated: true},
            {name: "Piercing Flame", desc: "Fires in a 2-round burst. Bullets completely pierce burning targets.", activated: false}]}],
        [18, {type:18,name:"NTR-3000",class:"smg", dmg: 165, spd: 20000, rof: 10, spcd: [-1, 1000, 10, 10000], shots: 1, pen: 1.25, pcd: -999, clip: 40, load: 3, width: 1, rad: 1,
         acc: 5.5, arpen: [0,0], crit: [0.001,1.75], ele: "plasma", btype: ["pbullet_teal", 64, 32], onhit: 0, weight: 0.125, rarity: 5, burst:[1,1], dot: [], augcost: 2.5, augs: [0,1,1,1, 1,0,1,0, 0,1,1,1, 1,1,0,0, 1,1,0], customaug: {name: "default", index: 0, level: 18, maxlv: 10, lvcap: 10, desc: ""}, 
         passives: [{name: "Lamia", desc: "Each firerate upgrade also grants 0.05 flat pierce.", activated: true}, 
            {name: "Ananta Ammo", desc: "Bullets deal flat on-hit damage equal to 100% of your magazine size.", activated: false}, 
            {name: "Deconstruction", desc: "Disables all other passives. Damage, fire rate, pierce, reload speed and magazine size are doubled.", activated: false}]}],
        [19, {type:19,name:"TJi v8 'Kushiyaki'",class:"sniper", dmg: 780, spd: 24000, rof: 2.5, spcd: [-1, 1000, 10, 10000], shots: 1, pen: 4.5, pcd: -999, clip: 12, load: 2.65, width: 1, rad: 1,
         acc: 1, arpen: [10,0.05], crit: [0.001,3], ele: "fire", btype: ["pbullet_r_med", 64, 52], onhit: 0, weight: 0.275, rarity: 3, burst:[1,1], dot: [{
            key: "TJi v8 'Kushiyaki'", initTicks: 3*4, maxTicks: 3*4, initDamage: 80*3, maxDamage: -1, tickTime: 250, tickInc: 1*4, damageInc: 80*3, tags: ["fire", "gun", "dot"], sound: "smallburn", pen: [0,0], slay: 1}], augcost: 1.5, augs: [0,1,0,1, 1,0,1,1, 0,1,1,1, 1,1,0,0, 1,1,0], customaug: {name: "default", index: 0, level: 18, maxlv: 10, lvcap: 10, desc: ""}, 
         passives: [{name: "Horumon", desc: "+20% crit chance. Crit damage augments also increase base damage by 1% per level.", activated: true}, 
            {name: "Yatai", desc: "Crits return 1 ammo to the magazine on hit, activates once per bullet.", activated: false}]}],
        [20, {type:20,name:"FISKÖ",class:"lmg", dmg: 165, spd: 20000, rof: 8.5, spcd: [-1, 1000, 10, 10000], shots: 1, pen: 2.5, pcd: -999, clip: 120, load: 3, rad: 1,
         width: 1, acc: 4.5, arpen: [0,0], crit: [0.001,2], ele: "kinetic", btype: ["pbullet", 64, 32], onhit: 0, weight: 0.325, rarity: 2, burst:[1,1], dot: [], augcost: 1.25, augs: [0,1,1,1, 1,0,1,1, 0,1,1,1, 1,1,0,0, 1,1,0], customaug: {name: "default", index: 18, level: 0, maxlv: 10, lvcap: 10, desc: ""}, 
         passives: [{name: "Catchment", desc: "After the first 60 shots, the remaining magazine does +60% damage and has +2 flat pierce.", activated:false}]}],
        [21, {type:21,name:"NTR-37c",class:"rocket", dmg: 780, spd: 3500, rof: 2.5, spcd: [-1, 1000, 10, 10000], shots: 1, pen: 1, pcd: -999, clip: 24, load: 3.25, width: 1, rad: 160,
         acc: 15, arpen: [10,0.05], crit: [0,1], ele: "kinetic", btype: ["pbullet", 64, 32], onhit: 15, weight: 0.325, rarity: 5, burst:[1,1], dot: [], augcost: 1, augs: [0,1,1,1, 1,0,1,1, 1,0,1,0, 0,1,0,0, 1,1,0], customaug: {name: "default", index: 0, level: 18, maxlv: 10, lvcap: 10, desc: ""}, passives: [
            {name: "Big Sight", desc: "Direct hits deal 20 times the amount of on-hit damage",activated:false},
            {name: "Abnormal Physics Seminar", desc: "Center shots (within +/-5 degrees) deal +25% blast damage and have a 75% chance to refund ammo.",activated:false},
            {name: "NTR Rage", desc: "Fires micro-rockets with -50 blast radius. +5 flat rate of fire and -1s base reload time.",activated:false},
        ]}],
/*
        [14, {type:14,name:"TJi v6 'Rawhide Koba'",class:"assault", dmg: 131, spd: 15000, rof: 12.5, spcd: [-1, 1000, 10, 10000], shots: 1, pen: 2, pcd: -999, clip: 50, load: 2.25, width: 1, rad: 1,
        acc: 2.25, arpen: [0,0], crit: [0.001,2], ele: 1, onhit: 41, weight: 0.15, rarity: 1, burst:[1,1], dot: [], augs: [0,1,1,1, 1,0,1,1, 0,1,1,1, 1,1,1,0, 1,1,1], customaug: {name: "default", index: 18, level: 0, maxlv: 10, lvcap: 10, desc: ""}, 
        passives: [{name: "Teamchat", desc: "On-hit damage also benefits from base damage upgrades.", activated: true}, {name: "Against the Flow", desc: "Hitting an enemy restores 25% of the magazine ammo (rounded down) per second for 2 seconds.", activated: false}]}
        ],



        [11, {type:11,name:"Luxxrazer",class:"blaster", dmg: 98, spd: 20000, rof: 9, spcd: [500, 1000, 25, 15000], shots: 1, pen: 1.75, pcd: -999, clip: 40, load: 1.5, width: 1, rad: 1,
        acc: 5.5, arpen: [0,0], crit: [0.001,1.75], ele: 1, onhit: 0, weight: 0.025, rarity: 1, burst:[1,1], dot: [], augs: [0,1,1,1, 1,0,1,1, 0,1,1,1, 1,1,1,0, 1,1,0], customaug: {name: "Blast Burn", index: 18, level: 0, maxlv: 10, lvcap: 10, desc: "Burn detonations reapply burn. +0.25s burn per upgrade."}, 
        passives: [{name: "Dragonling", desc: "Hits extend the weapon's burn effect. Taking burn damage for over 3 seconds detonates the remaining burn.", activated: true}, {name: "Fire and Dice", desc: "Alt-fire to smite all enemies in a cone before you.", activated: true}, {name: "Convert Fire Resistance", desc: "Gain 1% damage per 1% enemy fire resistance. Damage ignores 50% of fire resistance.", activated: false}]}],
        */
        
    ]);

    public passiveRollChance: Map<string, number> = new Map([
        ["Hi-Point", 0.05],
        ["Full Tilt", 0.05],
        ["Timeless", 0.015],
        ["Long Bolts", 0.05],
        ["Clearance", 0.015],
        ["Shear", 0.05],
        ["Otter Space", 0.0075],
        ["Quality and Quantity", 0.05],
        ["Domination", 0.01],
        ["Havoc", 0.015],
        ["Nimble", 0.025],
        ["Hibachi", 0.0125],
        ["Against the Flow", 0.01],
        ["Radical no.212", 0.0075],
        ["Blueshift", 0.005],
        ["NTR Dogma", 0.015],
        ["Indecency", 0.01],
        ["Bodega Blast", 0.0125],
        ["Prepackaged", 0.01],
        ["Piercing Flame", 0.01],
        ["Ananta Ammo", 0.025],
        ["Deconstruction", 0.0075],
        ["Yatai", 0.015],
        ["Catchment", 0.015],
        ["Big Sight", 0.0175],
        ["Abnormal Physics Seminar", 0.015],
        ["NTR Rage", 0.0125],
    ]);

    public side: WeaponEntry;
    public primary: WeaponEntry;
    public secondary: WeaponEntry;

    constructor(){
        this.skipcutscenes = false;
        this.inv = new Armory(this);
        this.side = this.inv.fetchGun(-999999999 - 3);
        this.primary = this.inv.fetchGun(-999999999 - 2);
        this.secondary = this.inv.fetchGun(-999999999 - 1);
        
    }

    getItemParams(key: string): ItemParams{
        for(let n = 0; n < this.itemList.length; n++){
            if(key == this.itemList[n].name){
                return structuredClone(this.itemList[n]);
            }
        }
        for(let ni = 0; ni < this.infItemList.length; ni++){
            if(key == this.infItemList[ni].name){
                return structuredClone(this.infItemList[ni]);
            }
        }
        return structuredClone(this.defaultItem);
    }

    getInfiniteItems(): string[]{
        let nx: string[] = [];
        this.infItemList.forEach((im) => {
            if(im.maxLevel == -1){
                nx.push(im.name);
            }
        })
        return nx;
    }

    getParams(n: number): WeaponParams{
        if(this.gunList.has(n)){
            let k = this.gunList.get(n);
            if(k != null) {
                return structuredClone(k);
            } else {
                return structuredClone(this.defaultParam);
            }
        } else {
            console.log("NO WEAPON PARAM OF: " + n);
            return structuredClone(this.defaultParam);
        }
    }

    getGunParams(we: WeaponEntry): WeaponParams{
        if(this.gunList.has(we.wID)){
            let k = this.gunList.get(we.wID);
            if(k != null) {
                return k;
            } else {
                return this.defaultParam;
            }
        } else {
            console.log("NO WEAPON PARAM OF: " + we.wID);
            return this.defaultParam;
        }
    }

    copyGunParams(we: WeaponEntry): WeaponParams{
        if(this.gunList.has(we.wID)){
            let k = this.gunList.get(we.wID);
            if(k != null) {
                return structuredClone(k);
            } else {
                return structuredClone(this.defaultParam);
            }
        } else {
            console.log("NO WEAPON PARAM OF: " + we.wID);
            return structuredClone(this.defaultParam);
        }
    }

    loadGun(we: WeaponEntry):  WeaponParams{
        let cw: WeaponParams;
        if(this.gunList.has(we.wID)){
            let k = this.gunList.get(we.wID);
            if(k != null) {
                cw = structuredClone(k);
            } else {
                console.log("NO WEAPON PARAM OF: " + we.wID);
                return structuredClone(this.defaultParam);
            }
        } else {
            console.log("NO WEAPON PARAM OF: " + we.wID);
            return structuredClone(this.defaultParam);
        }
        cw.passives = structuredClone(we.passives);
        return cw;
    }

    getCustomAugment(ix: number): Augment{
        let wi = this.getParams(ix);
        if((wi.augs[18] > 0) && (wi.customaug.name != "default")){
            return wi.customaug;
        } else {
            return this.copyAug(18);
        }
    }

    getPassiveChance(k: string): number{
        let n = 0.1;
        if(this.passiveRollChance.has(k)){
            let p = this.passiveRollChance.get(k);
            if(p != null){
                n = p;
            }
        }
        return n;
    }

    getAugmentCost(k: string): number[]{
        let n = [10000,10000];
        if(this.augCosts.has(k)){
            let p = this.augCosts.get(k);
            if(p != null){
                n = p;
            }
        }
        return n;
    }

    getGun(ix: number): WeaponParams{
        return this.getParams(ix);
    }

    getGunPassives(ix: number): PassiveAbility[]{
        return this.getParams(ix).passives;
    }

    getNewParams(n: number): WeaponParams{
        if(this.gunList.has(n)){
            let k = this.gunList.get(n);
            if(k != null) {
                return structuredClone(k);
            } else {
                return structuredClone(this.defaultParam);
            }
        } else {
            console.log("NO WEAPON PARAM OF: " + n);
            return structuredClone(this.defaultParam);
        }
    }


    generateGun(ix: number): number{
        let r = this.getNewParams(ix);
        let ap: Augment[] = [];
        let ac = Math.random();
        if(ac < 0.6) {
            ap.push(this.getRandomAugment(r.type, ap));
            ac = Math.random();
            if(ac < 0.5) {
                ap.push(this.getRandomAugment(r.type, ap));
                ac = Math.random(); 
                if(ac < 0.4) {
                    ap.push(this.getRandomAugment(r.type, ap));
                } 
            }
        }
        return this.inv.storeNewGun(r,ap,this.getGunID());
    }

    generateMaxGun(ix: number): number{
        let r = this.getNewParams(ix);
        /*
        for(let p = 0; p < r.passives.length; p++){
            if(!r.passives[p].activated){
                if(Math.random() < 0.25){
                    r.passives[p].activated = true;
                }
            }
        }*/
        let ap: Augment[] = [];
        ap.push(this.inv.generateAugment(0,0,10,10));
        ap.push(this.inv.generateAugment(0,0,10,10));
        ap.push(this.inv.generateAugment(0,0,10,10));
        return this.inv.storeNewGun(r,ap,this.getGunID());
    }

    generateSuperMaxGun(ix: number): number{
        let r = this.getNewParams(ix);
        /*
        for(let p = 0; p < r.passives.length; p++){
            if(!r.passives[p].activated){
                r.passives[p].activated = true;
            }
        }*/
        let ap: Augment[] = [];
        ap.push(this.inv.generateAugment(0,0,13,13));
        ap.push(this.inv.generateAugment(0,0,13,13));
        ap.push(this.inv.generateAugment(0,0,13,13));
        ap.push(this.inv.generateAugment(0,0,13,13));
        return this.inv.storeNewGun(r,ap,this.getGunID());
    }

    getRandomAugment(ix: number, prohibited: Augment[]): Augment{
        let r = this.getParams(ix).augs;
        let list = [];
        let pool: number[] = [];
        let xx: number[] = [];
        if(prohibited.length > 0){
            prohibited.forEach((p)=> {
                xx.push(p.index);
            })
        }

        for(let i = 0; i < r.length; i++){
            if(r[i] > 0) {
                if(!xx.includes(i)){ // no duplicate augments
                    list.push(i);
                }
            }
        }
        list.push(0);  // have a chance for blank augment
        //console.log ("List of augments for selection: " + list);
        
        list.forEach((l) =>{
            if((l >= 0) && (l < this.augmentWeights.length)){
                for(let n = 0; n < this.augmentWeights[l][1]; n++){
                    pool.push(this.augmentWeights[l][0]);
                }
            }
        })

        ix = Math.trunc(Math.random()*pool.length);
        let ag = this.adjustAugmentToLevelWeight(this.copyAug(pool[ix]));
        return ag;
    }

    adjustAugmentToLevelWeight(ag: Augment): Augment{
        let n = this.getRandomLevel();
        ag.lvcap = this.maxAugLevel;
        ag.maxlv = n;
        if(ag.index == 0){
            ag.level = 0;
        } else {
            if(n > 1) {
                ag.level = (1+Math.trunc(Math.random()*n));
            } else {
                ag.level = 1;
            }
        }
        return ag;
    }

    

    getRandomLevel(): number{
        let r = Math.random();
        //.2 [1] .25 [3] .25 [5] .2 [8] .05 [9] .05 [10]
        if(r < 0.05) {
            return 10;
        } else if (r < 0.1) {
            return 9;
        } else if (r < 0.3) {
            return 8;
        } else if (r < 0.55) {
            return 5;
        } else if (r < 0.8) {
            return 3;
        } else {
            return 1;
        }
    }

    /*
    copyParam(w: WeaponParams): WeaponParams {
        return structuredClone(w);
    }
*/

    checkAugCompatibility(w: number, aug: number): boolean{
        if(this.gunList.has(w)){
            let kt = this.gunList.get(w);
            if(kt != null){
                if((aug >= 0) && (aug <= kt.augs.length)) {
                    if(kt.augs[aug] > 0) {
                        return true;
                    } else {
                        return false;
                    }
                } else {
                    console.log("No augment with this index exists for augment check, or the augment table for this weapon is filled incorrectly.");
                    return false;
                }
            } else {
                console.log("Null entry in weapon list for augment check.");
                return false;
            }
        } else {
            console.log("No weapon with this ID exists for augment check.");
            return false;
        }
    }

    getGunID(): number{
        this.curGunID++;
        if(this.curGunID > 999999999) {
            this.curGunID = -999999999
        }
        return this.curGunID;
    }

    equipLoadout(wl: WeaponButton[]){
        if (wl.length >= 3){
            this.side = this.inv.fetchGun(wl[0].gID);
            this.primary = this.inv.fetchGun(wl[1].gID);
            this.secondary = this.inv.fetchGun(wl[2].gID);
        } else {
            return;
        }
    }

    replaceAugs(id: number, ref: Augment[]){
        this.inv.replaceAugs(id,ref);
    }

    replacePassives(id: number, ref: PassiveAbility[]){
        this.inv.replacePassives(id,ref);
    }

    copyAug(id: number): Augment{
        if((id >= 0) && (id < this.augList.length)){
            return structuredClone(this.augList[id]);
        } else {
            console.log("No augment with the specified id exists to copy: " + id);
            return {name: "default", index: 0, level: 0, maxlv: 10, lvcap: 10, desc: ""};
        }
    }

    copyAugByKey(key: string): Augment{
        let agt = {name: "default", index: 0, level: 0, maxlv: 10, lvcap: 10, desc: ""};
        this.augList.forEach((ag) => {
            if(ag.name == key){
                agt = structuredClone(ag);
            }
        });

        if(agt.name == "default"){
            console.log("No augment with the specified key exists to copy: " + key);
        }
        return agt;
    }

    getDefaultAugment(): Augment {
        return {name: "default", index: 0, level: 0, maxlv: 10, lvcap: 10, desc: ""};
    }

    makeBox(difficulty: number): number{
        let e = 0+Math.round(difficulty/10);
        if(e > 5){
            e = 5;
        }
        this.boxCount++;
        if((this.boxCount % 25) == 0){
            e = 999;
        }
        if(this.boxCount == 75){
            e = 9999;
            this.boxCount = 0;
        }

        return e;
    }

    saveGame(){
        if(this.quickplay){
            return;
        }
        try{
            localStorage.removeItem("memeturretsave2");
        } catch {
            console.log("Attempted to remove invalid data.");
        }
        let save: TempSave;
        let gl = structuredClone(this.inv.gunList);
        let sg = structuredClone(this.inv.soldGuns);
        let df = structuredClone(this.inv.defaultGuns);
        let ach: AchEntry[] = [];
        this.achievements.forEach((ac) => {
            ach.push({name: ac[0], unlocked: ac[2]});
        })
        save = {
            version: this.version,
            curGunID: this.curGunID,
            boxCount: this.boxCount,
            lootBoxes: structuredClone(this.lootBoxes),
            money: this.money,
            widgets: this.widgets,
            defaultGunValues: Array.from(df.values()),
            gunListKeys: Array.from(gl.keys()),
            gunListValues: Array.from(gl.values()),
            soldGunKeys: Array.from(sg.keys()),
            soldGunValues: Array.from(sg.values()),
            achievements: ach, 
        }

        let savestring = JSON.stringify(save);
        localStorage.setItem("memeturretsave2", savestring);
    }

    loadGame(){
        const mySave = localStorage.getItem("memeturretsave2");
        if(mySave != null){
            const parsedata = JSON.parse(mySave);
            try {
                const save = TempSave.parse(parsedata);
                this.parseSave(save);
            } catch {
                console.log("Save data is incompatible. Attempting to recover...");
                try{
                    this.parseUnsafeSave(parsedata);
                } catch {
                    console.log("Could not recover data. Clearing invalid data.");
                    this.clearBadData();
                }
            }
        }
    }

    
    quickplayGame(){
        for(let n = 0; n < this.gunList.size; n++){
            this.generateSuperMaxGun(n);
        }
        
        this.achievements.forEach((ac) => {
            ac[2] = true;
            this.earnedAchievements.push(ac[1]);
        })
        this.widgets = 9999999999;
        this.money = 9999999999;
        this.quickplay = true;
    }

    parseSave(data: TempSave){
        if(data.version != this.version){
            console.log("Tried to load different save version. Attempting to recover...");
            this.parseUnsafeSave(data);
            return;
        }

        this.curGunID = data.curGunID;
        this.boxCount = data.boxCount;
        this.lootBoxes = Array.from(data.lootBoxes);
        this.widgets = data.widgets;
        this.money = data.money;
        let gk = data.gunListKeys;
        let gv = data.gunListValues;

        let sk = data.soldGunKeys;
        let sv = data.soldGunValues;
        let dfv = data.defaultGunValues;
        this.inv.gunList = new Map();
        for(let ng = 0; ng < gk.length; ng++){
            this.generateGunByEntry(gv[ng],gk[ng]);
        }
        this.inv.soldGuns = new Map();
        for(let ns = 0; ns < sk.length; ns++){
            this.generateSoldGunByEntry(sv[ns], sk[ns]);
        }
        dfv.forEach((dff) => {
            this.inv.alterDefaultGun(dff);
        });
        let acv = data.achievements;
        this.loadAchievements(acv);
        if(!this.hasAchievement("Repeat Customer")){
            this.queueAchievement("Repeat Customer");
        }
        this.checkForQueuedAchievement();

    }

    loadAchievements(list: AchEntry[]){
        this.earnedAchievements = [];
        list.forEach((lt) => {
            if(lt.unlocked){
                this.achieve(lt.name);
            }
        });
    }

    clearBadData(){
        try{
            localStorage.removeItem("memeturretsave2");
            console.log("Deleting bad save data...");
        } catch {
            console.log("Attempted to remove invalid data.");
        }
    }

    parseUnsafeSave(data: Object){
        if(includesProperty(data,'version')){
            if(typeof data.version === 'string'){
                console.log("Attempting to recover save data... Old version: " + data.version);
            } else {
                console.log("Unrecoverable save data with invalid version entry.");
                this.clearBadData();
                return;
            }
        } else {
            console.log("Unrecoverable save data with no version number.");
            this.clearBadData();
            return;
        }

        if(includesProperty(data,'boxCount')){
            if(typeof data.boxCount === 'number'){
                this.boxCount = data.boxCount;
                console.log("Recovered loot box count: " + this.boxCount);
            } else {
                console.log("Current box count value invalid. Cannot load. ");
            }
        } else {
            console.log("Cannot find current box count in data.");
        }

        if(includesProperty(data,'widgets')){
            if(typeof data.widgets === 'number'){
                this.widgets = data.widgets;
                console.log("Recovered widgets:  " + this.widgets);
            } else {
                console.log("Widgets value invalid. Cannot load.");
            }
        } else {
            console.log("Cannot find current widgets in data.");
        }

        if(includesProperty(data,'money')){
            if(typeof data.money === 'number'){
                this.money = data.money;
                console.log("Recovered money: " + this.money);
            } else {
                console.log("Money value invalid. Cannot load.");
            }
        } else {
            console.log("Cannot find current money in data.");
        }
        
        if(includesProperty(data,'lootBoxes')){
            try{ 
                this.lootBoxes = NumberList.parse(data.lootBoxes); 
                console.log("Recovered lootboxes: " + this.lootBoxes.toString());
            }
            catch {
                console.log("Lootbox list invalid. Cannot load.")
            }
        } else {
            console.log("Cannot find list of lootboxes in data.");
        }

        if(includesProperty(data,'achievements')){
            let acl: AchEntry[] = [];
            try{ 
                acl = AchList.parse(data.achievements); 
                console.log("Recovered achievements: " + acl.toString());
            }
            catch {
                console.log("Achievement list invalid. Cannot load.")
            }
            this.loadAchievements(acl);
        } else {
            console.log("Cannot find list of achievements in data.");
        }

        let c1 = false;
        let gk: number[] = [];
        let gv: WeaponEntryList = [];
        if(includesProperty(data,'gunListKeys')){
            try{ 
                gk = NumberList.parse(data.gunListKeys); 
                console.log("Recovered gun list keys: " + gk.toString());
            }
            catch{ 
                console.log("Gun key entries corrupted, cannot load.");
            }
        } else {
            console.log("Cannot find keys for gun entries. Will try to generate...");
        }
        if(includesProperty(data,'gunListValues')){
            try{ 
                c1 = true;
                gv = WeaponEntryList.parse(data.gunListValues);
                console.log("Recovered gun entry data " + gv.toString());
            }
            catch{ 
                console.log("Gun list entries corrupted, cannot load.");
                c1 = false;
            }
        } else {
            console.log("Cannot find list of gun entries. Gun list cannot be loaded.");
        }
        let max1 = GUN_ID_MIN;
        if(c1){
            if(gv.length > 0){
                this.inv.gunList = new Map();
                console.log("Loading recovered gun entry data...");
                max1 = this.recoverGuns(gv, gk);
            }
        }

        let c2 = false;
        let sk: number[] = [];
        let sv: WeaponEntryList = [];
        if(includesProperty(data,'soldGunKeys')){
            try{ 
                sk = NumberList.parse(data.soldGunKeys); 
                console.log("Recovered sold gun keys: " + sk.toString());
            }
            catch{ 
                console.log("Sold gun key entries corrupted, cannot load.");
            }
        } else {
            console.log("Cannot find keys for sold gun entries. Will try to generate...");
        }
        if(includesProperty(data,'soldGunValues')){
            try{ 
                c2 = true;
                sv = WeaponEntryList.parse(data.soldGunValues); 
                console.log("Recovered sold gun entry data: " + sv.toString());
            }
            catch{ 
                console.log("Sold gun list entries corrupted, cannot load.");
                c2 = false;
            }
        } else {
            console.log("Cannot find list of sold gun entries. Sold gun list cannot be loaded.");
        }
        let max2 = GUN_ID_MIN;
        if(c2){
            if(sv.length > 0){
                this.inv.soldGuns = new Map();
                console.log("Loading recovered sold gun data...");
                max2 = this.recoverSoldGuns(gv, gk);
            }
        }

        let c3 = false;
        let dfa: WeaponEntryList = [];
        if(includesProperty(data,'defaultGunValues')){
            try{ 
                dfa = WeaponEntryList.parse(data.defaultGunValues);
                c3 = true;
                console.log("Recovered default gun data: " + dfa.toString());
            }
            catch{ 
                console.log("Default gun entries corrupted, cannot load.");
                c3 = false;
            }
        } else {
            console.log("Cannot find keys for default gun entries.");
        }
        let max3 = GUN_ID_MIN;
        if(c3){
            if(dfa.length > 0){
                console.log("Loading recovered default gun data...");
                max3 = this.recoverDefaultGuns(dfa);
            }
        }

        if(includesProperty(data, 'curGunID')){
            if(typeof data.curGunID === 'number'){
                this.curGunID = data.curGunID;
                console.log("Found current gun ID: " + this.curGunID);
            } else {
                console.log("Cannot find current gun entry index. Will try to generate...");
                this.curGunID = maxFrom([max1, max2, max3]);
            }
        } else {
            console.log("Cannot find current gun entry index. Will try to generate...");
            this.curGunID = maxFrom([max1, max2, max3]);
        }
        if(!this.hasAchievement("Repeat Customer")){
            this.queueAchievement("Repeat Customer");
        }
        if(!this.hasAchievement("Time Traveler")){
            this.queueAchievement("Time Traveler");
        }
        this.checkForQueuedAchievement();
    }

    checkForQueuedAchievement(){
        if(this.widgets > 999){
			if(!this.hasAchievement("Atlas of Catalan")){
				this.queueAchievement("Atlas of Catalan");
			}
		}

        let check = Array.from(this.inv.gunList.values());
        let found = false;
        for(let n = 0; n < check.length; n++){
            let augcheck = true;
            let psvcheck = true;
            if(check[n].augs.length >= 4){
                check[n].augs.forEach((ag) => {
                    if(ag.maxlv < 13) {
                        augcheck = false;
                    }
                });
            } else {
                augcheck = false;
            }
            check[n].passives.forEach((psv) => {
                if(!psv.activated) {
                    psvcheck = false;
                }
            });
            if(augcheck && psvcheck){
                found = true;
            }
        }
        if(found){
			if(!this.hasAchievement("Power Creep")){
				this.queueAchievement("Power Creep");
			}
        }
    }

    recoverGuns(entries: WeaponEntryList, keys: NumberList): number {
        let max: number = GUN_ID_MIN;
        let compare: number = GUN_ID_MIN;
        if(keys.length != entries.length){
            entries.forEach((e) => {
                compare = this.generateGunByEntry(e,e.gID);
                if(compare > max){
                    max = compare;
                }
            }); // don't trust the key list
        } else {
            for(let n = 0; n < entries.length; n++){
                this.generateGunByEntry(entries[n],keys[n]);
                compare = keys[n];
                if(compare > max){
                    max = compare;
                }
            }
        }
        return max;
    }

    recoverSoldGuns(entries: WeaponEntryList, keys: NumberList): number {
        let max: number = GUN_ID_MIN;
        let compare: number = GUN_ID_MIN;
        if(keys.length != entries.length){
            entries.forEach((e) => {
                compare = this.generateSoldGunByEntry(e,e.gID);
                if(compare > max){
                    max = compare;
                }
            }); // don't trust the key list
        } else {
            for(let n = 0; n < entries.length; n++){
                this.generateSoldGunByEntry(entries[n],keys[n]);
                compare = keys[n];
                if(compare > max){
                    max = compare;
                }
            }
        }
        return max;
    }

    recoverDefaultGuns(entries: WeaponEntryList){
        let max: number = GUN_ID_MIN;
        let compare: number = GUN_ID_MIN;
        entries.forEach((e) => {
            if(this.inv.alterDefaultGun(e)){
                compare = e.gID;
                if(compare > max){
                    max = compare;
                }
            }
        });
        return max;
    }

    generateGunByEntry(we: WeaponEntry, gid: number): number{
        let r = this.getNewParams(we.wID);
        let ap: Augment[] = [];
        if(we.augs.length > 0){
            we.augs.forEach((ag) => {
                let cx = this.getDefaultAugment();
                if(this.checkAugmentCompatibilityToGun(r, ag.index)){
                    cx = this.copyAugByKey(ag.name);
                }
                cx.level = ag.level;
                cx.lvcap = ag.lvcap;
                cx.maxlv = ag.maxlv;
                ap.push(cx);
            });
        }
        for(let n = 0; n < we.passives.length; n++){
            r.passives.forEach((rp) => {
                if(rp.name == we.passives[n].name){
                    rp.activated = we.passives[n].activated;
                }
            });
        }
        return this.inv.storeNewGun(r,ap,gid);
    }

    generateSoldGunByEntry(we: WeaponEntry, gid: number): number{
        let r = this.getNewParams(we.wID);
        let ap: Augment[] = [];
        if(we.augs.length > 0){
            we.augs.forEach((ag) => {
                let cx = this.getDefaultAugment();
                if(this.checkAugmentCompatibilityToGun(r, ag.index)){
                    cx = this.copyAugByKey(ag.name);
                }
                cx.level = ag.level;
                cx.lvcap = ag.lvcap;
                cx.maxlv = ag.maxlv;
                ap.push(cx);
            });
        }
        for(let n = 0; n < we.passives.length; n++){
            r.passives.forEach((rp) => {
                if(rp.name == we.passives[n].name){
                    rp.activated = we.passives[n].activated;
                }
            });
        }
        return this.inv.storeSoldGun(r,ap,gid);
    }

    getAchievementStatus(key: string): [string, string, boolean, string, string]{
        for(let n = 0; n < this.achievements.length; n++){
            if(this.achievements[n][0] == key){
                return structuredClone(this.achievements[n]);
            }
        }
        return ["default", "coin", true, "", ""];
    }

    hasAchievement(key: string){
        if(this.quickplay){
            return true;
        }
        if(this.earnedAchievements.includes(key)){
            return true;
        } else {
            return false;
        }
    }

    checkAugmentCompatibilityToGun(wp: WeaponParams, key: string | number): boolean{
        let n: number;
        if(typeof key == "string"){
            n = this.findAugIndex(key);
        } else {
            n = key;
        }

        if(n < wp.augs.length){
            if(wp.augs[n] > 0){
                return true;
            } else {
                return false;
            }
        } else {
            return false;
        }

    }

    findAugIndex(key: string): number{
        let n = 0;
        this.augList.forEach((ag) => {
            if(ag.name == key){
                n = ag.index;
            }
        });
        return n;
    }

    achieve(key: string): string{
        if(this.hasAchievement(key)){
            return "default";
        } else {
            for(let n = 0; n < this.achievements.length; n++){
                if(this.achievements[n][0] == key){
                    if(this.achievements[n][2] != true){
                        this.earnedAchievements.push(key);
                        this.achievements[n][2] = true;
                        return this.achievements[n][1];
                    }
                }
            }
            return "default";
        }
    }

    setAchievementStatus(key: string, b: boolean){
        for(let n = 0; n < this.achievements.length; n++){
            if(this.achievements[n][0] == key){
                this.achievements[n][2] = b;
            }
        }
    }

    queueAchievement(n: string){
        this.achievementQueue.push(n);
    }

    fixAugDescription(w: WeaponEntry){
    }

    newGame(){

    }

    swapLoadout(){
        
    }
}